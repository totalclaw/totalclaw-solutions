/**
 * 多平台内容运营工作台 · 发布（字段补全、定时、草稿、错峰、转发）（主进程功能区入口）。
 *
 * 这里只管：本机发布记录（creator-hub/publish.json）、状态推进、防重、风控闸门、封面处理、诊断快照、
 * YouTube 频道列表、首评草稿。打开平台发布页 / 放入视频在渲染层（走宿主现成的发布路线）；
 * 最后的「发布」/「存草稿」永远由你在平台页面上点，这里没有任何替你提交的代码。
 *
 * 同时把一份摘要写进核心的发布记录（publish.record / publish.update 同一份数据），概览与统计照旧能看到。
 */
import { app } from 'electron';
import { existsSync, mkdirSync, statSync } from 'node:fs';
import { dirname, isAbsolute, resolve, sep } from 'node:path';
import { t as i18nT } from '@totalclaw/i18n';
import { isCreatorPlatformId, type CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { isExtraAccountId, platformOfAccountId } from '../../../../shared/creatorHub/accounts';
import type { LibraryItem, PageCapture, PublishPlatformState } from '../../../../shared/creatorHub/types';
import { buildLocalMediaUrl } from '../../mediaProtocol';
import { CreatorHubError, platformLabel, type ActionRegistrar, type AreaEnv, type HubCore } from '../core';
import { detectLogin, detectRisk } from '../extract';
import { channelsPrompt, firstCommentPrompt, parseChannelSwitcher, tidyFirstComment, verifyChannels } from './extractPub';
import { COVER_ASPECTS, makeCover, type CoverAspect } from './media';
import { COVER_EXTS, FIRST_COMMENT_PLATFORMS, IMAGE_EXTS, VIDEO_EXTS, effective, extOf, mediaTypeOf, pageUrl } from './rules';
import { PubError, PublishStore, TARGET_STATES, normalizeContent, normalizeOpts, stateLabel, targetKey, type PubDiag, type PubPost, type TargetState } from './store';

const DIAG_DIR = 'creator-hub/publish/diag';

/** 文案提取区提供的条目（只用到这几个字段） */
interface TranscriptLike {
  id: string;
  title?: string;
  itemId?: string;
  polished?: string;
  textInput?: string;
  raw?: { segments?: Array<{ text?: string }> };
}
const COVER_DIR = 'creator-hub/publish/covers';

/** 渲染层传来的页面：只留字符串字段并限长 */
function cleanPage(raw: unknown): PageCapture {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  return {
    url: String(p.url || '').slice(0, 2000),
    title: String(p.title || '').slice(0, 300),
    text: String(p.text || '').slice(0, 60_000),
    links: (Array.isArray(p.links) ? p.links : [])
      .filter((l): l is [unknown, unknown] => Array.isArray(l) && l.length >= 2)
      .slice(0, 200)
      .map(([t, h]) => [String(t || '').slice(0, 200), String(h || '').slice(0, 2000)] as [string, string]),
  };
}

/** 本工作台状态 → 核心发布记录的状态（概览 / 统计 / 「等你点发布」角标用） */
const MIRROR_STATE: Record<TargetState, PublishPlatformState> = {
  draft: 'prepared', scheduled: 'prepared', ready: 'prepared', preparing: 'prepared',
  handback: 'handback', review: 'handback', published: 'submitted', drafted: 'prepared', failed: 'failed', cancelled: 'failed',
};

type CoreRecorder = {
  recordPublish?: (input: { title?: unknown; caption?: unknown; mediaPath?: unknown; platforms?: unknown }) => { id: string };
  updatePublish?: (id: unknown, platform: unknown, state: unknown, note?: unknown, accountId?: unknown) => unknown;
};

/** 给人看的错：PubError 转成工作台统一的 CreatorHubError */
function wrap<T>(fn: () => T): T {
  try {
    return fn();
  } catch (e) {
    if (e instanceof PubError) throw new CreatorHubError(e.code, e.message);
    throw e;
  }
}

const platformOf = (v: unknown): CreatorPlatformId => {
  if (!isCreatorPlatformId(v)) throw new CreatorHubError('BAD_PLATFORM', i18nT('不认识的平台：{p0}', { p0: String(v) }));
  return v;
};

/**
 * 一条发布里的哪一行 → { 平台, 行 key }（默认账号那一行 = 平台 id；同平台后加的账号 = 账号 id）。
 * 认两种写法：platform + accountId，或者 platform 直接给行 key（账号 id，渲染层按行操作时这样传）。
 */
const rowOf = (p: { platform?: unknown; accountId?: unknown }): { platform: CreatorPlatformId; key: string } => {
  const raw = String(p.platform ?? '');
  const viaKey = !isCreatorPlatformId(raw) && isExtraAccountId(raw) ? raw : '';
  const platform = platformOf(viaKey ? platformOfAccountId(viaKey) : raw);
  const acc = typeof p.accountId === 'string' && p.accountId && p.accountId !== platform ? p.accountId : viaKey;
  return { platform, key: acc || platform };
};

/** 打包版用安装包里的 ffmpeg；开发态返回 null，走系统 ffmpeg */
function resourcesDir(): string | null {
  try { return app.isPackaged ? process.resourcesPath : null; } catch { return null; }
}

function mediaInfo(path: string): { path: string; exists: boolean; type: string; bytes: number; url: string } {
  let bytes = 0;
  let exists = false;
  try {
    const st = statSync(path);
    exists = st.isFile();
    bytes = st.size;
  } catch { /* 不存在 */ }
  return { path, exists, type: mediaTypeOf(path), bytes, url: exists ? buildLocalMediaUrl(path) : '' };
}

export function register(core: HubCore, h: ActionRegistrar, env: AreaEnv): void {
  const store = new PublishStore({
    read: (rel, fallback) => core.io.read(rel, fallback),
    write: (rel, value) => core.io.write(rel, value),
    now: () => core.now(),
    exists: (p) => { try { return statSync(p).isFile(); } catch { return false; } },
    accountOk: (platform, accountId) => core.account(accountId)?.platform === platform && accountId !== platform,
  });
  const recorder = core as unknown as CoreRecorder;
  const who = (key: string): string => (core.accountLabel ? core.accountLabel(key) : platformLabel(key));

  /** 同步一份到核心发布记录：第一次真正开始准备时建，之后逐平台更新 */
  /** platform：行 key（平台 id / 后加账号的 id）；不给 = 全部行 */
  const mirror = (post: PubPost, platform?: string): void => {
    if (typeof recorder.recordPublish !== 'function' || typeof recorder.updatePublish !== 'function') return;
    if (!post.targets.some((t) => !['draft', 'scheduled', 'ready'].includes(t.state))) return;
    try {
      let id = post.mirrorId;
      if (!id) {
        const rec = recorder.recordPublish({ title: post.content.title || post.content.body.slice(0, 60), caption: post.content.body, mediaPath: post.content.media[0] || '', platforms: post.targets.map((t) => ({ id: t.platform, ...(t.accountId ? { accountId: t.accountId } : {}) })) });
        id = rec.id;
        store.setMirror(post.id, id);
        post.mirrorId = id;
      }
      for (const t of post.targets) {
        if (platform && targetKey(t) !== platform) continue;
        recorder.updatePublish(id, t.platform, MIRROR_STATE[t.state], t.note || '', t.accountId);
      }
    } catch { /* 核心记录写不进去不影响发布本身 */ }
  };

  env.bootPart('publish', () => store.summary());
  // 删除账号（acct.remove）之后：这个账号还没准备的排期行改成已取消并写明原因
  env.provide?.('publish.accountRemoved', (accountId: unknown) => {
    const id = String(accountId || '');
    if (!id) return 0;
    const n = store.cancelForAccount(id);
    if (n) core.audit('pub.cancel', i18nT('账号已删除，取消 {n} 个排期', { n }), platformOfAccountId(id) || undefined, id);
    return n;
  });

  // ── 列表与编辑（N07 草稿、N11 记录管理） ──
  h('pub.list', (p) => {
    const posts = store.list(!!p.archived);
    const f = store.file();
    return { posts, archivedCount: f.posts.filter((x) => x.archived).length, yt: f.yt, now: core.now() };
  });
  h('pub.get', (p) => wrap(() => store.get(p.id)));
  h('pub.save', (p) => wrap(() => {
    const post = store.upsert(p);
    core.audit('pub.save', `${post.content.title || post.content.body.slice(0, 40)} → ${post.targets.map((t) => `${t.platform}:${t.state}`).join(',')}`);
    return post;
  }));
  h('pub.duplicate', (p) => wrap(() => store.duplicate(p.id)));
  h('pub.enqueue', (p) => wrap(() => {
    const post = store.enqueue(p.id, { mode: p.schedule?.mode === 'stagger' ? 'stagger' : 'at', at: Number(p.schedule?.at), gapMin: Number(p.schedule?.gapMin) || 0 }, p.platforms);
    core.audit('pub.enqueue', `${post.id} → ${post.targets.filter((t) => t.state === 'scheduled').map((t) => t.platform).join(',')}`);
    return post;
  }));
  h('pub.now', (p) => wrap(() => store.publishNow(p.id, p.platforms)));
  h('pub.cancel', (p) => wrap(() => {
    const post = store.cancel(p.id, p.platforms);
    core.audit('pub.cancel', `${post.id}${Array.isArray(p.platforms) ? ` · ${p.platforms.join(',')}` : ''}`);
    for (const t of post.targets) if (t.state === 'cancelled') mirror(post, t.platform);
    return post;
  }));
  h('pub.remove', (p) => wrap(() => {
    const r = store.remove(p.ids);
    if (r.removed) core.audit('pub.remove', String(r.removed));
    return r;
  }));
  h('pub.archive', (p) => wrap(() => {
    const n = Array.isArray(p.ids) ? store.setArchived(p.ids, true) : store.archiveByState(p.states);
    core.audit('pub.archive', String(n));
    return { count: n };
  }));
  h('pub.unarchive', (p) => wrap(() => ({ count: store.setArchived(p.ids, false) })));
  h('pub.purge', () => {
    const n = store.purgeArchived();
    core.audit('pub.purge', String(n));
    return { count: n };
  });

  // ── 防重预检（N12）：预览核对时先告诉你哪些平台 24 小时内准备过 / 发过同样的内容 ──
  h('pub.dupCheck', (p) => {
    const content = normalizeContent(p.content);
    const out: Array<{ platform: CreatorPlatformId; dup: ReturnType<PublishStore['dupFor']> }> = [];
    for (const t of Array.isArray(p.targets) ? p.targets.slice(0, 60) : []) {
      if (!isCreatorPlatformId(t?.platform)) continue;
      const acc = typeof t.accountId === 'string' && t.accountId !== t.platform ? t.accountId : undefined;
      out.push({ platform: t.platform, ...(acc ? { accountId: acc } : {}), dup: store.dupFor(content, t.platform, normalizeOpts(t.platform, t.opts), typeof p.id === 'string' ? p.id : undefined, acc) } as any);
    }
    return out;
  });

  // ── 排期执行（N04 / N09）：渲染层每分钟问一次「到点了没」，到点的逐个领走去准备 ──
  h('pub.due', () => store.due());
  /**
   * 开始准备一个平台：先过风控闸门（冷却中的平台不碰；发布不受夜间休眠限制），再防重。
   * 返回 wait = 暂时不能准备（原因写进排期）；duplicate = 最近准备过 / 发过同样内容，要你确认。
   */
  h('pub.claim', (p) => wrap(() => {
    // 行 key：默认账号 = 平台 id；同平台后加的账号 = 账号 id（风控、发布页占用、防重都按账号）
    const { platform, key } = rowOf(p);
    try {
      core.gate(key, 'manual');
    } catch (e) {
      const reason = (e as Error)?.message || String(e);
      store.setWait(p.id, key, reason);
      return { ok: false, wait: reason };
    }
    // 发布页被占（N15）：别的发布在这个账号的发布页还没处理完 —— 定时的就等下一轮，手动的说明原因并给你把那一页调到前面
    const busy = p.ignoreBusy === true ? null : store.busyFor(p.id, key);
    if (busy) {
      const reason = i18nT('{p0} 的发布页正被「{p1}」占着（{p2}）：先在那一页点完发布或关掉，再准备这一条', { p0: who(key), p1: busy.title, p2: stateLabel(busy.state) });
      if (p.trigger === 'schedule') store.setWait(p.id, key, reason);
      return { ok: false, busy: { ...busy, reason } };
    }
    const r = store.claim(p.id, key, p.force === true);
    if (!r.ok) {
      if (p.trigger === 'schedule') {
        // 到点自动准备遇到重复：不再准备，标未完成并写明原因，等你决定
        const post = store.mark(p.id, key, 'failed', { note: i18nT('24 小时内已准备过 / 发过同样的内容（「{p0}」），已拦下没有再准备；确认要再发请在记录里点「准备发布」', { p0: r.duplicate.title }) });
        mirror(post, key);
        core.notify('task_failed', i18nT('{p0} 定时发布被拦下：内容重复', { p0: who(key) }), i18nT('「{p0}」24 小时内已准备过同样内容，没有再准备', { p0: r.duplicate.title }), `${p.id}:${key}`);
      }
      return r;
    }
    core.audit('pub.claim', `${r.post.id} · ${key}${p.force ? ' · force' : ''}${p.trigger === 'schedule' ? ' · schedule' : ''}`, platform, key !== platform ? key : undefined);
    mirror(r.post, key);
    return r;
  }));
  /** 状态推进：准备结果（handback / failed / 回排期）、你点了发布（review）、核对结果（published / drafted / handback） */
  h('pub.mark', (p) => wrap(() => {
    const { platform, key } = rowOf(p);
    if (!TARGET_STATES.includes(p.state)) throw new CreatorHubError('BAD_STATE', i18nT('状态不对'));
    const post = store.mark(p.id, key, p.state, { note: p.note, runId: p.runId, waitReason: p.waitReason });
    core.audit('pub.mark', `${post.id} · ${key} → ${p.state}${p.note ? ` · ${String(p.note).slice(0, 80)}` : ''}`, platform, key !== platform ? key : undefined);
    mirror(post, key);
    const title = post.content.title || post.content.body.slice(0, 30);
    if (p.notify === 'ready' && p.state === 'handback') {
      core.notify('publish_ready', i18nT('{p0} 已准备好，等你点发布', { p0: who(key) }),
        i18nT('「{p0}」的发布页已打开并填好能自动填的部分；请到工作台「发布」逐项核对后，由你在平台上点发布', { p0: title }), `${post.id}:${key}`);
    } else if (p.notify === 'failed' && p.state === 'failed') {
      core.notify('task_failed', i18nT('{p0} 定时发布没准备好', { p0: who(key) }), `${title}：${String(p.note || '').slice(0, 120)}`, `${post.id}:${key}`);
    }
    return post;
  }));
  /** 宿主发布任务（国内四平台）的平台结果同步回来 */
  h('pub.syncRun', (p) => {
    const n = store.syncRun(p.runId, p.platforms);
    if (n) for (const post of store.list(false)) for (const t of post.targets) if (t.runId === p.runId) mirror(post, targetKey(t));
    return { count: n };
  });

  // ── 诊断快照（N14）：准备失败时留下发布页的可见文字与截图 ──
  h('pub.diagPath', (p) => {
    const { platform, key } = rowOf(p);
    // 读页面前过风控闸门（按账号）：冷却中就不读，诊断只记原因
    core.gate(key, 'manual');
    const safe = String(p.id || 'x').replace(/[^\w-]+/g, '').slice(0, 40) || 'x';
    const file = env.dataPath(`${DIAG_DIR}/${safe}-${platform}-${core.now()}.png`);
    mkdirSync(dirname(file), { recursive: true });
    return { path: file };
  });
  h('pub.diag', (p) => wrap(() => {
    const { platform, key } = rowOf(p);
    const page = cleanPage(p.page);
    const root = resolve(env.dataPath(DIAG_DIR));
    const shotRaw = typeof p.shot === 'string' && p.shot ? resolve(p.shot) : '';
    const shot = shotRaw && shotRaw.startsWith(root + sep) && existsSync(shotRaw) ? shotRaw : undefined;
    let reason = String(p.reason || '').slice(0, 500);
    const risk = page.text || page.url ? detectRisk(page) : '';
    const join = (head: string) => `${head}${reason ? ` · ${reason}` : ''}`;
    if (risk) {
      reason = join(core.trip(key, risk));
    } else {
      if (page.text) core.readOk(key);
      if (page.url && detectLogin(page).status === 'logged_out') reason = join(i18nT('发布页显示未登录：请先在打开的页面里登录你的账号'));
    }
    const diag: PubDiag = { at: core.now(), url: page.url, title: page.title, text: page.text.slice(0, 4000), ...(shot ? { shot } : {}), reason };
    const post = store.setDiag(p.id, key, diag);
    core.audit('pub.diag', `${post.id} · ${key} · ${reason.slice(0, 80)}`, platform, key !== platform ? key : undefined);
    return { diag, risk: !!risk, shotUrl: shot ? buildLocalMediaUrl(shot) : '' };
  }));

  // ── 媒体与封面（N02 / N05 / P18 / P49） ──
  h('pub.pickMedia', async (p) => {
    const kind = p.kind === 'images' ? 'images' : p.kind === 'cover' ? 'cover' : 'video';
    const filters = kind === 'cover'
      ? [{ name: i18nT('封面图片'), extensions: COVER_EXTS }]
      : kind === 'images'
        ? [{ name: i18nT('图片（Instagram 轮播可混入视频）'), extensions: [...IMAGE_EXTS, ...VIDEO_EXTS] }]
        : [{ name: i18nT('视频 / GIF'), extensions: [...VIDEO_EXTS, 'gif'] }];
    const title = kind === 'cover' ? i18nT('选择封面') : kind === 'images' ? i18nT('选择图片') : i18nT('选择要发布的视频');
    const files = await env.pickFiles({ title, filters, multi: kind === 'images' });
    return files.slice(0, 35).map(mediaInfo);
  });
  h('pub.mediaInfo', (p) => (Array.isArray(p.paths) ? p.paths : []).slice(0, 40).map(String).filter((x: string) => isAbsolute(x)).map(mediaInfo));
  h('pub.cover', async (p) => {
    const input = String(p.input || '');
    if (!isAbsolute(input)) throw new CreatorHubError('BAD_FILE', i18nT('文件路径不对'));
    const aspect: CoverAspect = COVER_ASPECTS.includes(p.aspect) ? p.aspect : 'source';
    const at = Math.max(0, Math.min(600, Number(p.atSec) || 0));
    const out = await makeCover(input, env.dataPath(COVER_DIR), aspect, { resourcesDir: resourcesDir(), atSec: at, now: core.now() });
    return mediaInfo(out);
  });

  // ── 转发本账号作品（N13）：汇总库 / 下载记录一键带入；别人的作品（采集 / 监控来的）不收 ──
  h('pub.source', (p) => {
    const trId = typeof p.transcript === 'string' ? p.transcript.slice(0, 300) : '';
    if (trId) {
      // 文案提取结果：只带文字作正文草稿；来自别人作品的只作参考，提醒你改写成自己的话
      const getTr = env.use<(id: string) => TranscriptLike | undefined>('transcripts.get');
      const tr = getTr?.(trId);
      if (!tr) throw new CreatorHubError('NOT_FOUND', i18nT('找不到这条文案提取结果'));
      const text = String(tr.polished || (tr.raw?.segments || []).map((x) => x?.text || '').join('\n') || tr.textInput || '').trim().slice(0, 20_000);
      const get = env.use<(id: string) => LibraryItem | undefined>('library.get');
      const item = tr.itemId && get ? get(tr.itemId) : undefined;
      const others = !!item && (item.source === 'collect' || item.source === 'monitor');
      return { kind: 'video', media: [], title: String(tr.title || '').slice(0, 200), body: text, cover: '', source: { transcript: tr.id }, notice: others ? i18nT('这段文字提取自别人的作品，只作参考：请改写成你自己的内容再发') : '' };
    }
    const itemId = typeof p.item === 'string' ? p.item.slice(0, 300) : '';
    if (itemId) {
      const get = env.use<(id: string) => LibraryItem | undefined>('library.get');
      if (!get) throw new CreatorHubError('NOT_READY', i18nT('汇总预览库还没就绪，请稍后再试'));
      const item = get(itemId);
      if (!item) throw new CreatorHubError('NOT_FOUND', i18nT('汇总库里找不到这条素材'));
      if (item.source === 'collect' || item.source === 'monitor') {
        throw new CreatorHubError('NOT_OWN', i18nT('这条来自关键词采集 / 主页监控，是别人的作品，不能转发；只能转发你本人的作品'));
      }
      const files = (item.kind === 'images' ? item.images || [] : [item.localPath || '']).filter((f) => f && isAbsolute(f) && existsSync(f));
      if (item.kind !== 'text' && !files.length) throw new CreatorHubError('NO_FILE', i18nT('这条作品还没保存到本机：先在「本账号作品」或「链接下载」里保存，再转发'));
      const cover = item.cover && isAbsolute(item.cover) && existsSync(item.cover) && COVER_EXTS.includes(extOf(item.cover)) ? item.cover : '';
      return {
        kind: item.kind,
        media: files.map(mediaInfo),
        title: item.title || '',
        cover,
        source: { item: item.id, ...(item.url ? { url: item.url } : {}), ...(item.platform ? { platform: item.platform } : {}) },
      };
    }
    const media = (Array.isArray(p.media) ? p.media : String(p.media || '').split('\n'))
      .map((x: unknown) => String(x || '').trim()).filter((x: string) => x && isAbsolute(x)).slice(0, 35);
    const infos = media.map(mediaInfo).filter((m: { exists: boolean }) => m.exists);
    const onlyImages = infos.length > 0 && infos.every((m: { type: string }) => m.type === 'image' || m.type === 'gif') && infos.length > 1;
    return { kind: onlyImages ? 'images' : 'video', media: infos, title: '', cover: '', source: {} };
  });

  // ── 首评草稿（P27 / P34 / P42 / P53）：AI 起草，发布后由你贴出 ──
  h('pub.firstComment', async (p) => {
    const platform = platformOf(p.platform);
    if (!FIRST_COMMENT_PLATFORMS.includes(platform)) throw new CreatorHubError('UNSUPPORTED', i18nT('{p0} 不需要首评', { p0: platformLabel(platform) }));
    const content = normalizeContent(p.content);
    const e = effective(platform, content, normalizeOpts(platform, p.opts));
    const source = `${e.title}\n${e.caption}`;
    if (!source.trim()) throw new CreatorHubError('EMPTY', i18nT('先写标题或正文，AI 才知道这条讲什么'));
    const raw = await core.llmText('publish', firstCommentPrompt(platformLabel(platform), e.title, e.caption), 60_000);
    const text = tidyFirstComment(raw, source, platform);
    if (!text) throw new CreatorHubError('LLM_FORMAT', i18nT('模型没给出可用的首评，请再试一次或自己写'));
    return { text };
  });

  // ── YouTube 品牌频道（R24 / P45）：读你本人账号的「切换频道」页，发布时选择 ──
  h('pub.yt.begin', () => {
    const def = core.def('youtube');
    core.gate('youtube', 'manual');
    return { url: pageUrl(def, 'channels'), browser: def.browser };
  });
  h('pub.yt.ingest', async (p) => {
    const page = cleanPage(p.page);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError('RISK', core.trip('youtube', risk));
    if (detectLogin(page).status === 'logged_out') throw new CreatorHubError('NOT_LOGGED_IN', i18nT('YouTube 还没登录：请在打开的 Chrome 里登录你的账号后再读'));
    let channels = parseChannelSwitcher(page);
    if (!channels.length && page.text.trim().length > 20) {
      try { channels = verifyChannels(await core.llmJson('publish', channelsPrompt(page), 60_000), page); } catch { channels = []; }
    }
    core.readOk('youtube');
    if (!channels.length) throw new CreatorHubError('EMPTY', i18nT('页面上没认出频道：请确认打开的是「切换频道」页并已登录'));
    const yt = store.setYtChannels(channels);
    core.audit('pub.yt.channels', String(channels.length), 'youtube');
    return yt;
  });
  h('pub.yt.current', (p) => wrap(() => store.setYtCurrent(p.name)));
}

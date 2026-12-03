/**
 * 发布区 · 给人看的文案（状态、可见范围、选项、核对问题、清单字段）。规则本身在主进程的 publish/rules.ts（纯函数，两边共用）。
 * 一律写成函数：模块加载时求值会把界面语言定死。
 */
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId, PublishRoute } from '../../../../shared/creatorHub/platforms';
import { biliStatement, biliZone } from '../../../../main/services/creatorHub/publish/biliZones';
import type { ChecklistField, FieldKey, PubAction, PubIssue, PubKind } from '../../../../main/services/creatorHub/publish/rules';
import type { TargetState } from '../../../../main/services/creatorHub/publish/store';
import { fmtTime, platformName } from '../shared';

export function kindLabel(k: PubKind): string {
  if (k === 'images') return i18nT('图集 / 多图');
  if (k === 'text') return i18nT('纯文本');
  return i18nT('视频');
}

export function stateLabel(s: TargetState): string {
  switch (s) {
    case 'draft': return i18nT('本地草稿');
    case 'scheduled': return i18nT('已排期');
    case 'ready': return i18nT('待准备');
    case 'preparing': return i18nT('准备中');
    case 'handback': return i18nT('等你点发布');
    case 'review': return i18nT('待核对');
    case 'published': return i18nT('已发布');
    case 'drafted': return i18nT('已存平台草稿');
    case 'failed': return i18nT('未完成');
    default: return i18nT('已取消');
  }
}

/** 状态的颜色类（.ch-chip 修饰） */
export function stateTone(s: TargetState): string {
  if (s === 'published' || s === 'drafted') return 'ok';
  if (s === 'handback' || s === 'review') return 'warn';
  if (s === 'failed') return 'bad';
  if (s === 'preparing') return 'run';
  return '';
}

export function visibilityLabel(v: string): string {
  switch (v) {
    case 'public': case 'everyone': return i18nT('公开');
    case 'friends': return i18nT('好友可见');
    case 'private': case 'only_me': case 'self': return i18nT('仅自己可见');
    case 'unlisted': return i18nT('不公开列出');
    case 'premiere': return i18nT('首映');
    default: return v;
  }
}

export function igKindLabel(v: string): string {
  switch (v) {
    case 'reel': return i18nT('Reels 短视频');
    case 'image': return i18nT('单图帖子');
    case 'carousel': return i18nT('轮播（2–10 项）');
    case 'video': return i18nT('动态视频帖子');
    default: return i18nT('快拍 Story');
  }
}

export function fbTargetLabel(v: string): string {
  switch (v) {
    case 'profile': return i18nT('个人动态');
    case 'group': return i18nT('群组');
    case 'story': return i18nT('快拍 Story');
    default: return i18nT('公共主页（Business Suite）');
  }
}

export function replyLabel(v: string): string {
  switch (v) {
    case 'following': return i18nT('你关注的人');
    case 'verified': return i18nT('已认证账号');
    case 'mentioned': return i18nT('仅你提及的人');
    default: return i18nT('所有人');
  }
}

export function ytKindLabel(v: string): string {
  return v === 'short' ? 'Shorts' : i18nT('常规视频');
}

export function routeHint(route: PublishRoute, action: PubAction): string {
  if (action === 'draft') {
    if (route === 'meta' || route === 'youtube') return i18nT('自动放入视频，你在平台上存草稿');
    return i18nT('打开上传页，你填好后点「存草稿」');
  }
  switch (route) {
    case 'publishRun': return i18nT('自动上传并填好标题、正文、话题，你确认后发布');
    case 'meta': return i18nT('自动放入视频，其余照清单填，由你点发布');
    case 'youtube': return i18nT('在外部 Chrome 放入视频，其余照清单填，由你点发布');
    default: return i18nT('打开发布页，照清单逐项复制，由你点发布');
  }
}

export function fieldLabel(k: FieldKey): string {
  switch (k) {
    case 'media': return i18nT('媒体文件');
    case 'title': return i18nT('标题');
    case 'body': return i18nT('正文 / 描述');
    case 'topics': return i18nT('话题');
    case 'mentions': return i18nT('@ 提及（在编辑器里输入 @ 选择）');
    case 'tags': return i18nT('标签');
    case 'cover': return i18nT('封面');
    case 'coverStd': return i18nT('4:3 封面');
    case 'coverWide': return i18nT('16:9 封面');
    case 'thumbnail': return i18nT('自定义缩略图');
    case 'visibility': return i18nT('可见范围');
    case 'allowSave': return i18nT('允许他人保存');
    case 'shortTitle': return i18nT('短标题');
    case 'location': return i18nT('位置');
    case 'allowComment': return i18nT('允许评论');
    case 'allowDuet': return i18nT('允许 Duet');
    case 'allowStitch': return i18nT('允许 Stitch');
    case 'tid': return i18nT('分区');
    case 'copyright': return i18nT('类型');
    case 'source': return i18nT('转载来源');
    case 'statement': return i18nT('创作声明');
    case 'allowDanmaku': return i18nT('允许弹幕');
    case 'biliScheduleAt': return i18nT('平台定时发布');
    case 'igKind': return i18nT('帖子类型');
    case 'shareToFeed': return i18nT('同时分享到主页动态');
    case 'replyPermission': return i18nT('谁可以回复');
    case 'fbTarget': return i18nT('发到');
    case 'groupUrl': return i18nT('群组');
    case 'pageName': return i18nT('公共主页');
    case 'ytKind': return i18nT('视频类型');
    case 'channel': return i18nT('频道');
    case 'playlist': return i18nT('播放列表');
    case 'madeForKids': return i18nT('是否为儿童打造');
    case 'paidPromotion': return i18nT('含付费推广');
    case 'allowEmbedding': return i18nT('允许嵌入');
    case 'notifySubscribers': return i18nT('通知订阅者');
    case 'firstComment': return i18nT('首条评论（发布后贴出）');
    default: return String(k);
  }
}

const onOff = (v: string) => (v === 'true' ? i18nT('开') : i18nT('关'));

/** 清单里一项的展示值（复制的是 copyValue） */
export function fieldText(platform: CreatorPlatformId, f: ChecklistField): string {
  switch (f.key) {
    case 'media': return f.value.split('\n').map((p) => p.split(/[\\/]/).pop()).join(i18nT('、'));
    case 'cover': case 'coverStd': case 'coverWide': case 'thumbnail': return f.value.split(/[\\/]/).pop() || f.value;
    case 'visibility': return visibilityLabel(f.value);
    case 'igKind': return igKindLabel(f.value);
    case 'fbTarget': return fbTargetLabel(f.value);
    case 'replyPermission': return replyLabel(f.value);
    case 'ytKind': return ytKindLabel(f.value);
    case 'copyright': return f.value === 'repost' ? i18nT('转载') : i18nT('自制');
    case 'statement': return biliStatement(f.value).label;
    case 'tid': { const z = biliZone(f.value); return z ? `${z.parent} › ${z.name}` : i18nT('分区号 {n}', { n: f.value }); }
    case 'biliScheduleAt': return fmtTime(Number(f.value));
    case 'madeForKids': return f.value === 'true' ? i18nT('是，为儿童打造') : i18nT('否，不是为儿童打造');
    default:
      if (f.type === 'switch') return onOff(f.value);
      void platform;
      return f.value;
  }
}

/** 复制到剪贴板的内容（文件给路径，选项给平台页面上要点的那个字样） */
export function copyValue(platform: CreatorPlatformId, f: ChecklistField): string {
  if (f.type === 'file' || f.type === 'files' || f.key === 'tid' || f.key === 'statement') return f.key === 'tid' || f.key === 'statement' ? fieldText(platform, f) : f.value;
  return f.type === 'text' ? f.value : fieldText(platform, f);
}

const unitText = (u: unknown): string => (u === 'xweight' ? i18nT('（X 加权计数）') : u === 'rednote' ? i18nT('（权重）') : u === 'utf16' ? i18nT('（UTF-16 单元）') : '');

/** 核对问题的人话 */
export function issueText(platform: CreatorPlatformId, i: PubIssue): string {
  const p = i.params || {};
  switch (i.code) {
    case 'kind_unsupported': return i18nT('{p0} 在这里不能准备「{p1}」', { p0: platformName(platform), p1: kindLabel(p.kind as PubKind) });
    case 'media_missing_video': return i18nT('还没选视频');
    case 'media_one_video': return i18nT('一次只能发一个视频');
    case 'media_missing_images': return i18nT('还没选图片');
    case 'media_images_only': return i18nT('这里的图集只收图片（只有 Instagram 轮播能混入视频）');
    case 'media_bad_type': return i18nT('有不认识的文件格式');
    case 'media_text_only': return i18nT('纯文本不带媒体');
    case 'media_too_many': return i18nT('最多 {max} 个，现在 {n} 个', { max: p.max, n: p.n });
    case 'x_gif_alone': return i18nT('GIF 只能单独发，不能和图片一起');
    case 'ig_kind_media': return i18nT('「{p0}」和所选媒体对不上（单图 1 张、轮播 2–10 项、Reels / 动态视频要一个视频、快拍一个媒体）', { p0: igKindLabel(String(p.kind)) });
    case 'fb_story_media': return i18nT('快拍要一张图或一段视频');
    case 'fb_group_url': return i18nT('填你的群组链接（facebook.com/groups/…）');
    case 'fb_visibility_profile_only': return i18nT('可见范围只对个人动态有效');
    case 'title_required': return i18nT('标题必填');
    case 'title_too_long': return i18nT('标题超出上限：{n} / {max}{p0}', { n: p.n, max: p.max, p0: unitText(p.unit) });
    case 'short_title_cut': return i18nT('短标题超过 {max} 字，会被截断', { max: p.max });
    case 'short_title_short': return i18nT('短标题至少 {min} 个字', { min: p.min });
    case 'body_too_long': return i18nT('正文超出上限：{n} / {max}{p0}', { n: p.n, max: p.max, p0: unitText(p.unit) });
    case 'body_required': return i18nT('正文不能为空');
    case 'topics_too_many': return i18nT('话题 / 标签最多 {max} 个，现在 {n} 个', { max: p.max, n: p.n });
    case 'bili_tags_required': return i18nT('B 站投稿至少要一个标签');
    case 'bili_tag_long': return i18nT('每个标签最多 {max} 个字', { max: p.max });
    case 'bili_tid_required': return i18nT('选一个投稿分区');
    case 'bili_source_required': return i18nT('转载要填来源');
    case 'bili_schedule_range': return i18nT('B 站定时发布要在 2 小时后、15 天内');
    case 'yt_tags_long': return i18nT('标签合计最多 {max} 个字符，现在 {n}', { max: p.max, n: p.n });
    case 'yt_kids_required': return i18nT('要选「是否为儿童打造」（YouTube 必填）');
    case 'yt_premiere_short': return i18nT('Shorts 不能首映');
    case 'mentions_many': return i18nT('@ 提及太多，建议不超过 {max} 个', { max: p.max });
    case 'cover_format': return i18nT('封面只收 JPG / PNG / WebP');
    case 'first_comment_long': return i18nT('首评最多 {max} 字', { max: p.max });
    case 'schedule_past': return i18nT('计划时间已经过了');
    default: return i.code;
  }
}

export function dupText(d: { title: string; state: TargetState; at: number }): string {
  return i18nT('24 小时内已准备过同样的内容（「{p0}」，{p1}，{p2}）', { p0: d.title, p1: stateLabel(d.state), p2: fmtTime(d.at) });
}

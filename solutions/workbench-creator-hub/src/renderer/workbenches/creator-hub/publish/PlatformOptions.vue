<template>
  <div class="po" :data-platform="platform" data-test="pub-options">
    <div class="ch-form">
      <label v-if="lim.title" class="ch-field">
        <span>{{ platform === 'wxchannels' ? $t('标题（同时用作短标题）') : $t('标题') }} <small class="ch-muted">{{ $t('留空 = 用共用标题') }}</small></span>
        <input v-model="opts.title" class="ch-in" :placeholder="content.title" data-test="pub-opt-title" />
        <small class="po-count" :class="{ over: eff.titleCount > lim.title.max }">{{ eff.titleCount }} / {{ lim.title.max }}{{ unitText(lim.title.unit) }}</small>
      </label>
      <label class="ch-field">
        <span>{{ $t('正文 / 描述') }} <small class="ch-muted">{{ $t('留空 = 用共用正文') }}</small></span>
        <textarea v-model="opts.body" class="ch-in" rows="4" :placeholder="content.body" data-test="pub-opt-body"></textarea>
        <small class="po-count" :class="{ over: eff.captionCount > max }">{{ $t('实际发出（含话题与 @）：{n} / {max}', { n: eff.captionCount, max }) }}{{ unitText(lim.body.unit) }}</small>
      </label>

      <div class="ch-row wrap">
        <label v-if="vis.length" class="ch-field po-inline">
          <span>{{ $t('可见范围') }}</span>
          <select v-model="opts.visibility" class="ch-in" data-test="pub-opt-visibility">
            <option v-for="v in vis" :key="v" :value="v">{{ visibilityLabel(v) }}</option>
          </select>
        </label>

        <!-- 抖音 -->
        <label v-if="platform === 'douyin'" class="ch-check"><input v-model="opts.allowSave" type="checkbox" />{{ $t('允许他人保存') }}</label>

        <!-- TikTok -->
        <template v-if="platform === 'tiktok'">
          <label class="ch-check"><input v-model="opts.allowComment" type="checkbox" />{{ $t('允许评论') }}</label>
          <label class="ch-check"><input v-model="opts.allowDuet" type="checkbox" />{{ $t('允许 Duet') }}</label>
          <label class="ch-check"><input v-model="opts.allowStitch" type="checkbox" />{{ $t('允许 Stitch') }}</label>
        </template>

        <!-- X -->
        <template v-if="platform === 'twitter'">
          <label class="ch-check"><input v-model="opts.premium" type="checkbox" data-test="pub-opt-premium" />{{ $t('我是 Premium（长帖 4000）') }}</label>
          <label class="ch-field po-inline">
            <span>{{ $t('谁可以回复') }}</span>
            <select v-model="opts.replyPermission" class="ch-in">
              <option v-for="r in REPLY_PERMISSIONS" :key="r" :value="r">{{ replyLabel(r) }}</option>
            </select>
          </label>
        </template>
      </div>

      <!-- 视频号 -->
      <div v-if="platform === 'wxchannels'" class="ch-row wrap">
        <label class="ch-field po-inline">
          <span>{{ $t('短标题（6–16 字）') }}</span>
          <input v-model="opts.shortTitle" class="ch-in" :placeholder="eff.shortTitle" />
        </label>
        <label class="ch-field po-inline">
          <span>{{ $t('位置') }}</span>
          <input v-model="opts.location" class="ch-in" :placeholder="$t('不填 = 不显示位置')" />
        </label>
      </div>

      <!-- 哔哩哔哩 -->
      <template v-if="platform === 'bilibili' && kind === 'video'">
        <div class="ch-row wrap">
          <label class="ch-field po-inline">
            <span>{{ $t('分区') }}</span>
            <select v-model.number="opts.tid" class="ch-in" data-test="pub-opt-tid">
              <option :value="undefined">{{ $t('请选择') }}</option>
              <optgroup v-for="g in zoneGroups" :key="g.parent" :label="g.parent">
                <option v-for="z in g.zones" :key="z.tid" :value="z.tid">{{ z.name }}</option>
              </optgroup>
            </select>
          </label>
          <div class="ch-seg" role="radiogroup" :aria-label="$t('类型')">
            <button type="button" :class="{ on: opts.copyright !== 'repost' }" @click="opts.copyright = 'original'">{{ $t('自制') }}</button>
            <button type="button" :class="{ on: opts.copyright === 'repost' }" @click="opts.copyright = 'repost'">{{ $t('转载') }}</button>
          </div>
          <label v-if="opts.copyright === 'repost'" class="ch-field po-inline grow">
            <span>{{ $t('转载来源') }}</span>
            <input v-model="opts.source" class="ch-in" :placeholder="$t('原作者 / 原链接')" />
          </label>
        </div>
        <div class="ch-row wrap">
          <label class="ch-field po-inline">
            <span>{{ $t('创作声明') }}</span>
            <select v-model.number="opts.statement" class="ch-in" :disabled="opts.copyright === 'repost'">
              <option v-for="st in statements" :key="st.value" :value="st.value">{{ st.label }}</option>
            </select>
          </label>
          <label class="ch-check"><input v-model="opts.allowDanmaku" type="checkbox" />{{ $t('允许弹幕') }}</label>
          <label class="ch-check"><input v-model="opts.allowComment" type="checkbox" />{{ $t('允许评论') }}</label>
          <label class="ch-field po-inline">
            <span>{{ $t('平台定时发布（2 小时后–15 天内，可不填）') }}</span>
            <input :value="biliAt" type="datetime-local" class="ch-in" @change="setBiliAt(($event.target as HTMLInputElement).value)" />
          </label>
        </div>
        <label class="ch-field">
          <span>{{ $t('标签（每个 ≤20 字，最多 10 个；留空 = 用共用话题）') }}</span>
          <input :value="(opts.tags || []).join(' ')" class="ch-in" :placeholder="content.topics.join(' ')" @change="setTags(($event.target as HTMLInputElement).value)" />
        </label>
      </template>

      <!-- Instagram -->
      <div v-if="platform === 'instagram'" class="ch-row wrap">
        <label class="ch-field po-inline">
          <span>{{ $t('帖子类型') }}</span>
          <select v-model="opts.igKind" class="ch-in" data-test="pub-opt-igkind">
            <option v-for="k in igKinds" :key="k" :value="k">{{ igKindLabel(k) }}</option>
          </select>
        </label>
        <label v-if="(opts.igKind || 'reel') === 'reel' && kind === 'video'" class="ch-check"><input v-model="opts.shareToFeed" type="checkbox" />{{ $t('同时分享到主页动态') }}</label>
      </div>

      <!-- Facebook -->
      <template v-if="platform === 'facebook'">
        <div class="ch-row wrap">
          <label class="ch-field po-inline">
            <span>{{ $t('发到') }}</span>
            <select v-model="opts.fbTarget" class="ch-in" data-test="pub-opt-fbtarget">
              <option v-for="t in FB_TARGETS" :key="t" :value="t">{{ fbTargetLabel(t) }}</option>
            </select>
          </label>
          <label v-if="(opts.fbTarget || 'page') === 'page'" class="ch-field po-inline grow">
            <span>{{ $t('公共主页名称（在 Business Suite 左上角切换到它）') }}</span>
            <input v-model="opts.pageName" class="ch-in" />
          </label>
          <label v-if="opts.fbTarget === 'group'" class="ch-field po-inline grow">
            <span>{{ $t('群组链接') }}</span>
            <input v-model="opts.groupUrl" class="ch-in" placeholder="https://www.facebook.com/groups/…" />
          </label>
        </div>
        <p v-if="(opts.fbTarget || 'page') === 'page'" class="ch-muted">{{ $t('以公共主页身份发帖：在 Business Suite 里选好主页再发，不用切换个人账号。') }}</p>
      </template>

      <!-- YouTube -->
      <template v-if="platform === 'youtube'">
        <div class="ch-row wrap">
          <div class="ch-seg" role="radiogroup" :aria-label="$t('视频类型')">
            <button type="button" :class="{ on: opts.ytKind !== 'short' }" @click="opts.ytKind = 'video'">{{ $t('常规视频') }}</button>
            <button type="button" :class="{ on: opts.ytKind === 'short' }" @click="opts.ytKind = 'short'">Shorts</button>
          </div>
          <label class="ch-field po-inline">
            <span>{{ $t('频道') }}</span>
            <select v-model="opts.channel" class="ch-in" data-test="pub-opt-channel">
              <option value="">{{ ytCurrent ? $t('当前频道（{p0}）', { p0: ytCurrent }) : $t('当前频道') }}</option>
              <option v-for="c in ytChannels" :key="c.name" :value="c.name">{{ c.name }}{{ c.handle ? ` · ${c.handle}` : '' }}</option>
            </select>
          </label>
          <button type="button" class="ch-btn xs ghost" data-test="pub-yt-channels" @click="$emit('read-channels')"><i class="ri-refresh-line"></i>{{ $t('读取我的频道') }}</button>
        </div>
        <div class="ch-row wrap">
          <label class="ch-field po-inline grow">
            <span>{{ $t('播放列表') }}</span>
            <input v-model="opts.playlist" class="ch-in" :placeholder="$t('不加入播放列表可不填')" />
          </label>
          <label class="ch-check"><input v-model="opts.newPlaylist" type="checkbox" :disabled="!opts.playlist" />{{ $t('这是新播放列表（上传时新建）') }}</label>
        </div>
        <div class="ch-row wrap">
          <span class="po-req">{{ $t('是否为儿童打造（必选）') }}</span>
          <label class="ch-check"><input v-model="opts.madeForKids" type="radio" :value="false" data-test="pub-opt-kids-no" />{{ $t('否，不是为儿童打造') }}</label>
          <label class="ch-check"><input v-model="opts.madeForKids" type="radio" :value="true" />{{ $t('是，为儿童打造') }}</label>
        </div>
        <div class="ch-row wrap">
          <label class="ch-check"><input v-model="opts.paidPromotion" type="checkbox" />{{ $t('含付费推广') }}</label>
          <label class="ch-check"><input v-model="opts.allowEmbedding" type="checkbox" />{{ $t('允许嵌入') }}</label>
          <label class="ch-check"><input v-model="opts.notifySubscribers" type="checkbox" />{{ $t('通知订阅者') }}</label>
        </div>
      </template>

      <!-- 首评（IG / X / FB / YT）：AI 起草，发布后由你贴出 -->
      <label v-if="FIRST_COMMENT_PLATFORMS.includes(platform)" class="ch-field">
        <span>
          {{ $t('首条评论（发布后由你贴出，可不填）') }}
          <button type="button" class="ch-btn xs ghost" :disabled="drafting" data-test="pub-first-comment-ai" @click="draftComment">
            <i :class="drafting ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 起草') }}
          </button>
        </span>
        <textarea v-model="opts.firstComment" class="ch-in" rows="2"></textarea>
      </label>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { BILI_STATEMENTS, BILI_ZONES } from '../../../../main/services/creatorHub/publish/biliZones';
import {
  FB_TARGETS, FIRST_COMMENT_PLATFORMS, IG_KINDS, LIMITS, REPLY_PERMISSIONS, VISIBILITY, bodyMax, effective, normalizeTopics,
  type PubContent, type PubKind, type PubOpts,
} from '../../../../main/services/creatorHub/publish/rules';
import type { YtChannel } from '../../../../main/services/creatorHub/publish/store';
import { useHub } from '../console/hubContext';
import { errorMessage, hub } from '../shared';
import { fbTargetLabel, igKindLabel, replyLabel, visibilityLabel } from './labels';
import { cleanOpts, toLocalInput, parseLocal } from './model';

const props = defineProps<{
  platform: CreatorPlatformId;
  kind: PubKind;
  content: PubContent;
  /** 这个平台的选项（直接改这个对象） */
  opts: PubOpts;
  ytChannels: YtChannel[];
  ytCurrent?: string;
}>();
defineEmits<{ 'read-channels': [] }>();

const ctx = useHub();
const lim = computed(() => LIMITS[props.platform]);
const vis = computed(() => VISIBILITY[props.platform] || []);
const eff = computed(() => effective(props.platform, props.content, cleanOpts(props.opts)));
const max = computed(() => bodyMax(props.platform, props.opts));
const igKinds = computed(() => IG_KINDS.filter((k) => (props.kind === 'video' ? ['reel', 'video', 'story'] : ['image', 'carousel', 'story']).includes(k)));
const statements = computed(() => BILI_STATEMENTS.filter((s) => s.value !== -2));
const zoneGroups = computed(() => {
  const m = new Map<string, Array<{ tid: number; name: string }>>();
  for (const z of BILI_ZONES) {
    const list = m.get(z.parent) || [];
    list.push({ tid: z.tid, name: z.name });
    m.set(z.parent, list);
  }
  return [...m.entries()].map(([parent, zones]) => ({ parent, zones }));
});

const unitText = (u: string): string => (u === 'xweight' ? i18nT('（X 加权计数）') : u === 'rednote' ? i18nT('（权重）') : u === 'utf16' ? i18nT('（UTF-16 单元）') : '');

const biliAt = computed(() => (props.opts.biliScheduleAt ? toLocalInput(props.opts.biliScheduleAt) : ''));
function setBiliAt(v: string): void {
  const t = parseLocal(v);
  if (Number.isFinite(t)) props.opts.biliScheduleAt = t;
  else delete props.opts.biliScheduleAt;
}
function setTags(v: string): void {
  const tags = normalizeTopics(v, 10);
  if (tags.length) props.opts.tags = tags;
  else delete props.opts.tags;
}

const drafting = ref(false);
async function draftComment(): Promise<void> {
  drafting.value = true;
  try {
    const r = await hub<{ text: string }>('pub.firstComment', { platform: props.platform, content: props.content, opts: cleanOpts(props.opts) });
    props.opts.firstComment = r.text;
    ctx.toast('info', i18nT('首评草稿已写好：发布后看一遍再由你贴出'));
  } catch (e) {
    ctx.toast('error', errorMessage(e));
  } finally {
    drafting.value = false;
  }
}
</script>

<style scoped>
.po-count { display: block; text-align: right; color: var(--color-text-secondary); font-size: 12px; }
.po-count.over { color: var(--color-danger); font-weight: 600; }
.po-inline { min-width: 160px; }
.po-req { font-size: 13px; font-weight: 600; }
.grow { flex: 1; }
</style>

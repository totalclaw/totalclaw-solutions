<template>
  <article class="pv ch-card" :class="{ bad: errors.length, warn: !errors.length && warns.length }" :data-platform="platform" data-test="pub-preview">
    <header class="pv-head">
      <span class="pv-mark" :style="{ background: color }">{{ mark }}</span>
      <strong>{{ platformName(platform) }}</strong>
      <span class="ch-chip">{{ routeHint(route, action) }}</span>
    </header>
    <div class="pv-media" v-if="content.kind !== 'text' && media.length">
      <video v-if="media[0].type === 'video' && media[0].url" :src="media[0].url" muted preload="metadata"></video>
      <img v-else-if="media[0].url" :src="coverUrl || media[0].url" alt="" />
      <span v-if="media.length > 1" class="pv-more">+{{ media.length - 1 }}</span>
    </div>
    <h4 v-if="eff.title || eff.shortTitle" class="pv-title">{{ platform === 'wxchannels' ? eff.shortTitle : eff.title }}</h4>
    <p class="pv-body">{{ eff.caption || $t('（没有正文）') }}</p>
    <p v-if="eff.tags.length" class="pv-tags"><span v-for="t in eff.tags" :key="t" class="ch-chip">{{ t }}</span></p>
    <p class="pv-counts ch-muted">
      <span v-if="lim.title">{{ $t('标题 {n} / {max}', { n: eff.titleCount, max: lim.title.max }) }}</span>
      <span>{{ $t('正文 {n} / {max}', { n: eff.captionCount, max }) }}</span>
    </p>
    <ul v-if="issues.length || dup" class="pv-issues">
      <li v-for="(i, k) in issues" :key="k" :class="i.level" :data-code="i.code"><i :class="i.level === 'error' ? 'ri-close-circle-line' : 'ri-error-warning-line'"></i>{{ issueText(platform, i) }}</li>
      <li v-if="dup" class="warn" data-code="duplicate"><i class="ri-file-copy-2-line"></i>{{ dupText(dup) }}</li>
    </ul>
    <p v-else class="pv-ok"><i class="ri-checkbox-circle-line"></i>{{ $t('核对通过') }}</p>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { LIMITS, bodyMax, effective, routeFor, type PubAction, type PubContent, type PubIssue, type PubOpts } from '../../../../main/services/creatorHub/publish/rules';
import type { DupInfo } from '../../../../main/services/creatorHub/publish/store';
import { platformName } from '../shared';
import { dupText, issueText, routeHint } from './labels';
import type { MediaInfo } from './model';

const props = defineProps<{
  platform: CreatorPlatformId;
  mark: string;
  color: string;
  content: PubContent;
  opts: PubOpts;
  action: PubAction;
  media: MediaInfo[];
  coverUrl?: string;
  issues: PubIssue[];
  dup?: DupInfo | null;
}>();

const lim = computed(() => LIMITS[props.platform]);
const eff = computed(() => effective(props.platform, props.content, props.opts));
const max = computed(() => bodyMax(props.platform, props.opts));
const route = computed(() => routeFor(props.platform, props.content.kind, props.opts, props.action));
const errors = computed(() => props.issues.filter((i) => i.level === 'error'));
const warns = computed(() => props.issues.filter((i) => i.level === 'warn'));
</script>

<style scoped>
.pv { display: flex; flex-direction: column; gap: 6px; border-left: 3px solid var(--color-success); }
.pv.warn { border-left-color: var(--color-warning); }
.pv.bad { border-left-color: var(--color-danger); }
.pv-head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.pv-mark { width: 22px; height: 22px; border-radius: var(--radius-4); color: #fff; font-size: 12px; display: inline-flex; align-items: center; justify-content: center; }
.pv-media { position: relative; max-height: 180px; overflow: hidden; border-radius: var(--radius-5); background: var(--color-bg-hover); }
.pv-media video, .pv-media img { width: 100%; max-height: 180px; object-fit: contain; display: block; }
.pv-more { position: absolute; right: 6px; bottom: 6px; background: rgba(0, 0, 0, 0.55); color: #fff; border-radius: var(--radius-pill); padding: 0 8px; font-size: 12px; }
.pv-title { margin: 0; font-size: 14px; }
.pv-body { margin: 0; white-space: pre-wrap; word-break: break-word; font-size: 13px; max-height: 180px; overflow: auto; }
.pv-tags { display: flex; flex-wrap: wrap; gap: 4px; margin: 0; }
.pv-counts { display: flex; gap: 12px; font-size: 12px; margin: 0; }
.pv-issues { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 4px; font-size: 13px; }
.pv-issues li { display: flex; gap: 6px; align-items: flex-start; }
.pv-issues li.error { color: var(--color-danger); }
.pv-issues li.warn { color: var(--color-warning); }
.pv-ok { margin: 0; color: var(--color-success); font-size: 13px; display: flex; gap: 6px; }
</style>

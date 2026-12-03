<template>
  <div class="ch-form clf" data-test="collect-form">
    <div class="ch-row">
      <div class="ch-field grow">
        <label>{{ $t('任务名称（可不填）') }}</label>
        <input v-model="d.name" class="ch-in" maxlength="60" :placeholder="$t('不填就用前几个关键词')" data-test="collect-name" />
      </div>
    </div>

    <div class="ch-field">
      <label>{{ $t('平台') }}<small class="ch-muted">{{ $t('（读你本人登录的内置浏览器里的公开搜索页）') }}</small></label>
      <div class="clf-platforms">
        <button
          v-for="p in platformChoices"
          :key="p.id"
          type="button"
          class="ch-chip clf-pf"
          :class="{ on: d.platforms.includes(p.id), muted: !p.ok }"
          :disabled="!p.ok"
          :title="p.ok ? '' : $t('没有网页版公开搜索，不能采集')"
          :data-platform="p.id"
          @click="togglePlatform(p.id)"
        >
          <i :class="d.platforms.includes(p.id) ? 'ri-checkbox-line' : p.ok ? 'ri-checkbox-blank-line' : 'ri-forbid-line'"></i>{{ platformName(p.id) }}
        </button>
      </div>
    </div>

    <div class="ch-field">
      <label>{{ $t('关键词') }}<small class="ch-muted">{{ $t('（一行一个，最多 {n} 个）', { n: limits.keywords }) }}</small></label>
      <textarea v-model="d.keywords" class="ch-in clf-kw" rows="4" :placeholder="$t('一行一个关键词，例如：露营装备')" data-test="collect-keywords"></textarea>
      <small :class="keywordCount > limits.keywords ? 'ch-msg bad' : 'ch-muted'">{{ $t('{n} / {m} 个', { n: keywordCount, m: limits.keywords }) }}</small>
    </div>

    <div v-if="d.platforms.includes('twitter')" class="ch-note clf-x" data-test="collect-x-helper">
      <p>{{ $t('X 的搜索算子会原样带上（比如 from:、-排除词、"精确短语"、lang:）；下面的时间 / 类型 / 点赞门槛会自动补成算子，你已经写了的同类算子不重复加。点一下把算子加到最后一行：') }}</p>
      <div class="ch-row">
        <button v-for="op in X_OPS" :key="op.text" type="button" class="ch-btn xs ghost" :title="op.tip" @click="appendOp(op.text)"><code>{{ op.text }}</code></button>
      </div>
    </div>
    <p v-if="d.platforms.includes('instagram')" class="ch-note">
      {{ $t('Instagram 按话题页采集：每个关键词会变成一个 #话题（去掉空格和标点）') }}<template v-if="hashtags.length"> <code v-for="h in hashtags" :key="h" class="clf-tag">#{{ h }}</code></template>
    </p>

    <div class="ch-row clf-opts">
      <div class="ch-field">
        <label>{{ $t('排序') }}</label>
        <div class="ch-seg">
          <button v-for="s in SORTS" :key="s" type="button" :class="{ on: d.sort === s }" :data-sort="s" @click="d.sort = s">{{ sortLabel(s) }}</button>
        </div>
      </div>
      <div class="ch-field">
        <label>{{ $t('发布时间') }}</label>
        <div class="ch-seg">
          <button v-for="p in PERIODS" :key="p" type="button" :class="{ on: d.period === p }" :data-period="p" @click="d.period = p">{{ periodLabel(p) }}</button>
        </div>
      </div>
      <div class="ch-field">
        <label>{{ $t('类型') }}</label>
        <div class="ch-seg">
          <button v-for="k in KINDS" :key="k" type="button" :class="{ on: d.kind === k }" :data-kind="k" @click="d.kind = k">{{ kindLabel(k) }}</button>
        </div>
      </div>
      <div v-if="d.platforms.includes('youtube')" class="ch-field">
        <label>{{ $t('YouTube 时长') }}</label>
        <select v-model="d.ytDuration" class="ch-in">
          <option v-for="x in DURATIONS" :key="x" :value="x">{{ durationLabel(x) }}</option>
        </select>
      </div>
    </div>
    <div class="ch-row clf-opts">
      <div class="ch-field">
        <label>{{ $t('点赞至少') }}</label>
        <input v-model.number="d.minLikes" type="number" min="0" class="ch-in clf-num" data-test="collect-minlikes" />
      </div>
      <div class="ch-field">
        <label>{{ $t('每个词往下读几屏') }}</label>
        <input v-model.number="d.screens" type="number" min="1" :max="limits.screens" class="ch-in clf-num" data-test="collect-screens" />
      </div>
      <div class="ch-field">
        <label>{{ $t('每个词每个平台最多收几条') }}</label>
        <input v-model.number="d.perKeyword" type="number" min="1" :max="limits.perKeyword" class="ch-in clf-num" data-test="collect-per" />
      </div>
      <label class="ch-check" :title="$t('因限速、冷却、夜间休眠或应用重启停下的，开着应用时到点自动接着采')"><input v-model="d.autoResume" type="checkbox" />{{ $t('停下后自动接着采') }}</label>
    </div>

    <ul v-if="platformNotes.length" class="ch-list clf-notes" data-test="collect-cap-notes">
      <li v-for="n in platformNotes" :key="n.id"><span class="ch-chip">{{ platformName(n.id) }}</span>{{ n.notes.join(' · ') }}</li>
    </ul>

    <div v-if="previewPlatform" class="clf-preview">
      <span class="ch-muted">{{ $t('第一个词在') }}</span>
      <select v-model="previewPlatform" class="ch-in clf-pv">
        <option v-for="p in d.platforms" :key="p" :value="p">{{ platformName(p) }}</option>
      </select>
      <span class="ch-muted">{{ $t('会打开：') }}</span>
      <code class="ellipsis grow" :title="previewUrl">{{ previewUrl || $t('（这个平台不支持当前类型，会跳过）') }}</code>
    </div>

    <p v-if="msg" class="ch-msg bad">{{ msg }}</p>
    <div class="ch-row">
      <button type="button" class="ch-btn pri" :disabled="saving || disabled" data-test="collect-save" @click="save"><i class="ri-save-3-line"></i>{{ job ? $t('保存修改') : $t('保存任务') }}</button>
      <span v-if="job" class="ch-muted">{{ $t('改了筛选会重新采，已采到的结果保留并去重') }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import { inScope, useHub } from '../console/hubContext';
import { errorMessage, hub as call, platformName } from '../shared';
import { COLLECT_PLATFORMS } from '../console/pages';
import {
  capNotes, durationLabel, kindLabel, periodLabel, sortLabel,
  type CollectJob, type CollectKind, type CollectPeriod, type CollectSort, type FilterCaps, type YtDuration,
} from './labels';

const props = defineProps<{
  job: CollectJob | null;
  caps: Partial<Record<string, FilterCaps>>;
  limits: { keywords: number; perKeyword: number; screens: number };
  disabled?: boolean;
}>();
const emit = defineEmits<{ (e: 'saved', job: CollectJob): void }>();

const hub = useHub();
const SORTS: CollectSort[] = ['default', 'latest', 'likes'];
const PERIODS: CollectPeriod[] = ['any', 'day', 'week', 'halfyear'];
const KINDS: CollectKind[] = ['any', 'video', 'images'];
const DURATIONS: YtDuration[] = ['any', 'short', 'medium', 'long'];
/** X 搜索算子（原样加进搜索词） */
const X_OPS = [
  { text: 'from:', tip: i18nT('只看某个账号发的，后面接用户名') },
  { text: '-', tip: i18nT('排除含这个词的，后面接词') },
  { text: '""', tip: i18nT('精确短语，把词写在引号里') },
  { text: 'lang:zh', tip: i18nT('只看中文') },
  { text: 'lang:en', tip: i18nT('只看英文') },
  { text: 'min_retweets:', tip: i18nT('转发至少多少') },
  { text: 'filter:links', tip: i18nT('只看带链接的') },
  { text: '#', tip: i18nT('话题标签') },
];

interface Draft {
  name: string;
  platforms: CreatorPlatformId[];
  keywords: string;
  sort: CollectSort;
  period: CollectPeriod;
  kind: CollectKind;
  minLikes: number;
  screens: number;
  perKeyword: number;
  ytDuration: YtDuration;
  autoResume: boolean;
}

function fromJob(j: CollectJob | null): Draft {
  if (j) {
    return {
      name: j.name, platforms: [...j.platforms], keywords: j.keywords.join('\n'), sort: j.sort, period: j.period, kind: j.kind, minLikes: j.minLikes,
      screens: j.screens, perKeyword: j.perKeyword, ytDuration: j.ytDuration, autoResume: j.autoResume,
    };
  }
  const scope = hub.platform.value;
  const first = scope !== 'all' && COLLECT_PLATFORMS.includes(scope) ? [scope] : [];
  return { name: '', platforms: first, keywords: '', sort: 'default', period: 'any', kind: 'any', minLikes: 0, screens: 3, perKeyword: 30, ytDuration: 'any', autoResume: true };
}

const d = reactive<Draft>(fromJob(props.job));
watch(() => props.job?.id, () => { Object.assign(d, fromJob(props.job)); msg.value = ''; });

const platformChoices = computed(() => (hub.boot.value?.platforms || [])
  .filter((p) => inScope(hub.platform.value, p.id))
  .map((p) => ({ id: p.id, ok: !!props.caps[p.id] && COLLECT_PLATFORMS.includes(p.id) })));

function togglePlatform(id: CreatorPlatformId): void {
  d.platforms = d.platforms.includes(id) ? d.platforms.filter((x) => x !== id) : [...d.platforms, id];
}

const keywordList = computed(() => [...new Set(d.keywords.split(/[\n,，;；]+/).map((x) => x.trim()).filter(Boolean))]);
const keywordCount = computed(() => keywordList.value.length);
const hashtags = computed(() => keywordList.value.slice(0, 5).map((k) => k.normalize('NFKC').replace(/^[#＃]+/, '').replace(/[\s#＃.,，。!！?？:：;；'"“”‘’()（）[\]【】/\\|@&*+=~`^%$<>{}-]+/g, '')).filter(Boolean));

function appendOp(op: string): void {
  const lines = d.keywords.split('\n');
  const last = lines.length - 1;
  lines[last] = `${lines[last].trimEnd()}${lines[last].trim() ? ' ' : ''}${op}`;
  d.keywords = lines.join('\n');
}

const platformNotes = computed(() => d.platforms
  .map((id) => ({ id, notes: props.caps[id] ? capNotes(props.caps[id]!, { sort: d.sort, period: d.period, kind: d.kind, minLikes: Number(d.minLikes) || 0 }) : [] }))
  .filter((x) => x.notes.length));

// ── 地址预览 ──
const previewPlatform = ref<CreatorPlatformId | ''>('');
const previewUrl = ref('');
watch(() => d.platforms.slice(), (ps) => {
  if (!ps.includes(previewPlatform.value as CreatorPlatformId)) previewPlatform.value = ps[0] || '';
}, { immediate: true });
let pvTimer: ReturnType<typeof setTimeout> | null = null;
watch(() => [previewPlatform.value, keywordList.value[0], d.sort, d.period, d.kind, d.minLikes, d.ytDuration], () => {
  if (pvTimer) clearTimeout(pvTimer);
  pvTimer = setTimeout(async () => {
    if (!previewPlatform.value || !keywordList.value[0]) { previewUrl.value = ''; return; }
    try {
      const r = await call<{ url: string }>('collect.preview', { platform: previewPlatform.value, keyword: keywordList.value[0], sort: d.sort, period: d.period, kind: d.kind, minLikes: d.minLikes, ytDuration: d.ytDuration });
      previewUrl.value = r.url;
    } catch {
      previewUrl.value = '';
    }
  }, 300);
}, { immediate: true });

const saving = ref(false);
const msg = ref('');
async function save(): Promise<void> {
  saving.value = true;
  msg.value = '';
  try {
    const job = await call<CollectJob>('collect.job.save', {
      id: props.job?.id, name: d.name, platforms: d.platforms, keywords: keywordList.value, sort: d.sort, period: d.period, kind: d.kind,
      minLikes: Number(d.minLikes) || 0, screens: Number(d.screens) || 3, perKeyword: Number(d.perKeyword) || 30, ytDuration: d.ytDuration, autoResume: d.autoResume,
    });
    emit('saved', job);
  } catch (e) {
    msg.value = errorMessage(e);
  } finally {
    saving.value = false;
  }
}
</script>

<style scoped>
.clf { display: flex; flex-direction: column; gap: 10px; }
.clf-platforms { display: flex; flex-wrap: wrap; gap: 6px; }
.clf-pf { cursor: pointer; border: 1px solid var(--color-border); background: var(--color-bg-card); }
.clf-pf.on { border-color: var(--color-brand); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 8%, var(--color-bg-card)); }
.clf-pf:disabled { cursor: not-allowed; }
.clf-kw { font-family: inherit; min-height: 84px; }
.clf-num { width: 110px; }
.clf-opts { align-items: flex-end; flex-wrap: wrap; }
.clf-x p { margin: 0 0 6px; }
.clf-tag { margin-inline-start: 6px; }
.clf-notes li { display: flex; gap: 6px; align-items: baseline; font-size: 12.5px; }
.clf-preview { display: flex; align-items: center; gap: 6px; font-size: 12.5px; min-width: 0; }
.clf-pv { width: auto; }
.clf-preview code { min-width: 0; }
</style>

<template>
  <div class="ch-card ri-editor" data-test="ch-rule-editor">
    <h3><i class="ri-robot-2-line"></i>{{ form.id ? $t('编辑规则') : $t('新建规则') }}</h3>
    <div class="ch-form">
      <div class="ch-form inline">
        <label class="ch-field"><span>{{ $t('规则名') }}</span><input v-model="form.name" class="ch-in" maxlength="40" :placeholder="$t('例如：问价格的评论')" data-test="ch-rule-name" /></label>
        <label class="ch-field"><span>{{ $t('处理对象') }}</span>
          <select v-model="form.source" class="ch-in" data-test="ch-rule-source">
            <option value="comments">{{ $t('本账号作品下的评论') }}</option>
            <option value="dm">{{ $t('你本人收到的私信') }}</option>
          </select>
        </label>
        <label class="ch-field"><span>{{ $t('平台') }}</span>
          <select v-model="form.platform" class="ch-in" data-test="ch-rule-platform">
            <option v-for="p in platformOptions" :key="p" :value="p">{{ platformName(p) }}</option>
          </select>
        </label>
        <label class="ch-check"><input v-model="form.enabled" type="checkbox" />{{ $t('启用') }}</label>
      </div>

      <fieldset v-if="form.source === 'comments'" class="ri-set">
        <legend>{{ $t('范围') }}</legend>
        <div class="ch-form inline">
          <label class="ch-check"><input v-model="form.scope" type="radio" value="recent" />{{ $t('近期作品') }}</label>
          <label v-if="form.scope === 'recent'" class="ch-field"><span>{{ $t('最近几条（0 = 不限）') }}</span><input v-model.number="form.recentWorks" type="number" min="0" max="50" class="ch-in tiny" /></label>
          <label class="ch-check"><input v-model="form.scope" type="radio" value="works" />{{ $t('指定作品') }}</label>
          <label class="ch-field"><span>{{ $t('层级') }}</span>
            <select v-model="form.level" class="ch-in">
              <option value="all">{{ $t('主评和楼中楼') }}</option>
              <option value="top">{{ $t('只回主评') }}</option>
              <option value="reply">{{ $t('只回楼中楼') }}</option>
            </select>
          </label>
        </div>
        <div v-if="form.scope === 'works'" class="ri-works">
          <label v-for="w in ownWorks" :key="w.id" class="ch-check"><input v-model="form.works" type="checkbox" :value="w.id" />{{ w.title.slice(0, 40) }}</label>
          <p v-if="!ownWorks.length" class="ch-muted">{{ $t('还没读过这个平台的本账号作品：先在「本账号作品」里读取') }}</p>
        </div>
      </fieldset>

      <fieldset class="ri-set">
        <legend>{{ $t('匹配') }}</legend>
        <div class="ch-seg">
          <button v-for="m in matchModes" :key="m.id" type="button" :class="{ on: form.match === m.id }" @click="form.match = m.id">{{ m.label }}</button>
        </div>
        <div class="ch-cols">
          <label class="ch-field"><span>{{ form.match === 'regex' ? $t('正则（每行一条，命中任一条即可）') : $t('关键词（每行一个；不填 = 都匹配）') }}</span>
            <textarea v-model="form.includeText" class="ch-in" rows="3" data-test="ch-rule-include"></textarea>
          </label>
          <label class="ch-field"><span>{{ $t('排除词（出现任一个就不处理）') }}</span>
            <textarea v-model="form.excludeText" class="ch-in" rows="3"></textarea>
          </label>
        </div>
        <div class="ch-form inline">
          <label class="ch-field"><span>{{ $t('至少几个字') }}</span><input v-model.number="form.minLength" type="number" min="0" max="200" class="ch-in tiny" /></label>
          <label class="ch-field"><span>{{ $t('只处理多少小时内的（0 = 不限）') }}</span><input v-model.number="form.maxAgeHours" type="number" min="0" max="2160" class="ch-in tiny" /></label>
          <label v-if="form.source === 'dm'" class="ch-field"><span>{{ $t('同一会话冷却（分钟）') }}</span><input v-model.number="form.cooldownMin" type="number" min="0" max="10080" class="ch-in tiny" /></label>
        </div>
        <p v-if="form.match === 'regex'" class="ch-muted">{{ $t('正则不区分大小写；不能用反向引用和「量词套量词」，保存前会实测，可能卡住的写法会被拒绝。') }}</p>
      </fieldset>

      <fieldset class="ri-set">
        <legend>{{ $t('回复文案') }}</legend>
        <label class="ch-field"><span>{{ $t('文案方式') }}</span>
          <select v-model="form.textMode" class="ch-in" data-test="ch-rule-mode">
            <option value="template">{{ $t('仅模板') }}</option>
            <option value="ai_fallback">{{ $t('AI 优先，失败或没过检查用模板') }}</option>
            <option value="ai_draft">{{ $t('仅 AI，失败留空交给你写') }}</option>
            <option value="ai_skip">{{ $t('仅 AI，失败就跳过') }}</option>
          </select>
        </label>
        <label v-if="form.textMode === 'template' || form.textMode === 'ai_fallback'" class="ch-field"><span>{{ $t('模板（每行一条，按评论固定挑一条；可用 {p0} 代表对方昵称、{p1} 代表作品标题）', { p0: '{author}', p1: '{work}' }) }}</span>
          <textarea v-model="form.templatesText" class="ch-in" rows="3" data-test="ch-rule-templates"></textarea>
        </label>
        <div v-if="form.textMode !== 'template'" class="ch-form inline">
          <label class="ch-field"><span>{{ $t('人设') }}</span>
            <select v-model="form.personaId" class="ch-in">
              <option v-for="p in personas" :key="p.id" :value="p.id">{{ p.name }}</option>
              <option value="custom">{{ $t('自定义一句话…') }}</option>
            </select>
          </label>
          <label v-if="form.personaId === 'custom'" class="ch-field grow"><span>{{ $t('语气要求') }}</span><input v-model="form.personaText" class="ch-in" maxlength="200" /></label>
          <label class="ch-field"><span>{{ $t('字数上限（0 = 按人设）') }}</span><input v-model.number="form.maxChars" type="number" min="0" max="300" class="ch-in tiny" /></label>
          <label v-if="modelOptions.length > 1" class="ch-field"><span>{{ $t('模型') }}</span>
            <select v-model="form.model" class="ch-in">
              <option value="">{{ $t('默认（{p0}）', { p0: defaultModelLabel }) }}</option>
              <option v-for="m in modelOptions" :key="m.value" :value="m.value">{{ m.label }}</option>
            </select>
          </label>
        </div>
      </fieldset>

      <p v-if="error" class="ch-msg bad" role="alert" data-test="ch-rule-error">{{ error }}</p>
      <div class="ch-row">
        <button type="button" class="ch-btn pri" :disabled="busy" data-test="ch-rule-save" @click="save()"><i class="ri-save-line"></i>{{ $t('保存规则') }}</button>
        <button type="button" class="ch-btn" :disabled="busy" data-test="ch-rule-preview" @click="preview(false)"><i class="ri-eye-line"></i>{{ $t('试跑：只看匹配') }}</button>
        <button type="button" class="ch-btn" :disabled="busy" @click="preview(true)"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-flask-line'"></i>{{ $t('试跑：连文案一起看') }}</button>
        <button type="button" class="ch-btn ghost" @click="emit('cancel')">{{ $t('取消') }}</button>
      </div>
      <p class="ch-muted">{{ $t('规则只起草回复，进审核队列等你确认；确认后由你在平台上亲自发出。试跑不保存、不起草、不发送。') }}</p>
    </div>

    <div v-if="rows" class="ch-sub" data-test="ch-rule-preview-rows">
      <h4 class="ch-h4">{{ $t('试跑结果：看了 {p0} 条，命中 {p1} 条', { p0: rows.length, p1: rows.filter((r) => r.matched).length }) }}</h4>
      <div class="ch-table-wrap">
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('结果') }}</th><th>{{ form.source === 'dm' ? $t('会话') : $t('作者') }}</th><th>{{ $t('原文') }}</th><th>{{ $t('起草') }}</th></tr></thead>
          <tbody>
            <tr v-for="r in rows" :key="r.id">
              <td><span class="ch-chip" :class="r.matched ? 'drafted' : ''">{{ r.matched ? $t('命中') : r.reason }}</span></td>
              <td>{{ r.author }}</td>
              <td class="title">{{ r.text }}</td>
              <td class="title">
                <template v-if="r.outcome === 'skip'">{{ $t('跳过（不起草）') }}</template>
                <template v-else-if="r.outcome === 'manual'">{{ $t('留空，交给你写') }}<small v-if="r.note"> · {{ r.note }}</small></template>
                <template v-else-if="r.draft">{{ r.draft }} <small>{{ r.origin === 'template' ? $t('模板') : 'AI' }}</small></template>
                <span v-for="i in r.issues || []" :key="i" class="ch-chip failed">{{ issueText(i) }}</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!rows.length" class="ch-empty">{{ form.source === 'dm' ? $t('没有可以试跑的私信：先在「私信」里读一次收件箱') : $t('没有待处理的评论可以试跑：先在「评论监控」里读取') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 规则编辑（Q01 / Q03 / Q04 / Q05 / Q12）：范围、匹配（任意词 / 全部词 / 安全正则）、排除、层级、字数、时效、文案方式、人设、模型；
 * 试跑预览不落库不发送。
 */
import { computed, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { PlatformWorks } from '../../../../shared/creatorHub/types';
import type { PersonaPreset, PreviewRow, ReplyRule, RuleMatchMode } from '../../../../shared/creatorHub/interact/types';
import { useHub } from '../console/hubContext';
import { errorMessage, hub as call, platformName } from '../shared';
import { issueText } from './api';

const props = defineProps<{
  rule?: ReplyRule | null;
  personas: PersonaPreset[];
  supported: { comments: readonly string[]; dm: readonly string[] };
  modelOptions: Array<{ value: string; label: string }>;
  defaultModelLabel: string;
  defaultPlatform?: string;
}>();
const emit = defineEmits<{ (e: 'saved', rule: ReplyRule): void; (e: 'cancel'): void }>();
const hub = useHub();

const r = props.rule;
const form = reactive({
  id: r?.id || '',
  name: r?.name || '',
  source: (r?.source || 'comments') as 'comments' | 'dm',
  platform: (r?.platform || props.defaultPlatform || props.supported.comments[0] || 'douyin') as string,
  enabled: r ? r.enabled : true,
  scope: (r?.scope || 'recent') as 'recent' | 'works',
  recentWorks: r ? r.recentWorks : 5,
  works: (r?.works || []).map((w) => w.id),
  match: (r?.match || 'any') as RuleMatchMode,
  includeText: (r?.include || []).join('\n'),
  excludeText: (r?.exclude || []).join('\n'),
  level: r?.level || 'all',
  minLength: r?.minLength || 0,
  maxAgeHours: r?.maxAgeHours || 0,
  textMode: r?.textMode || 'ai_fallback',
  templatesText: (r?.templates || []).join('\n'),
  personaId: r?.personaId || props.personas[0]?.id || 'natural',
  personaText: r?.personaText || '',
  maxChars: r?.maxChars || 0,
  cooldownMin: r?.source === 'dm' ? r.cooldownMin : 60,
  model: r?.model || '',
});
const busy = ref(false);
const error = ref('');
const rows = ref<PreviewRow[] | null>(null);

const platformOptions = computed(() => (form.source === 'dm' ? props.supported.dm : props.supported.comments));
watch(() => form.source, () => {
  if (!platformOptions.value.includes(form.platform)) form.platform = platformOptions.value[0] || '';
  rows.value = null;
});
watch(() => form.platform, () => { form.works = []; rows.value = null; });
const ownWorks = computed(() => {
  const w = (hub.boot.value?.works as Record<string, PlatformWorks> | undefined)?.[form.platform];
  return w ? w.items.slice(0, 60) : [];
});
const matchModes = computed(() => [
  { id: 'any' as RuleMatchMode, label: i18nT('出现任一个词') },
  { id: 'all' as RuleMatchMode, label: i18nT('全部词都要出现') },
  { id: 'regex' as RuleMatchMode, label: i18nT('正则') },
]);

function lines(s: string): string[] {
  return s.split('\n').map((x) => x.trim()).filter(Boolean);
}
function payload(): Record<string, unknown> {
  return {
    ...(form.id ? { id: form.id } : {}),
    name: form.name,
    platform: form.platform as CreatorPlatformId,
    source: form.source,
    enabled: form.enabled,
    scope: form.scope,
    recentWorks: form.recentWorks,
    works: form.works.map((id) => ({ id })),
    match: form.match,
    include: lines(form.includeText),
    exclude: lines(form.excludeText),
    level: form.level,
    minLength: form.minLength,
    maxAgeHours: form.maxAgeHours,
    textMode: form.textMode,
    templates: lines(form.templatesText),
    personaId: form.personaId,
    personaText: form.personaText,
    maxChars: form.maxChars,
    cooldownMin: form.cooldownMin,
    model: form.model,
    ...(r?.createdAt ? { createdAt: r.createdAt } : {}),
  };
}
async function save(): Promise<void> {
  busy.value = true;
  error.value = '';
  try {
    const saved = await call<ReplyRule>('rules.save', { rule: payload() });
    form.id = saved.id;
    emit('saved', saved);
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
async function preview(withAi: boolean): Promise<void> {
  busy.value = true;
  error.value = '';
  try {
    const res = await call<{ rows: PreviewRow[] }>('rules.preview', { rule: payload(), withAi, limit: 5 });
    rows.value = res.rows;
  } catch (e) {
    error.value = errorMessage(e);
    rows.value = null;
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.ri-editor { display: grid; gap: 12px; }
.ri-set { border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 8px 12px 12px; display: grid; gap: 8px; margin: 0; }
.ri-set legend { font-size: 12.5px; color: var(--color-text-secondary); padding: 0 4px; }
.ri-works { display: flex; flex-wrap: wrap; gap: 6px 16px; max-height: 160px; overflow: auto; }
.grow { flex: 1; min-width: 200px; }
</style>

<template>
  <section class="ch-page" data-test="ch-rules">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm pri" data-test="ch-rule-new" @click="openEditor(null)"><i class="ri-add-line"></i>{{ $t('新建规则') }}</button>
      <button type="button" class="ch-btn sm" :disabled="!!busy || !enabledCount" data-test="ch-rules-run" @click="runAll()">
        <i :class="busy === 'run' ? 'ri-loader-4-line spin' : 'ri-play-line'"></i>{{ $t('按启用的规则起草') }}
      </button>
    </Teleport>

    <p class="ch-note"><i class="ri-shield-check-line"></i>{{ $t('自动评论只做起草：规则匹配到你本账号作品下的评论或你收到的私信，起草回复放进审核队列；你通过后，仍由你复制、打开平台页面亲自发出。不会自动发送、点赞、关注，也不会私信陌生人。') }}</p>

    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n">{{ t.n }}</small></button>
    </nav>

    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status" data-test="ch-rules-msg">{{ message }}</p>

    <ReviewQueue v-if="tab === 'queue'" ref="queueRef" @changed="load()" />

    <template v-else-if="tab === 'rules'">
      <RuleEditor
        v-if="editing !== undefined"
        :key="editing?.id || 'new'"
        :rule="editing"
        :personas="data.personas"
        :supported="data.supported"
        :model-options="models.options"
        :default-model-label="models.defaultLabel"
        :default-platform="scope !== 'all' ? scope : undefined"
        @saved="onSaved"
        @cancel="editing = undefined"
      />
      <ul class="ch-monitors" data-test="ch-rule-list">
        <li v-for="r in rules" :key="r.id" :class="{ paused: !r.enabled }" :data-rule="r.id">
          <header class="ch-row">
            <span class="ch-chip">{{ platformName(r.platform) }}</span>
            <span class="ch-chip">{{ r.source === 'dm' ? $t('私信') : $t('评论') }}</span>
            <strong class="grow">{{ r.name }}</strong>
            <label class="ch-check"><input type="checkbox" :checked="r.enabled" :data-test="`ch-rule-toggle-${r.id}`" @change="toggle(r, ($event.target as HTMLInputElement).checked)" />{{ $t('启用') }}</label>
          </header>
          <p class="ch-pnote">{{ summary(r) }}</p>
          <p v-if="data.runs[r.id]" class="ch-pnote">
            {{ $t('上次 {p0}：命中 {p1}，起草 {p2}，交给你写 {p3}，跳过 {p4}', { p0: fmtTime(data.runs[r.id].at), p1: data.runs[r.id].matched, p2: data.runs[r.id].drafted, p3: data.runs[r.id].manual, p4: data.runs[r.id].skipped }) }}
          </p>
          <div class="ch-row">
            <button type="button" class="ch-btn xs" @click="openEditor(r)"><i class="ri-edit-line"></i>{{ $t('编辑 / 试跑') }}</button>
            <button type="button" class="ch-btn xs" :disabled="!!busy" @click="runOne(r)"><i :class="busy === r.id ? 'ri-loader-4-line spin' : 'ri-play-line'"></i>{{ $t('现在起草') }}</button>
            <button type="button" class="ch-btn xs" @click="copying = copying === r.id ? '' : r.id"><i class="ri-file-copy-line"></i>{{ $t('复制到其他平台') }}</button>
            <button type="button" class="ch-btn xs ghost" @click="remove(r)"><i class="ri-delete-bin-line"></i>{{ $t('删除') }}</button>
          </div>
          <div v-if="copying === r.id" class="ch-sub">
            <div class="ch-row">
              <label v-for="p in copyTargets(r)" :key="p" class="ch-check"><input v-model="copyPick" type="checkbox" :value="p" />{{ platformName(p) }}</label>
            </div>
            <div class="ch-row">
              <button type="button" class="ch-btn xs pri" :disabled="!copyPick.length" data-test="ch-rule-copy" @click="copyRule(r)">{{ $t('复制（复制出的规则默认停用）') }}</button>
            </div>
            <p class="ch-muted">{{ $t('「指定作品」是平台专属的，复制后改成「近期作品」；复制出的规则先停用，检查后再启用。') }}</p>
          </div>
        </li>
      </ul>
      <p v-if="!rules.length && editing === undefined" class="ch-empty">{{ $t('还没有规则：点右上角「新建规则」') }}</p>
    </template>

    <template v-else>
      <div class="ch-grid">
        <article v-for="p in data.personas" :key="p.id" class="ch-card" :data-persona="p.id">
          <h3>{{ p.name }}<small>{{ p.builtin ? $t('预设') : $t('自定义') }}</small></h3>
          <p class="ch-muted">{{ p.description || p.style }}</p>
          <p class="ch-pnote">{{ $t('默认字数上限 {n}', { n: p.maxChars }) }} · {{ langText(p.lang) }}</p>
          <div v-if="!p.builtin" class="ch-row">
            <button type="button" class="ch-btn xs" @click="editPersona(p)">{{ $t('编辑') }}</button>
            <button type="button" class="ch-btn xs ghost" @click="removePersona(p)">{{ $t('删除') }}</button>
          </div>
        </article>
      </div>
      <div class="ch-card">
        <h3><i class="ri-user-voice-line"></i>{{ persona.id ? $t('编辑人设') : $t('新建自定义人设') }}</h3>
        <div class="ch-form">
          <div class="ch-form inline">
            <label class="ch-field"><span>{{ $t('名称') }}</span><input v-model="persona.name" class="ch-in" maxlength="30" data-test="ch-persona-name" /></label>
            <label class="ch-field"><span>{{ $t('一句话说明') }}</span><input v-model="persona.description" class="ch-in" maxlength="80" /></label>
            <label class="ch-field"><span>{{ $t('字数上限') }}</span><input v-model.number="persona.maxChars" type="number" min="15" max="300" class="ch-in tiny" /></label>
            <label class="ch-field"><span>{{ $t('回复语言') }}</span>
              <select v-model="persona.lang" class="ch-in">
                <option value="auto">{{ langText('auto') }}</option>
                <option value="zh">{{ langText('zh') }}</option>
                <option value="en">{{ langText('en') }}</option>
              </select>
            </label>
          </div>
          <label class="ch-field"><span>{{ $t('语气要求（给 AI 看的）') }}</span><textarea v-model="persona.style" class="ch-in" rows="3" maxlength="600" data-test="ch-persona-style" :placeholder="$t('例如：像店长和熟客聊天，热情但不夸张，不用感叹号刷屏')"></textarea></label>
          <div class="ch-row">
            <button type="button" class="ch-btn pri" data-test="ch-persona-save" @click="savePersona()">{{ $t('保存人设') }}</button>
            <button v-if="persona.id" type="button" class="ch-btn ghost" @click="resetPersona()">{{ $t('取消') }}</button>
          </div>
        </div>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 自动评论（Q01–Q12、H05 / H06）：审核队列、规则（编辑 / 试跑 / 复制到其他平台）、回复人设。
 * 规则只起草；队列里通过后仍由你在平台上亲自发出。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { PersonaPreset, ReplyRule, RuleRunStat } from '../../../../shared/creatorHub/interact/types';
import { inScope, useHub } from '../console/hubContext';
import { errorMessage, fmtTime, hub as call, platformName } from '../shared';
import RuleEditor from '../interact/RuleEditor.vue';
import ReviewQueue from '../interact/ReviewQueue.vue';
import '../interact/jobs';

const hub = useHub();
const scope = computed(() => hub.platform.value);
type Tab = 'queue' | 'rules' | 'personas';
const tab = ref<Tab>('queue');
const busy = ref('');
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }
const queueRef = ref<InstanceType<typeof ReviewQueue> | null>(null);

interface RulesData {
  rules: ReplyRule[];
  personas: PersonaPreset[];
  runs: Record<string, RuleRunStat>;
  supported: { comments: string[]; dm: string[] };
  stats: Record<string, number>;
}
const data = reactive<RulesData>({ rules: [], personas: [], runs: {}, supported: { comments: [], dm: [] }, stats: {} });
const models = reactive<{ options: Array<{ value: string; label: string }>; defaultLabel: string }>({ options: [], defaultLabel: '' });
const rules = computed(() => data.rules.filter((r) => inScope(scope.value, r.platform)));
const enabledCount = computed(() => rules.value.filter((r) => r.enabled).length);

async function load(): Promise<void> {
  try {
    const r = await call<RulesData>('rules.list');
    Object.assign(data, r);
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function loadModels(): Promise<void> {
  try {
    const r = await call<{ options: Array<{ value: string; label: string }>; defaultLabel: string }>('rules.models');
    models.options = r.options;
    models.defaultLabel = r.defaultLabel;
  } catch {
    models.options = [];
  }
}

const tabs = computed(() => [
  { id: 'queue' as Tab, label: i18nT('审核队列'), n: (data.stats.pending || 0) + (data.stats.manual || 0) + (data.stats.approved || 0) },
  { id: 'rules' as Tab, label: i18nT('规则'), n: rules.value.length },
  { id: 'personas' as Tab, label: i18nT('回复人设'), n: data.personas.length },
]);

// ── 规则 ──
/** undefined = 没在编辑；null = 新建 */
const editing = ref<ReplyRule | null | undefined>(undefined);
function openEditor(r: ReplyRule | null): void {
  tab.value = 'rules';
  editing.value = r;
}
async function onSaved(r: ReplyRule): Promise<void> {
  editing.value = undefined;
  say(i18nT('规则「{p0}」已保存', { p0: r.name }));
  await load();
  await hub.reload();
}
const MODE_TEXT = (): Record<string, string> => ({
  template: i18nT('仅模板'),
  ai_fallback: i18nT('AI 优先，失败用模板'),
  ai_draft: i18nT('仅 AI，失败留空'),
  ai_skip: i18nT('仅 AI，失败跳过'),
});
function summary(r: ReplyRule): string {
  const parts: string[] = [];
  if (r.source === 'comments') parts.push(r.scope === 'works' ? i18nT('指定 {n} 条作品', { n: r.works.length }) : r.recentWorks ? i18nT('最近 {n} 条作品', { n: r.recentWorks }) : i18nT('全部作品'));
  if (r.include.length) parts.push(r.match === 'regex' ? i18nT('正则 {n} 条', { n: r.include.length }) : `${r.match === 'all' ? i18nT('全部出现') : i18nT('任一出现')}${i18nT('：')}${r.include.slice(0, 4).join(' / ')}`);
  else parts.push(i18nT('不限关键词'));
  if (r.exclude.length) parts.push(i18nT('排除 {n} 个词', { n: r.exclude.length }));
  if (r.level !== 'all') parts.push(r.level === 'top' ? i18nT('只回主评') : i18nT('只回楼中楼'));
  if (r.maxAgeHours) parts.push(i18nT('{n} 小时内', { n: r.maxAgeHours }));
  if (r.source === 'dm' && r.cooldownMin) parts.push(i18nT('同一会话冷却 {n} 分钟', { n: r.cooldownMin }));
  parts.push(MODE_TEXT()[r.textMode] || r.textMode);
  const p = data.personas.find((x) => x.id === r.personaId);
  if (r.textMode !== 'template') parts.push(r.personaId === 'custom' ? i18nT('自定义人设') : p?.name || '');
  if (r.model) parts.push(r.model);
  return parts.filter(Boolean).join(' · ');
}
async function toggle(r: ReplyRule, on: boolean): Promise<void> {
  try { await call('rules.toggle', { id: r.id, enabled: on }); await load(); await hub.reload(); } catch (e) { say(errorMessage(e), true); }
}
async function remove(r: ReplyRule): Promise<void> {
  if (!(await hub.confirm(i18nT('删除规则「{p0}」？已经起草的回复会留在队列里。', { p0: r.name }), { danger: true }))) return;
  try { await call('rules.remove', { id: r.id }); await load(); await hub.reload(); } catch (e) { say(errorMessage(e), true); }
}
const copying = ref('');
const copyPick = ref<string[]>([]);
watch(copying, () => { copyPick.value = []; });
function copyTargets(r: ReplyRule): string[] {
  return (r.source === 'dm' ? data.supported.dm : data.supported.comments).filter((p) => p !== r.platform);
}
async function copyRule(r: ReplyRule): Promise<void> {
  try {
    const out = await call<Array<{ platform: string; ok: boolean; error?: string }>>('rules.copy', { id: r.id, platforms: copyPick.value });
    const ok = out.filter((x) => x.ok).map((x) => platformName(x.platform));
    const bad = out.filter((x) => !x.ok).map((x) => `${platformName(x.platform)}${i18nT('：')}${x.error}`);
    say([ok.length ? i18nT('已复制到 {p0}（先停用）', { p0: ok.join(i18nT('、')) }) : '', ...bad].filter(Boolean).join('\n'), bad.length > 0);
    copying.value = '';
    await load();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function runWith(payload: Record<string, unknown>, key: string): Promise<void> {
  if (busy.value) return;
  busy.value = key;
  try {
    const r = await hub.runTask({ type: 'rules.run', title: i18nT('按规则起草回复'), estimateSec: 40, page: 'rules' }, async (t) => {
      t.stage(i18nT('匹配规则并起草（不发送）'));
      return call<{ matched: number; drafted: number; manual: number; skipped: number }>('rules.run', payload);
    });
    say(i18nT('规则命中 {p0} 条：起草 {p1} 条，交给你写 {p2} 条，跳过 {p3} 条（都未发送）', { p0: r.matched, p1: r.drafted, p2: r.manual, p3: r.skipped }));
    await load();
    await queueRef.value?.load();
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}
function runAll(): Promise<void> {
  return runWith(scope.value !== 'all' ? { platform: scope.value } : {}, 'run');
}
function runOne(r: ReplyRule): Promise<void> {
  return runWith({ id: r.id }, r.id);
}

// ── 人设（Q12） ──
const persona = reactive({ id: '', name: '', description: '', style: '', maxChars: 60, lang: 'auto' as 'auto' | 'zh' | 'en' });
function langText(l: string): string {
  return l === 'zh' ? i18nT('中文') : l === 'en' ? i18nT('英文') : i18nT('跟随原文语言');
}
function editPersona(p: PersonaPreset): void {
  Object.assign(persona, { id: p.id, name: p.name, description: p.description, style: p.style, maxChars: p.maxChars, lang: p.lang });
}
function resetPersona(): void {
  Object.assign(persona, { id: '', name: '', description: '', style: '', maxChars: 60, lang: 'auto' });
}
async function savePersona(): Promise<void> {
  try {
    const p = await call<PersonaPreset>('rules.persona.save', { persona: { ...persona } });
    say(i18nT('人设「{p0}」已保存', { p0: p.name }));
    resetPersona();
    await load();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function removePersona(p: PersonaPreset): Promise<void> {
  if (!(await hub.confirm(i18nT('删除人设「{p0}」？用到它的规则会改回平台默认人设。', { p0: p.name }), { danger: true }))) return;
  try {
    const r = await call<{ rulesReset: number }>('rules.persona.remove', { id: p.id });
    say(i18nT('已删除；{n} 条规则改回了平台默认人设', { n: r.rulesReset }));
    await load();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

onMounted(() => { void load(); void loadModels(); });
</script>

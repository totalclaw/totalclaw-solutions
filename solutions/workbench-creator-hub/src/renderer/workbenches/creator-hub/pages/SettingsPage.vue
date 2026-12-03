<template>
  <section class="ch-page" data-test="ch-settings">
    <div class="ch-cols">
      <!-- Z01 下载设置 -->
      <div class="ch-card" data-test="ch-settings-download">
        <h3><i class="ri-download-2-line"></i>{{ $t('下载') }}</h3>
        <div class="ch-field">
          <span>{{ $t('保存位置') }}</span>
          <div class="ch-row">
            <code class="grow ellipsis" :title="b.downloadDir">{{ b.downloadDir }}</code>
            <button type="button" class="ch-btn sm" @click="pickDir"><i class="ri-folder-open-line"></i>{{ $t('更换') }}</button>
            <button type="button" class="ch-btn sm ghost" @click="openDir">{{ $t('打开') }}</button>
            <button v-if="b.settings.downloadDir" type="button" class="ch-btn sm ghost" @click="save({ downloadDir: '' })">{{ $t('恢复默认') }}</button>
          </div>
        </div>
        <label class="ch-check"><input type="checkbox" :checked="dl.byPlatform" @change="saveDl({ byPlatform: checked($event) })" />{{ $t('按平台建子文件夹') }}</label>
        <label class="ch-field inline"><span>{{ $t('文件名') }}</span>
          <select class="ch-in narrow" :value="dl.naming" @change="saveDl({ naming: value($event) as any })">
            <option value="date-title">{{ $t('日期-标题') }}</option>
            <option value="title">{{ $t('标题') }}</option>
          </select>
        </label>
        <label class="ch-field inline"><span>{{ $t('同名文件') }}</span>
          <select class="ch-in narrow" :value="dl.onExists" @change="saveDl({ onExists: value($event) as any })">
            <option value="rename">{{ $t('自动加序号') }}</option>
            <option value="skip">{{ $t('跳过不下载') }}</option>
          </select>
        </label>
        <label class="ch-check"><input type="checkbox" :checked="dl.saveCover" @change="saveDl({ saveCover: checked($event) })" />{{ $t('页面上能看到封面时，旁边存一份封面图') }}</label>
        <p class="ch-muted">{{ $t('只保存你本人的作品，保存的是页面本身播放的文件；画质以平台页面提供的为准，工作台不去水印、不换清晰度。') }}</p>
      </div>

      <!-- Z02 采集与运行设置 -->
      <div class="ch-card" data-test="ch-settings-run">
        <h3><i class="ri-settings-4-line"></i>{{ $t('采集与运行') }}</h3>
        <label class="ch-field inline"><span>{{ $t('风控场景方案') }}</span>
          <button type="button" class="ch-btn sm" @click="hub.go('risk')">{{ scenarioName }} <i class="ri-arrow-right-s-line"></i></button>
        </label>
        <label class="ch-field inline"><span>{{ $t('读本账号作品时向下读几屏') }}</span>
          <input type="number" min="1" max="8" class="ch-in tiny" :value="b.settings.worksScreens || 3" @change="save({ worksScreens: num($event) })" />
        </label>
        <label class="ch-field inline"><span>{{ $t('登录态巡检') }}</span>
          <select class="ch-in narrow" :value="String(b.settings.patrolHours ?? 12)" @change="save({ patrolHours: num($event) as any })">
            <option value="0">{{ $t('不巡检') }}</option>
            <option value="6">{{ $t('每 6 小时') }}</option>
            <option value="12">{{ $t('每 12 小时') }}</option>
            <option value="24">{{ $t('每天') }}</option>
          </select>
        </label>
        <label class="ch-field inline"><span>{{ $t('发布满几小时仍 0 播放算异常') }}</span>
          <input type="number" min="1" max="168" class="ch-in tiny" :value="b.settings.zeroPlayHours || 24" @change="save({ zeroPlayHours: num($event) })" />
        </label>
        <label class="ch-check"><input type="checkbox" :checked="!!b.settings.background" @change="saveBackground(checked($event))" />{{ $t('应用开着就按计划查看（不必一直开着工作台）') }}</label>
        <label class="ch-check"><input type="checkbox" :checked="!!b.settings.closeTabsAfterRead" @change="save({ closeTabsAfterRead: checked($event) })" />{{ $t('读完的平台标签空闲 5 分钟后自动关闭（登录状态保留）') }}</label>
        <dl class="ch-facts">
          <div><dt>{{ $t('并发') }}</dt><dd>{{ $t('一次只读一个页面，不并发') }}</dd></div>
          <div><dt>{{ $t('同一页面间隔') }}</dt><dd>{{ $t('至少 {n} 秒', { n: b.limits.readGapSec }) }}</dd></div>
          <div><dt>{{ $t('监控每小时上限') }}</dt><dd>{{ b.limits.monitorHourlyCap }}</dd></div>
          <div><dt>{{ $t('监控最小间隔') }}</dt><dd>{{ $t('{n} 小时', { n: b.limits.minIntervalHours }) }}</dd></div>
          <div><dt>{{ $t('浏览器') }}</dt><dd>{{ $t('内置浏览器（YouTube 用外部 Chrome），按 TotalClaw 账号保存登录状态') }}</dd></div>
        </dl>
      </div>
    </div>

    <div class="ch-cols">
      <!-- Z05 配置备份 -->
      <div class="ch-card" data-test="ch-settings-config">
        <h3><i class="ri-save-3-line"></i>{{ $t('配置备份与恢复') }}</h3>
        <p class="ch-muted">{{ $t('导出的 JSON 包含设置、人设组、账号备注与标签、本人主页链接、监控目标；不含登录状态、通知渠道密钥和任何作品 / 评论数据。') }}</p>
        <div class="ch-row">
          <button type="button" class="ch-btn" data-test="ch-config-export" @click="exportConfig"><i class="ri-upload-2-line"></i>{{ $t('导出配置') }}</button>
          <button type="button" class="ch-btn" data-test="ch-config-import" @click="importConfig"><i class="ri-download-2-line"></i>{{ $t('导入配置') }}</button>
        </div>
        <p v-if="configMsg" class="ch-msg" role="status">{{ configMsg }}</p>
      </div>

      <!-- Z04 平台能力 -->
      <div class="ch-card">
        <h3><i class="ri-apps-2-line"></i>{{ $t('平台能力一览') }}</h3>
        <p class="ch-muted">{{ $t('每个平台用哪个浏览器、作品从哪里读、发布走哪条路线、能否采集 / 监控 / 保存。') }}</p>
        <button type="button" class="ch-btn sm" @click="hub.go('accounts', { tab: 'caps' })">{{ $t('查看平台能力') }}</button>
        <h3 class="sub"><i class="ri-stethoscope-line"></i>{{ $t('日志与诊断') }}</h3>
        <button type="button" class="ch-btn sm" @click="hub.go('diagnostics')">{{ $t('打开诊断面板') }}</button>
      </div>
    </div>

    <div class="ch-card">
      <h3><i class="ri-information-line"></i>{{ $t('关于') }}</h3>
      <p class="ch-muted">{{ $t('多平台内容运营工作台 · 应用版本 {v}。只操作你本人登录的账号与页面上能看到的内容；最后的发布、发送都由你点。', { v: b.appVersion || '—' }) }}</p>
    </div>
  </section>
</template>

<script setup lang="ts">
/** 设置（Z01 Z02 Z04 Z05）：下载选项、运行参数、配置导出导入。 */
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { normalizeDownloadOptions, type CreatorHubSettings, type DownloadOptions } from '../../../../shared/creatorHub/types';
import { scenarioOf } from '../../../../shared/creatorHub/risk';
import { useHub } from '../console/hubContext';
import { setBackground } from '../console/scheduler';
import { errorMessage, hub as call } from '../shared';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const dl = computed(() => normalizeDownloadOptions(b.value.settings.downloadOptions));
const configMsg = ref('');
const scenarioName = computed(() => ({ manual: i18nT('只人工恢复'), light: i18nT('轻度'), steady: i18nT('稳妥'), strict: i18nT('严格') } as Record<string, string>)[scenarioOf(b.value.settings.scenario)]);

const checked = (e: Event) => (e.target as HTMLInputElement).checked;
const value = (e: Event) => (e.target as HTMLInputElement).value;
const num = (e: Event) => Number((e.target as HTMLInputElement).value);

async function save(patch: Partial<CreatorHubSettings>): Promise<void> {
  try {
    await call('settings.save', patch);
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
const saveDl = (patch: Partial<DownloadOptions>) => save({ downloadOptions: { ...dl.value, ...patch } });
async function saveBackground(on: boolean): Promise<void> {
  await save({ background: on });
  setBackground(on);
}

async function pickDir(): Promise<void> {
  try {
    const r = await call<{ dir: string; changed: boolean }>('download.pickDir');
    if (r.changed) await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function openDir(): Promise<void> {
  try {
    const r = await call<{ dir: string }>('download.ensureDir');
    await call('file.open', { path: r.dir });
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function exportConfig(): Promise<void> {
  try {
    const r = await call<{ file: string }>('config.export');
    configMsg.value = r.file ? i18nT('已导出：{p0}', { p0: r.file }) : '';
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function importConfig(): Promise<void> {
  if (!(await hub.confirm(i18nT('导入会覆盖当前设置、合并人设组与监控目标（已有的不删）。继续？')))) return;
  try {
    const r = await call<{ cancelled?: boolean; groups?: number; monitors?: number; skipped?: number }>('config.import');
    if (r.cancelled) return;
    configMsg.value = i18nT('已导入：人设组 {a} 个，监控 {b} 个，跳过 {c} 个', { a: r.groups ?? 0, b: r.monitors ?? 0, c: r.skipped ?? 0 });
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
</script>

<style scoped>
.ch-in.narrow { width: auto; min-width: 120px; }
.ch-in.tiny { width: 80px; }
.ch-field.inline { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
h3.sub { margin: 10px 0 0; font-size: 13.5px; display: flex; align-items: center; gap: 6px; }
code { font-size: 12px; background: var(--color-bg-hover, rgba(0, 0, 0, 0.04)); padding: 3px 6px; border-radius: 4px; }
.ch-facts { margin: 6px 0 0; display: grid; gap: 4px; }
.ch-facts div { display: flex; gap: 10px; font-size: 12.5px; }
.ch-facts dt { color: var(--color-text-secondary); min-width: 110px; }
.ch-facts dd { margin: 0; }
</style>

<template>
  <div class="ch-cols ai-mcp" data-test="ai-mcp">
    <section class="ch-card">
      <h3><i class="ri-plug-line"></i>{{ $t('本机只读 MCP 服务') }}
        <span class="ch-chip" :class="st?.enabled ? 'sent' : ''" data-test="ai-mcp-state">{{ st?.enabled ? $t('已启用') : $t('未启用') }}</span>
      </h3>
      <p class="ch-muted">{{ $t('让本机其它 AI 客户端（支持 MCP 的编辑器、桌面助手等）读取这里的账号、任务、指标、风控记录和文案。服务是一个本机脚本，通过标准输入输出通信，不开网络端口。') }}</p>
      <ul class="ai-mcp-rules">
        <li><i class="ri-eye-line"></i>{{ $t('只读：只读这台电脑上的数据文件，不打开平台页面、不发布、不回复、不改任何设置') }}</li>
        <li><i class="ri-shield-keyhole-line"></i>{{ $t('脱敏：不输出评论人、私信对象、评论原文、通知渠道密钥和链接里的参数') }}</li>
        <li><i class="ri-computer-line"></i>{{ $t('只在本机：客户端要在这台电脑上按下面的配置启动它；停用会删掉脚本，配置随即失效') }}</li>
      </ul>
      <p v-if="st?.outdated" class="ch-note warn"><i class="ri-error-warning-line"></i><span>{{ $t('脚本和当前版本不一致，点「启用」会重新写入') }}</span></p>
      <div class="ai-mcp-ops">
        <button v-if="!st?.enabled || st?.outdated" type="button" class="ch-btn pri sm" :disabled="busy" data-test="ai-mcp-enable" @click="enable">
          <i :class="busy ? 'ri-loader-4-line spin' : 'ri-play-circle-line'"></i>{{ $t('启用') }}
        </button>
        <button v-if="st?.enabled" type="button" class="ch-btn sm" :disabled="busy || testing" data-test="ai-mcp-test" @click="test">
          <i :class="testing ? 'ri-loader-4-line spin' : 'ri-pulse-line'"></i>{{ $t('测试') }}
        </button>
        <button v-if="st?.enabled" type="button" class="ch-btn sm ghost" :disabled="busy" @click="reveal"><i class="ri-folder-open-line"></i>{{ $t('打开脚本位置') }}</button>
        <button v-if="st?.enabled" type="button" class="ch-btn sm ghost" :disabled="busy" data-test="ai-mcp-disable" @click="disable"><i class="ri-stop-circle-line"></i>{{ $t('停用') }}</button>
      </div>
      <div v-if="last" class="ai-mcp-test" :class="last.ok ? 'ok' : 'bad'" data-test="ai-mcp-result">
        <p>
          <i :class="last.ok ? 'ri-checkbox-circle-line' : 'ri-close-circle-line'"></i>
          <strong>{{ last.ok ? $t('测试通过') : $t('测试没通过') }}</strong>
          <small class="ch-muted">{{ fmtTime(last.at) }} · {{ $t('{p0} 毫秒', { p0: last.ms }) }}</small>
        </p>
        <p v-if="last.ok" class="ch-muted">{{ $t('服务 {p0} · 协议 {p1} · {p2} 个工具', { p0: last.serverName || '-', p1: last.protocolVersion || '-', p2: last.tools.length }) }}</p>
        <p v-if="last.error" class="ch-msg bad">{{ errorMessage(last.error) }}</p>
      </div>
    </section>

    <section class="ch-card">
      <h3><i class="ri-code-s-slash-line"></i>{{ $t('客户端配置') }}</h3>
      <template v-if="st?.enabled">
        <p class="ch-muted">{{ $t('复制到客户端的 MCP 配置里（多数客户端是 mcpServers 这一段）。命令用的是本应用自带的运行时，不需要另装 Node。') }}</p>
        <pre class="ai-mcp-cfg" data-test="ai-mcp-config">{{ st.config }}</pre>
        <div class="ai-mcp-ops">
          <button type="button" class="ch-btn sm" data-test="ai-mcp-copy" @click="copy(st.config)"><i class="ri-file-copy-line"></i>{{ $t('复制配置') }}</button>
        </div>
        <dl class="ai-mcp-paths">
          <dt>{{ $t('脚本') }}</dt><dd class="ellipsis" :title="st.scriptPath">{{ st.scriptPath }}</dd>
          <dt>{{ $t('数据目录') }}</dt><dd class="ellipsis" :title="st.dataDir">{{ st.dataDir }}</dd>
        </dl>
      </template>
      <p v-else class="ch-empty">{{ $t('启用后这里给出可直接粘贴的配置') }}</p>
      <h4>{{ $t('提供的工具') }}</h4>
      <ul class="ch-list ai-mcp-tools">
        <li v-for="t in toolRows" :key="t.name"><code>{{ t.name }}</code><span class="ch-muted">{{ t.desc }}</span></li>
      </ul>
    </section>
  </div>
</template>

<script setup lang="ts">
/** 本机只读 MCP（Y07）：启用 / 停用（停用删脚本）、可粘贴的配置、测试（真起一次进程列工具）。 */
import { computed, ref } from 'vue';
import { t as i18nT } from '../../../i18n';
import { errorMessage, fmtTime, hub as call } from '../shared';
import { useHub } from '../console/hubContext';
import { copyText } from '../pageIo';
import { ai } from './assistantState';
import type { McpStatus, McpTestResult } from '../../../../main/services/creatorHub/assistant/types';

const hub = useHub();
const busy = ref(false);
const testing = ref(false);
const st = computed(() => ai.mcp);
const last = computed(() => st.value?.lastTest || null);

const toolRows = computed(() => [
  { name: 'list_accounts', desc: i18nT('各平台账号：登录状态、粉丝数、别名与分组、风控级别') },
  { name: 'list_tasks', desc: i18nT('任务队列：可按平台 / 状态筛') },
  { name: 'get_task', desc: i18nT('单个任务：前后操作记录、平台风控状态、规则初判') },
  { name: 'get_metrics', desc: i18nT('粉丝变化、作品数据、评论数量（按天数统计）') },
  { name: 'get_risk_events', desc: i18nT('风控状态与最近事件') },
  { name: 'list_media_transcripts', desc: i18nT('文案提取记录（可按关键词检索）') },
  { name: 'get_media_transcript', desc: i18nT('单条文案：分段、精校稿与分析') },
]);

async function enable(): Promise<void> {
  busy.value = true;
  try {
    ai.mcp = await call<McpStatus>('ai.mcp.enable');
    hub.toast('success', i18nT('已启用，复制配置到客户端即可'));
    await test();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

async function disable(): Promise<void> {
  if (!(await hub.confirm(i18nT('停用后会删掉本机 MCP 脚本，已经配置它的客户端将连不上。确定停用？'), { danger: true }))) return;
  busy.value = true;
  try {
    ai.mcp = await call<McpStatus>('ai.mcp.disable');
    hub.toast('success', i18nT('已停用'));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    busy.value = false;
  }
}

async function test(): Promise<void> {
  testing.value = true;
  try {
    const r = await call<{ result: McpTestResult; status: McpStatus }>('ai.mcp.test');
    ai.mcp = r.status;
    hub.toast(r.result.ok ? 'success' : 'error', r.result.ok ? i18nT('测试通过：{p0} 个工具', { p0: r.result.tools.length }) : (r.result.error ? errorMessage(r.result.error) : i18nT('测试没通过')));
  } catch (e) {
    hub.toast('error', errorMessage(e));
  } finally {
    testing.value = false;
  }
}

async function reveal(): Promise<void> {
  try {
    await call('ai.mcp.reveal');
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}

async function copy(text: string): Promise<void> {
  const ok = await copyText(text);
  hub.toast(ok ? 'success' : 'error', ok ? i18nT('已复制') : i18nT('复制失败'));
}
</script>

<style scoped>
.ai-mcp-rules { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: 12.5px; }
.ai-mcp-rules li { display: flex; gap: 8px; align-items: flex-start; }
.ai-mcp-rules i { color: var(--color-brand); margin-top: 2px; }
.ai-mcp-ops { display: flex; gap: 6px; flex-wrap: wrap; }
.ai-mcp-test { border-radius: var(--radius-4); padding: 8px 10px; display: grid; gap: 4px; background: var(--color-bg-hover); }
.ai-mcp-test p { margin: 0; display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
.ai-mcp-test.ok i { color: var(--color-success); }
.ai-mcp-test.bad i { color: var(--color-danger); }
.ai-mcp-cfg { margin: 0; padding: 10px; border-radius: var(--radius-4); background: var(--color-bg-hover); font-size: 11.5px; line-height: 1.5; overflow-x: auto; white-space: pre; user-select: all; }
.ai-mcp-paths { margin: 0; display: grid; grid-template-columns: auto 1fr; gap: 2px 10px; font-size: 12px; }
.ai-mcp-paths dt { color: var(--color-text-secondary); }
.ai-mcp-paths dd { margin: 0; min-width: 0; }
.ai-mcp h4 { margin: 4px 0 0; font-size: 13px; }
.ai-mcp-tools code { font-size: 12px; }
</style>

<template>
  <div class="ss-note mm-wmn" :class="ready ? 'ok' : 'warn'" data-test="mm-wecom-managed">
    <i :class="org.following ? 'ri-loader-4-line spin' : 'ri-building-2-line'"></i>
    <div class="mm-wmn__body">
      <b>{{ $t('企业微信由企业管理统一配置') }}</b>
      <span data-test="mm-wecom-managed-text">{{ text }}</span>
      <span v-if="ready && !org.companyAdmin" class="ss-muted">{{ $t('要修改请联系企业管理员。') }}</span>
      <span v-if="org.localLeft && !ready" class="ss-muted" data-test="mm-wecom-managed-local">{{ $t('这台电脑上还留着以前在会议里配的企业微信，企业管理配好之前先照用，配好后自动换成企业管理的。') }}</span>
    </div>
    <button v-if="org.companyAdmin && !org.unavailable" type="button" class="ss-btn sm" data-test="mm-wecom-managed-go" @click="openEnterpriseWecom">{{ $t('去企业管理配置') }}</button>
  </div>
</template>

<script setup lang="ts">
/**
 * 2.12.0：企业微信由「企业管理 → 企业微信」统一配置时（用户 2026-12-16「一个人配置全企业受用；下发 key，各电脑自己去企业微信取」），
 * 会议里的企业微信配置 / 通讯录导入都不能改，只显示这一条说明；企业所有者 / 企业管理员有按钮直接去企业管理。
 */
import { computed } from 'vue';
import { t as i18nT } from '../../i18n';
import { openEnterpriseWecom, type MmWecomOrg } from './shared';

const props = defineProps<{ org: MmWecomOrg }>();

const ready = computed(() => !props.org.unavailable && (props.org.configured || props.org.hasWebhook || !!props.org.dirSource));
const text = computed(() => {
  const o = props.org;
  // 2.12.1：在组织里企业微信只在企业管理里配；这台电脑还收不到企业管理的配置时，会议里也不再给填（只说怎么办）
  if (o.unavailable === 'old-app') return i18nT('会议里不再单独配置企业微信。这台电脑的泰途 App 版本太旧，收不到企业管理里的配置：请更新到最新版后重新打开会议。');
  // 2.12.2：快照比官网旧时不叫人更新 App（已经是最新版），企业管理员保存一次企业微信配置就会整份重取
  if (o.unavailable) return i18nT('会议里不再单独配置企业微信。这台电脑还没收到企业管理里的企业微信配置：企业管理员在「企业管理 → 企业微信」保存一次后会自动收到（企业管理里有任何改动也会）。');
  if (o.following) return i18nT('正在取企业管理里的企业微信配置、同步通讯录…');
  if (!ready.value) {
    return o.companyAdmin
      ? i18nT('企业管理里还没有配置企业微信：到「企业管理 → 企业微信」配置自建应用（或导入通讯录表格），配好后全企业的电脑自动用上，不用每台电脑各配一次。')
      : i18nT('企业管理里还没有配置企业微信：请企业管理员到「企业管理 → 企业微信」配置，配好后这台电脑自动用上。');
  }
  const parts: string[] = [];
  if (o.configured) parts.push(i18nT('自建应用已下发到这台电脑：通讯录自动从企业微信同步，通知按人发企业微信卡片。'));
  else if (o.dirSource) parts.push(i18nT('通讯录用企业管理里的名单，名单更新后自动跟上。'));
  if (o.hasWebhook) parts.push(o.configured ? i18nT('也配了群机器人。') : i18nT('通知发进企业管理里配置的企业微信群。'));
  if (o.cardBaseUrl) parts.push(i18nT('卡片跳转到 {p0}。', { p0: o.cardBaseUrl }));
  return parts.join('');
});
</script>

<style scoped>
.mm-wmn { display: flex; align-items: flex-start; gap: 10px; }
.mm-wmn__body { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
.mm-wmn .ss-btn { flex: none; }
</style>

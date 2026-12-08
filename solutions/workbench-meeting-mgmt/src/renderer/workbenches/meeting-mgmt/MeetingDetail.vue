<template>
  <section class="mm-dt" :class="{ 'mm-dt--tabs-stuck': tabsStuck }" :style="stuckStyle" data-test="mm-meeting-detail">
    <p v-if="error && !d" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span><button type="button" class="ss-link" @click="refresh">{{ $t('重试') }}</button></p>
    <p v-else-if="!d" class="ss-note"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载会议…') }}</p>

    <template v-if="d">
      <!-- 顶部：标题 + 状态 + 环节进度（sticky：滚动时一直看得见） -->
      <div ref="headEl" class="mm-dt__sticky" data-test="mm-meeting-steps">
        <div class="mm-dt__titlerow">
          <h3>{{ m.title }}</h3>
          <span class="ss-chip" :class="tone" data-test="mm-meeting-status">{{ statusText }}</span>
          <span class="mm-grow"></span>
          <ol class="mm-steps">
            <li
              v-for="(s, i) in MEETING_STEPS"
              :key="s.key"
              :class="{ done: i < stepIdx || (m.status === 'dispatched' && i === stepIdx), cur: i === stepIdx && m.status !== 'dispatched', bad: i === stepIdx && m.status === 'failed' }"
              :data-test="`mm-step-${s.key}`"
            ><i class="mm-steps__dot"></i>{{ s.label }}</li>
          </ol>
        </div>
        <div v-if="m.status === 'processing'" class="mm-dt__procline">
          <span class="mm-dt__procbar"><i :style="{ width: `${procPct}%` }"></i></span>
          <small>{{ $t('处理中 · {stage} {p}%', { stage: STAGE_LABEL[procStage], p: procPct }) }}</small>
        </div>
      </div>

      <div class="mm-dt__inforow">
        <p class="mm-dt__info">
          <span class="mm-dt__projs" data-test="mm-meeting-projects">
            <template v-if="d.projectName">{{ d.projectName }}</template>
            <span v-else class="ss-muted">{{ $t('未关联项目') }}</span>
            <button v-if="canEditProjects && !projEdit" type="button" class="ss-link sm" data-test="mm-meeting-projects-edit" @click="openProjEdit"><i class="ri-links-line" aria-hidden="true"></i>{{ $t('修改关联') }}</button>
          </span>
          <span>{{ fmtMs(m.time) }}</span>
          <span>{{ $t('主持人 {name}', { name: nameOf(m.hostId) }) }}</span>
          <span>{{ sourceText }}</span>
          <span v-if="m.durationSec">{{ fmtDuration(m.durationSec) }}</span>
        </p>
        <!-- 改会议关联的项目（2.1.0：会议可以不挂项目、也可以关联多个；主持人 / 创建人 / 管理员能改） -->
        <div v-if="projEdit" class="mm-dt__projedit" data-test="mm-meeting-projects-form">
          <span>{{ $t('关联项目（可不选，也可以选多个）') }}</span>
          <div class="mm-dt__projlist">
            <label v-for="p in projOptions" :key="p.id" class="mm-dt__proj" :class="{ on: projPick.includes(p.id) }">
              <input v-model="projPick" type="checkbox" :value="p.id" :data-test="`mm-meeting-project-${p.id}`" />{{ p.name }}
            </label>
            <small v-if="!projOptions.length" class="ss-muted">{{ $t('你还没有进行中的项目') }}</small>
          </div>
          <small class="ss-muted">{{ $t('会议里已经派出的任务各自挂的项目不变；要改任务的项目，去任务详情里改') }}</small>
          <div class="ss-actions">
            <button type="button" class="ss-btn primary sm" :disabled="!!busy" data-test="mm-meeting-projects-save" @click="saveProjects"><i class="ri-check-line"></i>{{ $t('保存') }}</button>
            <button type="button" class="ss-link" @click="projEdit = false">{{ $t('取消') }}</button>
          </div>
        </div>
        <!-- 参会人（2026-12-02 从右栏挪到基本信息这一行）：主持人排第一、带圈；多了收成「+N」 -->
        <div class="mm-dt__people" data-test="mm-meeting-attendees">
          <span class="mm-dt__plabel">{{ $t('参会人 {n}', { n: m.attendeeIds.length }) }}<small v-if="confirmHint"> · {{ confirmHint }}</small></span>
          <span class="mm-avatars" role="list" :aria-label="$t('参会人')">
            <span
              v-for="pid in shownAttendees"
              :key="pid"
              role="listitem"
              class="mm-av sm"
              :class="{ host: pid === m.hostId }"
              :style="{ background: avatarOf(nameOf(pid)).color }"
              :title="pid === m.hostId ? $t('{name}（主持人）', { name: nameOf(pid) }) : nameOf(pid)"
            >{{ avatarOf(nameOf(pid)).text }}</span>
            <span v-if="moreAttendees.length" role="listitem" class="mm-av sm more" :title="moreAttendees.map((x) => nameOf(x)).join(i18nT('、'))" data-test="mm-meeting-attendees-more">+{{ moreAttendees.length }}</span>
          </span>
        </div>
      </div>
      <p v-if="d.projectStatus !== 'active'" class="ss-note warn">
        <i class="ri-lock-line"></i>{{ d.projectStatus === 'archived' ? $t('项目已归档，会议只读') : $t('项目结项中，会议只读') }}
      </p>

      <!-- 当前环节的操作横幅 -->
      <div v-if="banner" class="mm-banner" :class="banner.tone" data-test="mm-meeting-banner">
        <span class="mm-banner__icon"><i :class="banner.icon"></i></span>
        <div class="mm-banner__text">
          <strong>{{ banner.title }}</strong>
          <small v-if="banner.desc">{{ banner.desc }}</small>
        </div>
        <div v-if="banner.actions.length" class="mm-banner__ops">
          <button
            v-for="a in banner.actions"
            :key="a.key"
            type="button"
            class="mm-btn"
            :class="a.kind"
            :disabled="!!busy"
            :data-test="`mm-action-${a.key}`"
            @click="runAction(a.key)"
          ><i v-if="busy === a.key" class="ri-loader-4-line spin"></i>{{ a.label }}</button>
        </div>
      </div>
      <!-- 指认 / 更正发言人：从提示条右侧按钮打开的弹窗（不再内嵌在纪要内容里） -->
      <SpeakerAssignDialog v-if="speakersOpen" :detail="d" @changed="onChildChanged" @close="speakersOpen = false" />
      <p v-if="restoredNote" class="ss-note warn" data-test="mm-reprocess-restored"><i class="ri-history-line"></i>{{ restoredNote }}</p>
      <p v-if="disputeNote" class="ss-note warn" data-test="mm-dispute-note"><i class="ri-user-unfollow-line"></i>{{ disputeNote }}</p>
      <p v-if="proxyNote" class="ss-note warn" data-test="mm-proxy-note">
        <i class="ri-user-shared-2-line"></i><span>{{ proxyNote }}</span>
        <button v-if="tab !== 'confirm'" type="button" class="ss-link" @click="pickTab('confirm')">{{ $t('去处理') }}</button>
      </p>
      <p v-if="busyNote" class="ss-note" role="status" aria-live="polite" data-test="mm-busy-note"><i class="ri-loader-4-line spin"></i>{{ busyNote }}</p>
      <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

      <!-- 内容页签 -->
      <nav ref="tabsEl" class="mm-dt__tabs" role="tablist">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          role="tab"
          :class="{ on: tab === t.key }"
          :aria-selected="tab === t.key"
          :data-test="`mm-dtab-${t.key}`"
          @click="pickTab(t.key)"
        >{{ t.title }}<span v-if="t.extra" class="mm-dt__extra">{{ t.extra }}</span></button>
      </nav>

      <div class="mm-dt__grid">
        <div class="mm-dt__main">
          <!-- 纪要内容 -->
          <template v-if="tab === 'minutes'">
            <UploadPanel
              v-if="m.status === 'pending_upload' || m.status === 'processing' || m.status === 'failed'"
              :detail="d"
              :live="live"
              :now="now"
              :wait-from="waitFrom"
              @changed="onChildChanged"
              @log="tab = 'files'"
              @wait="waitFrom = Date.now()"
            />
            <!-- 纪要内容 = 决议 + 摘要 + 议题（2026-12-02 决议、摘要从右栏挪进来） -->
            <template v-if="m.segments.length || !['pending_upload', 'processing', 'failed'].includes(m.status)">
              <MinutesDraftSide :detail="d" wide @changed="onChildChanged" />
              <MinutesPanel view="topics" :detail="d" @changed="onChildChanged" />
            </template>
          </template>

          <!-- 发言确认 -->
          <template v-else-if="tab === 'confirm'">
            <!-- 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音）——2026-12-02 合并了原「转写原文」页签 -->
            <div class="mm-dt__sub"><b>{{ $t('确认进度') }}</b><span v-if="confirmHint" class="ss-muted">{{ confirmHint }}</span></div>
            <p v-if="!m.confirmations.length" class="mm-dt__empty">{{ $t('转写和发言人识别完成后，这里显示每位发言人的确认状态') }}</p>
            <div v-else class="ss-table-wrap">
              <table class="ss-table" data-test="mm-confirm-table">
                <thead><tr><th>{{ $t('发言人') }}</th><th>{{ $t('部门') }}</th><th class="num">{{ $t('发言段数') }}</th><th>{{ $t('状态') }}</th><th>{{ $t('确认时间') }}</th><th>{{ $t('催办') }}</th></tr></thead>
                <tbody>
                  <tr v-for="c in m.confirmations" :key="c.personId" :data-test="`mm-confirm-${c.personId}`">
                    <td>
                      <span class="mm-person"><span class="mm-av sm" :style="{ background: avatarOf(nameOf(c.personId)).color }">{{ avatarOf(nameOf(c.personId)).text }}</span>{{ nameOf(c.personId) }}</span>
                      <span v-if="d.names[c.personId]?.left" class="ss-chip warn mm-dt__left">{{ $t('已离职') }}</span>
                    </td>
                    <td>{{ d.names[c.personId]?.deptName || '-' }}</td>
                    <td class="num">{{ segCountOf(c.personId) }}</td>
                    <td>
                      <span v-if="c.status === 'confirmed' && c.proxy" class="ss-chip ok" :title="$t('{name} 于 {t} 操作', { name: nameOf(c.proxy.by), t: fmtMs(c.proxy.at) })">{{ c.proxy.mode === 'skip' ? $t('已跳过（离职）') : $t('主持人代确认') }}</span>
                      <span v-else-if="c.status === 'confirmed'" class="ss-chip ok">{{ $t('已确认') }}</span>
                      <span v-else-if="c.returnedAt" class="ss-chip bad" :title="c.returnNote || ''">{{ $t('被退回') }}</span>
                      <span v-else class="ss-chip warn">{{ $t('未确认') }}</span>
                      <small v-if="c.returnedAt && c.returnNote && c.status !== 'confirmed'" class="mm-dt__note">{{ c.returnNote }}</small>
                      <small v-if="c.proxy?.note" class="mm-dt__note">{{ c.proxy.note }}</small>
                      <span v-if="canProxy(c)" class="mm-dt__proxy">
                        <button type="button" class="ss-link" :disabled="!!busy" :data-test="`mm-proxy-confirm-${c.personId}`" @click="proxy(c.personId, 'confirm')">{{ $t('代为确认') }}</button>
                        <button type="button" class="ss-link" :disabled="!!busy" :data-test="`mm-proxy-skip-${c.personId}`" @click="proxy(c.personId, 'skip')">{{ $t('跳过') }}</button>
                      </span>
                    </td>
                    <td>{{ c.confirmedAt ? fmtMs(c.confirmedAt) : '-' }}</td>
                    <td>{{ c.remindedAt ? $t('已催办 {t}', { t: fmtMs(c.remindedAt) }) : '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
            <small v-if="m.confirmations.length" class="ss-muted">{{ $t('超过 {h} 小时未确认，系统自动催办（只提醒，不改状态）；全员确认后自动进入主持人终审。', { h: timeoutHours }) }}</small>
            <div class="mm-dt__sub mm-dt__sub--gap"><b>{{ $t('发言') }}</b></div>
            <p v-if="!m.segments.length" class="mm-dt__empty">{{ $t('还没有转写内容') }}</p>
            <MinutesPanel v-else view="speeches" :detail="d" :anchor="anchor" :anchor-seq="anchorSeq" @changed="onChildChanged" />
          </template>

          <!-- 文件与处理记录 -->
          <template v-else-if="tab === 'files'">
            <div class="mm-dt__sub">
              <b>{{ $t('上传的文件') }}</b>
              <span class="mm-grow"></span>
              <button v-if="d.my.isHost && d.projectStatus === 'active' && (m.status === 'pending_upload' || m.status === 'failed')" type="button" class="ss-btn sm" :disabled="!!busy" @click="runAction('pick')">
                <i :class="busy === 'pick' ? 'ri-loader-4-line spin' : 'ri-upload-2-line'"></i>{{ $t('上传文件') }}
              </button>
              <button v-if="hasAudio" type="button" class="ss-btn sm" :disabled="!!busy" data-test="mm-files-export-audio" @click="exportAudio()">
                <i :class="busy === 'exportAudio' ? 'ri-loader-4-line spin' : 'ri-download-2-line'"></i>{{ $t('导出录音') }}
              </button>
              <button v-if="canReprocess" type="button" class="ss-btn sm" :disabled="!!busy" data-test="mm-reprocess" :title="$t('换了更准的转写模型后，用现在的模型把这场会议重新转写一遍')" @click="runAction('reprocess')">
                <i :class="busy === 'reprocess' ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('用当前模型重新转写') }}
              </button>
            </div>
            <p v-if="!m.files.length" class="mm-dt__empty">{{ $t('还没有上传文件') }}</p>
            <div v-else class="ss-table-wrap">
              <table class="ss-table">
                <thead><tr><th>{{ $t('文件') }}</th><th>{{ $t('类型') }}</th><th class="num">{{ $t('大小') }}</th><th>{{ $t('上传时间') }}</th><th>{{ $t('操作') }}</th></tr></thead>
                <tbody>
                  <tr v-for="f in m.files" :key="f.id">
                    <td>{{ f.name }}</td>
                    <td>{{ FILE_KIND_LABEL[f.kind] || f.kind }}</td>
                    <td class="num">{{ fmtSize(f.size) }}</td>
                    <td>{{ fmtMs(f.uploadedAt) }}</td>
                    <td>
                      <button v-if="f.path" type="button" class="ss-link" :disabled="!!busy" :data-test="`mm-file-export-${f.id}`" @click="exportAudio(f.id)">{{ $t('导出') }}</button>
                      <span v-else class="ss-muted">-</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="mm-dt__sub">
              <b>{{ $t('处理记录') }}</b>
              <span v-if="m.process" class="ss-muted">{{ $t('{stage} · {p}%', { stage: STAGE_LABEL[m.process.stage], p: Math.round(m.process.progress || 0) }) }}<template v-if="m.process.finishedAt"> · {{ $t('完成于 {t}', { t: fmtMs(m.process.finishedAt) }) }}</template></span>
              <span class="mm-grow"></span>
              <button v-if="d.my.isHost && d.projectStatus === 'active' && m.status === 'failed'" type="button" class="ss-btn sm primary" :disabled="!!busy" data-test="mm-files-retry" @click="runAction('retry')">
                <i :class="busy === 'retry' ? 'ri-loader-4-line spin' : 'ri-restart-line'"></i>{{ $t('重试') }}
              </button>
            </div>
            <p v-if="m.process?.error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ errorText(m.process.error, $t('处理失败')) }}</p>
            <p v-if="!m.process?.log?.length" class="mm-dt__empty">{{ $t('还没有处理记录') }}</p>
            <ol v-else class="mm-log">
              <li v-for="(l, i) in m.process.log" :key="i"><time>{{ fmtMs(l.at) }}</time><span>{{ l.text }}</span></li>
            </ol>
          </template>

          <!-- 执行方案 -->
          <PlanPanel v-else-if="tab === 'plan'" :detail="d" :sticky-top="headH + (tabsStuck ? tabsH : 0)" @split="planSplit = $event" @changed="onChildChanged" />

          <!-- 关联任务 -->
          <template v-else-if="tab === 'tasks'">
            <p v-if="!d.tasks.length" class="mm-dt__empty">{{ $t('这场会议还没有派发任务') }}</p>
            <ul v-else class="mm-tasks" data-test="mm-meeting-tasks">
              <li v-for="t in d.tasks" :key="t.id" @click="openLink({ kind: 'task', id: t.id })">
                <div class="mm-tasks__main">
                  <strong>{{ t.title }}</strong>
                  <small>{{ t.deptName }} · {{ t.assigneeName }} · {{ $t('截止 {d}', { d: t.due }) }}</small>
                </div>
                <span class="mm-tasks__bar"><i :class="{ bad: t.overdue }" :style="{ width: `${Math.max(0, Math.min(100, t.percent || 0))}%` }"></i></span>
                <small class="mm-tasks__pct">{{ Math.round(t.percent || 0) }}%</small>
                <span v-if="t.overdue" class="ss-chip bad">{{ $t('逾期 {n} 天', { n: t.overdueDays }) }}</span>
                <span class="ss-chip" :class="taskTone(t)">{{ objectionLabel(t.objection) || TASK_STATUS_LABEL[t.status] }}</span>
                <i class="ri-arrow-right-s-line" aria-hidden="true"></i>
              </li>
            </ul>
          </template>
        </div>

      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 会议详情（原型 02-会议.png 右侧）。
 * 顶部 sticky：标题、状态、「上传—处理—发言确认—终审—定稿—方案—已派发」进度；基本信息行；当前环节的操作横幅。
 * 基本信息行带参会人头像。页签（2026-12-02 重排）：纪要内容（决议 + 摘要 + 议题）/ 发言确认 x/y（确认进度 + 我的 / 全部发言 +
 * 对照转写原文 + 按发言导出录音，原「转写原文」并进来）/ 文件与处理记录 / 执行方案 / 关联任务。
 * 按钮按 meeting.get 返回的 my 和状态显示，越权由主进程再拦一次。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmConfirmation, MmMeeting, MmMeetingStatus, MmProcessStage, MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { useDialog } from '../../composables/useDialog';
import {
  MEETING_SOURCE_LABEL, MEETING_STATUS_LABEL, MEETING_STEPS, TASK_STATUS_LABEL,
  avatarOf, errorMessage, errorText, meetingStepIndex, mm, mmBoot, objectionLabel, onMmEvent, openLink,
} from './shared';
import {
  FILE_KIND_LABEL, MEETING_STATUS_TONE, STAGE_LABEL, fmtDuration, fmtMs, fmtSize, meetingRoleLabel,
  speakerPersonId, type MmMeetingDetail, type MmTone,
} from './meetingUi';
import UploadPanel from './UploadPanel.vue';
import SpeakerAssignDialog from './SpeakerAssignDialog.vue';
import MinutesDraftSide from './MinutesDraftSide.vue';
import MinutesPanel from './MinutesPanel.vue';
import PlanPanel from './PlanPanel.vue';
import { askApproveStale, mmConfirm } from './mmConfirm';

type TabKey = 'minutes' | 'confirm' | 'files' | 'plan' | 'tasks';
type ActionKey = 'pick' | 'retry' | 'confirm' | 'approve' | 'generate' | 'none' | 'goPlan' | 'goTasks' | 'openSpeakers' | 'goConfirm' | 'reprocess' | 'exportAudio' | 'cancel' | 'proxy';

const props = defineProps<{ meetingId: string; focus?: { tab?: string; anchor?: string; seq: number } | null }>();
const emit = defineEmits<{ (e: 'changed'): void; (e: 'role', label: string): void; (e: 'wide', v: boolean): void }>();

const notif = useNotificationStore();
const dialog = useDialog();
const d = ref<MmMeetingDetail | null>(null);
const error = ref('');
const busy = ref<ActionKey | ''>('');
/**
 * 慢动作的进度提示（B-105）：生成执行方案要等大模型拆任务（实测 20 秒上下），原来只有按钮上一个小转圈，
 * 看着像卡住了。超过 2 秒就在横幅下面写明在做什么、已经等了多久。
 */
const SLOW_ACTION_TEXT: Partial<Record<ActionKey, string>> = {
  generate: i18nT('AI 正在按纪要拆解执行方案，通常要半分钟左右'),
  approve: i18nT('正在定稿并通知参会人'),
  pick: i18nT('正在上传文件'),
  reprocess: i18nT('正在准备重新转写'),
  retry: i18nT('正在重新开始处理'),
  exportAudio: i18nT('正在导出录音'),
};
const busySec = ref(0);
let busyTimer: ReturnType<typeof setInterval> | null = null;
watch(busy, (v) => {
  if (busyTimer) clearInterval(busyTimer);
  busyTimer = null;
  busySec.value = 0;
  if (!v) return;
  const start = Date.now();
  busyTimer = setInterval(() => { busySec.value = Math.floor((Date.now() - start) / 1000); }, 1000);
});
const busyNote = computed(() => {
  const text = busy.value ? SLOW_ACTION_TEXT[busy.value] : '';
  return text && busySec.value >= 2 ? i18nT('{text}…已等 {n} 秒', { text, n: busySec.value }) : '';
});
const tab = ref<TabKey>('minutes');
const anchor = ref('');
const anchorSeq = ref(0);
const live = ref<{ stage: MmProcessStage; progress: number; text?: string; at: number } | null>(null);
const now = ref(Date.now());
const waitFrom = ref(0);

/** 只在 d 有值的模板分支和带判空的逻辑里用 */
const m = computed(() => d.value?.meeting as MmMeeting);
const meId = computed(() => mmBoot.value?.me?.person?.id);
/** 改会议关联的项目（2.1.0）：主持人、创建人、管理员；会议只读时不能改 */
const canEditProjects = computed(() => !!d.value && d.value.projectStatus === 'active'
  && (d.value.my.isHost || m.value.createdBy === meId.value || !!mmBoot.value?.me?.isAdmin));
const projEdit = ref(false);
const projPick = ref<string[]>([]);
const projOptions = ref<Array<{ id: string; name: string }>>([]);
async function openProjEdit(): Promise<void> {
  const cur = d.value?.projects ?? [];
  projPick.value = cur.map((p) => p.id);
  projEdit.value = true;
  try {
    const ps = await mm<Array<{ id: string; name: string }>>('project.list', { status: 'active' });
    const list = (ps ?? []).map((p) => ({ id: p.id, name: p.name }));
    // 已经关联着的（哪怕后来结项了）也要列出来，不然一保存就被去掉
    for (const p of cur) if (!list.some((x) => x.id === p.id)) list.unshift({ id: p.id, name: p.name });
    projOptions.value = list;
  } catch (e) {
    notif.error(errorMessage(e));
  }
}
async function saveProjects(): Promise<void> {
  try {
    await mm('meeting.projects.set', { id: m.value.id, projectIds: projPick.value });
    projEdit.value = false;
    notif.success(i18nT('会议关联的项目已保存'));
    await refresh();
  } catch (e) {
    notif.error(errorMessage(e));
  }
}
const timeoutHours = computed(() => mmBoot.value?.settings?.confirmTimeoutHours ?? 24);
const stepIdx = computed(() => meetingStepIndex(m.value.status));
const tone = computed<MmTone>(() => MEETING_STATUS_TONE[m.value.status] || 'muted');
const statusText = computed(() => {
  const st = m.value.status;
  if (st === 'pending_confirm' && d.value?.confirm.total) return i18nT('待确认 {a}/{b}', { a: d.value.confirm.done, b: d.value.confirm.total });
  return MEETING_STATUS_LABEL[st];
});
const procStage = computed<MmProcessStage>(() => live.value?.stage || m.value.process?.stage || 'extract');
const procPct = computed(() => Math.max(0, Math.min(100, Math.round(live.value?.progress ?? m.value.process?.progress ?? 0))));
const myConf = computed(() => m.value.confirmations.find((c) => c.personId === meId.value));
const hasAudio = computed(() => m.value.files.some((f) => (f.kind === 'audio' || f.kind === 'video') && !!f.path));
/** 主持人定稿前可用当前的转写模型重新转写（换了更准的模型后用） */
const canReprocess = computed(() => !!d.value?.my.isHost && d.value.projectStatus === 'active' && ['pending_assign', 'pending_confirm', 'pending_review', 'failed'].includes(m.value.status) && hasAudio.value);
const nameOf = (id: string | undefined) => (id ? d.value?.names[id]?.name || '' : '');
const sourceText = computed(() => {
  const kinds = [...new Set(m.value.files.map((f) => f.kind))].map((k) => FILE_KIND_LABEL[k]).join(' / ');
  return kinds ? `${MEETING_SOURCE_LABEL[m.value.source]} ${kinds}` : MEETING_SOURCE_LABEL[m.value.source];
});
/** 参会人头像最多摆 12 个（主持人排第一），其余收成「+N」 */
const MAX_ATTENDEES = 12;
const orderedAttendees = computed(() => {
  const ids = m.value.attendeeIds;
  return [...ids.filter((x) => x === m.value.hostId), ...ids.filter((x) => x !== m.value.hostId)];
});
const shownAttendees = computed(() => (orderedAttendees.value.length > MAX_ATTENDEES ? orderedAttendees.value.slice(0, MAX_ATTENDEES - 1) : orderedAttendees.value));
const moreAttendees = computed(() => orderedAttendees.value.slice(shownAttendees.value.length));
const confirmHint = computed(() => {
  const c = d.value?.confirm;
  if (!c?.total) return '';
  return c.done >= c.total ? i18nT('均已确认') : i18nT('已确认 {a}/{b}', { a: c.done, b: c.total });
});
/** 已离职、还没确认的发言人：主持人可以代为确认或跳过 */
function canProxy(c: MmConfirmation): boolean {
  return !!d.value?.my.isHost && d.value.projectStatus === 'active' && m.value.status === 'pending_confirm' && c.status === 'pending' && !!d.value.names[c.personId]?.left;
}
const proxyNote = computed(() => {
  const dt = d.value;
  if (!dt?.my.isHost || dt.projectStatus !== 'active' || dt.meeting.status !== 'pending_confirm') return '';
  const gone = dt.meeting.confirmations.filter((c) => c.status === 'pending' && dt.names[c.personId]?.left).map((c) => nameOf(c.personId));
  return gone.length ? i18nT('{names} 已离职，确认不了本人发言：请在「发言确认」里代为确认或跳过', { names: gone.join(i18nT('、')) }) : '';
});
const disputeNote = computed(() => {
  const dt = d.value;
  const n = dt?.disputes || 0;
  if (!n || !dt) return '';
  if (dt.my.isHost) return i18nT('有 {n} 段被发言人标为「不是我」（标黄的段）：改发言人，或核实后点「确认就是本人」；处理完才能终审', { n });
  return i18nT('有 {n} 段被发言人标为「不是我」，等主持人处理', { n });
});
/** 上次重新转写没成功（失败 / 取消 / 应用退出），已经恢复成原来的结果 */
const restoredNote = computed(() => {
  const p = d.value?.meeting.process;
  if (!p?.restoredAt || d.value?.meeting.status === 'processing') return '';
  return i18nT('上次重新转写没有完成（{why}），已保留原来的结果', { why: errorText(p.error, i18nT('未知原因')) });
});
function segCountOf(personId: string): number {
  return m.value.segments.filter((s) => speakerPersonId(m.value, s.speakerLabel) === personId).length;
}
function taskTone(t: MmTaskView): MmTone {
  if (t.objection) return 'warn';
  if (t.status === 'done') return 'ok';
  if (t.status === 'cancelled') return 'muted';
  if (t.status === 'to_accept') return 'brand';
  return 'muted';
}

const tabs = computed(() => {
  if (!d.value) return [];
  const c = d.value.confirm;
  const list: Array<{ key: TabKey; title: string; extra?: string }> = [
    { key: 'minutes', title: i18nT('纪要内容') },
    { key: 'confirm', title: i18nT('发言确认'), extra: c?.total ? `${c.done}/${c.total}` : '' },
    { key: 'files', title: i18nT('文件与处理记录') },
  ];
  if (m.value.plan || (['pending_owner', 'plan_confirm', 'dispatched'] as MmMeetingStatus[]).includes(m.value.status)) list.push({ key: 'plan', title: i18nT('执行方案') });
  if (m.value.status === 'dispatched' || d.value?.tasks.length) list.push({ key: 'tasks', title: i18nT('关联任务'), extra: d.value?.tasks.length ? String(d.value.tasks.length) : '' });
  return list;
});
watch(tabs, (list) => { if (list.length && !list.some((t) => t.key === tab.value)) tab.value = 'minutes'; });

interface Banner { tone: MmTone; icon: string; title: string; desc?: string; actions: Array<{ key: ActionKey; label: string; kind: 'primary' | 'soft' | 'plain' }> }

/** 指认 / 更正发言人弹窗（提示条右侧按钮打开） */
const speakersOpen = ref(false);
/** 主持人在发言确认 / 终审时可以「更正发言人」（声纹认错了整组改） */
const canCorrectSpeakers = computed(() => !!d.value && d.value.my.isHost && d.value.projectStatus === 'active'
  && (d.value.meeting.status === 'pending_confirm' || d.value.meeting.status === 'pending_review'));
/** 指认完进了下一环节、或已经过了能改发言人的环节：弹窗自动关 */
watch(() => d.value?.meeting.status, (now, before) => {
  if (!speakersOpen.value || !before || now === before) return;
  if (before === 'pending_assign' || !(now === 'pending_confirm' || now === 'pending_review')) speakersOpen.value = false;
});
watch(() => props.meetingId, () => { speakersOpen.value = false; });

const banner = computed<Banner | null>(() => {
  const b = stageBanner.value;
  if (!b || !canCorrectSpeakers.value) return b;
  return { ...b, actions: [...b.actions, { key: 'openSpeakers', label: i18nT('更正发言人'), kind: 'plain' }] };
});
const stageBanner = computed<Banner | null>(() => {
  const dt = d.value;
  if (!dt) return null;
  const mt = dt.meeting;
  const my = dt.my;
  const host = nameOf(mt.hostId);
  const readonly = dt.projectStatus !== 'active';
  const act = (key: ActionKey, label: string, kind: 'primary' | 'soft' | 'plain' = 'primary') => (readonly ? [] : [{ key, label, kind }]);
  const wait = (title: string, desc?: string): Banner => ({ tone: 'muted', icon: 'ri-time-line', title, desc, actions: [] });
  switch (mt.status) {
    case 'pending_upload':
      return my.isHost
        ? { tone: 'warn', icon: 'ri-upload-cloud-2-line', title: i18nT('上传会议文件，开始转写和整理'), desc: i18nT('录音、录屏、文字记录都支持；优先上传录音或录屏，能按声纹自动认出发言人'), actions: act('pick', i18nT('选择文件')) }
        : wait(i18nT('等待主持人 {name} 上传会议文件', { name: host }));
    case 'processing': {
      const ahead = dt.queue?.ahead || 0;
      const cancel = my.isHost && dt.can?.cancel ? act('cancel', i18nT('取消处理'), 'plain') : [];
      if (mt.process?.queued || ahead > 0) {
        return { tone: 'muted', icon: 'ri-time-line', title: i18nT('排队中：前面还有 {n} 场会议在处理', { n: Math.max(1, ahead) }), desc: i18nT('同一时间只处理一场会议，轮到了自动开始'), actions: cancel };
      }
      return { tone: 'brand', icon: 'ri-loader-4-line spin', title: i18nT('正在处理：{stage}', { stage: STAGE_LABEL[procStage.value] }), desc: i18nT('完成后自动通知每位发言人确认本人发言'), actions: cancel };
    }
    case 'failed':
      return my.isHost
        ? { tone: 'bad', icon: 'ri-error-warning-line', title: i18nT('处理失败'), desc: errorText(mt.process?.error), actions: act('retry', i18nT('重试')) }
        : { tone: 'bad', icon: 'ri-error-warning-line', title: i18nT('处理失败，等待主持人 {name} 重试', { name: host }), desc: errorText(mt.process?.error), actions: [] };
    case 'pending_assign': {
      const n = mt.speakers.filter((s) => !s.personId && !s.kind).length;
      return my.isHost
        ? { tone: 'warn', icon: 'ri-user-search-line', title: i18nT('有 {n} 位发言人没认出来，请先指认', { n }), desc: i18nT('试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完自动进入发言确认'), actions: act('openSpeakers', i18nT('指认发言人')) }
        : wait(i18nT('等待主持人 {name} 指认发言人', { name: host }));
    }
    case 'pending_confirm': {
      const c = dt.confirm;
      if (myConf.value?.status === 'pending') {
        const mine = mt.segments.filter((s) => my.myLabels.includes(s.speakerLabel) || speakerPersonId(mt, s.speakerLabel) === meId.value).length;
        const returned = myConf.value.returnedAt ? i18nT('主持人退回了你的发言：{note}。改完后重新确认。', { note: myConf.value.returnNote || i18nT('（没有写原因）') }) : '';
        return { tone: returned ? 'warn' : 'brand', icon: 'ri-chat-check-line', title: i18nT('请核对你的 {n} 段发言', { n: mine }), desc: returned || i18nT('在「发言确认」里核对，有误直接修改；没问题就点「确认我的发言」'), actions: act('confirm', i18nT('确认我的发言')) };
      }
      if (myConf.value?.status === 'confirmed') return { tone: 'ok', icon: 'ri-check-double-line', title: i18nT('你已确认本人发言'), desc: i18nT('其他发言人确认中（{a}/{b}），全部确认后进入主持人终审', { a: c.done, b: c.total }), actions: [] };
      return { tone: 'brand', icon: 'ri-chat-check-line', title: i18nT('发言人确认中 {a}/{b}', { a: c.done, b: c.total }), desc: my.isHost ? i18nT('全部确认后自动进入你的终审；超时未确认的系统自动催办') : i18nT('全部确认后进入主持人终审'), actions: tab.value === 'confirm' ? [] : [{ key: 'goConfirm', label: i18nT('查看确认进度'), kind: 'soft' }] };
    }
    case 'pending_review':
      return my.isHost
        ? { tone: 'brand', icon: 'ri-check-line', title: i18nT('{n} 位发言人已全部确认，等你终审', { n: dt.confirm.total }), desc: i18nT('可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）'), actions: act('approve', i18nT('审核通过')) }
        : wait(i18nT('发言人已全部确认，等待主持人 {name} 终审', { name: host }));
    case 'finalized':
      return my.isHost
        ? {
          tone: 'ok', icon: 'ri-file-shield-2-line', title: i18nT('纪要已定稿，下一步：是否生成任务？'),
          desc: mt.decisions.length ? i18nT('AI 识别出 {n} 项决议事项；选「生成任务」由 AI 拆成执行方案，再由你指定任务负责人', { n: mt.decisions.length }) : i18nT('没有识别到决议事项，一般选「无需生成任务」结束会议'),
          actions: readonly ? [] : [{ key: 'generate', label: i18nT('生成任务'), kind: 'primary' }, { key: 'none', label: i18nT('无需生成任务'), kind: 'plain' }],
        }
        : wait(i18nT('纪要已定稿，等待主持人 {name} 选择是否生成任务', { name: host }));
    case 'ended':
      return { tone: 'muted', icon: 'ri-flag-line', title: i18nT('会议已结束（无需生成任务）'), desc: mt.finalizedAt ? i18nT('纪要于 {t} 定稿', { t: fmtMs(mt.finalizedAt) }) : '', actions: [] };
    case 'pending_owner':
      return my.isHost
        ? { tone: 'brand', icon: 'ri-user-star-line', title: i18nT('执行方案已生成，请指定任务负责人'), desc: i18nT('任务负责人负责确认方案；确认后自动下发给各部门负责人'), actions: tab.value === 'plan' ? [] : act('goPlan', i18nT('去指定')) }
        : wait(i18nT('执行方案已生成，等待主持人 {name} 指定任务负责人', { name: host }));
    case 'plan_confirm':
      // 任务负责人这一侧不放横幅（用户 2026-12-06：「请确认执行方案」这张卡不要）：状态标签和进度条已经写明「方案待确认」，确认按钮在「执行方案」底部
      return my.isPlanOwner
        ? null
        : wait(i18nT('等待任务负责人 {name} 确认方案', { name: (mt.plan?.ownerIds?.length ? mt.plan.ownerIds : mt.plan?.ownerId ? [mt.plan.ownerId] : []).map((id) => nameOf(id)).filter(Boolean).join(i18nT('、')) }));
    case 'dispatched':
      return { tone: 'ok', icon: 'ri-send-plane-line', title: i18nT('已派发 {n} 项任务', { n: dt.tasks.length || mt.taskIds.length }), desc: i18nT('各部门负责人接收后开始执行，进度在「任务」里跟进'), actions: tab.value === 'tasks' ? [] : [{ key: 'goTasks', label: i18nT('查看关联任务'), kind: 'soft' }] };
    default:
      return null;
  }
});

async function refresh(): Promise<void> {
  const id = props.meetingId;
  try {
    const r = await mm<MmMeetingDetail>('meeting.get', { id });
    if (id !== props.meetingId) return;
    d.value = r;
    error.value = '';
    if (r?.meeting?.status !== 'processing') live.value = null;
  } catch (e) {
    error.value = errorMessage(e);
  }
}
function onChildChanged(): void {
  void refresh();
  emit('changed');
}
/** 连着来的变更事件合成一次刷新（一次操作主进程可能发好几个 changed） */
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleRefresh(): void {
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => { refreshTimer = null; void refresh(); }, 300);
}

async function exportAudio(fileId?: string): Promise<void> {
  if (!d.value || busy.value) return;
  busy.value = 'exportAudio';
  error.value = '';
  try {
    const r = await mm<{ path: string; name: string } | null>('meeting.exportAudio', { id: d.value.meeting.id, ...(fileId ? { fileId } : {}) });
    if (r) notif.success(i18nT('已导出：{name}', { name: r.name }));
  } catch (e) {
    error.value = errorMessage(e);
    notif.error(errorMessage(e));
  } finally {
    busy.value = '';
  }
}

/** 审核通过前先按现在的发言人和文字重新整理纪要：整理完停在「纪要内容」让主持人核对，不自动通过 */
async function reorganizeBeforeApprove(id: string): Promise<void> {
  busy.value = 'approve';
  error.value = '';
  tab.value = 'minutes';
  try {
    const r = await mm<{ note?: string }>('meeting.minutes.reorganize', { id });
    notif.success(r?.note || i18nT('纪要已重新整理，请核对后再审核通过'));
    await refresh();
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
    notif.error(errorMessage(e));
  } finally {
    busy.value = '';
  }
}

async function runAction(key: ActionKey): Promise<void> {
  if (key === 'goPlan') { tab.value = 'plan'; return; }
  if (key === 'goTasks') { tab.value = 'tasks'; return; }
  if (key === 'openSpeakers') { speakersOpen.value = true; return; }
  if (key === 'goConfirm') { pickTab('confirm'); return; }
  if (!d.value || busy.value) return;
  const id = d.value.meeting.id;
  const rev = d.value.my.confirmRev;
  if (key === 'approve') {
    // 纪要还标着「需要重新整理」：一个框里选「先 AI 重新整理」还是「仍然审核通过」（2026-12-05 整合，原来是两个框）
    if (d.value.meeting.minutesStale) {
      const pick = await askApproveStale();
      if (pick === null) return;
      if (pick === 'reorganize') { await reorganizeBeforeApprove(id); return; }
    } else if (!(await mmConfirm(i18nT('审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？')))) return;
  }
  if (key === 'none' && !(await mmConfirm(i18nT('确定无需生成任务？会议将直接结束。')))) return;
  if (key === 'reprocess' && !(await mmConfirm(i18nT('用当前的转写模型把这场会议重新转写一遍？成功后发言人识别、确认状态和对纪要的修改都会换成新结果、重新走确认；重转失败或取消会保留现在的结果。')))) return;
  if (key === 'cancel' && !(await mmConfirm(i18nT('取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。')))) return;
  busy.value = key;
  error.value = '';
  try {
    if (key === 'pick') {
      const r = await mm<unknown>('meeting.pickFiles', { id });
      if (r) notif.success(i18nT('文件已上传，开始处理'));
    } else if (key === 'retry') {
      await mm('meeting.retry', { id });
    } else if (key === 'reprocess') {
      await mm('meeting.reprocess', { id });
      notif.success(i18nT('已开始重新转写'));
    } else if (key === 'cancel') {
      await mm('meeting.process.cancel', { id });
      notif.success(i18nT('已取消处理'));
    } else if (key === 'confirm') {
      // 带上页面看到的版本：主持人在这期间改过你的发言，就先刷新再确认
      await mm('meeting.confirm', { id, ...(typeof rev === 'number' ? { rev } : {}) });
      notif.success(i18nT('已确认你的发言'));
    } else if (key === 'approve') {
      await mm('meeting.review.approve', { id });
      notif.success(i18nT('纪要已定稿，已通知参会人'));
    } else if (key === 'generate') {
      await mm('meeting.decide', { id, decision: 'generate' });
      notif.success(i18nT('执行方案已生成，下一步指定任务负责人'));
      tab.value = 'plan';
    } else if (key === 'none') {
      await mm('meeting.decide', { id, decision: 'none' });
    }
    await refresh();
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
    notif.error(errorMessage(e));
    // 主持人刚改过我的发言（版本对不上）：直接刷新，让人看到最新内容再确认（刷新会清掉错误提示，刷完再放回去）
    if (key === 'confirm') { const msg = errorMessage(e); void refresh().then(() => { error.value = msg; }); }
  } finally {
    busy.value = '';
  }
}

/** 主持人替已离职的发言人代为确认 / 跳过 */
async function proxy(personId: string, mode: 'confirm' | 'skip'): Promise<void> {
  if (!d.value || busy.value) return;
  const name = nameOf(personId);
  // 不能用 window.prompt：Electron 里会直接抛 "prompt() is not supported"（按钮点了没反应）
  const note = await dialog.prompt({
    title: mode === 'skip' ? i18nT('跳过确认') : i18nT('代为确认'),
    message: mode === 'skip'
      ? i18nT('跳过 {name} 的确认（已离职）？可以写一句原因（可不填）：', { name })
      : i18nT('代 {name}（已离职）确认发言？请先核对过他的发言。可以写一句说明（可不填）：', { name }),
    confirmLabel: mode === 'skip' ? i18nT('跳过') : i18nT('代为确认'),
  });
  if (note === null) return;
  busy.value = 'proxy';
  error.value = '';
  try {
    await mm('meeting.confirm.proxy', { id: d.value.meeting.id, personId, mode, note: note.trim() });
    notif.success(mode === 'skip' ? i18nT('已跳过 {name}', { name }) : i18nT('已代 {name} 确认', { name }));
    await refresh();
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}

// 打开时是否已指定 / 手动选过页签（见下方「打开会议时落在哪个页签」）。要在下面 immediate 的 focus 监听之前声明，
// 否则带着 focus 打开时监听立刻执行、写它会撞上 let 的暂时性死区直接抛错。
let tabPicked = false;
let autoTabDone = false;

// 首页 / 通知点进来：定位到页签或段落
watch(() => props.focus?.seq, () => {
  const f = props.focus;
  if (!f) return;
  const keys: TabKey[] = ['minutes', 'confirm', 'files', 'plan', 'tasks'];
  // 老链接里的「转写原文」已并进「发言确认」
  const asTab = (k: string | undefined): TabKey | null => (k === 'transcript' ? 'confirm' : k && keys.includes(k as TabKey) ? (k as TabKey) : null);
  const t = asTab(f.tab) ?? asTab(f.anchor);
  if (t) { tab.value = t; tabPicked = true; }
  // 定位到某段发言（「这段不是我」等通知）：发言都在「发言确认」里核对
  if (f.anchor && !asTab(f.anchor)) { tab.value = 'confirm'; tabPicked = true; anchor.value = f.anchor; anchorSeq.value = f.seq; }
}, { immediate: true });

/**
 * 打开会议时落在哪个页签（只在第一次拿到数据时定一次，之后状态变了也不把人拽走）：
 * 还没确认本人发言的发言人直接进「发言确认」（默认只看自己的发言），其余进「纪要内容」。
 * 通知 / 首页点进来指定了页签、或已经手动切过页签的不动。
 * 该确认方案的任务负责人不自动带去「执行方案」：那个页签会把左边的会议列表收成窄栏，一进「会议」就收起来反而找不到列表
 * （2026-12-06 真窗口里试过）；首页待办「去确认方案」本来就直接落在执行方案。
 */
watch(d, (v) => {
  if (!v || autoTabDone) return;
  autoTabDone = true;
  if (tabPicked) return;
  tab.value = v.meeting.status === 'pending_confirm' && myConf.value?.status === 'pending' ? 'confirm' : 'minutes';
});
watch(() => props.meetingId, () => { autoTabDone = false; tabPicked = false; });
function pickTab(k: TabKey): void {
  tab.value = k;
  tabPicked = true;
}
// 正在「执行方案」里改方案（任务负责人、方案待确认）：告诉会议页把左边的会议列表收起来，给「左对话、右清单」腾宽度
const wide = computed(() => tab.value === 'plan' && !!d.value && d.value.meeting.status === 'plan_confirm' && !!d.value.my.isPlanOwner);
watch(wide, (v) => emit('wide', v), { immediate: true });
/*
 * 方案面板排成左右两栏时（planSplit）会把两栏对齐到吸顶的会议头下面，上面的提示条和页签会滚出去 ——
 * 这时让页签也吸顶（接在会议头下面），换页签不用先滚回去。吸顶部分的高度量出来交给方案面板（左边对话栏停在它下面）。
 */
const planSplit = ref(false);
const tabsStuck = computed(() => wide.value && planSplit.value);
const headEl = ref<HTMLElement | null>(null);
const tabsEl = ref<HTMLElement | null>(null);
const headH = ref(0);
const tabsH = ref(0);
const stuckStyle = computed(() => (headH.value ? { '--mm-dt-head-h': `${headH.value}px` } : undefined));
let stuckRo: ResizeObserver | null = null;
function measureStuck(): void {
  headH.value = Math.floor(headEl.value?.getBoundingClientRect().height ?? 0);
  tabsH.value = Math.ceil(tabsEl.value?.getBoundingClientRect().height ?? 0);
}
watch([headEl, tabsEl], ([h, t]) => {
  stuckRo?.disconnect();
  stuckRo = null;
  measureStuck();
  if (typeof ResizeObserver === 'undefined') return;
  stuckRo = new ResizeObserver(measureStuck);
  if (h) stuckRo.observe(h);
  if (t) stuckRo.observe(t);
}, { flush: 'post' });
onBeforeUnmount(() => { stuckRo?.disconnect(); stuckRo = null; });

watch(() => meetingRoleLabel(d.value, meId.value), (r) => { if (r) emit('role', r); }, { immediate: true });

let ticker: ReturnType<typeof setInterval> | null = null;
watch(() => d.value?.meeting.status === 'processing', (on) => {
  if (on && !ticker) ticker = setInterval(() => { now.value = Date.now(); }, 1000);
  if (!on && ticker) { clearInterval(ticker); ticker = null; }
}, { immediate: true });

let off: (() => void) | null = null;
onMounted(() => {
  void refresh();
  off = onMmEvent((ev) => {
    // 别处改了这场会议（手机上确认发言、切身份代办、另一个窗口改发言人…）：详情跟着刷新，不用手动重进
    if (ev?.type === 'changed') {
      if (ev.scope === 'all' || (ev.scope === 'meeting' && (!ev.id || ev.id === props.meetingId))) scheduleRefresh();
      return;
    }
    if (ev?.type !== 'process' || ev.meetingId !== props.meetingId) return;
    live.value = { stage: ev.stage, progress: ev.progress, text: ev.text, at: Date.now() };
    now.value = Date.now();
    if (ev.stage === 'done' || (d.value && d.value.meeting.status !== 'processing')) void refresh();
  });
});
onBeforeUnmount(() => {
  off?.();
  if (refreshTimer) clearTimeout(refreshTimer);
  if (ticker) clearInterval(ticker);
  if (busyTimer) clearInterval(busyTimer);
});
defineExpose({ refresh });
</script>

<style scoped>
.mm-dt { display: grid; gap: 14px; align-content: start; min-width: 0; padding: 0 26px 26px; border: 1px solid var(--color-border); border-radius: var(--radius-6); background: var(--color-bg-card); }
.mm-dt > .ss-note:first-child { margin-top: 22px; }
.mm-grow { flex: 1; }

.mm-dt__sticky { position: sticky; top: 0; z-index: 3; display: grid; gap: 8px; margin: 0 -26px; padding: 22px 26px 10px; background: var(--color-bg-card); border-radius: var(--radius-6) var(--radius-6) 0 0; }
.mm-dt__titlerow { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.mm-dt__titlerow h3 { margin: 0; font-size: 22px; font-weight: 800; }
.mm-steps { list-style: none; margin: 0; padding: 0; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 0; font-size: var(--font-size-md); color: var(--color-text-secondary); }
.mm-steps li { display: inline-flex; align-items: center; gap: 6px; white-space: nowrap; }
.mm-steps li + li::before { content: ''; width: 26px; height: 1px; margin: 0 8px; background: var(--color-border); }
.mm-steps__dot { width: 8px; height: 8px; border-radius: 50%; background: var(--color-border); flex: 0 0 auto; }
.mm-steps li.done { color: var(--color-text-primary); }
.mm-steps li.done .mm-steps__dot { background: color-mix(in srgb, var(--color-brand) 55%, var(--color-bg-card)); }
.mm-steps li.done + li::before, .mm-steps li.cur::before { background: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); }
.mm-steps li.cur { color: var(--color-brand); font-weight: 700; }
.mm-steps li.cur .mm-steps__dot { background: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 22%, transparent); }
.mm-steps li.bad { color: var(--color-danger); }
.mm-steps li.bad .mm-steps__dot { background: var(--color-danger); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-danger) 22%, transparent); }
.mm-dt__procline { display: flex; align-items: center; gap: 10px; }
.mm-dt__procbar { flex: 1; height: 4px; border-radius: 2px; background: var(--color-bg-hover); overflow: hidden; }
.mm-dt__procbar i { display: block; height: 100%; background: var(--color-brand); transition: width .3s; }
.mm-dt__procline small { color: var(--color-brand); font-size: var(--font-size-sm); white-space: nowrap; }

.mm-dt__inforow { margin: -6px 0 0; display: flex; align-items: center; flex-wrap: wrap; gap: 6px 24px; min-height: 30px; }
.mm-dt__info { margin: 0; display: flex; flex-wrap: wrap; gap: 4px 0; color: var(--color-text-secondary); font-size: var(--font-size-md); }
.mm-dt__people { display: inline-flex; align-items: center; gap: 10px; min-width: 0; }
.mm-dt__plabel { color: var(--color-text-secondary); font-size: var(--font-size-md); white-space: nowrap; }
.mm-dt__plabel small { font-size: var(--font-size-sm); }
.mm-dt__info span + span::before { content: '·'; margin: 0 8px; }

.mm-banner { display: flex; align-items: center; gap: 14px; padding: 16px 20px; border-radius: var(--radius-5); border: 1px solid color-mix(in srgb, var(--color-brand) 30%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); flex-wrap: wrap; }
.mm-banner__icon { width: 40px; height: 40px; border-radius: var(--radius-4); display: inline-flex; align-items: center; justify-content: center; background: var(--color-brand); color: var(--color-on-accent); font-size: 20px; flex: 0 0 auto; }
.mm-banner__text { flex: 1; min-width: 220px; display: grid; gap: 3px; }
.mm-banner__text strong { font-size: 16px; }
.mm-banner__text small { color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.55; }
.mm-banner__ops { display: flex; gap: 8px; flex-wrap: wrap; }
.mm-banner.ok { border-color: color-mix(in srgb, var(--color-success) 35%, var(--color-border)); background: color-mix(in srgb, var(--color-success) 6%, var(--color-bg-card)); }
.mm-banner.ok .mm-banner__icon { background: var(--color-success); }
.mm-banner.warn { border-color: color-mix(in srgb, var(--color-warning) 40%, var(--color-border)); background: color-mix(in srgb, var(--color-warning) 7%, var(--color-bg-card)); }
.mm-banner.warn .mm-banner__icon { background: var(--color-warning); }
.mm-banner.bad { border-color: color-mix(in srgb, var(--color-danger) 40%, var(--color-border)); background: color-mix(in srgb, var(--color-danger) 6%, var(--color-bg-card)); }
.mm-banner.bad .mm-banner__icon { background: var(--color-danger); }
.mm-banner.muted { border-color: var(--color-border); background: var(--color-bg-hover); }
.mm-banner.muted .mm-banner__icon { background: color-mix(in srgb, var(--color-text-secondary) 60%, transparent); }

.mm-btn { display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 120px; height: 42px; padding: 0 20px; border-radius: var(--radius-4); border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); font-weight: 700; cursor: pointer; white-space: nowrap; }
.mm-btn:disabled { opacity: .6; cursor: not-allowed; }
.mm-btn.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); }
.mm-btn.primary:hover:where(:not(:disabled)) { filter: brightness(1.06); }
.mm-btn.soft { background: color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 35%, var(--color-border)); color: var(--color-brand); }
.mm-btn.plain:hover:where(:not(:disabled)) { border-color: var(--color-brand); color: var(--color-brand); }

.mm-dt__tabs { display: flex; gap: 28px; border-bottom: 1px solid var(--color-border); overflow-x: auto; scrollbar-width: thin; }
/* 执行方案左右排时页签接在会议头下面一起吸顶（左右撑到卡片边，盖住下面滚过的内容） */
.mm-dt--tabs-stuck .mm-dt__tabs { position: sticky; top: var(--mm-dt-head-h, 60px); z-index: 3; margin: 0 -26px; padding: 0 26px; background: var(--color-bg-card); }
.mm-dt__tabs button { position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 12px 0 11px; border: none; background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 15px; cursor: pointer; white-space: nowrap; }
.mm-dt__tabs button::after { content: ''; position: absolute; inset-inline: 0; bottom: -1px; height: 2px; background: transparent; }
.mm-dt__tabs button.on { color: var(--color-text-primary); font-weight: 700; }
.mm-dt__tabs button.on::after { background: var(--color-brand); }
.mm-dt__tabs button:hover { color: var(--color-brand); }
.mm-dt__extra { padding: 0 6px; border-radius: var(--radius-3); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: var(--font-size-sm); font-weight: 600; }

.mm-dt__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; align-items: start; }
.mm-dt__main { display: grid; gap: 12px; min-width: 0; align-content: start; }
.mm-dt__empty { margin: 0; padding: 12px 14px; border-radius: var(--radius-4); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-dt__sub { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: var(--font-size-md); }
.mm-dt__sub--gap { margin-top: 10px; }
.mm-dt__note { display: block; margin-top: 2px; color: var(--color-danger); font-size: 11px; white-space: normal; }
.mm-dt__left { margin-inline-start: 6px; }
.mm-dt__proxy { display: inline-flex; gap: 10px; margin-inline-start: 8px; }

.mm-person { display: inline-flex; align-items: center; gap: 8px; }
.mm-av { width: 34px; height: 34px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--color-on-accent); font-size: var(--font-size-md); font-weight: 700; flex: 0 0 auto; }
.mm-av.sm { width: 24px; height: 24px; font-size: 11.5px; }

.mm-log { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: var(--font-size-md); line-height: 1.6; }
.mm-log time { color: var(--color-text-secondary); font-variant-numeric: tabular-nums; font-size: var(--font-size-sm); }
.mm-log { font-size: 12.5px; }
.mm-log li { display: grid; grid-template-columns: 130px minmax(0, 1fr); gap: 10px; }
.mm-log li span { overflow-wrap: anywhere; }

.mm-tasks { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.mm-tasks li { display: flex; align-items: center; gap: 10px; padding: 12px 14px; border: 1px solid var(--color-border); border-radius: var(--radius-4); cursor: pointer; flex-wrap: wrap; }
.mm-tasks li:hover { border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); }
.mm-tasks__main { flex: 1; min-width: 220px; display: grid; gap: 2px; }
.mm-tasks__main small { color: var(--color-text-secondary); font-size: 12.5px; }
.mm-tasks__bar { width: 110px; height: 6px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; }
.mm-tasks__bar i { display: block; height: 100%; background: var(--color-brand); }
.mm-tasks__bar i.bad { background: var(--color-danger); }
.mm-tasks__pct { color: var(--color-text-secondary); font-variant-numeric: tabular-nums; min-width: 34px; }

.mm-avatars { display: inline-flex; align-items: center; padding-inline-start: 6px; }
.mm-avatars .mm-av { margin-inline-start: -6px; border: 2px solid var(--color-bg-card); cursor: default; }
.mm-avatars .mm-av.host { box-shadow: 0 0 0 2px var(--color-brand); position: relative; z-index: 1; }
.mm-avatars .mm-av.more { background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 11px; }
.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
.mm-dt__projs { display: inline-flex; align-items: center; gap: 8px; flex-wrap: wrap; }
.mm-dt__projs .ss-link.sm { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; }
.mm-dt__projedit { display: grid; gap: 8px; padding: 12px 14px; border-radius: var(--radius-5); background: var(--color-bg-hover); font-size: 13px; }
.mm-dt__projedit small { font-size: 12px; }
.mm-dt__projlist { display: flex; flex-wrap: wrap; gap: 6px; max-height: 120px; overflow-y: auto; }
.mm-dt__proj { display: inline-flex; align-items: center; gap: 6px; padding: 4px 10px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); font-size: 12.5px; cursor: pointer; }
.mm-dt__proj.on { border-color: var(--color-brand); color: var(--color-brand); background: var(--color-brand-subtle); }
.mm-dt__proj input { margin: 0; accent-color: var(--color-brand); }
</style>

<template>
  <section class="mm-dt" :style="stuckStyle" data-test="mm-meeting-detail">
    <p v-if="error && !d" class="ss-note danger"><i class="ri-error-warning-line"></i><span>{{ error }}</span><button type="button" class="ss-link" @click="refresh">{{ $t('重试') }}</button></p>
    <p v-else-if="!d" class="ss-note"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载会议…') }}</p>

    <template v-if="d">
      <!-- 第一层 · 概要（sticky：滚动时一直看得见）：标题 + 状态、会议信息（含关联的项目）、环节条（唯一的二级导航） -->
      <div ref="headEl" class="mm-dt__sticky" data-test="mm-meeting-steps">
        <div class="mm-dt__titlerow">
          <h3>{{ m.title }}</h3>
          <TermTip :term="`meeting:${m.status}`"><span class="ss-chip" :class="tone" data-test="mm-meeting-status">{{ statusText }}</span></TermTip>
        </div>
        <!-- 会议信息（2.3.0 从标题下单独一行挪进头部）：左边「什么时候、怎么开」（时间 / 来源 / 时长），右边「谁参加」（主持人 / 参会人 / 确认进度） -->
        <div class="mm-dt__meta" :class="{ wrapped: metaWrapped }" data-test="mm-meeting-meta">
          <p class="mm-dt__info">
            <span><i class="ri-calendar-event-line" aria-hidden="true"></i>{{ fmtMs(m.time) }}</span>
            <span><i :class="m.source === 'offline' ? 'ri-map-pin-line' : 'ri-vidicon-line'" aria-hidden="true"></i>{{ sourceText }}</span>
            <span v-if="m.durationSec"><i class="ri-time-line" aria-hidden="true"></i>{{ fmtDuration(m.durationSec) }}</span>
            <!--
              关联的项目（2.4.2，用户 2026-12-11：不要「修改关联」按钮 + 表单，字段直接显示在会议信息里，没有写「-」，点值下拉直接改）。
              能改的（主持人 / 创建人 / 管理员、会议没只读）：点值展开勾选菜单，勾一个存一个；已关联的项右边能打开项目。
              不能改的：项目名就是去项目的链接。
            -->
            <span class="mm-dt__field" data-test="mm-meeting-projects">
              <i class="ri-folder-3-line" aria-hidden="true"></i>{{ $t('项目') }}
              <FieldMenu
                v-if="canEditProjects"
                :label="$t('项目')"
                :value-text="projectNames"
                :options="projOptions"
                :selected="linkedProjects.map((p) => p.id)"
                multiple
                :busy="projSaving"
                :loading="projLoading"
                :open-label="$t('打开项目')"
                :note="$t('会议里已经派出的任务各自挂的项目不变；要改任务的项目，去任务详情里改')"
                :empty-text="$t('你还没有进行中的项目')"
                data-test="mm-meeting-projects-field"
                @show="loadProjOptions"
                @pick="saveProjects"
                @open-item="(id) => openLink({ kind: 'project', id })"
              />
              <template v-else-if="linkedProjects.length">
                <button v-for="p in linkedProjects" :key="p.id" type="button" class="mm-dt__flink" :title="p.name" :data-test="`mm-meeting-project-link-${p.id}`" @click="openLink({ kind: 'project', id: p.id })">{{ p.name }}</button>
              </template>
              <b v-else class="mm-dt__fnone" data-test="mm-meeting-projects-none">-</b>
            </span>
            <!-- 分隔线挂在信息行末尾（不单独占一格）：信息行自己换了行时，分隔线不会落到第二行、把参会人往右推 17px -->
            <span class="mm-dt__metasep" aria-hidden="true"></span>
          </p>
          <!-- 参会人：主持人排第一、带圈；最多摆 3 个头像，多了中间收成「…」（悬停看是谁） -->
          <div class="mm-dt__people" data-test="mm-meeting-attendees">
            <TermTip term="role:host"><span class="mm-dt__host"><i class="ri-user-star-line" aria-hidden="true"></i>{{ $t('主持人 {name}', { name: nameOf(m.hostId) }) }}</span></TermTip>
            <span class="mm-avatars" role="list" :aria-label="$t('参会人')">
              <template v-for="a in attendeeAvatars" :key="a.kind === 'more' ? '…' : a.id">
                <span
                  v-if="a.kind === 'more'"
                  role="listitem"
                  class="mm-av sm more"
                  :title="a.ids.map((x) => nameOf(x)).join(i18nT('、'))"
                  :aria-label="$t('另外 {n} 位：{names}', { n: a.ids.length, names: a.ids.map((x) => nameOf(x)).join(i18nT('、')) })"
                  data-test="mm-meeting-attendees-more"
                >…</span>
                <span
                  v-else
                  role="listitem"
                  class="mm-av sm"
                  :class="{ host: a.id === m.hostId }"
                  :style="{ background: avatarOf(nameOf(a.id)).color }"
                  :title="a.id === m.hostId ? $t('{name}（主持人）', { name: nameOf(a.id) }) : nameOf(a.id)"
                >{{ avatarOf(nameOf(a.id)).text }}</span>
              </template>
            </span>
            <span class="mm-dt__plabel">{{ $t('参会人 {n}', { n: m.attendeeIds.length }) }}<b v-if="confirmHint" :class="{ ok: confirmAll }" data-test="mm-meeting-confirm-hint">{{ confirmHint }}</b></span>
          </div>
          <!-- 处理记录（2.4.1 从页面最底下挪到这里）：默认收起，点了在下面展开一个面板；点面板外面或按 Esc 收起 -->
          <div v-if="m.process || m.files.length" ref="logEl" class="mm-dt__logdrop" data-test="mm-process-log">
            <button
              type="button"
              class="mm-dt__logbtn"
              :class="{ on: logOpen, bad: !!m.process?.error }"
              :aria-expanded="logOpen"
              :aria-controls="logPanelId"
              data-test="mm-process-log-toggle"
              @click="logOpen = !logOpen"
            ><i class="ri-history-line" aria-hidden="true"></i>{{ $t('处理记录') }}<i :class="logOpen ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i></button>
            <div v-if="logOpen" :id="logPanelId" class="mm-dt__logpanel" role="region" :aria-label="$t('处理记录')" :style="logPanelStyle" data-test="mm-process-log-panel">
              <p v-if="m.process" class="mm-dt__logsum">{{ $t('{stage} · {p}%', { stage: STAGE_LABEL[m.process.stage], p: Math.round(m.process.progress || 0) }) }}<template v-if="m.process.finishedAt"> · {{ $t('完成于 {t}', { t: fmtMs(m.process.finishedAt) }) }}</template></p>
              <p v-if="m.process?.error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ errorText(m.process.error, $t('处理失败')) }}</p>
              <p v-if="!m.process?.log?.length" class="mm-dt__empty">{{ $t('还没有处理记录') }}</p>
              <ol v-else class="mm-log">
                <li v-for="(l, i) in m.process.log" :key="i"><time>{{ fmtMs(l.at) }}</time><span>{{ l.text }}</span></li>
              </ol>
            </div>
          </div>
        </div>
        <!-- 环节条（2.3.0 做成能点的样子）：走到的环节是带边框的按钮（悬停变色），选中的填色；还没到的环节虚线 + 锁，不能点，悬停看那一步要做什么 -->
        <nav class="mm-stages" role="tablist" :aria-label="$t('会议环节')">
          <ol class="mm-steps" role="presentation">
            <li
              v-for="(s, i) in MEETING_STEPS"
              :key="s.key"
              role="presentation"
              :class="{ done: i < stepIdx || (m.status === 'dispatched' && i === stepIdx), cur: i === stepIdx && m.status !== 'dispatched', bad: i === stepIdx && m.status === 'failed', sel: stage === s.key }"
              :data-test="`mm-step-${s.key}`"
            >
              <TermTip :term="`step:${s.key}`">
                <button
                  v-if="reachable.has(s.key as StageKey)"
                  type="button"
                  role="tab"
                  class="mm-steps__btn"
                  :class="{ on: stage === s.key }"
                  :aria-selected="stage === s.key"
                  :data-test="stageTest(s.key as StageKey)"
                  :data-stage="s.key"
                  @click.stop="pickStage(s.key as StageKey)"
                ><i class="mm-steps__dot" aria-hidden="true"><i v-if="i < stepIdx || (m.status === 'dispatched' && i === stepIdx)" class="ri-check-line"></i></i>{{ s.label }}<span v-if="stageExtra(s.key as StageKey)" class="mm-dt__extra">{{ stageExtra(s.key as StageKey) }}</span></button>
                <span v-else class="mm-steps__btn off" aria-disabled="true" :data-stage="s.key"><i class="ri-lock-line mm-steps__lock" aria-hidden="true"></i>{{ s.label }}</span>
              </TermTip>
            </li>
          </ol>
        </nav>
        <div v-if="m.status === 'processing'" class="mm-dt__procline">
          <span class="mm-dt__procbar"><i :style="{ width: `${procPct}%` }"></i></span>
          <small>{{ $t('处理中 · {stage} {p}%', { stage: STAGE_LABEL[procStage], p: procPct }) }}</small>
        </div>
      </div>

      <p v-if="d.projectStatus !== 'active'" class="ss-note warn">
        <i class="ri-lock-line"></i>{{ d.projectStatus === 'archived' ? $t('项目已归档，会议只读') : $t('项目结项中，会议只读') }}
      </p>

      <!-- 当前环节的提示条：只说这一步要做什么（2.4.0：按钮挪到底部固定操作条，先看内容再操作；2.4.1：终审、已派发不放） -->
      <div v-if="banner && !banner.quiet && showBanner" class="mm-banner" :class="banner.tone" data-test="mm-meeting-banner">
        <span class="mm-banner__icon"><i :class="banner.icon"></i></span>
        <div class="mm-banner__text">
          <strong>{{ banner.title }}</strong>
          <small v-if="banner.desc">{{ banner.desc }}</small>
        </div>
      </div>
      <!-- 指认 / 更正发言人：从提示条右侧按钮打开的弹窗 -->
      <SpeakerAssignDialog v-if="speakersOpen" :detail="d" @changed="onChildChanged" @close="speakersOpen = false" />
      <NudgeDialog v-if="nudgeFor" :key="nudgeFor.personIds[0]" :followup="nudgeFor.f" :person-ids="nudgeFor.personIds" @close="nudgeFor = null" @sent="onSpeakerNudged" />
      <p v-if="restoredNote" class="ss-note warn" data-test="mm-reprocess-restored"><i class="ri-history-line"></i>{{ restoredNote }}</p>
      <p v-if="disputeNote" class="ss-note warn" data-test="mm-dispute-note"><i class="ri-user-unfollow-line"></i>{{ disputeNote }}</p>
      <p v-if="proxyNote" class="ss-note warn" data-test="mm-proxy-note">
        <i class="ri-user-shared-2-line"></i><span>{{ proxyNote }}</span>
        <button v-if="stage !== 'confirm'" type="button" class="ss-link" @click="pickStage('confirm')">{{ $t('去处理') }}</button>
      </p>
      <!-- 主持人离职了（2.16.0）：会议后面的步骤（指认、终审、生成任务…）没人能做，管理员 / 创建人 / 项目负责人换一位 -->
      <div v-if="d.can?.changeHost" class="ss-note warn mm-dt__hostchange" data-test="mm-change-host">
        <i class="ri-user-unfollow-line" aria-hidden="true"></i>
        <span>{{ $t('主持人{name}已离职，会议后面的步骤没人能做，请换一位主持人接着推进。', { name: nameOf(m.hostId) }) }}</span>
        <PersonSearchSelect v-if="hostPeople" v-model="newHostId" :people="hostPeople" :exclude="[m.hostId]" :aria-label="$t('新主持人')" data-test="mm-change-host-select" />
        <button type="button" class="ss-btn sm primary" :disabled="!newHostId || hostSaving" data-test="mm-change-host-submit" @click="changeHost">{{ $t('更换主持人') }}</button>
      </div>
      <p v-if="busyNote" class="ss-note" role="status" aria-live="polite" data-test="mm-busy-note"><i class="ri-loader-4-line spin"></i>{{ busyNote }}</p>
      <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>

      <!-- 第二层 · 选中环节的内容（默认是当前环节；点已完成的环节看那一步的记录） -->
      <div class="mm-dt__grid">
        <div class="mm-dt__main" role="tabpanel" :data-stage="stage" data-test="mm-stage-content">

          <!-- 上传处理：上传区（待上传、处理中、处理失败） -->
          <UploadPanel
            v-if="stage === 'upload' && (m.status === 'pending_upload' || m.status === 'processing' || m.status === 'failed')"
            :detail="d"
            :live="live"
            :now="now"
            :wait-from="waitFrom"
            :lock="!!busy"
            @busy="busy = $event"
            @changed="onChildChanged"
            @log="openLog"
            @wait="waitFrom = Date.now()"
          />

          <!-- 处理：处理结果的记录（2.4.2 起不再放「用当前模型重新转写」，用户 2026-12-11 要求删掉） -->
          <div v-if="stage === 'upload' && processDoneText" class="mm-dt__sub mm-dt__record">
            <span class="ss-muted"><i class="ri-checkbox-circle-line" aria-hidden="true"></i>{{ processDoneText }}</span>
            <button v-if="minStage && minStage !== 'upload'" type="button" class="ss-link" data-test="mm-process-goto-minutes" @click="pickStage(minStage)">{{ $t('看纪要') }}</button>
          </div>

          <!--
            纪要：放在纪要现在所处的环节里（上传处理 → 终审定稿）。「会议纪要」把摘要和议题当一个整体。
            2.5.0：原来右边的纪要助手收进工作台右侧的会议助手；AI 改好的照旧在这里预览（previewDetail），在会议助手底部点「应用」才保存。
          -->
          <div v-if="showMinutes" class="mm-mwrap" data-test="mm-minutes-layout">
            <section class="mm-mbox" :class="{ previewing: !!minutesPreview }" data-test="mm-minutes-box">
              <header class="mm-mbox__head">
                <span class="mm-mbox__ico" aria-hidden="true"><i class="ri-file-text-line"></i></span>
                <h4>{{ $t('会议纪要') }}</h4>
                <small>{{ $t('摘要 {a} 行 · 议题 {b} 个', { a: previewDetail.meeting.summaryLines.length, b: previewDetail.meeting.topics.length }) }}</small>
                <span class="mm-grow"></span>
                <span v-if="minutesPreview" class="mm-mbox__preview" data-test="mm-minutes-previewing"><i class="ri-eye-line" aria-hidden="true"></i>{{ $t('预览：AI 改过的样子，还没保存') }}</span>
              </header>
              <MinutesDraftSide :detail="previewDetail" flat :preview="!!minutesPreview?.summaryLines" @changed="onChildChanged" />
              <div class="mm-mbox__sec">
                <h5><i class="ri-list-check-2" aria-hidden="true"></i>{{ $t('议题') }}<em>{{ previewDetail.meeting.topics.length }}</em></h5>
                <MinutesPanel view="topics" :detail="previewDetail" :anchor="anchor" :anchor-seq="anchorSeq" @changed="onChildChanged" />
              </div>
            </section>
          </div>

          <!-- 上传：上传的文件 -->
          <template v-if="stage === 'upload'">
            <template v-if="m.files.length || m.status !== 'pending_upload'">
              <div class="mm-dt__sub">
                <b>{{ $t('上传的文件') }}</b>
                <span class="mm-grow"></span>
                <button v-if="d.my.isHost && d.projectStatus === 'active' && (m.status === 'pending_upload' || m.status === 'failed')" type="button" class="ss-btn sm" :disabled="!!busy" @click="runAction('pick')">
                  <i :class="busy === 'pick' ? 'ri-loader-4-line spin' : 'ri-upload-2-line'"></i>{{ $t('上传文件') }}
                </button>
                <button v-if="hasAudio" type="button" class="ss-btn sm" :disabled="!!busy" data-test="mm-files-export-audio" @click="exportAudio()">
                  <i :class="busy === 'exportAudio' ? 'ri-loader-4-line spin' : 'ri-download-2-line'"></i>{{ $t('导出录音') }}
                </button>
              </div>
              <p v-if="!m.files.length" class="mm-dt__empty" data-test="mm-stage-empty">{{ $t('还没有上传文件') }}</p>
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
            </template>
          </template>

          <!-- 发言确认 = 确认进度 + 发言（我的 / 全部、对照转写原文、按发言导出录音） -->
          <template v-else-if="stage === 'confirm'">
            <div class="mm-dt__sub"><b>{{ $t('确认进度') }}</b><span v-if="confirmHint" class="ss-muted">{{ confirmHint }}</span></div>
            <div v-if="!m.confirmations.length" class="mm-dt__empty mm-dt__next" data-test="mm-stage-empty">
              <span>{{ confirmEmptyText }}</span>
              <button v-if="canAssignNow" type="button" class="ss-btn sm primary" @click="runAction('openSpeakers')">{{ $t('指认发言人') }}</button>
            </div>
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
                    <td>
                      <span v-if="c.remindedAt">{{ $t('已催办 {t}', { t: fmtMs(c.remindedAt) }) }}</span>
                      <span v-else-if="!canNudgeSpeech(c)">-</span>
                      <button
                        v-if="canNudgeSpeech(c)" type="button" class="ss-link mm-dt__nudge" :disabled="!!busy || nudgeWaitMin(c) > 0"
                        :title="nudgeWaitMin(c) > 0 ? $t('刚催过，{n} 分钟后才能再催', { n: nudgeWaitMin(c) }) : $t('再给 {name} 发一次发言确认提醒', { name: nameOf(c.personId) })"
                        :data-test="`mm-confirm-nudge-${c.personId}`" @click="nudgeSpeaker(c)"
                      ><i class="ri-alarm-warning-line" aria-hidden="true"></i>{{ $t('催办') }}</button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
            <div class="mm-dt__sub mm-dt__sub--gap"><b>{{ $t('发言') }}</b></div>
            <!--
              发言人核对本人发言前，可以让 AI 先过一遍（只出要点和核对建议，确认还是点底部的「确认我的发言」）。
              2.5.1（用户截图「移动」）：入口按钮在「我的发言 / 全部发言」那一行的右侧、「⋯」旁边；结果卡片照旧出在发言列表上面。
            -->
            <SpeakerBriefAssist v-if="canBrief" ref="briefRef" :detail="d" @jump="jumpTo" />
            <p v-if="!m.segments.length" class="mm-dt__empty">{{ $t('还没有转写内容') }}</p>
            <MinutesPanel v-else view="speeches" :detail="d" :anchor="anchor" :anchor-seq="anchorSeq" @changed="onChildChanged" @seen="speechSeen = $event">
              <template #bar-end>
                <button v-if="canBrief && !briefRef?.open" type="button" class="ss-btn sm mm-dt__brief" data-test="mm-assist-brief-run" @click="briefRef?.run()">
                  <i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('AI 帮我过一遍我的发言') }}
                </button>
              </template>
            </MinutesPanel>
          </template>

          <!-- 执行方案 -->
          <PlanPanel v-else-if="stage === 'plan'" :detail="d" :sticky-top="headH" @changed="onChildChanged" />

          <!-- 已派发：关联任务 -->
          <template v-else-if="stage === 'dispatched'">
            <p v-if="!d.tasks.length" class="mm-dt__empty" data-test="mm-stage-empty">{{ $t('这场会议还没有派发任务') }}</p>
            <!--
              派发出去的任务（2.6.0，用户 2026-12-11「这个也改成按部门的表格的样式」）：和「方案」里的任务清单一个样子 ——
              上面一排部门标签（全部 + 每个部门，带件数），下面一张表；点行或任务名打开任务。
            -->
            <template v-else>
              <div class="mm-dt__dtabs" role="tablist" :aria-label="$t('按部门查看')" data-test="mm-meeting-task-depts">
                <button type="button" role="tab" class="mm-dt__dtab" :class="{ on: !taskDept }" :aria-selected="!taskDept" data-test="mm-meeting-task-dept-all" @click="taskDept = ''">
                  {{ $t('全部') }}<span class="n">{{ d.tasks.length }}</span>
                </button>
                <button
                  v-for="g in taskDeptGroups"
                  :key="g.key"
                  type="button"
                  role="tab"
                  class="mm-dt__dtab"
                  :class="{ on: taskDept === g.key }"
                  :aria-selected="taskDept === g.key"
                  :data-test="`mm-meeting-task-dept-${g.key}`"
                  @click="taskDept = g.key"
                >{{ g.name }}<span class="n">{{ g.count }}</span></button>
              </div>
              <div class="ss-table-wrap" data-test="mm-meeting-tasks">
                <table class="ss-table mm-dt__ttable">
                  <colgroup><col class="c-no" /><col /><col class="c-dept" /><col class="c-who" /><col class="c-due" /><col class="c-prog" /><col class="c-st" /></colgroup>
                  <thead>
                    <tr><th>#</th><th>{{ $t('执行事项') }}</th><th>{{ $t('责任部门') }}</th><th>{{ $t('执行人') }}</th><th>{{ $t('截止日期') }}</th><th>{{ $t('进度') }}</th><th>{{ $t('状态') }}</th></tr>
                  </thead>
                  <tbody>
                    <tr v-for="r in shownTasks" :key="r.t.id" :data-test="`mm-meeting-task-row-${r.t.id}`" @click="openLink({ kind: 'task', id: r.t.id })">
                      <td class="num">{{ r.i + 1 }}</td>
                      <td class="wrap"><button type="button" class="mm-dt__tlink" :data-test="`mm-meeting-task-${r.t.id}`" @click.stop="openLink({ kind: 'task', id: r.t.id })">{{ r.t.title }}</button></td>
                      <td class="wrap">{{ r.t.deptName || '—' }}</td>
                      <td class="wrap">{{ r.t.assigneeName || '—' }}</td>
                      <td :class="{ bad: r.t.overdue }">{{ r.t.due || '—' }}<small v-if="r.t.overdue && r.t.overdueDays > 0" class="mm-dt__late">{{ $t('逾期 {n} 天', { n: r.t.overdueDays }) }}</small></td>
                      <td><span class="mm-dt__prog"><span class="mm-tasks__bar"><i :class="{ bad: r.t.overdue }" :style="{ width: `${Math.max(0, Math.min(100, r.t.percent || 0))}%` }"></i></span><small class="mm-tasks__pct">{{ Math.round(r.t.percent || 0) }}%</small></span></td>
                      <td><span class="ss-chip" :class="taskTone(r.t)">{{ objectionLabel(r.t.objection) || TASK_STATUS_LABEL[r.t.status] }}</span></td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </template>
          </template>
        </div>
      </div>

      <!--
        底部固定操作条（2.4.0，和任务详情、方案的停靠栏一个标准）：这一步能点的按钮都在这里，不夹在内容中间。
        只在看着会议现在这一步时出（2.5.1）；回看别的环节没有操作条。
      -->
      <footer v-if="dockActions.length" ref="dockEl" class="mm-dt__dock" data-test="mm-meeting-dock">
        <span class="mm-dt__dockcap" :class="{ ok: seenAll }" data-test="mm-meeting-dock-cap">{{ dockCap }}</span>
        <span class="mm-grow"></span>
        <button
          v-for="a in dockActions"
          :key="a.key"
          type="button"
          class="ss-btn"
          :class="{ primary: a.kind === 'primary', ghost: a.kind === 'plain' }"
          :disabled="!!busy"
          :data-test="`mm-action-${a.key}`"
          @click="runAction(a.key)"
        ><i :class="busy === a.key ? 'ri-loader-4-line spin' : actionIcon(a.key)" aria-hidden="true"></i>{{ a.label }}</button>
      </footer>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 会议智能管理 · 会议详情（2.2.0 信息组织：三层模板）。
 * 第一层 概要（sticky）：归属路径（关联的项目 › 本会议）、标题 + 状态、「上传—处理—发言确认—终审—定稿—方案—已派发」环节条。
 *   环节条是唯一的二级导航：默认停在当前环节；点已完成的环节看那一步的记录；还没到的环节不能点（悬停说明那一步做什么）。
 * 第二层 选中环节的内容：上传 = 上传区 + 上传的文件；处理 = 处理进度、处理结果（纪要还在这一步时含纪要）、重新转写；
 *   发言确认 = 确认进度 + 发言；终审 = 纪要；定稿 = 纪要；方案 = 执行方案；已派发 = 关联任务。
 * 处理记录：2.4.1 起在头部会议信息行最右边，点了展开下拉面板（默认收起）。
 * 2.2.0 智能体助手（只出草稿，点了才调）：发言确认里「AI 帮我过一遍我的发言」、纪要里「问纪要」。
 * 2.4.1（用户 2026-12-10）：去掉每个环节内容上方的环节说明（「发言确认 每位发言人确认自己说的话」那一行）；
 *   终审、已派发不放提示条；终审去掉「终审前检查」，只留纪要 + 底部「审核通过」。
 * 按钮按 meeting.get 返回的 my 和状态显示，越权由主进程再拦一次。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { MM_NUDGE_COOLDOWN_MS, type MmConfirmation, type MmFollowup, type MmMeeting, type MmMeetingStatus, type MmProcessStage, type MmTaskView } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { useDialog } from '../../composables/useDialog';
import {
  MEETING_SOURCE_LABEL, MEETING_STATUS_LABEL, MEETING_STEPS, TASK_STATUS_LABEL,
  avatarOf, errorMessage, errorText, fmtClock, meetingStepIndex, mm, mmBoot, objectionLabel, onMmEvent, openLink,
} from './shared';
import {
  FILE_KIND_LABEL, MEETING_STATUS_TONE, STAGE_LABEL, fmtDuration, fmtMs, fmtSize, meetingRoleLabel,
  loadPeople, speakerName, speakerPersonId, type MmMeetingDetail, type MmPeople, type MmTone,
} from './meetingUi';
import type { MinutesPreview } from './pagesLogic';
import TermTip from './TermTip.vue';
import FieldMenu from './FieldMenu.vue';
import UploadPanel from './UploadPanel.vue';
import SpeakerAssignDialog from './SpeakerAssignDialog.vue';
import MinutesDraftSide from './MinutesDraftSide.vue';
import MinutesPanel from './MinutesPanel.vue';
import { useAssistFocus, useAssistHost, useAssistPageOps, assistBus, type AssistMeetingHost } from './assistBus';
import SpeakerBriefAssist from './SpeakerBriefAssist.vue';
import PlanPanel from './PlanPanel.vue';
import NudgeDialog from './NudgeDialog.vue';
import PersonSearchSelect from './PersonSearchSelect.vue';
import { askApproveStale, askReconfirm, mmConfirm, reconfirmAsk } from './mmConfirm';
import { gateExportAudio, gateSignOff, mmObject } from './orgGate';

/** upload = 「上传处理」、review = 「终审定稿」（2.6.0 起上传和处理、终审和定稿各是一格） */
type StageKey = 'upload' | 'confirm' | 'review' | 'plan' | 'dispatched';
type ActionKey = 'pick' | 'retry' | 'confirm' | 'approve' | 'generate' | 'none' | 'goPlan' | 'openSpeakers' | 'goConfirm' | 'goReview' | 'exportAudio' | 'cancel' | 'proxy';

const STAGE_KEYS = MEETING_STEPS.map((s) => s.key as StageKey);
/**
 * 环节按钮沿用原来页签的 data-test（E2E 靠它们点）：纪要现在所处的那个环节（上传处理 / 终审定稿）用 mm-dtab-minutes，
 * 上传 = 原「文件与处理记录」mm-dtab-files，方案 = mm-dtab-plan，已派发 = 原「关联任务」mm-dtab-tasks。
 */
const STAGE_TEST: Record<StageKey, string> = {
  upload: 'mm-dtab-files', confirm: 'mm-dtab-confirm', review: 'mm-dtab-review',
  plan: 'mm-dtab-plan', dispatched: 'mm-dtab-tasks',
};
/** 老链接 / 通知里的页签名 → 环节（minutes = 纪要现在所处的环节，拿到数据后再定） */
const FOCUS_KEY = new Map<string, StageKey | 'minutes'>([
  ['transcript', 'confirm'], ['confirm', 'confirm'], ['files', 'upload'], ['tasks', 'dispatched'], ['minutes', 'minutes'],
  ['upload', 'upload'], ['process', 'upload'], ['review', 'review'], ['final', 'review'], ['plan', 'plan'], ['dispatched', 'dispatched'],
]);
/** 纪要（决议 + 摘要 + 议题）现在放在哪个环节里：转写出来到发言确认完是「处理」的结果，终审起在「终审定稿」 */
function minutesStageOf(st: MmMeetingStatus): StageKey | null {
  if (st === 'pending_upload') return null;
  if (st === 'processing' || st === 'failed' || st === 'pending_assign' || st === 'pending_confirm') return 'upload';
  return 'review';
}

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
/** 「先 AI 重新整理」也占着 approve 这个 busy（按钮一起转圈），提示要说整理、不是定稿 */
const reorganizing = ref(false);
const busyNote = computed(() => {
  const text = reorganizing.value ? i18nT('AI 正在按现在的发言人和文字重新整理纪要') : busy.value ? SLOW_ACTION_TEXT[busy.value] : '';
  return text && busySec.value >= 2 ? i18nT('{text}…已等 {n} 秒', { text, n: busySec.value }) : '';
});

// ── 选中的环节（组件内状态；换会议回到当前环节）。要在下面 immediate 的 focus 监听之前声明（暂时性死区） ──
const stage = ref<StageKey>('upload');
/** 环节是人点的 / 链接指定的（不是打开时自动落的）：只有这时进「方案」才让会议列表收起 */
const explicit = ref(false);
/** 这场会议是否已经按第一次拿到的数据落过环节 */
let landed = false;
/** 链接带来的定位，等拿到数据再落（minutes 要看状态才知道是哪个环节） */
let pendingFocus: { key: StageKey | 'minutes' | null; anchor: string } | null = null;
const anchor = ref('');
const anchorSeq = ref(0);
const logOpen = ref(false);
const logEl = ref<HTMLElement | null>(null);
const logPanelId = computed(() => `mm-process-log-${props.meetingId}`);
const logPanelStyle = ref<Record<string, string>>({});

const live = ref<{ stage: MmProcessStage; progress: number; text?: string; at: number } | null>(null);
const now = ref(Date.now());
const waitFrom = ref(0);

/** 只在 d 有值的模板分支和带判空的逻辑里用 */
const m = computed(() => d.value?.meeting as MmMeeting);
const meId = computed(() => mmBoot.value?.me?.person?.id);
/** 改会议关联的项目（2.1.0）：主持人、创建人、管理员；会议只读时不能改 */
const canEditProjects = computed(() => !!d.value && d.value.projectStatus === 'active'
  && (d.value.my.isHost || m.value.createdBy === meId.value || !!mmBoot.value?.me?.isAdmin));
/** 会议关联的项目（可以没有、也可以多个） */
const linkedProjects = computed<Array<{ id: string; name: string }>>(() => {
  const dt = d.value;
  if (!dt) return [];
  return dt.projects ?? (dt.projectName && m.value.projectId ? [{ id: m.value.projectId, name: dt.projectName }] : []);
});
const projectNames = computed(() => linkedProjects.value.map((p) => p.name).join(i18nT('、')));
/** 下拉里的可选项目：进行中的 + 已经关联着的（哪怕后来结项了，不然一勾别的就被去掉）；点开时才取 */
const projActive = ref<Array<{ id: string; label: string }> | null>(null);
const projLoading = ref(false);
const projSaving = ref(false);
const projOptions = computed(() => {
  const list = [...(projActive.value ?? [])];
  for (const p of [...linkedProjects.value].reverse()) if (!list.some((x) => x.id === p.id)) list.unshift({ id: p.id, label: p.name });
  return list;
});
async function loadProjOptions(): Promise<void> {
  if (projLoading.value) return;
  projLoading.value = true;
  const mid = props.meetingId;
  try {
    const ps = await mm<Array<{ id: string; name: string }>>('project.list', { status: 'active' });
    if (mid === props.meetingId) projActive.value = (ps ?? []).map((p) => ({ id: p.id, label: p.name }));
  } catch (e) {
    notif.error(errorMessage(e));
  } finally {
    projLoading.value = false;
  }
}
/** 勾一个存一个（直接改，不再有「保存 / 取消」） */
async function saveProjects(ids: string[]): Promise<void> {
  if (projSaving.value || !d.value) return;
  // 已归档的项目只读，勾掉它不生效（后台也会拒绝）
  if (linkedProjects.value.some((p) => 'status' in p && p.status === 'archived' && !ids.includes(p.id))) {
    notif.warn(i18nT('已归档的项目不能取消关联'));
    return;
  }
  projSaving.value = true;
  const mid = m.value.id;
  try {
    await mm('meeting.projects.set', { id: mid, projectIds: ids });
    if (mid !== props.meetingId) return;
    notif.success(i18nT('会议关联的项目已保存'));
    await refresh();
  } catch (e) {
    notif.error(errorMessage(e));
  } finally {
    projSaving.value = false;
  }
}
const stepIdx = computed(() => meetingStepIndex(m.value.status));
const curStage = computed<StageKey>(() => STAGE_KEYS[stepIdx.value] || 'upload');
const minStage = computed<StageKey | null>(() => (d.value ? minutesStageOf(m.value.status) : null));
const tone = computed<MmTone>(() => MEETING_STATUS_TONE[m.value.status] || 'muted');
const statusText = computed(() => {
  const st = m.value.status;
  if (st === 'pending_confirm' && d.value?.confirm.total) return i18nT('待确认 {a}/{b}', { a: d.value.confirm.done, b: d.value.confirm.total });
  return MEETING_STATUS_LABEL[st];
});
const procStage = computed<MmProcessStage>(() => live.value?.stage || m.value.process?.stage || 'extract');
const procPct = computed(() => Math.max(0, Math.min(100, Math.round(live.value?.progress ?? m.value.process?.progress ?? 0))));
const myConf = computed(() => m.value.confirmations.find((c) => c.personId === meId.value));
/** 我在这场会议里的发言段数 */
const mySegCount = computed(() => {
  const dt = d.value;
  if (!dt) return 0;
  return dt.meeting.segments.filter((s) => dt.my.myLabels.includes(s.speakerLabel) || speakerPersonId(dt.meeting, s.speakerLabel) === meId.value).length;
});
const hasAudio = computed(() => m.value.files.some((f) => (f.kind === 'audio' || f.kind === 'video') && !!f.path));
const nameOf = (id: string | undefined) => (id ? d.value?.names[id]?.name || '' : '');
const sourceText = computed(() => {
  const kinds = [...new Set(m.value.files.map((f) => f.kind))].map((k) => FILE_KIND_LABEL[k]).join(' / ');
  return kinds ? `${MEETING_SOURCE_LABEL[m.value.source]} ${kinds}` : MEETING_SOURCE_LABEL[m.value.source];
});
/** 参会人头像最多摆 3 个（主持人排第一）：超过时摆前两个和最后一个，中间收成一个「…」（2.4.1，用户 2026-12-10） */
const MAX_ATTENDEES = 3;
const orderedAttendees = computed(() => {
  const ids = m.value.attendeeIds;
  return [...ids.filter((x) => x === m.value.hostId), ...ids.filter((x) => x !== m.value.hostId)];
});
type AttendeeAvatar = { kind: 'person'; id: string } | { kind: 'more'; ids: string[] };
const attendeeAvatars = computed<AttendeeAvatar[]>(() => {
  const all = orderedAttendees.value;
  const person = (id: string): AttendeeAvatar => ({ kind: 'person', id });
  if (all.length <= MAX_ATTENDEES) return all.map(person);
  return [...all.slice(0, MAX_ATTENDEES - 1).map(person), { kind: 'more', ids: all.slice(MAX_ATTENDEES - 1, -1) }, person(all[all.length - 1])];
});
const confirmAll = computed(() => !!d.value?.confirm?.total && d.value.confirm.done >= d.value.confirm.total);
const confirmHint = computed(() => {
  const c = d.value?.confirm;
  if (!c?.total) return '';
  return c.done >= c.total ? i18nT('均已确认') : i18nT('已确认 {a}/{b}', { a: c.done, b: c.total });
});
/** 已离职、还没确认的发言人：主持人可以代为确认或跳过 */
function canProxy(c: MmConfirmation): boolean {
  return !!d.value?.my.isHost && d.value.projectStatus === 'active' && m.value.status === 'pending_confirm' && c.status === 'pending' && !!d.value.names[c.personId]?.left;
}
/**
 * 「确认进度」里逐人催办（2.10.0，用户 2026-12-16「只有一个发言人的时候没有推送发言人确认的按钮了」）：
 * 主持人、发言确认中、这位还没确认、在职、不是自己 —— 和首页「待跟进」里会议那条能催的人一样；发的还是 followup.nudge（只催这一位）。
 */
function canNudgeSpeech(c: MmConfirmation): boolean {
  const dt = d.value;
  return !!dt?.my.isHost && dt.projectStatus === 'active' && dt.meeting.status === 'pending_confirm' && c.status === 'pending'
    && !dt.names[c.personId]?.left && c.personId !== meId.value;
}
/** 这位一小时内催过（手动或到点自动提醒）：还要等几分钟；0 = 现在能催 */
function nudgeWaitMin(c: MmConfirmation): number {
  const wait = (c.remindedAt ?? 0) + MM_NUDGE_COOLDOWN_MS - nudgeNow.value;
  return c.remindedAt && wait > 0 ? Math.ceil(wait / 60_000) : 0;
}
const nudgeNow = ref(Date.now());
/** 有人还在冷却：每 30 秒走一次，冷却到点「催办」自己恢复（和首页一样；原来只在刷新时更新，按钮一直灰着） */
const nudgeCooling = computed(() => (d.value?.meeting.confirmations ?? []).some((c) => !!c.remindedAt && c.remindedAt + MM_NUDGE_COOLDOWN_MS > nudgeNow.value));
let nudgeTick: ReturnType<typeof setInterval> | null = null;
watch(nudgeCooling, (on) => {
  if (on && !nudgeTick) nudgeTick = setInterval(() => { nudgeNow.value = Date.now(); }, 30_000);
  if (!on && nudgeTick) { clearInterval(nudgeTick); nudgeTick = null; }
}, { immediate: true });
onBeforeUnmount(() => { if (nudgeTick) clearInterval(nudgeTick); });
const nudgeFor = ref<{ f: MmFollowup; personIds: string[] } | null>(null);
function nudgeSpeaker(c: MmConfirmation): void {
  const dt = d.value;
  if (!dt) return;
  nudgeFor.value = {
    personIds: [c.personId],
    f: {
      id: `speech_confirm:${dt.meeting.id}`, type: 'speech_confirm', title: dt.meeting.title, subtitle: '',
      targets: [{ id: c.personId, name: nameOf(c.personId) }], urgency: 'week', hint: '', since: 0,
      link: { kind: 'meeting', id: dt.meeting.id }, projectId: '', projectName: '',
    },
  };
}
async function onSpeakerNudged(f: MmFollowup): Promise<void> {
  nudgeFor.value = null;
  notif.success(i18nT('已催办 {p0}：{p1}', { p0: f.targets.map((x) => x.name).join(i18nT('、')), p1: f.title }));
  await refresh();
}
// 换主持人（2.16.0）
const hostPeople = ref<MmPeople | null>(null);
const newHostId = ref('');
const hostSaving = ref(false);
watch(() => !!d.value?.can?.changeHost, (on) => { if (on && !hostPeople.value) loadPeople().then((p) => { hostPeople.value = p; }).catch((e) => notif.error(errorMessage(e))); }, { immediate: true });
async function changeHost(): Promise<void> {
  if (!newHostId.value || hostSaving.value) return;
  hostSaving.value = true;
  try {
    await mm('meeting.host.set', { id: props.meetingId, hostId: newHostId.value });
    notif.success(i18nT('已更换主持人，已通知对方'));
    newHostId.value = '';
    await refresh();
  } catch (e) {
    notif.error(errorMessage(e));
  } finally {
    hostSaving.value = false;
  }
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

// ── 环节条 ──────────────────────────────────────────
/** 能点开的环节：已经走到的；发言确认在有转写内容时、方案在有方案时、已派发在有任务时也能看 */
const reachable = computed(() => {
  const out = new Set<StageKey>();
  const dt = d.value;
  if (!dt) return out;
  STAGE_KEYS.forEach((k, i) => { if (i <= stepIdx.value) out.add(k); });
  const st = dt.meeting.status;
  if (dt.meeting.segments.length) out.add('confirm');
  if (dt.meeting.plan || (['pending_owner', 'plan_confirm', 'dispatched'] as MmMeetingStatus[]).includes(st)) out.add('plan');
  if (st === 'dispatched' || dt.tasks.length) out.add('dispatched');
  return out;
});
function stageTest(k: StageKey): string {
  return k === minStage.value ? 'mm-dtab-minutes' : STAGE_TEST[k];
}
function stageExtra(k: StageKey): string {
  const dt = d.value;
  if (!dt) return '';
  if (k === 'confirm') return dt.confirm?.total ? `${dt.confirm.done}/${dt.confirm.total}` : '';
  if (k === 'dispatched') return dt.tasks.length ? String(dt.tasks.length) : '';
  return '';
}
/** 纪要（决议 + 摘要 + 问纪要 + 议题）显示在纪要现在所处的环节；处理中 / 失败还没有转写内容时先不放 */
const showMinutes = computed(() => !!d.value && stage.value === minStage.value
  && (m.value.segments.length > 0 || !['processing', 'failed'].includes(m.value.status)));
/** 「处理」已经过去时的一行记录 */
const processDoneText = computed(() => {
  if (!d.value || ['pending_upload', 'processing', 'failed'].includes(m.value.status)) return '';
  const at = m.value.process?.finishedAt;
  return at ? i18nT('转写和整理完成于 {t}', { t: fmtMs(at) }) : i18nT('转写和整理已完成');
});
/** 发言确认还没开始时：写清楚下一步谁做什么 */
const canAssignNow = computed(() => !!d.value?.my.isHost && d.value.projectStatus === 'active' && m.value.status === 'pending_assign');
const confirmEmptyText = computed(() => {
  if (!d.value) return '';
  const host = nameOf(m.value.hostId);
  if (m.value.status === 'pending_assign') {
    return d.value.my.isHost
      ? i18nT('先指认认不出的发言人；指认完，每位发言人在这里确认自己的发言')
      : i18nT('等主持人 {name} 指认发言人；之后每位发言人在这里确认自己的发言', { name: host });
  }
  return i18nT('转写和发言人识别完成后，这里显示每位发言人的确认状态');
});

// ── 智能体助手的出现条件：和对应的已有操作一样 ──
/** 「AI 帮我过一遍我的发言」：和「确认我的发言」同一条件，且我有发言 */
/** 已派发：按部门看任务（换会议回到「全部」） */
const taskDept = ref('');
watch(() => props.meetingId, () => { taskDept.value = ''; });
const taskDeptGroups = computed(() => {
  const out = new Map<string, { key: string; name: string; count: number }>();
  for (const t of d.value?.tasks ?? []) {
    const key = t.deptId || 'none';
    const g = out.get(key) ?? { key, name: t.deptName || i18nT('未分配部门'), count: 0 };
    g.count += 1;
    out.set(key, g);
  }
  return [...out.values()];
});
const shownTasks = computed(() => (d.value?.tasks ?? []).map((t, i) => ({ t, i })).filter((r) => !taskDept.value || (r.t.deptId || 'none') === taskDept.value));
const briefRef = ref<InstanceType<typeof SpeakerBriefAssist> | null>(null);
const canBrief = computed(() => !!d.value && d.value.projectStatus === 'active' && m.value.status === 'pending_confirm'
  && myConf.value?.status === 'pending' && mySegCount.value > 0);
/** 纪要助手能不能用一句话改摘要 / 议题：和改纪要摘要同一个条件（主持人；定稿前在指认 / 确认 / 终审，或定稿后修正；项目进行中） */
const canReviseMinutes = computed(() => !!d.value && d.value.my.isHost && d.value.projectStatus === 'active'
  && ['pending_assign', 'pending_confirm', 'pending_review', 'finalized', 'ended', 'pending_owner', 'plan_confirm', 'dispatched'].includes(m.value.status));
/** 会议助手改好、还没应用的纪要草稿（2.5.0 从右侧会议助手来）：这里按它预览 */
const minutesPreview = computed<MinutesPreview | null>(() => {
  const pv = assistBus.minutesPreview;
  return pv && d.value && pv.meetingId === d.value.meeting.id ? pv.draft : null;
});

// ── 会议助手（2.5.0）：报「正在看这场会议」，登记为纪要 / 发言的宿主（预览、定位、改发言前核对） ──
useAssistFocus(() => (d.value ? { meetingId: d.value.meeting.id, label: i18nT('会议「{t}」', { t: d.value.meeting.title }) } : {}));
let assistHost: AssistMeetingHost | null = null;
useAssistHost('meeting', () => {
  const id = d.value?.meeting.id;
  if (!id) return null;
  if (assistHost?.meetingId === id) return assistHost;
  const segOf = (sid: string) => (d.value?.meeting.id === id ? m.value.segments.find((g) => g.id === sid) : undefined);
  assistHost = {
    meetingId: id,
    title: () => m.value.title,
    savedMinutes: () => ({ summaryLines: [...m.value.summaryLines], topics: m.value.topics.map((t) => ({ id: t.id, title: t.title, segmentIds: [...t.segmentIds] })) }),
    segText: (sid) => segOf(sid)?.text ?? null,
    // 主持人改了已确认的人的发言：每人问一次要不要请他重新确认（和手动改发言同一个问法）
    askReconfirm: async (sids) => {
      const out: Record<string, boolean> = {};
      if (!d.value?.my.isHost) return out;
      const groups = new Map<string, { kind: 'confirmed' | 'new'; sids: string[] }>();
      for (const sid of sids) {
        const g = segOf(sid);
        const owner = g ? speakerPersonId(m.value, g.speakerLabel) : undefined;
        const kind = owner ? reconfirmAsk(m.value, owner, meId.value) : null;
        if (!owner || !kind) continue;
        const x = groups.get(owner) ?? { kind, sids: [] };
        x.sids.push(sid);
        groups.set(owner, x);
      }
      for (const [owner, x] of groups) {
        const r = await askReconfirm(d.value.names[owner]?.name || owner, x.kind, 'text', m.value.status === 'pending_review');
        if (r === null) return null;
        for (const sid of x.sids) out[sid] = r;
      }
      return out;
    },
    revealMinutes: () => { if (minStage.value) pickStage(minStage.value); },
    // 引用的段：本环节显示着发言 / 纪要就在这里定位，否则先切到纪要所在的环节
    jump: (sid) => {
      if (!showMinutes.value && stage.value !== 'confirm' && minStage.value) pickStage(minStage.value);
      jumpTo(sid);
    },
    segLabel: (sid) => {
      const g = segOf(sid);
      return g && d.value ? `${speakerName(d.value, g.speakerLabel)} · ${fmtClock(g.start)}` : '';
    },
    canReviseMinutes: () => canReviseMinutes.value,
  };
  return assistHost;
});
const previewDetail = computed<MmMeetingDetail>(() => {
  const base = d.value!;
  const pv = minutesPreview.value;
  if (!pv) return base;
  return {
    ...base,
    meeting: {
      ...base.meeting,
      ...(pv.summaryLines ? { summaryLines: pv.summaryLines } : {}),
      ...(pv.topics ? { topics: pv.topics.map((t, k) => ({ id: t.id || `tp_${k + 1}`, title: t.title, segmentIds: [...t.segmentIds] })) } : {}),
    },
  };
});

/**
 * 提示条只是说明。2.4.1（用户 2026-12-10）：终审、已派发不放 —— 状态标签和环节条已经写明；
 * 终审的「审核通过」照旧在底部操作条里（dockActions 仍按 banner 算），已派发没有按钮、也就没有操作条。
 * 2.4.2（用户 2026-12-11「这是整个会议的状态条，不要固定在每个环节下显示」）：只在会议现在所处的那个环节里显示，
 * 回看别的环节时不放；2.5.1 起底部操作条也只在当前环节出（见 dockActions）。
 */
const BANNERLESS: ReadonlySet<MmMeetingStatus> = new Set(['pending_review', 'dispatched']);
const showBanner = computed(() => !!d.value && !BANNERLESS.has(m.value.status) && stage.value === curStage.value);

/** quiet：不放提示条，只给底部操作条按钮（比如已确认本人发言的主持人还有「更正发言人」） */
interface Banner { tone: MmTone; icon: string; title: string; desc?: string; quiet?: boolean; actions: Array<{ key: ActionKey; label: string; kind: 'primary' | 'soft' | 'plain' }> }

/** 指认 / 更正发言人弹窗（提示条右侧按钮打开） */
const speakersOpen = ref(false);
/** 主持人在发言确认 / 终审时可以「更正发言人」（声纹认错了整组改） */
const canCorrectSpeakers = computed(() => !!d.value && d.value.my.isHost && d.value.projectStatus === 'active'
  && (d.value.meeting.status === 'pending_confirm' || d.value.meeting.status === 'pending_review'));
/** 指认完进了下一环节、或已经过了能改发言人的环节：弹窗自动关 */
watch(() => d.value?.meeting.status, (cur, before) => {
  if (!speakersOpen.value || !before || cur === before) return;
  if (before === 'pending_assign' || !(cur === 'pending_confirm' || cur === 'pending_review')) speakersOpen.value = false;
});

/** 发言确认里本人发言已经看过几段（MinutesPanel 报上来；只是提示，不拦确认） */
const speechSeen = ref<{ seen: number; total: number } | null>(null);
watch([() => d.value?.meeting.id, stage], () => { speechSeen.value = null; });
/**
 * 底部操作条上的按钮 = 会议现在这一步的动作，只在看着这一步时出（2.5.1，用户 2026-12-11「这个常驻的底部的不要」：
 * 回看上传 / 处理等别的环节时，原来还常驻一条「你现在可以 · 指认发言人 / 更正发言人 / 去核对我的发言」）。
 * 要做这一步的事，点环节条上亮着的那一格回来（提示条、操作条都在那里）。
 */
const dockActions = computed<Banner['actions']>(() => (stage.value === curStage.value ? banner.value?.actions ?? [] : []));
const seenAll = computed(() => !!speechSeen.value && speechSeen.value.seen >= speechSeen.value.total);
/** 操作条左边一句：在核对本人发言时写看过几段，其余写「你现在可以」 */
const dockCap = computed(() => {
  const v = speechSeen.value;
  if (v && dockActions.value.some((a) => a.key === 'confirm')) {
    return v.seen >= v.total ? i18nT('你的 {n} 段发言都看过了', { n: v.total }) : i18nT('已看过 {a} / {b} 段', { a: v.seen, b: v.total });
  }
  return i18nT('你现在可以');
});
const ACTION_ICON: Partial<Record<ActionKey, string>> = {
  pick: 'ri-upload-2-line', retry: 'ri-refresh-line', cancel: 'ri-close-circle-line', confirm: 'ri-check-double-line', approve: 'ri-file-shield-2-line',
  generate: 'ri-list-check-3', none: 'ri-flag-line', openSpeakers: 'ri-user-search-line', goConfirm: 'ri-chat-check-line', goReview: 'ri-file-search-line',
  goPlan: 'ri-user-star-line',
};
function actionIcon(k: ActionKey): string {
  return ACTION_ICON[k] || 'ri-arrow-right-line';
}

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
        ? { tone: 'warn', icon: 'ri-user-search-line', title: i18nT('有 {n} 位发言人没认出来，请先指认', { n }), desc: i18nT('试听片段后从参会人里选人；客户、嘉宾标「外部人员」，杂音标「无效」；全部指认完就请各发言人确认自己的发言'), actions: act('openSpeakers', i18nT('指认发言人')) }
        : wait(i18nT('等待主持人 {name} 指认发言人', { name: host }));
    }
    case 'pending_confirm': {
      const c = dt.confirm;
      if (myConf.value?.status === 'pending') {
        const returned = myConf.value.returnedAt ? i18nT('主持人退回了你的发言：{note}。改完后重新确认。', { note: myConf.value.returnNote || i18nT('（没有写原因）') }) : '';
        return { tone: returned ? 'warn' : 'brand', icon: 'ri-chat-check-line', title: i18nT('请核对你的 {n} 段发言', { n: mySegCount.value }), desc: returned || i18nT('在下面「我的发言」里逐段核对：有误直接修改，不是你说的标「这段不是我」；核对完点底部的「确认我的发言」'), actions: act('confirm', i18nT('确认我的发言')) };
      }
      // 已经确认过本人发言：不放提示条（2.6.0，用户 2026-12-11 截图「删除」）；确认进度看环节条上「发言确认 a/b」。
      // 主持人的「更正发言人」照旧在底部操作条里（quiet 只藏提示条）
      if (myConf.value?.status === 'confirmed') return { tone: 'ok', icon: 'ri-check-double-line', title: i18nT('你已确认本人发言'), quiet: true, actions: [] };
      return { tone: 'brand', icon: 'ri-chat-check-line', title: i18nT('发言人确认中 {a}/{b}', { a: c.done, b: c.total }), desc: my.isHost ? i18nT('全部确认后自动进入你的终审；超时未确认的系统自动催办') : i18nT('全部确认后进入主持人终审'), actions: stage.value === 'confirm' ? [] : [{ key: 'goConfirm', label: i18nT('查看确认进度'), kind: 'soft' }] };
    }
    case 'pending_review':
      return my.isHost
        ? { tone: 'brand', icon: 'ri-check-line', title: i18nT('{n} 位发言人已全部确认，等你终审', { n: dt.confirm.total }), desc: i18nT('先看下面的检查结果和纪要：可直接修改任意段落，或把某段退回给指定发言人（只有被退回的人需要重新确认）；没问题点底部的「审核通过」'), actions: act('approve', i18nT('审核通过')) }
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
      // 主持人这一侧不放提示条（2.6.0，用户 2026-12-11 截图「删除篮框」）：说明在「方案」里「指定任务负责人」那一栏，状态标签写着「待指定负责人」
      return my.isHost
        ? null
        : wait(i18nT('执行方案已生成，等待主持人 {name} 指定任务负责人', { name: host }));
    case 'plan_confirm':
      // 任务负责人这一侧不放横幅（用户 2026-12-06：「请确认执行方案」这张卡不要）：状态标签和环节条已经写明「方案待确认」，确认按钮在「方案」底部
      return my.isPlanOwner
        ? null
        : wait(i18nT('等待任务负责人 {name} 确认方案', { name: (mt.plan?.ownerIds?.length ? mt.plan.ownerIds : mt.plan?.ownerId ? [mt.plan.ownerId] : []).map((id) => nameOf(id)).filter(Boolean).join(i18nT('、')) }));
    case 'dispatched':
      // 2.4.1（用户 2026-12-10）：已派发不放提示条、底部也不放「查看关联任务」（环节条上点「已派发」就是关联任务）
      return { tone: 'ok', icon: 'ri-send-plane-line', title: i18nT('已派发 {n} 项任务', { n: dt.tasks.length || mt.taskIds.length }), desc: i18nT('各部门负责人接收后开始执行，进度在「任务」里跟进'), actions: [] };
    default:
      return null;
  }
});

/** 切到某个环节（只认能点开的）；换了环节，上一处的段落高亮不带过去 */
function setStage(k: StageKey, byUser: boolean): void {
  if (k !== stage.value) anchor.value = '';
  stage.value = k;
  if (byUser) explicit.value = true;
}
function pickStage(k: StageKey): void {
  if (reachable.value.has(k)) setStage(k, true);
}
/** 助手里的引用 / 核对项：在本环节的发言或纪要里定位并高亮那一段 */
function jumpTo(segmentId: string): void {
  anchor.value = segmentId;
  anchorSeq.value += 1;
}
/** 上传区「看处理记录」：展开头部的处理记录面板（头部吸顶，不用滚） */
function openLog(): void {
  logOpen.value = true;
}
/**
 * 面板量着会议详情的滚动区放：高度到滚动区（和窗口）下沿为止、宽度到滚动区左沿为止。
 * 头部吸顶，面板超出的部分怎么滚都看不到；处理失败时最后几行往往就是原因（审查后补的）。
 */
function fitLogPanel(): void {
  const drop = logEl.value;
  const box = drop?.closest('.mm-dt') as HTMLElement | null;
  if (!drop || !box) return;
  const b = box.getBoundingClientRect();
  const r = drop.getBoundingClientRect();
  if (!b.width || !b.height) return; // 没布局（测试环境）就用样式表里的默认尺寸
  const rtl = getComputedStyle(drop).direction === 'rtl';
  const h = Math.min(420, Math.min(b.bottom, window.innerHeight) - (r.bottom + 6) - 10);
  const w = Math.min(460, rtl ? b.right - r.left - 12 : r.right - b.left - 12);
  logPanelStyle.value = { maxHeight: `${Math.max(120, Math.round(h))}px`, width: `${Math.max(240, Math.round(w))}px` };
}
/** 处理记录面板开着时：点面板外面、按 Esc 收起。上传区的「查看日志」本身就是打开它的，点它不先收起（不然一收一开闪一下） */
function onLogOutside(e: Event): void {
  const el = logEl.value;
  if (el && e.target instanceof Node && el.contains(e.target)) return;
  if (e.target instanceof Element && e.target.closest('[data-mm-log-trigger]')) return;
  logOpen.value = false;
}
function onLogKey(e: KeyboardEvent): void {
  if (e.key !== 'Escape' || e.isComposing || e.defaultPrevented) return;
  const inside = !!logEl.value?.contains(document.activeElement);
  logOpen.value = false;
  if (inside) logEl.value?.querySelector<HTMLElement>('[data-test="mm-process-log-toggle"]')?.focus();
}
function unbindLogClose(): void {
  document.removeEventListener('pointerdown', onLogOutside, true);
  document.removeEventListener('keydown', onLogKey, true);
  window.removeEventListener('resize', fitLogPanel);
}
watch(logOpen, (open) => {
  unbindLogClose();
  if (!open) return;
  fitLogPanel();
  document.addEventListener('pointerdown', onLogOutside, true);
  document.addEventListener('keydown', onLogKey, true);
  window.addEventListener('resize', fitLogPanel);
});
onBeforeUnmount(unbindLogClose);

/** 链接带来的定位：环节落到那一步（到不了的落当前环节），段落锚点进「发言确认」并高亮 */
function applyFocus(): void {
  const f = pendingFocus;
  if (!f || !d.value) return;
  pendingFocus = null;
  const k = f.key === 'minutes' ? minStage.value ?? 'upload' : f.key;
  if (k && reachable.value.has(k)) setStage(k, true);
  if (f.anchor) { anchor.value = f.anchor; anchorSeq.value += 1; }
}

// 首页 / 通知点进来：定位到环节或段落
watch(() => props.focus?.seq, () => {
  const f = props.focus;
  if (!f) return;
  const asKey = (k: string | undefined) => (k ? FOCUS_KEY.get(k) ?? null : null);
  // 定位到某段发言（「这段不是我」等通知）：发言都在「发言确认」里核对
  const seg = f.anchor && !asKey(f.anchor) ? f.anchor : '';
  pendingFocus = { key: seg ? 'confirm' : asKey(f.tab) ?? asKey(f.anchor), anchor: seg };
  if (landed) applyFocus();
}, { immediate: true });

/**
 * 打开会议时落在哪个环节：第一次拿到数据时落当前环节（链接指定了就落那里）；之后别处改了会议（刷新）不把人拽走，
 * 选中的环节到不了了才回当前环节。自己做了操作、操作前正看着当前环节的，跟到新的当前环节（见 followCurrent）。
 */
watch(d, (v) => {
  if (!v) return;
  if (!landed) {
    landed = true;
    explicit.value = false;
    setStage(curStage.value, false);
    applyFocus();
  } else if (pendingFocus) {
    applyFocus();
  }
  if (!reachable.value.has(stage.value)) setStage(curStage.value, false);
});
/** 自己做了推进环节的操作：操作前正看着当前环节的，刷新后跟到新的当前环节 */
function followCurrent(wasCurrent: boolean): void {
  if (wasCurrent && d.value && stage.value !== curStage.value) setStage(curStage.value, true);
}
watch(() => props.meetingId, () => {
  speakersOpen.value = false;
  landed = false;
  explicit.value = false;
  anchor.value = '';
  logOpen.value = false;
  projActive.value = null;
  d.value = null;
  void refresh();
});

async function refresh(): Promise<void> {
  const id = props.meetingId;
  try {
    const r = await mm<MmMeetingDetail>('meeting.get', { id });
    if (id !== props.meetingId) return;
    d.value = r;
    nudgeNow.value = Date.now();
    error.value = '';
    if (r?.meeting?.status !== 'processing') live.value = null;
  } catch (e) {
    error.value = errorMessage(e);
  }
}
async function onChildChanged(): Promise<void> {
  const wasCurrent = !!d.value && stage.value === curStage.value;
  emit('changed');
  await refresh();
  followCurrent(wasCurrent);
}
/** 连着来的变更事件合成一次刷新（一次操作主进程可能发好几个 changed） */
let refreshTimer: ReturnType<typeof setTimeout> | null = null;
function scheduleRefresh(): void {
  if (refreshTimer) clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => { refreshTimer = null; void refresh(); }, 300);
}

async function exportAudio(fileId?: string): Promise<void> {
  if (!d.value || busy.value) return;
  if (!(await gateExportAudio(i18nT('导出会议录音'), mmObject('meeting', d.value.meeting.id)))) return;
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

/** 审核通过前先按现在的发言人和文字重新整理纪要：整理完停在纪要让主持人核对，不自动通过 */
async function reorganizeBeforeApprove(id: string): Promise<void> {
  busy.value = 'approve';
  reorganizing.value = true;
  error.value = '';
  if (minStage.value) setStage(minStage.value, true);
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
    reorganizing.value = false;
  }
}

/**
 * 环节上的按钮（提示条 / 底部操作条 / 「上传文件」）。返回 true = 做了；false = 没做（取消了确认框、正在忙、出错 —— 错误在 error 里）。
 * 会议助手替人点按钮（2.14.0）也走这里：和人点同一个函数，权限、确认框、提示一样。
 */
async function runAction(key: ActionKey): Promise<boolean> {
  if (key === 'goPlan') { pickStage('plan'); return true; }
  if (key === 'openSpeakers') { speakersOpen.value = true; return true; }
  if (key === 'goConfirm') { pickStage('confirm'); return true; }
  if (key === 'goReview') { pickStage('review'); return true; }
  if (!d.value || busy.value) return false;
  // 先清掉上一次的错误：取消确认框返回 false 时不能把旧错误当成这次的（助手卡片会把它再抛一遍）
  error.value = '';
  const id = d.value.meeting.id;
  const rev = d.value.my.confirmRev;
  if (key === 'approve') {
    // 纪要还标着「需要重新整理」：一个框里选「先 AI 重新整理」还是「仍然审核通过」（2026-12-05 整合，原来是两个框）
    if (d.value.meeting.minutesStale) {
      const pick = await askApproveStale();
      if (pick === null) return false;
      if (pick === 'reorganize') { await reorganizeBeforeApprove(id); return true; }
      if (!(await gateSignOff(i18nT('纪要审核通过（定稿）'), undefined, mmObject('meeting', id)))) return false;
    } else if (!(await gateSignOff(i18nT('纪要审核通过（定稿）'), () => mmConfirm(i18nT('审核通过后纪要锁定，不能再改，并通知全部参会人。确定通过？')), mmObject('meeting', id)))) return false;
  }
  if (key === 'none' && !(await mmConfirm(i18nT('确定无需生成任务？会议将直接结束。')))) return false;
  if (key === 'cancel' && !(await mmConfirm(i18nT('取消这场会议的处理？重新转写的会保留原来的结果；第一次处理的可以之后重试或换文件。')))) return false;
  const wasCurrent = stage.value === curStage.value;
  busy.value = key;
  error.value = '';
  /** 选文件的对话框取消了 = 没做 */
  let picked = true;
  try {
    if (key === 'pick') {
      const r = await mm<unknown>('meeting.pickFiles', { id });
      if (r) notif.success(i18nT('文件已上传，开始处理'));
      else picked = false;
    } else if (key === 'retry') {
      await mm('meeting.retry', { id });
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
    } else if (key === 'none') {
      await mm('meeting.decide', { id, decision: 'none' });
    }
    await refresh();
    if (key === 'generate') pickStage('plan');
    else followCurrent(wasCurrent);
    emit('changed');
    return picked;
  } catch (e) {
    error.value = errorMessage(e);
    notif.error(errorMessage(e));
    // 主持人刚改过我的发言（版本对不上）：直接刷新，让人看到最新内容再确认（刷新会清掉错误提示，刷完再放回去）
    if (key === 'confirm') { const msg = errorMessage(e); void refresh().then(() => { error.value = msg; }); }
    return false;
  } finally {
    busy.value = '';
  }
}

// ── 会议助手（2.14.0，用户 2026-12-17「助手里生成任务不给生，点页面上的按钮却能生成，这俩表现要一致」「加上操作页面的能力」）──
// 页面上这一步的按钮登记给助手：助手出一张卡，点了就是调同一个 runAction（权限、确认框、提示都和人点一样）。
/** 已经有专门本事的（确认发言 / 审核通过 / 重试）助手照原来的确认卡走，不重复登记 */
const ASSIST_SKIP = new Set<ActionKey>(['confirm', 'approve', 'retry']);
/** 用户可能怎么说（和原话比对，最长的优先：「不需要生成任务」不会认成「生成任务」）—— 比对模式，不是界面文案 */
const ASSIST_SAY: Partial<Record<ActionKey, string[]>> = {
  pick: ['上传文件', '上传会议文件', '重新上传', '换文件', '换个文件', '选文件', '传文件', 'upload'],
  cancel: ['取消处理', '停止处理', '别处理了', 'cancel processing', 'stop processing'],
  generate: ['生成任务', '拆任务', '拆成任务', '生成执行方案', '生成方案', 'generate tasks', 'generate the plan'],
  none: ['无需生成任务', '不需要生成任务', '不用生成任务', '不生成任务', '不要生成任务', 'no tasks', 'no need for tasks'],
  openSpeakers: ['指认发言人', '更正发言人', '认发言人', '改发言人', 'identify speakers'],
  goConfirm: ['确认进度', '查看确认进度'],
  goReview: ['去终审'],
  goPlan: ['去方案', '看方案'],
};
function assistDesc(key: ActionKey): string {
  switch (key) {
    case 'pick': return i18nT('打开选文件的窗口，选好后上传并开始转写整理');
    case 'cancel': return i18nT('取消这场会议的处理（页面会再问一次）');
    case 'generate': return i18nT('由 AI 按决议事项拆成执行方案和任务清单，下一步由主持人指定任务负责人');
    case 'none': return i18nT('不生成任务，会议直接结束（页面会再问一次）');
    case 'openSpeakers': return i18nT('打开指认发言人的面板');
    case 'goConfirm': return i18nT('切到「发言确认」看谁还没确认');
    case 'goReview': return i18nT('切到「终审定稿」');
    case 'goPlan': return i18nT('切到「方案」');
    default: return '';
  }
}
useAssistPageOps(() => {
  const dt = d.value;
  if (!dt) return [];
  const id = dt.meeting.id;
  const acts = [...(banner.value?.actions ?? [])];
  // 「上传的文件」旁边的「上传文件」（会议还没上传 / 处理失败时，主持人）
  if (dt.my.isHost && dt.projectStatus === 'active' && (dt.meeting.status === 'pending_upload' || dt.meeting.status === 'failed') && !acts.some((a) => a.key === 'pick')) {
    acts.push({ key: 'pick', label: i18nT('上传文件'), kind: 'plain' });
  }
  return acts.filter((a) => !ASSIST_SKIP.has(a.key)).map((a) => ({
    id: `meeting:${id}:${a.key}`,
    label: a.label,
    desc: assistDesc(a.key) || banner.value?.title || '',
    say: ASSIST_SAY[a.key] ?? [],
    run: async (): Promise<boolean> => {
      if (busy.value) throw new Error(i18nT('页面上正在处理别的操作，稍等再点'));
      const ok = await runAction(a.key);
      if (!ok && error.value) throw new Error(error.value);
      return ok;
    },
  }));
});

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

/**
 * 正在「方案」里改方案（任务负责人、方案待确认，且是自己点进 / 链接带进「方案」的）：告诉会议页把左边的会议列表收起来，
 * 给任务清单腾宽度（2.5.0 起对话在右侧会议助手里，右边还要再占一栏）。打开会议时自动落在「方案」不收（一进「会议」就收起来反而找不到列表，2026-12-06 真窗口里试过）。
 */
const wide = computed(() => stage.value === 'plan' && explicit.value && !!d.value && d.value.meeting.status === 'plan_confirm' && (!!d.value.my.isPlanOwner || !!d.value.my.isHost));
watch(wide, (v) => emit('wide', v), { immediate: true });
/* 吸顶部分（会议头，含环节条）的高度量出来交给方案面板（把改过的行滚出来时别停在它下面） */
const headEl = ref<HTMLElement | null>(null);
const dockEl = ref<HTMLElement | null>(null);
const headH = ref(0);
const stuckStyle = computed(() => (headH.value ? { '--mm-dt-head-h': `${headH.value}px` } : undefined));
let stuckRo: ResizeObserver | null = null;
/**
 * 会议信息行放不下时（2.4.2 多了「项目」字段，列表展开时 1440 宽的窗口就放不下）：主持人 / 参会人换到第二行靠左、处理记录靠右，
 * 第一行末尾那根竖线分隔不再显示（不然挂在行尾）。原来标题上方的路径行去掉了，头部总高度和以前差不多。
 */
const metaWrapped = ref(false);
function measureStuck(): void {
  headH.value = Math.floor(headEl.value?.getBoundingClientRect().height ?? 0);
  const info = headEl.value?.querySelector<HTMLElement>('.mm-dt__info');
  const people = headEl.value?.querySelector<HTMLElement>('.mm-dt__people');
  metaWrapped.value = !!info && !!people && people.getBoundingClientRect().top >= info.getBoundingClientRect().bottom - 2;
}
watch(headEl, (h) => {
  stuckRo?.disconnect();
  stuckRo = null;
  measureStuck();
  if (typeof ResizeObserver === 'undefined' || !h) return;
  stuckRo = new ResizeObserver(measureStuck);
  stuckRo.observe(h);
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
.mm-dt { display: grid; gap: 16px; align-content: start; min-width: 0; padding: 0 26px 26px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-6); background: var(--color-bg-card); box-shadow: var(--mm-shadow-card); }
.mm-dt > .ss-note:first-child { margin-top: 22px; }
.mm-grow { flex: 1; }

.mm-dt__sticky {
  position: sticky; top: 0; z-index: 4; /* 比底部操作条（3）高：处理记录面板从这里往下展开，窗口矮时会压到操作条上 */ display: grid; gap: 8px; margin: 0 -26px; padding: 16px 26px 0;
  background: color-mix(in srgb, var(--color-bg-card) 92%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border-radius: var(--radius-6) var(--radius-6) 0 0; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle));
}
.mm-dt__titlerow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mm-dt__titlerow h3 { margin: 0; font-size: 20px; font-weight: 700; letter-spacing: -.02em; line-height: 1.3; }

/* 环节条 = 唯一的二级导航 */
.mm-stages { overflow-x: auto; scrollbar-width: thin; }
.mm-steps { list-style: none; margin: 0; padding: 0 0 12px; display: flex; align-items: center; gap: 0; font-size: var(--font-size-md); color: var(--color-text-secondary); }
.mm-steps li { display: inline-flex; align-items: center; white-space: nowrap; }
.mm-steps li + li::before { content: ''; width: 16px; height: 2px; margin: 0 4px; border-radius: 1px; background: var(--color-border); flex: none; }
.mm-steps__btn { position: relative; display: inline-flex; align-items: center; gap: 6px; height: 32px; padding: 0 12px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); color: inherit; font: inherit; white-space: nowrap; }
button.mm-steps__btn { cursor: pointer; color: var(--color-text-primary); transition: border-color var(--mm-t-fast, .15s) ease, background-color var(--mm-t-fast, .15s) ease, color var(--mm-t-fast, .15s) ease, box-shadow var(--mm-t-fast, .15s) ease, transform var(--mm-t-fast, .15s) var(--mm-ease-out, ease); }
button.mm-steps__btn:hover { border-color: var(--color-brand); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); box-shadow: 0 2px 8px color-mix(in srgb, var(--color-brand) 16%, transparent); transform: translateY(-1px); }
button.mm-steps__btn:active { transform: none; }
button.mm-steps__btn:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-steps__btn.on, button.mm-steps__btn.on:hover { border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 12%, var(--color-bg-card)); color: var(--color-brand); font-weight: 700; box-shadow: none; transform: none; }
.mm-steps__btn.off { border-style: dashed; background: transparent; color: var(--color-text-muted); cursor: not-allowed; }
.mm-steps__lock { font-size: 12px; }
.mm-steps__dot { width: 16px; height: 16px; border-radius: 50%; background: var(--color-bg-hover); border: 1.5px solid var(--color-border); flex: 0 0 auto; display: inline-grid; place-items: center; font-style: normal; font-size: 11px; box-sizing: border-box; }
.mm-steps li.done .mm-steps__dot { background: color-mix(in srgb, var(--color-brand) 80%, var(--color-bg-card)); border-color: transparent; color: var(--color-on-accent, #fff); }
.mm-steps li.done + li::before, .mm-steps li.cur::before { background: color-mix(in srgb, var(--color-brand) 55%, var(--color-border)); }
.mm-steps li.cur .mm-steps__btn:not(.on) { border-color: color-mix(in srgb, var(--color-brand) 55%, var(--color-border)); }
.mm-steps li.cur .mm-steps__dot { background: var(--color-brand); border-color: transparent; box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 22%, transparent); }
.mm-steps li.bad .mm-steps__btn { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 55%, var(--color-border)); }
.mm-steps li.bad .mm-steps__dot { background: var(--color-danger); border-color: transparent; box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-danger) 22%, transparent); }
.mm-dt__extra { padding: 0 6px; border-radius: var(--radius-3); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 11px; font-weight: 600; font-variant-numeric: tabular-nums; }
.mm-dt__procline { display: flex; align-items: center; gap: 10px; padding-bottom: 8px; }
.mm-dt__procbar { flex: 1; height: 4px; border-radius: 2px; background: var(--color-bg-hover); overflow: hidden; }
.mm-dt__procbar i { display: block; height: 100%; background: var(--color-brand); transition: width 320ms var(--mm-ease-out); }
.mm-dt__procline small { color: var(--color-brand); font-size: var(--font-size-sm); white-space: nowrap; font-variant-numeric: tabular-nums; }

.mm-dt__meta { display: flex; align-items: center; flex-wrap: wrap; gap: 6px 16px; min-height: 28px; }
.mm-dt__info { margin: 0; display: flex; align-items: center; flex-wrap: wrap; gap: 4px 16px; color: var(--color-text-secondary); font-size: var(--font-size-md); }
.mm-dt__info > span { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.mm-dt__info i, .mm-dt__host i { color: var(--color-text-muted); font-size: 15px; }
/* 「项目」字段（2.4.2）：名字可以很长，整格可收缩、名字省略 */
/* 限宽：项目名长 / 关联了好几个时不把主持人、参会人挤到下一行；完整名字悬停看（title） */
.mm-dt__info > .mm-dt__field { min-width: 0; max-width: 280px; overflow: hidden; }
.mm-dt__flink { flex: 0 1 auto; min-width: 0; border: 0; background: none; padding: 0 2px; font: inherit; font-weight: 600; color: var(--color-brand); cursor: pointer; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-dt__flink:hover { text-decoration: underline; }
.mm-dt__flink:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; border-radius: 3px; }
.mm-dt__fnone { font-weight: 500; color: var(--color-text-muted); }
.mm-dt__brief { display: inline-flex; align-items: center; gap: 5px; white-space: nowrap; }
.mm-dt__metasep { width: 1px; height: 16px; background: var(--color-border); }
/* 只藏不让位（visibility）：让位的话少了 17px 就又放得下一行 → 分隔线回来 → 又换行，来回跳 */
.mm-dt__meta.wrapped .mm-dt__metasep { visibility: hidden; }
.mm-dt__people { display: inline-flex; align-items: center; gap: 10px; min-width: 0; flex-wrap: wrap; }
.mm-dt__host { display: inline-flex; align-items: center; gap: 5px; color: var(--color-text-secondary); font-size: var(--font-size-md); white-space: nowrap; }
.mm-dt__plabel { display: inline-flex; align-items: center; gap: 6px; color: var(--color-text-secondary); font-size: var(--font-size-md); white-space: nowrap; }
.mm-dt__plabel b { padding: 0 7px; border-radius: var(--radius-pill); font-size: 11.5px; font-weight: 600; line-height: 20px; background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-dt__plabel b.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }

/* 操作横幅：干净扁平条，去掉厚重方底图标框 */
.mm-banner {
  display: flex; align-items: center; gap: 10px 12px; padding: 11px 14px; border-radius: var(--radius-4);
  border: 1px solid color-mix(in srgb, var(--color-brand) 20%, var(--color-border-subtle));
  background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card)); flex-wrap: wrap;
}
.mm-banner__icon {
  display: inline-flex; align-items: center; justify-content: center;
  color: var(--color-brand); font-size: 18px; flex: 0 0 auto;
}
.mm-banner__text { flex: 1; min-width: 220px; display: grid; gap: 2px; }
.mm-banner__text strong { font-size: 14px; font-weight: 650; }
.mm-banner__text small { color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.55; }
/*
  底部固定操作条（2.4.0）：和「方案」的停靠栏同一个做法 —— 粘在滚动区域底边（会议详情自己滚），左右撑到卡片边（卡片左右内边距 26px）。
  bottom 是 -26px：sticky 的参照范围不含滚动容器的内边距，写 0 会停在离底边 26px 的地方。
*/
.mm-dt__dock {
  position: sticky; bottom: -26px; z-index: 3; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; min-width: 0;
  margin: 0 -26px -26px; padding: 12px 26px 14px;
  background: color-mix(in srgb, var(--color-bg-card) 94%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: 0 0 var(--radius-6) var(--radius-6);
  box-shadow: 0 -10px 20px -16px color-mix(in srgb, var(--color-text-primary) 28%, transparent);
}
.mm-dt__dockcap { font-size: 12.5px; color: var(--color-text-secondary); }
.mm-dt__dockcap.ok { color: var(--color-success); font-weight: 600; }
.mm-dt__dock .ss-btn { display: inline-flex; align-items: center; gap: 4px; }
.mm-banner.ok { border-color: color-mix(in srgb, var(--color-success) 24%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-success) 4.5%, var(--color-bg-card)); }
.mm-banner.ok .mm-banner__icon { color: var(--color-success); }
.mm-banner.warn { border-color: color-mix(in srgb, var(--color-warning) 26%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-warning) 5%, var(--color-bg-card)); }
.mm-banner.warn .mm-banner__icon { color: var(--color-warning); }
.mm-banner.bad { border-color: color-mix(in srgb, var(--color-danger) 26%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-danger) 4.5%, var(--color-bg-card)); }
.mm-banner.bad .mm-banner__icon { color: var(--color-danger); }
.mm-banner.muted { border-color: var(--mm-line-soft, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-bg-hover) 55%, transparent); }
.mm-banner.muted .mm-banner__icon { color: var(--color-text-secondary); }

.mm-btn {
  display: inline-flex; align-items: center; justify-content: center; gap: 6px; min-width: 84px; height: var(--mm-ctl-h, 34px); padding: 0 15px; border-radius: var(--mm-ctl-r, 8px);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-primary);
  font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; white-space: nowrap;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease;
}
.mm-btn:disabled { opacity: .55; cursor: not-allowed; }
.mm-btn.primary { background: var(--color-brand); border-color: var(--color-brand); color: var(--color-on-accent); box-shadow: 0 1px 2px color-mix(in srgb, var(--color-brand) 28%, transparent); }
.mm-btn.primary:hover:where(:not(:disabled)) { background: var(--color-brand-hover, var(--color-brand)); border-color: var(--color-brand-hover, var(--color-brand)); box-shadow: 0 3px 10px color-mix(in srgb, var(--color-brand) 28%, transparent); }
.mm-btn.soft { background: color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 28%, var(--color-border)); color: var(--color-brand); }
.mm-btn.soft:hover:where(:not(:disabled)) { background: color-mix(in srgb, var(--color-brand) 13%, var(--color-bg-card)); }
.mm-btn.plain:hover:where(:not(:disabled)) { border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); color: var(--color-brand); }

.mm-dt__grid { display: grid; grid-template-columns: minmax(0, 1fr); gap: 20px; align-items: start; }
.mm-dt__hostchange { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mm-dt__hostchange > span { flex: 1 1 260px; }
.mm-dt__hostchange :deep(.mm-pss) { flex: 0 1 220px; }
/* 纪要：「会议纪要」（摘要 + 议题一个整体）占满整栏（2.5.0 纪要助手收进右侧会议助手） */
.mm-dt__main { container-type: inline-size; }
.mm-mwrap { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; align-items: start; }
.mm-mbox { display: grid; gap: 14px; min-width: 0; padding: 16px 18px 18px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); transition: border-color .2s, box-shadow .2s; }
.mm-mbox.previewing { border-color: color-mix(in srgb, var(--color-warning) 55%, var(--color-border)); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-warning) 12%, transparent); }
.mm-mbox__head { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; padding-bottom: 12px; border-bottom: 1px solid var(--color-border-subtle, var(--color-border)); }
.mm-mbox__head h4 { margin: 0; font-size: 16px; font-weight: 800; }
.mm-mbox__head small { color: var(--color-text-secondary); font-size: 12px; }
.mm-mbox__ico { width: 28px; height: 28px; border-radius: var(--radius-3); display: grid; place-items: center; background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); font-size: 15px; }
.mm-mbox__preview { display: inline-flex; align-items: center; gap: 4px; padding: 2px 10px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); font-size: 12px; font-weight: 600; }
.mm-mbox__sec { display: grid; gap: 10px; min-width: 0; }
.mm-mbox__sec > h5 { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 14px; font-weight: 800; }
.mm-mbox__sec > h5 > i { color: var(--color-brand); }
.mm-mbox__sec > h5 em { font-style: normal; font-size: 11.5px; font-weight: 600; padding: 0 7px; border-radius: var(--radius-pill); background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-dt__main { display: grid; gap: 14px; min-width: 0; align-content: start; }
.mm-dt__empty { margin: 0; padding: 14px 16px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 55%, transparent); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-dt__next { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.mm-dt__next > span { flex: 1; min-width: 200px; }
.mm-dt__sub { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; font-size: var(--font-size-md); }
.mm-dt__sub--gap { margin-top: 10px; }
.mm-dt__record .ss-muted { display: inline-flex; align-items: center; gap: 6px; }
.mm-dt__note { display: block; margin-top: 2px; color: var(--color-danger); font-size: 11px; white-space: normal; }
.mm-dt__left { margin-inline-start: 6px; }
.mm-dt__proxy { display: inline-flex; gap: 10px; margin-inline-start: 8px; }
.mm-dt__nudge { display: inline-flex; align-items: center; gap: 3px; }
span + .mm-dt__nudge { margin-inline-start: 8px; }

/* 处理记录（2.4.1）：会议信息行最右边的下拉，默认收起 */
.mm-dt__logdrop { position: relative; margin-inline-start: auto; }
.mm-dt__logbtn { display: inline-flex; align-items: center; gap: 4px; height: 28px; padding: 0 8px 0 10px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-pill); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12.5px; white-space: nowrap; cursor: pointer; transition: border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease; }
.mm-dt__logbtn > i:first-child { font-size: 14px; color: var(--color-text-muted); }
.mm-dt__logbtn:hover, .mm-dt__logbtn.on, .mm-dt__logbtn:focus-visible { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); outline: none; }
.mm-dt__logbtn:focus-visible { box-shadow: var(--mm-ring); }
.mm-dt__logbtn:hover > i:first-child, .mm-dt__logbtn.on > i:first-child { color: var(--color-brand); }
.mm-dt__logbtn.bad, .mm-dt__logbtn.bad > i:first-child { color: var(--color-danger); }
.mm-dt__logpanel {
  position: absolute; top: calc(100% + 6px); inset-inline-end: 0; z-index: 6;
  display: grid; gap: 10px; width: min(460px, 86vw); max-height: min(420px, 60vh); overflow-y: auto; padding: 12px 14px;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-card); box-shadow: var(--shadow-lg, 0 12px 32px rgba(15, 23, 42, .16));
  animation: mm-reveal-enter 160ms var(--mm-ease-out) both;
}
.mm-dt__logsum { margin: 0; color: var(--color-text-secondary); font-size: 12.5px; }
.mm-dt__logpanel .ss-note { margin: 0; }

.mm-person { display: inline-flex; align-items: center; gap: 8px; }
.mm-av { width: 32px; height: 32px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--color-on-accent); font-size: var(--font-size-md); font-weight: 700; flex: 0 0 auto; }
.mm-av.sm { width: 24px; height: 24px; font-size: 11px; }

.mm-log { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; font-size: 12.5px; line-height: 1.6; animation: mm-reveal-enter 180ms var(--mm-ease-out) both; }
.mm-log time { color: var(--color-text-muted); font-variant-numeric: tabular-nums; font-size: var(--font-size-sm); }
.mm-log li { display: grid; grid-template-columns: 130px minmax(0, 1fr); gap: 10px; }
.mm-log li span { overflow-wrap: anywhere; }

.mm-dt__dtabs { display: flex; flex-wrap: wrap; gap: 6px; margin-block-end: 10px; }
.mm-dt__dtab {
  display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 13px; border-radius: var(--radius-pill);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;
  transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-dt__dtab:hover:not(.on) { border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); color: var(--color-text-primary); }
.mm-dt__dtab .n { font-size: 11.5px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-dt__dtab.on { background: var(--color-text-primary); border-color: var(--color-text-primary); color: var(--color-bg-card); font-weight: 600; }
.mm-dt__dtab.on .n { color: inherit; opacity: .75; }
.mm-dt__ttable { table-layout: fixed; width: 100%; }
.mm-dt__ttable td, .mm-dt__ttable th { white-space: normal; vertical-align: top; }
.mm-dt__ttable td.wrap { word-break: break-word; }
/* 按比例分，执行事项拿剩下的（真窗口实测：开着会议助手时详情栏约 735px，原来各列写死共 658px，执行事项只剩不到 80px、四五个字一折） */
.mm-dt__ttable col.c-no { width: 36px; }
.mm-dt__ttable col.c-dept { width: 14%; }
.mm-dt__ttable col.c-who { width: 11%; }
.mm-dt__ttable col.c-due { width: 13%; }
.mm-dt__ttable col.c-prog { width: 15%; }
.mm-dt__ttable col.c-st { width: 10%; }
.mm-dt__ttable tbody tr { cursor: pointer; }
.mm-dt__ttable tbody tr:hover td { background: color-mix(in srgb, var(--color-text-primary) 2.5%, transparent); }
.mm-dt__ttable td.bad { color: var(--color-danger); }
.mm-dt__late { display: block; font-size: 11.5px; }
.mm-dt__tlink { padding: 0; border: 0; background: none; font: inherit; font-weight: 600; color: var(--color-text-primary); text-align: start; cursor: pointer; }
.mm-dt__tlink:hover, .mm-dt__tlink:focus-visible { color: var(--color-brand); text-decoration: underline; outline: none; }
.mm-dt__prog { display: inline-flex; align-items: center; gap: 8px; }
.mm-dt__prog { max-width: 100%; }
.mm-dt__prog .mm-tasks__bar { width: 56px; flex: 0 1 56px; min-width: 24px; }
.mm-tasks__bar { width: 110px; height: 5px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; }
.mm-tasks__bar i { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-tasks__bar i.bad { background: var(--color-danger); }
.mm-tasks__pct { color: var(--color-text-muted); font-variant-numeric: tabular-nums; min-width: 34px; font-size: 12px; }

.mm-avatars { display: inline-flex; align-items: center; padding-inline-start: 6px; }
.mm-avatars .mm-av { margin-inline-start: -6px; border: 2px solid var(--color-bg-card); cursor: default; }
.mm-avatars .mm-av.host { box-shadow: 0 0 0 2px var(--color-brand); position: relative; z-index: 1; }
.mm-avatars .mm-av.more { background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 11px; }
.spin { animation: mm-spin .85s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-log, .mm-dt__logpanel { animation: none; }
  .spin { animation: none; }
}
</style>

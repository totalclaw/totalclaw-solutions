<template>
  <aside ref="rootEl" class="mm-td" :class="{ flat: inDialog }" :aria-label="$t('任务详情')" data-test="mm-task-detail">
    <button type="button" class="mm-td__close" :aria-label="$t('关闭')" data-test="mm-task-detail-close" @click="emit('close')"><i class="ri-close-line"></i></button>
    <p v-if="loading && !data" class="mm-td__loading"><i class="ri-loader-4-line spin"></i>{{ $t('加载中…') }}</p>
    <p v-if="error" class="ss-note danger mm-td__err"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <template v-if="data && task">
      <!-- ① 概要：它是什么、到了哪一步、和谁有关、属于哪个项目 / 会议 -->
      <header class="mm-td__head" data-test="mm-td-summary">
        <!-- 弹窗盖住了页签下的「返回」：从别处点进这个任务时，弹窗里也给一个（2.2.0） -->
        <button v-if="inDialog && mmBackLabel" type="button" class="mm-td__back" data-test="mm-td-back" @click="mmBack()">
          <i class="ri-arrow-left-line" aria-hidden="true"></i>{{ $t('返回{name}', { name: mmBackLabel }) }}
        </button>
        <MmCrumbs v-if="crumbs.length > 1" :items="crumbs" />
        <div class="mm-td__tags">
          <TermTip :term="statusTerm"><span class="mm-tag" :class="taskTone(task)" data-test="mm-task-status">{{ taskLongStatus(task) }}</span></TermTip>
          <TermTip v-if="task.overdue" term="word:overdue">
            <span class="mm-tag bad" data-test="mm-td-overdue">{{ task.overdueDays > 0 ? $t('逾期 {n} 天', { n: task.overdueDays }) : $t('已逾期') }}</span>
          </TermTip>
          <TermTip v-if="pending" term="word:pendingReview"><span class="mm-tag warn" data-test="mm-td-pending-tag">{{ $t('进展待审批') }}</span></TermTip>
        </div>
        <h3>{{ task.title }}</h3>
        <dl class="mm-td__facts">
          <div>
            <dt><TermTip term="role:owner">{{ $t('任务负责人') }}</TermTip></dt>
            <dd class="mm-td__chips" data-test="mm-td-owners">
              <PersonChip v-for="o in owners" :key="o.id" :name="o.name" :dept="o.deptName" />
              <span v-if="!owners.length">—</span>
            </dd>
          </div>
          <div data-test="mm-td-meta-lead">
            <dt><TermTip term="role:lead">{{ $t('部门负责人') }}</TermTip></dt>
            <dd data-test="mm-td-lead"><PersonChip :name="leadName" :dept="task.deptLeadDeptName" /></dd>
          </div>
          <div :data-test="execIsLead ? undefined : 'mm-td-meta-exec'">
            <dt><TermTip term="role:executor">{{ $t('执行人') }}</TermTip></dt>
            <dd data-test="mm-td-exec">
              <span v-if="execIsLead" class="ss-muted">{{ $t('部门负责人自己') }}</span>
              <PersonChip v-else :name="task.assigneeName" :dept="task.deptName" />
            </dd>
          </div>
          <div>
            <dt>{{ $t('责任部门') }}</dt>
            <dd>{{ task.deptLeadDeptName || task.deptName || '—' }}</dd>
          </div>
          <!-- 开始日期 + 任务天数（2.1.1）：直接建的任务是选的开始日期；会议方案派发的按下发那天算（和任务表「任务时间」一致） -->
          <div v-if="startYmd">
            <dt>{{ $t('起始日期') }}</dt>
            <dd data-test="mm-td-start">{{ startYmd }}<template v-if="startDays"> · {{ $t('共 {n} 天', { n: startDays }) }}</template></dd>
          </div>
          <div>
            <dt>{{ $t('截止日期') }}</dt>
            <dd :class="{ bad: task.overdue }" data-test="mm-td-due">{{ task.due || '—' }}<template v-if="openObjection">{{ $t('（处理期间照常计时）') }}</template></dd>
          </div>
          <div>
            <dt>{{ $t('所属项目') }}</dt>
            <dd data-test="mm-td-project">
              <button v-if="task.projectId" type="button" class="mm-td__chip" :title="task.projectName" data-test="mm-td-project-link" @click="openLink({ kind: 'project', id: task.projectId })">
                <i class="ri-folder-3-line" aria-hidden="true"></i><span>{{ task.projectName || '—' }}</span>
              </button>
              <span v-else class="ss-muted">{{ $t('未挂项目') }}</span>
            </dd>
          </div>
          <div>
            <dt>{{ $t('来源会议') }}</dt>
            <dd class="mm-td__linkrow" data-test="mm-td-meeting">
              <button v-if="task.meetingId" type="button" class="mm-td__chip" :title="task.meetingTitle" data-test="mm-td-meeting-link" @click="openLink({ kind: 'meeting', id: task.meetingId })">
                <i class="ri-team-line" aria-hidden="true"></i><span>{{ task.meetingTitle || '—' }}</span>
              </button>
              <span v-else class="ss-muted">{{ $t('未关联会议') }}</span>
              <button v-if="can.link && !form" type="button" class="ss-link sm" data-test="mm-td-link-edit" @click="openForm('link')"><i class="ri-links-line" aria-hidden="true"></i>{{ $t('修改关联') }}</button>
            </dd>
          </div>
        </dl>
      </header>

      <div class="mm-td__body" data-test="mm-td-content">
        <!-- ② 正文 · 现在要处理的：我的下一步放最前（待审批的进展、处理中的异议、我能做的动作和它的表单） -->
        <section v-if="hasNow" class="mm-td__now" data-test="mm-td-now">
          <!-- 员工交的、等部门负责人审批的进展（2.1.0） -->
          <section v-if="pending" class="mm-td__pending" data-test="mm-td-pending">
            <header>
              <TermTip term="word:pendingReview"><span class="mm-tag warn">{{ $t('待审批') }}</span></TermTip>
              <b>{{ pending.kind === 'complete' ? $t('{name}申请标记完成', { name: nameOf(data.names, pending.by, pending.by) }) : $t('{name}提交了进展：{n}%', { name: nameOf(data.names, pending.by, pending.by), n: pct(pending.percent) }) }}</b>
              <time>{{ fmtMdHm(pending.at) }}</time>
            </header>
            <p v-if="pending.note" class="mm-tl__note">{{ pending.note }}</p>
            <ProgressAttachments :task-id="taskId" :attachments="pending.attachments" :links="pending.links" />
            <p v-if="!can.approveProgress" class="ss-muted" data-test="mm-td-pending-wait">{{ $t('等待 {name} 审批，通过后才生效', { name: reviewerNames }) }}</p>
            <div v-else class="mm-td__review" data-test="mm-td-review">
              <!-- AI 对照交付标准核对（2.2.0）：只给审批人；「用作驳回理由」只填进下面的驳回原因，驳不驳还是点按钮 -->
              <SubmissionCheckAssist :task-id="taskId" :submission-id="pending.id" can-reject @use-reject="useRejectDraft" />
              <label v-if="rejecting" class="ss-field"><span>{{ $t('驳回原因') }}</span><textarea ref="rejectEl" v-model="rejectReason" rows="2" maxlength="500" :placeholder="$t('哪里不对、要补什么')" data-test="mm-td-reject-reason"></textarea></label>
              <div class="ss-actions">
                <template v-if="!rejecting">
                  <button type="button" class="ss-btn primary sm" :disabled="busy" data-test="mm-td-approve" @click="review('approve')"><i class="ri-check-line"></i>{{ $t('批准') }}</button>
                  <button type="button" class="ss-btn sm" :disabled="busy" data-test="mm-td-reject" @click="rejecting = true"><i class="ri-arrow-go-back-line"></i>{{ $t('驳回…') }}</button>
                </template>
                <template v-else>
                  <button type="button" class="ss-btn sm danger" :disabled="busy || !rejectReason.trim()" data-test="mm-td-reject-submit" @click="review('reject')">{{ $t('确认驳回') }}</button>
                  <button type="button" class="ss-link" @click="rejecting = false">{{ $t('取消') }}</button>
                </template>
              </div>
            </div>
          </section>

          <!-- 处理中的异议：当前分歧和轮到我的操作（以往的异议、变更记录在下面「记录与历史」里） -->
          <ObjectionPanel v-if="openObjection" part="current" :task="task" :can="data.can" :names="data.names" @changed="afterAction" />

          <!-- 我现在能做的（按钮只按 task.get 的 can 显示；主要的下一步排最前） -->
          <div v-if="hasActions && !form" class="mm-td__actions" data-test="mm-td-actions">
            <span class="mm-td__cap">{{ $t('你现在可以') }}</span>
            <button v-if="can.accept" type="button" class="ss-btn primary" :disabled="busy" data-test="mm-task-accept" @click="accept"><i class="ri-checkbox-circle-line"></i>{{ $t('接收任务') }}</button>
            <button v-if="can.progress" type="button" class="ss-btn primary" :disabled="busy" data-test="mm-task-progress" @click="openForm('progress')"><i class="ri-line-chart-line"></i>{{ $t('更新进度') }}</button>
            <button v-if="can.complete" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-complete" @click="openForm('complete')"><i class="ri-check-double-line"></i>{{ $t('标记完成') }}</button>
            <button v-if="can.object" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-object" @click="openForm('raise')"><i class="ri-question-answer-line"></i>{{ $t('提出异议') }}</button>
            <button v-if="can.change" type="button" class="ss-btn ghost" :disabled="busy" data-test="mm-task-change" @click="openForm('raise')"><i class="ri-edit-2-line"></i>{{ $t('申请变更') }}</button>
            <button v-if="can.assign" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-assign" @click="openForm('assign')"><i class="ri-user-shared-line"></i>{{ assignAsLead ? $t('转给员工') : $t('改派') }}</button>
          </div>

          <!-- 动作表单 -->
          <section v-if="form === 'progress'" class="mm-td__form" data-test="mm-form-progress">
            <h4>{{ $t('更新进度') }}</h4>
            <ProgressDraftAssist :task-id="taskId" kind="progress" :can-complete="!!can.complete" @fill="fillProgress" @to-complete="switchToComplete" />
            <label class="mm-td__range">
              <span>{{ $t('完成百分比') }}</span>
              <input v-model.number="progressForm.percent" type="range" min="0" max="100" step="5" />
              <input v-model.number="progressForm.percent" type="number" min="0" max="100" class="num" data-test="mm-progress-percent" />
              <em>%</em>
            </label>
            <p class="mm-td__status">
              <span>{{ $t('状态') }}</span>
              <span class="mm-tag brand">{{ TASK_STATUS_LABEL.in_progress }}</span>
              <small>{{ task.status === 'not_started' ? $t('第一次更新进度后，任务从「未开始」变为「进行中」；做完了用「标记完成」') : $t('做完了用「标记完成」') }}</small>
            </p>
            <label class="ss-field"><span>{{ $t('说明') }}</span><textarea v-model="progressForm.note" rows="3" :placeholder="$t('这周做了什么、遇到什么问题')" data-test="mm-progress-note"></textarea></label>
            <ProgressAttachInput ref="attachRef" :disabled="busy" />
            <p v-if="needsReview" class="ss-note" data-test="mm-progress-review-hint"><i class="ri-shield-check-line"></i>{{ $t('提交后需要 {name} 审批，通过后才生效', { name: reviewerNames }) }}</p>
            <div class="ss-actions">
              <button type="button" class="ss-btn primary sm" :disabled="busy" data-test="mm-progress-submit" @click="submitProgress"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('提交进度') }}</button>
              <button type="button" class="ss-link" @click="form = ''">{{ $t('取消') }}</button>
            </div>
          </section>

          <section v-if="form === 'assign'" class="mm-td__form" data-test="mm-form-assign">
            <h4>{{ assignAsLead ? $t('转给员工') : $t('改派给另一位部门负责人') }}</h4>
            <p class="ss-muted">{{ assignAsLead
              ? $t('交给员工去做：对方接收后由他更新进度，他交的进展要你审批才生效；现在的进度和记录都保留。')
              : $t('换一位部门负责人接这个任务：对方会收到「新任务待接收」，现在的进度和记录都保留。原来的部门负责人和执行人也会收到一条通知。') }}</p>
            <label class="ss-field"><span>{{ $t('指派给') }}</span>
              <PersonSearchSelect v-model="assignForm.to" :people="people" :exclude="[task.assigneeId]" :aria-label="$t('指派给')" data-test="mm-assign-select" />
            </label>
            <label class="ss-field"><span>{{ $t('说明（可选）') }}</span><textarea v-model="assignForm.note" rows="2" maxlength="200" :placeholder="$t('为什么交给对方、需要注意什么')" data-test="mm-assign-note"></textarea></label>
            <div class="ss-actions">
              <button type="button" class="ss-btn primary sm" :disabled="busy || !assignForm.to" data-test="mm-assign-submit" @click="submitAssign"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-user-shared-line'"></i>{{ $t('确认指派') }}</button>
              <button type="button" class="ss-link" @click="form = ''">{{ $t('取消') }}</button>
            </div>
          </section>

          <section v-if="form === 'complete'" class="mm-td__form" data-test="mm-form-complete">
            <h4>{{ $t('标记完成') }}</h4>
            <p class="ss-muted">{{ $t('标记后通知任务负责人 {name}；完成后不能再改进度。', { name: ownerNames }) }}</p>
            <ProgressDraftAssist :task-id="taskId" kind="complete" @fill="fillComplete" />
            <label class="ss-field"><span>{{ $t('完成说明（可选）') }}</span><textarea v-model="completeNote" rows="3" :placeholder="$t('交付物放在哪里、和交付标准的对照')" data-test="mm-complete-note"></textarea></label>
            <ProgressAttachInput ref="attachRef" :disabled="busy" :seed="attachSeed" />
            <p v-if="needsReview" class="ss-note" data-test="mm-complete-review-hint"><i class="ri-shield-check-line"></i>{{ $t('提交后需要 {name} 审批，通过后才算完成', { name: reviewerNames }) }}</p>
            <div class="ss-actions">
              <button type="button" class="ss-btn primary sm" :disabled="busy" data-test="mm-complete-submit" @click="submitComplete"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-double-line'"></i>{{ $t('确认完成') }}</button>
              <button type="button" class="ss-link" @click="form = ''">{{ $t('取消') }}</button>
            </div>
          </section>

          <section v-if="form === 'link'" class="mm-td__form" data-test="mm-form-link">
            <h4>{{ $t('修改任务关联') }}</h4>
            <p class="ss-muted">{{ $t('任务可以不挂项目、不关联会议；只能挂到你所在的、进行中的项目。') }}</p>
            <label class="ss-field"><span>{{ $t('所属项目') }}</span>
              <select v-model="linkForm.projectId" data-test="mm-link-project">
                <option value="">{{ $t('不挂项目') }}</option>
                <option v-for="p in linkOptions.projects" :key="p.id" :value="p.id">{{ p.name }}</option>
              </select>
            </label>
            <label class="ss-field"><span>{{ $t('来源会议') }}</span>
              <select v-model="linkForm.meetingId" data-test="mm-link-meeting">
                <option value="">{{ $t('不关联会议') }}</option>
                <option v-for="m in linkOptions.meetings" :key="m.id" :value="m.id">{{ m.title }}</option>
              </select>
            </label>
            <div class="ss-actions">
              <button type="button" class="ss-btn primary sm" :disabled="busy" data-test="mm-link-submit" @click="submitLink"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('保存') }}</button>
              <button type="button" class="ss-link" @click="form = ''">{{ $t('取消') }}</button>
            </div>
          </section>

          <section v-if="form === 'raise'" class="mm-td__form" data-test="mm-form-raise">
            <h4>{{ raiseTitle }}</h4>
            <p class="ss-muted">{{ $t('提交后由任务负责人 {name} 复核；处理期间任务照常计时，原截止日有效。', { name: ownerNames }) }}</p>
            <div class="mm-td__radios" role="radiogroup" :aria-label="$t('分歧点')">
              <label v-for="(label, key) in OBJECTION_TARGET_LABEL" :key="key" :class="{ on: raiseForm.target === key }">
                <input v-model="raiseForm.target" type="radio" :value="key" />{{ label }}
              </label>
            </div>
            <label class="ss-field"><span>{{ $t('原因') }}</span><textarea v-model="raiseForm.reason" rows="3" :placeholder="$t('为什么按原方案做不了')" data-test="mm-raise-reason"></textarea></label>
            <label class="ss-field"><span>{{ $t('建议') }}</span><textarea v-model="raiseForm.suggestion" rows="2" :placeholder="$t('你建议怎么调整')" data-test="mm-raise-suggestion"></textarea></label>
            <label v-if="raiseForm.target === 'time'" class="ss-field"><span>{{ $t('建议的新截止日') }}</span><DateInput v-model="raiseForm.suggestedDue" :min="todayIso()" data-test="mm-raise-due" /></label>
            <div class="ss-actions">
              <button type="button" class="ss-btn primary sm" :disabled="busy || !raiseForm.reason.trim() || !raiseForm.suggestion.trim()" data-test="mm-raise-submit" @click="submitRaise"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-send-plane-line'"></i>{{ $t('提交') }}</button>
              <button type="button" class="ss-link" @click="form = ''">{{ $t('取消') }}</button>
            </div>
          </section>
        </section>

        <!-- ② 正文 · 当前进度 -->
        <section class="mm-td__sec" data-test="mm-td-progress-now">
          <h4>{{ $t('当前进度') }}</h4>
          <div class="mm-td__prog"><i class="mm-bar" :class="{ bad: task.overdue }"><b :style="{ width: `${pct(task.percent)}%` }"></b></i><em>{{ pct(task.percent) }}%</em></div>
          <p v-if="task.doneAt" class="mm-td__last">{{ $t('完成于') }} {{ fmtMs(task.doneAt) }}</p>
          <p v-else-if="lastLog" class="mm-td__last">{{ $t('最近更新') }} · {{ nameOf(data.names, lastLog.by, lastLog.by) }} · {{ fmtMdHm(lastLog.at) }}</p>
          <!-- 上次交的进展被驳回、之后还没有新的进展：原因放在这里（执行人重交时要看） -->
          <section v-if="standingRejection" class="mm-td__rejected" data-test="mm-td-rejected-now">
            <header>
              <span class="mm-tag bad">{{ $t('已驳回') }}</span>
              <b>{{ standingRejection.kind === 'complete' ? $t('完成申请') : $t('进展 {n}%', { n: pct(standingRejection.percent) }) }}</b>
              <time>{{ fmtMdHm(standingRejection.at) }}</time>
            </header>
            <p class="mm-tl__note">{{ $t('{name}驳回：{reason}', { name: nameOf(data.names, standingRejection.review?.by || '', standingRejection.review?.by || ''), reason: standingRejection.review?.reason || '' }) }}</p>
          </section>
        </section>

        <!-- ② 正文 · 交付标准（任务负责人看已完成的任务：AI 验收核对） -->
        <section class="mm-td__sec" data-test="mm-td-standard">
          <h4>{{ $t('交付标准') }}</h4>
          <p class="pre">{{ task.standard || '—' }}</p>
          <SubmissionCheckAssist v-if="canAcceptCheck" :task-id="taskId" data-test="mm-td-accept-check" />
        </section>

        <!-- ② 正文 · 任务理解与支持 -->
        <TaskSupportBlock :text="task.support" />

        <!-- ③ 记录与历史：默认收起，点开看（进度记录、被驳回的提交、以往的异议、变更记录） -->
        <section class="mm-td__records" :class="{ open: recordsOpen }" data-test="mm-td-records">
          <header>
            <button
              type="button"
              class="mm-td__rec-toggle"
              :aria-expanded="recordsOpen"
              :aria-controls="recordsId"
              data-test="mm-td-records-toggle"
              @click="recordsOpen = !recordsOpen"
            >
              <i :class="recordsOpen ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'" aria-hidden="true"></i>
              {{ $t('记录与历史') }}<em data-test="mm-td-records-count">{{ recordCount }}</em>
            </button>
            <div class="mm-td__rec-tabs" role="tablist" :aria-label="$t('记录与历史')">
              <button
                v-for="tb in REC_TABS"
                :key="tb.key"
                type="button"
                role="tab"
                :aria-selected="recordsOpen && recTab === tb.key"
                :aria-controls="recordsId"
                :class="{ on: recordsOpen && recTab === tb.key }"
                :data-test="`mm-td-tab-${tb.key}`"
                @click="showRecords(tb.key)"
              >{{ tb.title }}<em>{{ tb.key === 'progress' ? progressRecordCount : objectionRecordCount }}</em></button>
            </div>
          </header>
          <div v-show="recordsOpen" :id="recordsId" class="mm-td__rec-body">
            <div v-show="recTab === 'progress'" class="mm-td__log" data-test="mm-td-progress-records">
              <section v-for="r in rejectedHistory" :key="r.id" class="mm-td__rejected" :data-test="`mm-td-rejected-${r.id}`">
                <header>
                  <span class="mm-tag bad">{{ $t('已驳回') }}</span>
                  <b>{{ r.kind === 'complete' ? $t('完成申请') : $t('进展 {n}%', { n: pct(r.percent) }) }}</b>
                  <time>{{ fmtMdHm(r.at) }}</time>
                </header>
                <p class="mm-tl__note">{{ $t('{name}驳回：{reason}', { name: nameOf(data.names, r.review?.by || '', r.review?.by || ''), reason: r.review?.reason || '' }) }}</p>
              </section>
              <p v-if="!progressLog.length" class="ss-empty">{{ $t('还没有进度记录') }}</p>
              <ol v-else class="mm-tl">
                <li v-for="(p, i) in progressLog" :key="p.id || i">
                  <i class="mm-tl__dot" aria-hidden="true"></i>
                  <div>
                    <p><b>{{ nameOf(data.names, p.by, p.by) }}</b> {{ $t('更新进度到 {n}%', { n: pct(p.percent) }) }} · <span class="mm-tag sm" :class="statusTone(p.status)">{{ TASK_STATUS_LABEL[p.status] }}</span></p>
                    <p v-if="p.note" class="mm-tl__note">{{ p.note }}</p>
                    <ProgressAttachments :task-id="taskId" :attachments="p.attachments" :links="p.links" :lazy="!(recordsOpen && recTab === 'progress')" />
                    <p v-if="p.review" class="mm-tl__review">{{ $t('{name}审批通过', { name: nameOf(data.names, p.review.by, p.review.by) }) }}</p>
                    <time>{{ fmtMdHm(p.at) }}</time>
                  </div>
                </li>
              </ol>
              <dl class="mm-td__times">
                <dt>{{ $t('下发时间') }}</dt><dd>{{ fmtMs(task.createdAt) }}</dd>
                <template v-if="task.acceptedAt"><dt>{{ $t('接收时间') }}</dt><dd>{{ fmtMs(task.acceptedAt) }}</dd></template>
                <template v-if="task.doneAt"><dt>{{ $t('完成于') }}</dt><dd>{{ fmtMs(task.doneAt) }}</dd></template>
              </dl>
            </div>
            <ObjectionPanel v-show="recTab === 'objection'" part="records" :task="task" :can="data.can" :names="data.names" @changed="afterAction" />
          </div>
        </section>
      </div>
    </template>
  </aside>
</template>

<script setup lang="ts">
/**
 * 任务详情（任务页弹窗里）。2.2.0 信息组织：和会议、项目详情一样分三层，学一次就会看所有详情 ——
 *  ① 概要：归属路径（项目 › 会议 › 任务，没挂的那一级不显示）、状态 / 逾期 / 待审批（悬停有一句话说明）、标题、
 *     三个角色（任务负责人 / 部门负责人 / 执行人）、起止日期、所属项目与来源会议（修改关联）；
 *  ② 正文：现在要处理的（待审批的进展、处理中的异议、我能做的动作和它的表单，我的下一步排最前）、当前进度、交付标准、任务理解与支持；
 *  ③ 记录与历史：进度记录、被驳回的提交、以往的异议、变更记录，默认收起、标着条数，点开看。
 * 按钮只按 task.get 返回的 can 显示，权限在主进程校验（和改版前完全一样）。
 * 智能体助手（2.2.0）只出草稿：一句话说进展、对照交付标准核对、异议处理材料；点了「填进表单 / 用作驳回理由 / 用采纳回复」
 * 只是填进原来的表单，交不交、批不批由人点原来的按钮。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import type { MmObjection, MmProgressSubmission, MmTaskStatus, MmTaskView } from '../../../shared/meetingMgmt/types';
import ProgressAttachments from './ProgressAttachments.vue';
import ProgressAttachInput, { type ProgressAttachSnapshot } from './ProgressAttachInput.vue';
import TaskSupportBlock from './TaskSupportBlock.vue';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import ObjectionPanel from './ObjectionPanel.vue';
import PersonChip from './PersonChip.vue';
import PersonSearchSelect from './PersonSearchSelect.vue';
import DateInput from './DateInput.vue';
import MmCrumbs, { type MmCrumb } from './MmCrumbs.vue';
import TermTip from './TermTip.vue';
import ProgressDraftAssist from './ProgressDraftAssist.vue';
import SubmissionCheckAssist from './SubmissionCheckAssist.vue';
import { loadPeople, type MmPeople } from './meetingUi';
import { OBJECTION_TARGET_LABEL, TASK_STATUS_LABEL, errorMessage, mm, mmBack, mmBackLabel, mmBoot, openLink } from './shared';
import {
  CHANGE_ACTIONS, fmtMdHm, fmtMs, hasOpenObjection, nameOf, pct, taskDays, taskLongStatus, taskOwnerIds, taskStartYmd, taskRole, taskTone, todayIso,
  type NameMap, type TaskCan,
} from './pagesLogic';

const props = withDefaults(defineProps<{
  taskId: string;
  refreshSeq?: number;
  /** 在任务页「查看详情」弹窗里：不要左边框，高度随内容 */
  inDialog?: boolean;
  /** 从任务表行菜单点动作进来（2.1.1）：第一次载入后直接展开这个表单（没这个权限就当普通打开） */
  initialForm?: '' | 'raise' | 'progress' | 'complete' | 'assign';
}>(), { refreshSeq: 0, inDialog: false, initialForm: '' });
const emit = defineEmits<{ (e: 'close'): void; (e: 'changed'): void; (e: 'role', label: string): void }>();

interface TaskGet {
  task: MmTaskView;
  names: NameMap;
  can: TaskCan;
  /** 主进程额外带的所属项目（项目负责人用于判断身份角色）；2.1.0 起任务可以不挂项目（null） */
  project?: { id: string; name: string; status: string; ownerId: string } | null;
  /** 2.1.0 三个角色 */
  roles?: { ownerIds: string[]; deptLeadId: string; executorId: string };
  /** 执行人交的进展要不要审批、谁来审 */
  review?: { needed: boolean; reviewerIds: string[] };
  pendingProgress?: MmProgressSubmission | null;
  rejectedProgress?: MmProgressSubmission[];
}
type RecTab = 'progress' | 'objection';
const REC_TABS: Array<{ key: RecTab; title: string }> = [
  { key: 'progress', title: i18nT('进度记录') },
  { key: 'objection', title: i18nT('异议与变更') },
];

const notif = useNotificationStore();
const rootEl = ref<HTMLElement | null>(null);
const rejectEl = ref<HTMLTextAreaElement | null>(null);
const data = ref<TaskGet | null>(null);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
/** 第 3 层「记录与历史」：默认收起；点开后看哪一类 */
const recordsOpen = ref(false);
const recTab = ref<RecTab>('progress');
const recordsId = `mm-td-rec-${Math.random().toString(36).slice(2, 9)}`;
const form = ref<'' | 'progress' | 'complete' | 'raise' | 'assign' | 'link'>('');
const attachRef = ref<InstanceType<typeof ProgressAttachInput> | null>(null);
/** 从「更新进度」改成「标记完成」时带过去的附件和链接 */
const attachSeed = ref<ProgressAttachSnapshot | null>(null);
const rejecting = ref(false);
const rejectReason = ref('');
const linkForm = reactive({ projectId: '', meetingId: '' });
const linkOptions = reactive({ projects: [] as Array<{ id: string; name: string }>, meetings: [] as Array<{ id: string; title: string }> });
const assignForm = reactive({ to: '', note: '' });
const people = ref<MmPeople | null>(null);
// 状态由主进程按规则推进（更新进度 → 进行中），界面只展示，固定传 in_progress
const progressForm = reactive({ percent: 0, note: '' });
const completeNote = ref('');
const raiseForm = reactive({ target: 'time' as MmObjection['target'], reason: '', suggestion: '', suggestedDue: '' });

const task = computed(() => data.value?.task ?? null);
const can = computed<TaskCan>(() => data.value?.can ?? {});
const openObjection = computed(() => !!task.value && hasOpenObjection(task.value));
/** 状态旁的一句话说明：异议处理中按阶段说（谁在复核 / 回应 / 裁决），否则按任务状态 */
const statusTerm = computed(() => {
  const t = task.value;
  if (!t) return '';
  return hasOpenObjection(t) ? `objection:${t.objection!.stage}` : `task:${t.status}`;
});
/** 归属路径：项目 › 会议 › 这个任务（没挂的那一级不显示；只有任务自己时不显示路径） */
const crumbs = computed<MmCrumb[]>(() => {
  const t = task.value;
  if (!t) return [];
  const out: MmCrumb[] = [];
  if (t.projectId) out.push({ kind: 'project', id: t.projectId, label: t.projectName || '—' });
  if (t.meetingId) out.push({ kind: 'meeting', id: t.meetingId, label: t.meetingTitle || '—' });
  out.push({ kind: 'task', id: t.id, label: t.title });
  return out;
});
/** 起始日期：直接建任务时填的；会议方案派发的按下发那天算（和任务表「任务时间」一致）；任务天数含首尾，截止被改到开始之前时不显示 */
const startYmd = computed(() => (task.value ? taskStartYmd(task.value) : ''));
const startDays = computed(() => (startYmd.value ? taskDays(startYmd.value, task.value?.due) : null));
const hasActions = computed(() => !!(can.value.accept || can.value.object || can.value.progress || can.value.complete || can.value.change || can.value.assign));
const meId = computed(() => mmBoot.value?.me.person?.id || '');
/** 任务负责人（带部门）：主进程给的 owners；老数据退回 ownerName */
const owners = computed(() => task.value?.owners?.length ? task.value.owners : (task.value?.ownerName ? [{ id: task.value.ownerId, name: task.value.ownerName }] : []));
const ownerNames = computed(() => owners.value.map((o) => o.name).join(i18nT('、')) || '—');
const leadId = computed(() => data.value?.roles?.deptLeadId || task.value?.deptLeadId || task.value?.assigneeId || '');
const leadName = computed(() => task.value?.deptLeadName || (data.value ? nameOf(data.value.names, leadId.value, '') : '') || task.value?.assigneeName || '—');
const execIsLead = computed(() => !!task.value && leadId.value === task.value.assigneeId);
/** 指派按钮的意思：我是部门负责人 → 转给员工；否则（任务负责人）→ 改派给另一位部门负责人 */
const assignAsLead = computed(() => !!meId.value && leadId.value === meId.value);
const pending = computed(() => data.value?.pendingProgress ?? null);
const rejected = computed(() => [...(data.value?.rejectedProgress ?? [])].sort((a, b) => b.at - a.at).slice(0, 3));
const needsReview = computed(() => !!data.value?.review?.needed);
const reviewerNames = computed(() => (data.value?.review?.reviewerIds ?? []).map((id) => nameOf(data.value!.names, id, id)).join(i18nT('、')) || i18nT('部门负责人'));
const progressLog = computed(() => [...(task.value?.progressLog ?? [])].sort((a, b) => b.at - a.at));
const lastLog = computed(() => progressLog.value[0] ?? null);
/**
 * 还「立着」的驳回：最近一次被驳回的提交，之后既没有新交的（待审批）也没有新生效的进展 —— 这是执行人现在要看的，放第 2 层；
 * 更早的驳回记录在第 3 层。
 */
const standingRejection = computed(() => {
  const r = rejected.value[0];
  if (!r || pending.value) return null;
  const rejectedAt = r.review?.at ?? r.at;
  return lastLog.value && lastLog.value.at > rejectedAt ? null : r;
});
const rejectedHistory = computed(() => rejected.value.filter((r) => r !== standingRejection.value));
const raiseTitle = computed(() => (can.value.object ? i18nT('提出异议') : i18nT('申请变更')));
const hasNow = computed(() => !!(pending.value || openObjection.value || hasActions.value || form.value));
/** 任务负责人看已完成的任务：给「AI 验收核对」（主进程按任务负责人 / 审批人放行） */
const canAcceptCheck = computed(() => {
  const t = task.value;
  if (!t || t.status !== 'done' || !meId.value) return false;
  const ids = data.value?.roles?.ownerIds?.length ? data.value.roles.ownerIds : taskOwnerIds(t);
  return ids.includes(meId.value);
});
const progressRecordCount = computed(() => progressLog.value.length + rejectedHistory.value.length);
const objectionRecordCount = computed(() => {
  const t = task.value;
  if (!t) return 0;
  // 和 ObjectionPanel 的「变更记录」同一套事件
  const changes = (t.events ?? []).filter((e) => CHANGE_ACTIONS.has(e.action)).length;
  return (t.objectionHistory ?? []).length + changes;
});
const recordCount = computed(() => progressRecordCount.value + objectionRecordCount.value);

const statusTone = (s: MmTaskStatus) => (s === 'done' ? 'ok' : s === 'in_progress' ? 'brand' : s === 'to_accept' ? 'warn' : '');

function showRecords(key: RecTab): void {
  if (recordsOpen.value && recTab.value === key) {
    recordsOpen.value = false;
    return;
  }
  recTab.value = key;
  recordsOpen.value = true;
}

let reqSeq = 0;
let unmounted = false;
onBeforeUnmount(() => { unmounted = true; });

async function load(reset: boolean): Promise<void> {
  const id = props.taskId;
  if (!id) return;
  const my = ++reqSeq;
  loading.value = true;
  error.value = '';
  try {
    const r = await mm<TaskGet>('task.get', { id });
    if (unmounted || my !== reqSeq || id !== props.taskId) return;
    data.value = r;
    emit('role', taskRole(r.task, mmBoot.value?.me.person?.id, r.project?.ownerId, r.can));
    if (reset) {
      form.value = '';
      recordsOpen.value = false;
      recTab.value = 'progress';
      applyInitialForm(r.can);
    }
  } catch (e) {
    if (unmounted || my !== reqSeq) return;
    error.value = errorMessage(e);
    if (reset) data.value = null;
  } finally {
    if (!unmounted && my === reqSeq) loading.value = false;
  }
}

watch(() => props.taskId, () => {
  data.value = null;
  form.value = '';
  error.value = '';
  rejecting.value = false;
  rejectReason.value = '';
  attachSeed.value = null;
  void load(true);
}, { immediate: true });
watch(() => props.refreshSeq, () => { void load(false); });

/** 表单里第一个要填的框（跳过 AI 助手那一行：行菜单点「更新进度」进来，焦点要落在百分比上） */
function firstField(sec: HTMLElement | null | undefined): HTMLElement | null {
  if (!sec) return null;
  const list = sec.querySelectorAll<HTMLElement>('textarea, input:not([type="range"]), select, [role="combobox"]');
  for (const el of list) if (!el.closest('[data-assist]')) return el;
  return null;
}

let initialApplied = false;
/** 行菜单带进来的表单：只在第一次载入时展开一次；权限和详情里的按钮同一套（raise = 提出异议或申请变更） */
function applyInitialForm(c: TaskCan): void {
  const kind = props.initialForm;
  if (initialApplied || !kind) return;
  initialApplied = true;
  const ok = kind === 'raise' ? !!(c.object || c.change) : !!c[kind];
  if (!ok) return;
  openForm(kind);
  void nextTick(() => {
    const sec = rootEl.value?.querySelector<HTMLElement>(`[data-test="mm-form-${kind}"]`);
    sec?.scrollIntoView?.({ block: 'nearest' });
    firstField(sec)?.focus({ preventScroll: true });
  });
}

function openForm(kind: 'progress' | 'complete' | 'raise' | 'assign' | 'link'): void {
  const t = task.value;
  if (!t) return;
  if (kind === 'link') {
    Object.assign(linkForm, { projectId: t.projectId || '', meetingId: t.meetingId || '' });
    void Promise.all([
      mm<Array<{ id: string; name: string }>>('project.list', { status: 'active' }).catch(() => []),
      mm<Array<{ id: string; title: string }>>('meeting.list', {}).catch(() => []),
    ]).then(([ps, ms]) => {
      if (unmounted) return;
      linkOptions.projects = (ps ?? []).map((p) => ({ id: p.id, name: p.name }));
      // 当前挂着的项目 / 会议不在可选列表里（比如项目已结项）也要显示出来，免得一打开就被改掉
      if (t.projectId && !linkOptions.projects.some((p) => p.id === t.projectId)) linkOptions.projects.unshift({ id: t.projectId, name: t.projectName || t.projectId });
      linkOptions.meetings = (ms ?? []).map((m) => ({ id: m.id, title: m.title }));
      if (t.meetingId && !linkOptions.meetings.some((m) => m.id === t.meetingId)) linkOptions.meetings.unshift({ id: t.meetingId, title: t.meetingTitle || t.meetingId });
    });
  }
  if (kind === 'progress') Object.assign(progressForm, { percent: pct(t.percent), note: '' });
  if (kind === 'complete') completeNote.value = '';
  if (kind === 'assign') {
    Object.assign(assignForm, { to: '', note: '' });
    // 名单只在要指派时取一次（取不到就让选人框自己再取）
    void loadPeople().then((v) => { if (!unmounted) people.value = v; }).catch(() => { /* 选人框会自己取 */ });
  }
  if (kind === 'raise') Object.assign(raiseForm, { target: 'time', reason: '', suggestion: '', suggestedDue: '' });
  attachSeed.value = null;
  form.value = kind;
}

// ── AI 草稿填进原来的表单（不调用任何会改数据的动作）──
function fillProgress(v: { percent: number; note: string }): void {
  progressForm.percent = pct(v.percent);
  progressForm.note = v.note;
}
function fillComplete(v: { note: string }): void {
  completeNote.value = v.note;
}
/** AI 判断已经做完：换成「标记完成」表单，说明和已经选好的附件、链接带过去（还是要人点「确认完成」） */
function switchToComplete(v: { note: string }): void {
  if (!can.value.complete) return;
  const snap = attachRef.value?.snapshot?.() ?? null;
  openForm('complete');
  attachSeed.value = snap;
  completeNote.value = v.note;
}
/** 「用作驳回理由」：打开驳回原因框并填进去；驳不驳由人点「确认驳回」 */
function useRejectDraft(text: string): void {
  rejecting.value = true;
  rejectReason.value = text;
  void nextTick(() => rejectEl.value?.focus({ preventScroll: true }));
}

async function run(action: string, payload: Record<string, unknown>, okText: string): Promise<void> {
  if (busy.value) return;
  const id = props.taskId;
  busy.value = true;
  error.value = '';
  try {
    await mm(action, payload);
    if (unmounted) return;
    notif.success(okText);
    form.value = '';
    if (props.taskId === id) await afterAction();
    else emit('changed');
  } catch (e) {
    if (!unmounted && props.taskId === id) error.value = errorMessage(e);
  } finally {
    if (!unmounted) busy.value = false;
  }
}

async function afterAction(): Promise<void> {
  await load(false);
  emit('changed');
}

function submitAssign(): Promise<void> {
  if (!assignForm.to) return Promise.resolve();
  return run('task.assign', { id: props.taskId, assigneeId: assignForm.to, note: assignForm.note.trim() || undefined }, i18nT('已指派，对方会收到通知'));
}
function accept(): Promise<void> {
  return run('task.accept', { id: props.taskId }, i18nT('已接收任务'));
}
/** 附件和链接（2.1.0）：先在界面上核对一遍（超大、链接格式），主进程还会再核对 */
function extras(): Record<string, unknown> | null {
  const a = attachRef.value;
  if (!a) return {};
  const err = a.check();
  if (err) { a.setError(err); return null; }
  const files = a.paths();
  const links = a.links();
  return { ...(files.length ? { files } : {}), ...(links.length ? { links } : {}) };
}
function submitProgress(): Promise<void> {
  const x = extras();
  if (!x) return Promise.resolve();
  const percent = Math.max(0, Math.min(100, Math.round(Number(progressForm.percent) || 0)));
  return run('task.progress', { id: props.taskId, percent, note: progressForm.note.trim(), status: 'in_progress', ...x },
    needsReview.value ? i18nT('已提交，等待审批') : i18nT('进度已更新'));
}
function submitComplete(): Promise<void> {
  const x = extras();
  if (!x) return Promise.resolve();
  return run('task.complete', { id: props.taskId, note: completeNote.value.trim() || undefined, ...x },
    needsReview.value ? i18nT('已提交完成申请，等待审批') : i18nT('已标记完成，已通知任务负责人'));
}
function review(decision: 'approve' | 'reject'): Promise<void> {
  return run('task.progress.review', { id: props.taskId, decision, ...(decision === 'reject' ? { reason: rejectReason.value.trim() } : {}) },
    decision === 'approve' ? i18nT('已通过，进展已生效') : i18nT('已驳回，对方会收到原因')).then(() => {
    if (!error.value) { rejecting.value = false; rejectReason.value = ''; }
  });
}
function submitLink(): Promise<void> {
  const t = task.value;
  if (!t) return Promise.resolve();
  return run('task.link', { id: props.taskId, projectId: linkForm.projectId, meetingId: linkForm.meetingId }, i18nT('任务关联已保存'));
}
function submitRaise(): Promise<void> {
  const payload: Record<string, unknown> = {
    id: props.taskId, target: raiseForm.target, reason: raiseForm.reason.trim(), suggestion: raiseForm.suggestion.trim(),
  };
  if (raiseForm.target === 'time' && raiseForm.suggestedDue) payload.suggestedDue = raiseForm.suggestedDue;
  // 提交后异议出现在「现在要处理的」里（第 2 层），不用再切换
  return run('task.objection.raise', payload, i18nT('已提交，等待任务负责人复核'));
}
</script>

<style scoped>
.mm-td { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 100%; border-inline-start: 1px solid var(--color-border); background: var(--color-bg-card); }
.mm-td.flat { border-inline-start: none; min-height: 0; background: transparent; }
.mm-td__close { position: absolute; top: 14px; inset-inline-end: 14px; width: 30px; height: 30px; border-radius: var(--radius-3); border: none; background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 18px; display: grid; place-items: center; z-index: 1; }
.mm-td__back {
  display: inline-flex; align-items: center; gap: 6px; height: 26px; margin: -4px 0 0 -8px; padding: 0 10px 0 6px; border: none; border-radius: var(--radius-3);
  background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; cursor: pointer;
}
.mm-td__back:hover { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-td__back:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-td__back > i { font-size: 15px; }
[dir='rtl'] .mm-td__back > i { transform: scaleX(-1); }
.mm-td__close:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-td__loading { margin: 0; padding: 24px; color: var(--color-text-secondary); display: flex; gap: 6px; align-items: center; }
.mm-td__err { margin: 16px 52px 0 24px; }

/* ① 概要 */
.mm-td__head { padding: 18px 52px 16px 24px; display: grid; gap: 8px; justify-items: start; border-bottom: 1px solid var(--color-border-subtle); }
.mm-td__head h3 { margin: 0; font-size: 19px; font-weight: 700; line-height: 1.35; text-wrap: balance; }
.mm-td__tags { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.mm-td__facts { margin: 4px 0 0; justify-self: stretch; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 8px 24px; font-size: 13px; }
.mm-td__facts > div { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 10px; align-items: baseline; min-width: 0; }
.mm-td__facts dt { color: var(--color-text-secondary); }
.mm-td__facts dd { margin: 0; min-width: 0; line-height: 1.55; }
.mm-td__facts .bad { color: var(--color-danger); }
.mm-td__chips { display: flex; flex-wrap: wrap; gap: 4px; }
.mm-td__linkrow { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mm-td__linkrow .ss-link.sm { display: inline-flex; align-items: center; gap: 3px; font-size: 12px; }
/* 关联对象的标签：项目、会议同一种样子（和顶部归属路径一致：图标 + 名称，点了跳过去，可以返回） */
.mm-td__chip { display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 1px 8px; border-radius: var(--radius-2); border: 1px solid var(--color-border-subtle); background: var(--color-bg-hover); color: var(--color-text-primary); font: inherit; font-size: 12.5px; cursor: pointer; }
.mm-td__chip span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-td__chip i { flex: none; color: var(--color-text-secondary); }
.mm-td__chip:hover { color: var(--color-brand); border-color: var(--color-brand); }
.mm-td__chip:hover i { color: var(--color-brand); }
.mm-td__chip:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }

/* ② 正文 */
.mm-td__body { flex: 1; padding: 16px 24px 20px; display: grid; gap: 18px; align-content: start; }
.mm-td__now { display: grid; gap: 12px; }
.mm-td__actions { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; }
.mm-td__cap { font-size: 12.5px; color: var(--color-text-secondary); margin-inline-end: 2px; }
.mm-td__sec { display: grid; gap: 6px; }
.mm-td__sec h4 { margin: 0; font-size: 13px; font-weight: 700; color: var(--color-text-secondary); }
.mm-td__sec .pre { margin: 0; white-space: pre-wrap; font-size: 13px; line-height: 1.6; }
.mm-td__last { margin: 0; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-td__prog { display: flex; align-items: center; gap: 10px; }
.mm-td__prog em { font-style: normal; color: var(--color-text-secondary); font-variant-numeric: tabular-nums; }
.mm-bar { flex: 1; max-width: 240px; height: 6px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-bar.bad b { background: var(--color-danger); }
.mm-td__form { display: grid; gap: 10px; padding: 14px; border-radius: var(--radius-5); background: var(--color-bg-hover); }
.mm-td__form h4 { margin: 0; font-size: 14px; }
.mm-td__form .ss-muted { margin: 0; }
.mm-td__range { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-td__range input[type="range"] { flex: 1; accent-color: var(--color-brand); }
.mm-td__range input.num { width: 64px; height: 30px; border-radius: var(--radius-3); border: 1px solid var(--color-border); background: var(--color-bg-input); color: var(--color-text-primary); font: inherit; text-align: right; padding: 0 8px; }
.mm-td__range em { font-style: normal; }
.mm-td__status { margin: 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-td__status small { font-size: 12px; }
.mm-td__radios { display: flex; gap: 8px; flex-wrap: wrap; }
.mm-td__radios label { display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); font-size: 12.5px; cursor: pointer; }
.mm-td__radios label.on { border-color: var(--color-brand); color: var(--color-brand); background: var(--color-brand-subtle); font-weight: 700; }
.mm-td__radios input { position: absolute; opacity: 0; pointer-events: none; }
.mm-td__radios label:focus-within { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-td__pending, .mm-td__rejected { display: grid; gap: 6px; padding: 12px 14px; border-radius: var(--radius-5); border: 1px solid color-mix(in srgb, var(--color-warning) 35%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-warning) 6%, var(--color-bg-card)); }
.mm-td__rejected { border-color: color-mix(in srgb, var(--color-danger) 28%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-danger) 4%, var(--color-bg-card)); }
.mm-td__pending header, .mm-td__rejected header { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; }
.mm-td__pending time, .mm-td__rejected time { margin-inline-start: auto; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-td__pending .ss-muted { margin: 0; font-size: 12.5px; }
.mm-td__review { display: grid; gap: 8px; }

/* ③ 记录与历史 */
.mm-td__records { display: grid; gap: 12px; padding-top: 12px; border-top: 1px solid var(--color-border-subtle); }
.mm-td__records > header { display: flex; align-items: center; gap: 8px 16px; flex-wrap: wrap; }
.mm-td__rec-toggle { display: inline-flex; align-items: center; gap: 4px; padding: 4px 6px 4px 2px; border: none; border-radius: var(--radius-3); background: none; font: inherit; font-size: 13.5px; font-weight: 700; color: var(--color-text-primary); cursor: pointer; }
.mm-td__rec-toggle:hover { background: var(--color-bg-hover); }
.mm-td__rec-toggle:focus-visible, .mm-td__rec-tabs button:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-td__rec-toggle em, .mm-td__rec-tabs em { font-style: normal; font-weight: 400; font-size: 12px; color: var(--color-text-muted); margin-inline-start: 4px; font-variant-numeric: tabular-nums; }
.mm-td__rec-tabs { display: inline-flex; gap: 4px; padding: 2px; border-radius: var(--radius-4); background: var(--color-bg-hover); }
.mm-td__rec-tabs button { height: 26px; padding: 0 10px; border: none; border-radius: var(--radius-3); background: none; font: inherit; font-size: 12.5px; color: var(--color-text-secondary); cursor: pointer; }
.mm-td__rec-tabs button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 700; box-shadow: var(--shadow-sm); }
.mm-td__rec-body { display: grid; gap: 12px; }
.mm-td__log { display: grid; gap: 12px; }
.mm-td__times { margin: 0; display: grid; grid-template-columns: 88px minmax(0, 1fr); gap: 4px 14px; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-td__times dd { margin: 0; font-variant-numeric: tabular-nums; }
.mm-tl { list-style: none; margin: 0; padding: 0; display: grid; gap: 14px; }
.mm-tl li { display: grid; grid-template-columns: 10px minmax(0, 1fr); gap: 10px; position: relative; }
.mm-tl li:not(:last-child)::before { content: ''; position: absolute; inset-inline-start: 4px; top: 14px; bottom: -14px; width: 1px; background: var(--color-border); }
.mm-tl__dot { width: 9px; height: 9px; border-radius: 50%; background: var(--color-brand); margin-top: 5px; display: block; }
.mm-tl p { margin: 0; font-size: 13px; line-height: 1.55; }
.mm-tl__note { color: var(--color-text-secondary); white-space: pre-wrap; margin: 0; font-size: 13px; }
.mm-tl time { font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-tl__review { color: var(--color-success); font-size: 12px; }

.mm-tag { display: inline-flex; align-items: center; padding: 2px 9px; border-radius: var(--radius-2); font-size: 12px; font-weight: 700; white-space: nowrap; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-tag.sm { padding: 0 6px; font-size: 11.5px; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 12%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 14%, transparent); color: var(--color-success); }
.spin { animation: mm-td-spin 1s linear infinite; }
@keyframes mm-td-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) { .spin { animation: none; } }
</style>

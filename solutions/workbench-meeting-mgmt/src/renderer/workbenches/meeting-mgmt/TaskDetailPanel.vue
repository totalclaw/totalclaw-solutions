<template>
  <aside ref="rootEl" class="mm-td" :class="{ flat: inDialog }" :aria-label="$t('任务详情')" data-test="mm-task-detail">
    <button type="button" class="mm-td__close" :aria-label="$t('关闭')" data-test="mm-task-detail-close" @click="emit('close')"><i class="ri-close-line"></i></button>
    <p v-if="loading && !data" class="mm-td__loading"><i class="ri-loader-4-line spin"></i>{{ $t('加载中…') }}</p>
    <p v-if="error" class="ss-note danger mm-td__err"><i class="ri-error-warning-line"></i>{{ error }}</p>

    <template v-if="data && task">
      <!-- ① 概要：它是什么、到了哪一步、和谁有关、进度、属于哪个项目 / 会议 -->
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
            <!-- 人多了不折行（2.3.0）：一行摆前两位，其余收成「+N」，点开看全部 -->
            <dd class="mm-td__chips" data-test="mm-td-owners">
              <PersonChip v-for="o in ownersShown" :key="o.id" :name="o.name" :dept="ownersMore.length ? undefined : o.deptName" />
              <span v-if="ownersMore.length" class="mm-td__more-wrap">
                <button
                  type="button"
                  class="mm-td__more"
                  :aria-expanded="ownersOpen"
                  :title="owners.map((o) => o.name).join(listSep)"
                  data-test="mm-td-owners-more"
                  @click="ownersOpen = !ownersOpen"
                >+{{ ownersMore.length }}</button>
                <span v-if="ownersOpen" class="mm-td__owners-pop" role="list" data-test="mm-td-owners-pop">
                  <PersonChip v-for="o in owners" :key="o.id" role="listitem" :name="o.name" :dept="o.deptName" />
                </span>
              </span>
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
              <span v-if="execIsLead" class="ss-muted" :title="$t('还没指派给员工，由部门负责人自己执行')">-</span>
              <PersonChip v-else :name="task.assigneeName" :dept="task.deptName" />
            </dd>
          </div>
          <div>
            <dt>{{ $t('责任部门') }}</dt>
            <dd>{{ task.deptLeadDeptName || task.deptName || '—' }}</dd>
          </div>
          <!-- 开始日期 + 任务天数（2.1.1）：直接建的任务是选的开始日期；会议方案派发的按下发那天算（和任务表「任务时间」一致） -->
          <!-- 2.6.2（用户「开始时间是自定义的开始时间」）：任务负责人能直接改；清空 = 回到按下发那天算 -->
          <div v-if="startYmd || can.setStart">
            <dt>{{ $t('起始日期') }}</dt>
            <dd data-test="mm-td-start">
              <template v-if="can.setStart">
                <DateInput
                  :model-value="task.start || ''"
                  :max="task.due || undefined"
                  :disabled="busy"
                  :placeholder="startYmd ? $t('下发当天 {d}', { d: startYmd }) : $t('年-月-日')"
                  :aria-label="$t('起始日期')"
                  data-test="mm-td-start-input"
                  @change="saveStart"
                />
                <small v-if="!task.start" class="ss-muted">{{ $t('没设时按下发那天算') }}</small>
                <small v-if="startDays"> · {{ $t('共 {n} 天', { n: startDays }) }}</small>
              </template>
              <template v-else>{{ startYmd }}<template v-if="startDays"> · {{ $t('共 {n} 天', { n: startDays }) }}</template></template>
            </dd>
          </div>
          <div>
            <dt>{{ $t('截止日期') }}</dt>
            <dd :class="{ bad: task.overdue }" data-test="mm-td-due">{{ task.due || '—' }}<template v-if="openObjection">{{ $t('（处理期间照常计时）') }}</template></dd>
          </div>
          <!--
            所属项目 / 来源会议（2.4.2，用户 2026-12-11：不要「修改关联」按钮 + 表单）：值直接显示，没有写「-」；
            能改关联的人点值下拉直接改（选了就保存），已选的项右边能打开；不能改的，值就是去项目 / 会议的链接。
          -->
          <div>
            <dt>{{ $t('所属项目') }}</dt>
            <dd data-test="mm-td-project">
              <FieldMenu
                v-if="can.link"
                :label="$t('所属项目')"
                :value-text="task.projectId ? (task.projectName || task.projectId) : ''"
                :options="linkProjectOpts"
                :selected="task.projectId ? [task.projectId] : []"
                :none-label="$t('不挂项目')"
                :busy="linkBusy === 'project'"
                :loading="linkLoading"
                :open-label="$t('打开项目')"
                :note="$t('只能挂到你所在的、进行中的项目')"
                :empty-text="$t('你还没有进行中的项目')"
                data-test="mm-td-project-field"
                @show="loadLinkOptions"
                @pick="(ids) => saveLink('project', ids)"
                @open-item="(id) => openLink({ kind: 'project', id })"
              />
              <button v-else-if="task.projectId" type="button" class="mm-td__chip" :title="task.projectName" data-test="mm-td-project-link" @click="openLink({ kind: 'project', id: task.projectId })">
                <i class="ri-folder-3-line" aria-hidden="true"></i><span>{{ task.projectName || '—' }}</span>
              </button>
              <span v-else class="ss-muted">-</span>
            </dd>
          </div>
          <div>
            <dt>{{ $t('来源会议') }}</dt>
            <dd data-test="mm-td-meeting">
              <FieldMenu
                v-if="can.link"
                :label="$t('来源会议')"
                :value-text="task.meetingId ? (task.meetingTitle || task.meetingId) : ''"
                :options="linkMeetingOpts"
                :selected="task.meetingId ? [task.meetingId] : []"
                :none-label="$t('不关联会议')"
                :busy="linkBusy === 'meeting'"
                :loading="linkLoading"
                :open-label="$t('打开会议')"
                :empty-text="$t('没有可选的会议')"
                data-test="mm-td-meeting-field"
                @show="loadLinkOptions"
                @pick="(ids) => saveLink('meeting', ids)"
                @open-item="(id) => openLink({ kind: 'meeting', id })"
              />
              <button v-else-if="task.meetingId" type="button" class="mm-td__chip" :title="task.meetingTitle" data-test="mm-td-meeting-link" @click="openLink({ kind: 'meeting', id: task.meetingId })">
                <i class="ri-team-line" aria-hidden="true"></i><span>{{ task.meetingTitle || '—' }}</span>
              </button>
              <span v-else class="ss-muted">-</span>
            </dd>
          </div>
          <!-- 当前进度（2.3.0 从正文挪上来，和起止日期、截止日期放在一起看） -->
          <div data-test="mm-td-progress-now">
            <dt>{{ $t('当前进度') }}</dt>
            <dd class="mm-td__progfact">
              <span class="mm-td__prog"><i class="mm-bar" :class="{ bad: task.overdue }"><b :style="{ width: `${pct(task.percent)}%` }"></b></i><em>{{ pct(task.percent) }}%</em></span>
              <small v-if="task.doneAt" class="mm-td__last">{{ $t('完成于') }} {{ fmtMs(task.doneAt) }}</small>
              <small v-else-if="lastLog" class="mm-td__last">{{ $t('最近更新') }} · {{ nameOf(data.names, lastLog.by, lastLog.by) }} · {{ fmtMdHm(lastLog.at) }}</small>
            </dd>
          </div>
        </dl>
      </header>

      <div class="mm-td__body" data-test="mm-td-content">
        <!-- ② 参考信息：先看清要做到什么程度、AI 怎么建议，再决定怎么处理（2.3.0：处理动作排在参考信息之后） -->
        <section class="mm-td__sec" data-test="mm-td-standard">
          <h4>{{ $t('交付标准') }}</h4>
          <p class="pre">{{ task.standard || '—' }}</p>
          <SubmissionCheckAssist v-if="canAcceptCheck" :task-id="taskId" data-test="mm-td-accept-check" />
        </section>
        <!-- 执行建议（2.14.0 叫「行动计划」）：从执行方案带过来（一行一条）。2.15.0 删掉「AI分析建议」一块 -->
        <section v-if="task.actions?.trim()" class="mm-td__sec" data-test="mm-td-actionplan">
          <h4>{{ $t('执行建议') }}</h4>
          <p class="pre">{{ task.actions }}</p>
        </section>

        <!-- ③ 现在要处理的：待审批的进展、立着的驳回、处理中的异议、正在填的表单（按钮都在底部操作条里） -->
        <section v-if="hasNow" class="mm-td__now" data-test="mm-td-now">
          <h4 class="mm-td__now-title"><i class="ri-flashlight-line" aria-hidden="true"></i>{{ $t('现在要处理') }}</h4>
          <!-- 员工交的、等部门负责人审批的进展（2.1.0） -->
          <section v-if="pending" class="mm-td__pending" data-test="mm-td-pending">
            <header>
              <span v-if="pending.kind === 'complete'" class="mm-tag warn" data-test="mm-td-accepting">{{ $t('验收中') }}</span>
              <TermTip v-else term="word:pendingReview"><span class="mm-tag warn">{{ $t('待审批') }}</span></TermTip>
              <b>{{ pending.kind === 'complete' ? $t('{name}已标记完成，等待验收', { name: nameOf(data.names, pending.by, pending.by) }) : $t('{name}提交了进展：{n}%', { name: nameOf(data.names, pending.by, pending.by), n: pct(pending.percent) }) }}</b>
              <time>{{ fmtMdHm(pending.at) }}</time>
            </header>
            <p v-if="pending.note" class="mm-tl__note">{{ pending.note }}</p>
            <ProgressAttachments :task-id="taskId" :attachments="pending.attachments" :links="pending.links" />
            <p v-if="!can.approveProgress" class="ss-muted" data-test="mm-td-pending-wait">{{ pending.kind === 'complete' ? $t('等待任务负责人 {name} 验收，通过后才算完成', { name: acceptorNames }) : $t('等待 {name} 审批，通过后才生效', { name: reviewerNames }) }}</p>
            <div v-else class="mm-td__review" data-test="mm-td-review">
              <!-- AI 对照交付标准核对（2.2.0）：只给审批人；「用作驳回理由」只填进下面的驳回原因，驳不驳还是点按钮 -->
              <SubmissionCheckAssist :task-id="taskId" :submission-id="pending.id" can-reject @use-reject="useRejectDraft" />
              <label v-if="rejecting" class="ss-field"><span>{{ pending.kind === 'complete' ? $t('不通过的原因') : $t('驳回原因') }}</span><textarea ref="rejectEl" v-model="rejectReason" rows="2" maxlength="500" :placeholder="$t('哪里不对、要补什么')" data-test="mm-td-reject-reason"></textarea></label>
            </div>
          </section>

          <!-- 上次交的进展被驳回、之后还没有新的进展：原因放在这里（执行人重交时要看） -->
          <section v-if="standingRejection" class="mm-td__rejected" data-test="mm-td-rejected-now">
            <header>
              <span class="mm-tag bad">{{ $t('已驳回') }}</span>
              <b>{{ standingRejection.kind === 'complete' ? $t('完成申请') : $t('进展 {n}%', { n: pct(standingRejection.percent) }) }}</b>
              <time>{{ fmtMdHm(standingRejection.at) }}</time>
            </header>
            <p class="mm-tl__note">{{ $t('{name}驳回：{reason}', { name: nameOf(data.names, standingRejection.review?.by || '', standingRejection.review?.by || ''), reason: standingRejection.review?.reason || '' }) }}</p>
          </section>

          <!-- 处理中的异议：当前分歧；轮到我的操作按钮送进底部操作条 -->
          <ObjectionPanel v-if="openObjection" part="current" :task="task" :can="data.can" :names="data.names" :bar-target="`#${obBarId}`" @changed="afterAction" />

          <!-- 动作表单：只放要填的内容，提交 / 取消在底部操作条 -->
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
              <small>{{ task.status === 'not_started' ? $t('第一次更新进度后，任务从「未开始」变为「进行中」；拉到 100% 就是标记完成') : $t('拉到 100% 就是标记完成') }}</small>
            </p>
            <label class="ss-field"><span>{{ $t('说明') }}</span><textarea v-model="progressForm.note" rows="3" :placeholder="$t('这周做了什么、遇到什么问题')" data-test="mm-progress-note"></textarea></label>
            <ProgressAttachInput ref="attachRef" :disabled="busy" />
            <p v-if="needsReview" class="ss-note" data-test="mm-progress-review-hint"><i class="ri-shield-check-line"></i>{{ $t('提交后需要 {name} 审批，通过后才生效', { name: reviewerNames }) }}</p>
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
          </section>

          <section v-if="form === 'complete'" class="mm-td__form" data-test="mm-form-complete">
            <h4>{{ $t('标记完成') }}</h4>
            <p class="ss-muted" data-test="mm-complete-accept-hint">{{ acceptorIds.length
              ? $t('提交后任务进入「验收中」，由任务负责人 {name} 验收：通过才算完成，不通过回到进行中。', { name: acceptorNames })
              : $t('你就是任务负责人，提交后直接完成；完成后不能再改进度。') }}</p>
            <ProgressDraftAssist :task-id="taskId" kind="complete" @fill="fillComplete" />
            <label class="ss-field"><span>{{ $t('完成说明（可选）') }}</span><textarea v-model="completeNote" rows="3" :placeholder="$t('交付物放在哪里、和交付标准的对照')" data-test="mm-complete-note"></textarea></label>
            <p class="ss-note" data-test="mm-complete-need-deliverable"><i class="ri-attachment-2"></i>{{ $t('附件和链接至少填写一项（成果放在哪里）') }}</p>
            <ProgressAttachInput ref="attachRef" :disabled="busy" :seed="attachSeed" />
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
          </section>
        </section>

        <!-- ④ 动态（2.3.0）：下发、接收、进度、驳回、指派、催办、异议与变更合成一条时间线，新的在前；默认看最近几条 -->
        <section class="mm-td__feed" data-test="mm-td-records">
          <header class="mm-td__feed-head">
            <h4>{{ $t('动态') }}<em data-test="mm-td-records-count">{{ timeline.length }}</em></h4>
            <div class="mm-td__rec-tabs" role="tablist" :aria-label="$t('动态')">
              <button
                v-for="tb in FEED_TABS"
                :key="tb.key"
                type="button"
                role="tab"
                :aria-selected="feedTab === tb.key"
                :class="{ on: feedTab === tb.key }"
                :data-test="`mm-td-tab-${tb.key}`"
                @click="feedTab = tb.key; feedAll = false"
              >{{ tb.title }}<em>{{ feedCount(tb.key) }}</em></button>
            </div>
          </header>
          <p v-if="!feedList.length" class="mm-td__feed-empty">{{ feedTab === 'objection' ? $t('没有异议和变更') : $t('还没有记录') }}</p>
          <ol v-else class="mm-feed" :data-test="`mm-td-feed-${feedTab}`">
            <li v-for="it in feedShown" :key="it.key" class="mm-feed__item" :class="`k-${it.kind}`" :data-test="it.kind === 'rejected' && it.rejected ? `mm-td-rejected-${it.rejected.id}` : `mm-td-feed-${it.kind}`">
              <span class="mm-feed__ico" aria-hidden="true"><i :class="FEED_ICON[it.kind]"></i></span>
              <div class="mm-feed__body">
                <p class="mm-feed__line">
                  <b v-if="it.by">{{ nameOf(data.names, it.by, it.by) }}</b>
                  <span>{{ feedText(it) }}</span>
                  <span v-if="it.log && it.kind === 'progress'" class="mm-tag sm" :class="statusTone(it.log.status)">{{ TASK_STATUS_LABEL[it.log.status] }}</span>
                  <time>{{ fmtMdHm(it.at) }}</time>
                </p>
                <p v-if="it.kind === 'rejected' && it.rejected" class="mm-feed__note bad">{{ $t('{name}驳回：{reason}', { name: nameOf(data.names, it.rejected.review?.by || '', it.rejected.review?.by || ''), reason: it.rejected.review?.reason || '' }) }}</p>
                <p v-if="it.note" class="mm-feed__note">{{ it.note }}</p>
                <ProgressAttachments v-if="it.log" :task-id="taskId" :attachments="it.log.attachments" :links="it.log.links" />
                <p v-if="it.log?.review" class="mm-feed__ok">{{ $t('{name}审批通过', { name: nameOf(data.names, it.log.review.by, it.log.review.by) }) }}</p>
              </div>
            </li>
          </ol>
          <button v-if="feedList.length > FEED_LIMIT" type="button" class="ss-link mm-td__feed-more" :aria-expanded="feedAll" data-test="mm-td-records-toggle" @click="feedAll = !feedAll">
            {{ feedAll ? $t('收起') : $t('查看全部 {n} 条', { n: feedList.length }) }}<i :class="feedAll ? 'ri-arrow-up-s-line' : 'ri-arrow-down-s-line'" aria-hidden="true"></i>
          </button>
        </section>
      </div>

      <!--
        ⑤ 底部固定操作条（2.3.0 标准）：这个任务上能点的按钮都在这里，不夹在信息流里 ——
        平时是「你现在可以」的动作；打开了表单就换成这个表单的提交 / 取消；异议的操作由 ObjectionPanel 送进右边那一格。
      -->
      <footer v-show="hasBar" class="mm-td__bar" data-test="mm-td-bar">
        <div class="mm-td__bar-own" data-test="mm-td-actions">
          <template v-if="form">
            <button type="button" class="ss-btn primary" :disabled="busy || !formReady" :data-test="FORM_SUBMIT_TEST[form]" @click="submitForm"><i :class="busy ? 'ri-loader-4-line spin' : FORM_SUBMIT_ICON[form]"></i>{{ formSubmitLabel }}</button>
            <button type="button" class="ss-btn ghost" :disabled="busy" data-test="mm-td-form-cancel" @click="form = ''">{{ $t('取消') }}</button>
          </template>
          <template v-else-if="rejecting && pending && can.approveProgress">
            <button type="button" class="ss-btn danger" :disabled="busy || !rejectReason.trim()" data-test="mm-td-reject-submit" @click="review('reject')">{{ pending.kind === 'complete' ? $t('确认不通过') : $t('确认驳回') }}</button>
            <button type="button" class="ss-btn ghost" :disabled="busy" data-test="mm-td-reject-cancel" @click="rejecting = false">{{ $t('取消') }}</button>
          </template>
          <template v-else>
            <span v-if="hasOwnActions" class="mm-td__cap">{{ $t('你现在可以') }}</span>
            <template v-if="pending && can.approveProgress">
              <button type="button" class="ss-btn primary" :disabled="busy" data-test="mm-td-approve" @click="review('approve')"><i class="ri-check-line"></i>{{ pending.kind === 'complete' ? $t('验收通过') : $t('批准') }}</button>
              <button type="button" class="ss-btn" :disabled="busy" data-test="mm-td-reject" @click="startReject"><i class="ri-arrow-go-back-line"></i>{{ pending.kind === 'complete' ? $t('验收不通过…') : $t('驳回…') }}</button>
            </template>
            <button v-if="can.accept" type="button" class="ss-btn primary" :disabled="busy" data-test="mm-task-accept" @click="accept"><i class="ri-checkbox-circle-line"></i>{{ $t('接收任务') }}</button>
            <button v-if="can.progress" type="button" class="ss-btn primary" :disabled="busy" data-test="mm-task-progress" @click="openForm('progress')"><i class="ri-line-chart-line"></i>{{ $t('更新进度') }}</button>
            <button v-if="can.complete" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-complete" @click="openForm('complete')"><i class="ri-check-double-line"></i>{{ $t('标记完成') }}</button>
            <button v-if="can.object" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-object" @click="openForm('raise')"><i class="ri-question-answer-line"></i>{{ $t('提出异议') }}</button>
            <button v-if="can.change" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-change" @click="openForm('raise')"><i class="ri-edit-2-line"></i>{{ $t('申请变更') }}</button>
            <button v-if="can.assign" type="button" class="ss-btn" :disabled="busy" data-test="mm-task-assign" @click="openForm('assign')"><i class="ri-user-shared-line"></i>{{ assignAsLead ? $t('转给员工') : $t('改派') }}</button>
          </template>
        </div>
        <div :id="obBarId" class="mm-td__bar-ext"></div>
        <span class="mm-td__bar-grow"></span>
      </footer>
    </template>
  </aside>
</template>

<script setup lang="ts">
/**
 * 任务详情（任务页弹窗里）。2.3.0 信息组织（用户 2026-12-09 定）：
 *  ① 概要：归属路径（项目 › 会议 › 任务）、状态 / 逾期 / 待审批（悬停有一句话说明）、标题、
 *     三个角色（任务负责人人多时一行摆两位、其余收成 +N）、起止日期、所属项目与来源会议、当前进度；
 *  ② 参考信息：交付标准、执行建议 —— 处理动作要在看完这些之后做，所以排在它们后面；
 *  ③ 现在要处理的：待审批的进展、立着的驳回、处理中的异议、正在填的表单（只有要填的内容）；
 *  ④ 动态：下发、接收、进度、驳回、指派、催办、异议与变更合成一条时间线，新的在前，默认看最近几条；
 *  ⑤ 底部固定操作条：这个任务上所有能点的按钮（动作、表单的提交 / 取消、异议的处理），不夹在信息流里。
 * 按钮只按 task.get 返回的 can 显示，权限在主进程校验（和改版前完全一样）。
 * 智能体助手（2.2.0）只出草稿：一句话说进展、对照交付标准核对、异议处理材料；点了「填进表单 / 用作驳回理由 / 用采纳回复」
 * 只是填进原来的表单，交不交、批不批由人点原来的按钮。
 */
import { computed, nextTick, onBeforeUnmount, reactive, ref, watch } from 'vue';
import type { MmObjection, MmProgressSubmission, MmTaskStatus, MmTaskView } from '../../../shared/meetingMgmt/types';
import ProgressAttachments from './ProgressAttachments.vue';
import ProgressAttachInput, { type ProgressAttachSnapshot } from './ProgressAttachInput.vue';
import { listSeparator, t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import ObjectionPanel from './ObjectionPanel.vue';
import FieldMenu, { type FieldMenuOption } from './FieldMenu.vue';
import PersonChip from './PersonChip.vue';
import PersonSearchSelect from './PersonSearchSelect.vue';
import DateInput from './DateInput.vue';
import MmCrumbs, { type MmCrumb } from './MmCrumbs.vue';
import TermTip from './TermTip.vue';
import ProgressDraftAssist from './ProgressDraftAssist.vue';
import SubmissionCheckAssist from './SubmissionCheckAssist.vue';
import { loadPeople, type MmPeople } from './meetingUi';
import { useAssistFocus } from './assistBus';
import { OBJECTION_TARGET_LABEL, TASK_STATUS_LABEL, errorMessage, mm, mmBack, mmBackLabel, mmBoot, openLink } from './shared';
import { gateSignOff, mmObject } from './orgGate';
import {
  eventText, fmtMdHm, fmtMs, hasOpenObjection, nameOf, pct, taskDays, taskLongStatus, taskOwnerIds, taskStartYmd, taskRole, taskTimeline, taskTone, todayIso,
  type NameMap, type TaskCan, type TaskTimelineItem, type TaskTimelineKind,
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
  review?: { needed: boolean; reviewerIds: string[]; acceptorIds?: string[] };
  pendingProgress?: MmProgressSubmission | null;
  rejectedProgress?: MmProgressSubmission[];
}
type FeedTab = 'all' | 'progress' | 'objection';
const FEED_TABS: Array<{ key: FeedTab; title: string }> = [
  { key: 'all', title: i18nT('全部') },
  { key: 'progress', title: i18nT('进度') },
  { key: 'objection', title: i18nT('异议与变更') },
];
/** 动态默认露几条 */
const FEED_LIMIT = 4;
const FEED_ICON: Record<TaskTimelineKind, string> = {
  created: 'ri-send-plane-line',
  accepted: 'ri-checkbox-circle-line',
  assigned: 'ri-user-shared-line',
  nudged: 'ri-alarm-warning-line',
  progress: 'ri-line-chart-line',
  done: 'ri-check-double-line',
  rejected: 'ri-arrow-go-back-line',
  change: 'ri-question-answer-line',
};
type FormKind = 'progress' | 'complete' | 'raise' | 'assign';
const FORM_SUBMIT_TEST: Record<FormKind, string> = {
  progress: 'mm-progress-submit', complete: 'mm-complete-submit', raise: 'mm-raise-submit', assign: 'mm-assign-submit',
};
const FORM_SUBMIT_ICON: Record<FormKind, string> = {
  progress: 'ri-check-line', complete: 'ri-check-double-line', raise: 'ri-send-plane-line', assign: 'ri-user-shared-line',
};

const notif = useNotificationStore();
const rootEl = ref<HTMLElement | null>(null);
const rejectEl = ref<HTMLTextAreaElement | null>(null);
const data = ref<TaskGet | null>(null);
const loading = ref(false);
const busy = ref(false);
const error = ref('');
/** 动态：看哪一类、是否展开全部 */
const feedTab = ref<FeedTab>('all');
const feedAll = ref(false);
const uid = Math.random().toString(36).slice(2, 9);
/** 底部操作条里给异议操作留的那一格（ObjectionPanel 把按钮送进来） */
const obBarId = `mm-td-obbar-${uid}`;
const ownersOpen = ref(false);
const listSep = listSeparator();
const form = ref<'' | FormKind>('');
const attachRef = ref<InstanceType<typeof ProgressAttachInput> | null>(null);
/** 从「更新进度」改成「标记完成」时带过去的附件和链接 */
const attachSeed = ref<ProgressAttachSnapshot | null>(null);
const rejecting = ref(false);
const rejectReason = ref('');
const linkOptions = reactive({ projects: [] as Array<{ id: string; name: string }>, meetings: [] as Array<{ id: string; title: string }> });
/** 改关联（2.4.2 字段下拉）：选项点开时才取；正在存哪一个 */
const linkLoading = ref(false);
let linkLoadedFor = '';
const linkBusy = ref<'' | 'project' | 'meeting'>('');
const assignForm = reactive({ to: '', note: '' });
const people = ref<MmPeople | null>(null);
// 状态由主进程按规则推进（更新进度 → 进行中），界面只展示，固定传 in_progress
const progressForm = reactive({ percent: 0, note: '' });
const completeNote = ref('');
const raiseForm = reactive({ target: 'time' as MmObjection['target'], reason: '', suggestion: '', suggestedDue: '' });

const task = computed(() => data.value?.task ?? null);
// 会议助手（2.5.0）：正在看这个任务（问全部时优先说它、改关联时就是它）
useAssistFocus(() => (task.value ? { taskId: task.value.id, label: i18nT('任务「{t}」', { t: task.value.title }) } : {}));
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
/** 一行摆前两位（只有一位时带部门），其余收成 +N */
const OWNERS_INLINE = 2;
const ownersShown = computed(() => owners.value.slice(0, owners.value.length > OWNERS_INLINE + 1 ? OWNERS_INLINE : OWNERS_INLINE + 1));
const ownersMore = computed(() => owners.value.slice(ownersShown.value.length));
const leadId = computed(() => data.value?.roles?.deptLeadId || task.value?.deptLeadId || task.value?.assigneeId || '');
const leadName = computed(() => task.value?.deptLeadName || (data.value ? nameOf(data.value.names, leadId.value, '') : '') || task.value?.assigneeName || '—');
const execIsLead = computed(() => !!task.value && leadId.value === task.value.assigneeId);
/** 指派按钮的意思：我是部门负责人 → 转给员工；否则（任务负责人）→ 改派给另一位部门负责人 */
const assignAsLead = computed(() => !!meId.value && leadId.value === meId.value);
const pending = computed(() => data.value?.pendingProgress ?? null);
const rejected = computed(() => [...(data.value?.rejectedProgress ?? [])].sort((a, b) => b.at - a.at).slice(0, 3));
const needsReview = computed(() => !!data.value?.review?.needed);
const reviewerNames = computed(() => (data.value?.review?.reviewerIds ?? []).map((id) => nameOf(data.value!.names, id, id)).join(i18nT('、')) || i18nT('部门负责人'));
/** 标记完成由谁验收（2.16.0）：空 = 执行人自己就是任务负责人，直接完成 */
const acceptorIds = computed(() => data.value?.review?.acceptorIds ?? []);
const acceptorNames = computed(() => acceptorIds.value.map((id) => nameOf(data.value!.names, id, id)).join(i18nT('、')) || ownerNames.value);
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
const hasNow = computed(() => !!(pending.value || standingRejection.value || openObjection.value || form.value));
/** 异议这一步现在轮到我（按钮在底部操作条右边那一格） */
const objectionActs = computed(() => openObjection.value && !!(can.value.review || can.value.reply || can.value.escalate || can.value.arbitrate));
/** 操作条左边自己的按钮：动作，或待我审批的进展 */
const hasOwnActions = computed(() => hasActions.value || (!!pending.value && !!can.value.approveProgress));
const hasBar = computed(() => !!(form.value || rejecting.value || hasOwnActions.value || objectionActs.value));
const formSubmitLabel = computed(() => {
  switch (form.value) {
    case 'progress': return i18nT('提交进度');
    case 'complete': return i18nT('确认完成');
    case 'raise': return i18nT('提交');
    case 'assign': return i18nT('确认指派');
    default: return '';
  }
});
/** 表单必填的填了没有（没填时提交按钮灰掉，和原来表单里的按钮一样） */
const formReady = computed(() => {
  if (form.value === 'assign') return !!assignForm.to;
  if (form.value === 'raise') return !!raiseForm.reason.trim() && !!raiseForm.suggestion.trim();
  return true;
});
/** 下拉里的可选项：当前挂着的不在可选列表里（比如项目已结项）也要列出来，免得看不到选中的是哪个 */
const linkProjectOpts = computed<FieldMenuOption[]>(() => {
  const t = task.value;
  const list = linkOptions.projects.map((p) => ({ id: p.id, label: p.name }));
  if (t?.projectId && !list.some((p) => p.id === t.projectId)) list.unshift({ id: t.projectId, label: t.projectName || t.projectId });
  return list;
});
const linkMeetingOpts = computed<FieldMenuOption[]>(() => {
  const t = task.value;
  const list = linkOptions.meetings.map((m) => ({ id: m.id, label: m.title }));
  if (t?.meetingId && !list.some((m) => m.id === t.meetingId)) list.unshift({ id: t.meetingId, label: t.meetingTitle || t.meetingId });
  return list;
});
/** 任务负责人看已完成的任务：给「AI 验收核对」（主进程按任务负责人 / 审批人放行） */
const canAcceptCheck = computed(() => {
  const t = task.value;
  if (!t || t.status !== 'done' || !meId.value) return false;
  const ids = data.value?.roles?.ownerIds?.length ? data.value.roles.ownerIds : taskOwnerIds(t);
  return ids.includes(meId.value);
});
/** 动态：所有记录合成一条时间线（被驳回的提交全部算上，最近那条「立着」的也在 ③ 里单独提醒） */
// 立着的驳回已经在「现在要处理」里，动态里只放更早的（不重复）
const timeline = computed<TaskTimelineItem[]>(() => (task.value ? taskTimeline(task.value, rejectedHistory.value) : []));
const feedList = computed(() => (feedTab.value === 'all' ? timeline.value : timeline.value.filter((x) => x.group === feedTab.value)));
const feedShown = computed(() => (feedAll.value ? feedList.value : feedList.value.slice(0, FEED_LIMIT)));
function feedCount(k: FeedTab): number {
  return k === 'all' ? timeline.value.length : timeline.value.filter((x) => x.group === k).length;
}
function feedText(it: TaskTimelineItem): string {
  switch (it.kind) {
    case 'created': return it.by ? i18nT('下发了任务') : i18nT('任务已下发');
    case 'progress': return i18nT('更新进度到 {n}%', { n: pct(it.log?.percent ?? 0) });
    case 'done': return i18nT('标记完成');
    case 'rejected': return it.rejected?.kind === 'complete' ? i18nT('交的完成申请被驳回') : i18nT('交的进展 {n}% 被驳回', { n: pct(it.rejected?.percent ?? 0) });
    default: return eventText({ action: it.action || '' });
  }
}

const statusTone = (s: MmTaskStatus) => (s === 'done' ? 'ok' : s === 'in_progress' ? 'brand' : s === 'to_accept' || s === 'accepting' ? 'warn' : '');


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
      feedTab.value = 'all';
      feedAll.value = false;
      ownersOpen.value = false;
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
}

function openForm(kind: FormKind): void {
  const t = task.value;
  if (!t) return;
  if (kind === 'progress') Object.assign(progressForm, { percent: pct(t.percent), note: '' });
  if (kind === 'complete') completeNote.value = '';
  if (kind === 'assign') {
    Object.assign(assignForm, { to: '', note: '' });
    // 名单只在要指派时取一次（取不到就让选人框自己再取）
    void loadPeople().then((v) => { if (!unmounted) people.value = v; }).catch(() => { /* 选人框会自己取 */ });
  }
  if (kind === 'raise') Object.assign(raiseForm, { target: 'time', reason: '', suggestion: '', suggestedDue: '' });
  attachSeed.value = null;
  rejecting.value = false;
  form.value = kind;
  // 按钮在底部操作条里：表单在信息流里展开，滚过去并把光标放进第一个要填的框
  void nextTick(() => {
    const sec = rootEl.value?.querySelector<HTMLElement>(`[data-test="mm-form-${kind}"]`);
    sec?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    firstField(sec)?.focus({ preventScroll: true });
  });
}
function submitForm(): Promise<void> {
  switch (form.value) {
    case 'progress': return submitProgress();
    case 'complete': return submitComplete();
    case 'raise': return submitRaise();
    case 'assign': return submitAssign();
    default: return Promise.resolve();
  }
}
/** 驳回：打开驳回原因框（在 ③ 里），确认按钮在操作条里 */
function startReject(): void {
  rejecting.value = true;
  void nextTick(() => {
    rejectEl.value?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
    rejectEl.value?.focus({ preventScroll: true });
  });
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
// 进度拉到 100% 就是标记完成（2.16.0）：换成标记完成表单，说明和附件带过去
watch(() => progressForm.percent, (v) => {
  if (form.value === 'progress' && Math.round(Number(v) || 0) >= 100 && can.value.complete) switchToComplete({ note: progressForm.note });
});
function switchToComplete(v: { note: string }): void {
  if (!can.value.complete) return;
  const snap = attachRef.value?.snapshot?.() ?? null;
  openForm('complete');
  attachSeed.value = snap;
  completeNote.value = v.note;
}
/** 「用作驳回理由」：打开驳回原因框并填进去；驳不驳由人点「确认驳回」 */
function useRejectDraft(text: string): void {
  rejectReason.value = text;
  startReject();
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
  // 完成要有成果（2.16.0）：附件和链接至少一项，主进程还会再核对
  if (!x.files && !x.links) { attachRef.value?.setError(i18nT('标记完成要附上成果：附件和链接至少填写一项')); return Promise.resolve(); }
  return run('task.complete', { id: props.taskId, note: completeNote.value.trim() || undefined, ...x },
    acceptorIds.value.length ? i18nT('已提交，等待任务负责人验收') : i18nT('已标记完成'));
}
async function review(decision: 'approve' | 'reject'): Promise<void> {
  const accepting = pending.value?.kind === 'complete';
  const title = accepting ? (decision === 'approve' ? i18nT('任务验收：通过') : i18nT('任务验收：不通过')) : (decision === 'approve' ? i18nT('任务进展审核：通过') : i18nT('任务进展审核：驳回'));
  if (!(await gateSignOff(title, undefined, mmObject('task', props.taskId)))) return;
  return run('task.progress.review', { id: props.taskId, decision, ...(decision === 'reject' ? { reason: rejectReason.value.trim() } : {}) },
    accepting
      ? (decision === 'approve' ? i18nT('验收通过，任务已完成') : i18nT('验收不通过，任务回到进行中，对方会收到原因'))
      : (decision === 'approve' ? i18nT('已通过，进展已生效') : i18nT('已驳回，对方会收到原因'))).then(() => {
    if (!error.value) { rejecting.value = false; rejectReason.value = ''; }
  });
}
/** 字段下拉第一次点开时取可选的项目、会议（同一个任务只取一次） */
async function loadLinkOptions(): Promise<void> {
  const id = props.taskId;
  if (linkLoading.value || linkLoadedFor === id) return;
  linkLoading.value = true;
  try {
    const [ps, ms] = await Promise.all([
      mm<Array<{ id: string; name: string }>>('project.list', { status: 'active' }).catch(() => []),
      mm<Array<{ id: string; title: string }>>('meeting.list', {}).catch(() => []),
    ]);
    if (unmounted || id !== props.taskId) return;
    linkOptions.projects = (ps ?? []).map((p) => ({ id: p.id, name: p.name }));
    linkOptions.meetings = (ms ?? []).map((m) => ({ id: m.id, title: m.title }));
    linkLoadedFor = id;
  } finally {
    if (!unmounted) linkLoading.value = false;
  }
}
/**
 * 字段下拉选了就存（2.4.2）：只改选的那一个，另一个照原样带上。
 * 不经 run()：run 会收起正在填的表单（比如填到一半的进度），改关联不该打断它。
 */
/** 改开始日期（2.6.2）：选了日期就保存；清空 = 回到按下发那天算 */
async function saveStart(v: string): Promise<void> {
  const t = task.value;
  if (!t) return;
  const next = String(v || '').trim();
  if (next === (t.start || '')) return;
  if (next && !/^\d{4}-\d{2}-\d{2}$/.test(next)) return;
  await run('task.start.set', { id: props.taskId, start: next }, next ? i18nT('开始日期已改为 {d}', { d: next }) : i18nT('开始日期已清除，按下发那天算'));
}

async function saveLink(kind: 'project' | 'meeting', ids: string[]): Promise<void> {
  const t = task.value;
  if (!t || busy.value || linkBusy.value) return;
  const next = { projectId: t.projectId || '', meetingId: t.meetingId || '' };
  if (kind === 'project') next.projectId = ids[0] || '';
  else next.meetingId = ids[0] || '';
  if (next.projectId === (t.projectId || '') && next.meetingId === (t.meetingId || '')) return;
  const id = props.taskId;
  busy.value = true;
  linkBusy.value = kind;
  error.value = '';
  try {
    await mm('task.link', { id, ...next });
    if (unmounted) return;
    notif.success(i18nT('任务关联已保存'));
    if (props.taskId === id) await afterAction();
    else emit('changed');
  } catch (e) {
    if (!unmounted && props.taskId === id) error.value = errorMessage(e);
  } finally {
    if (!unmounted) { busy.value = false; linkBusy.value = ''; }
  }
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
.mm-td { position: relative; display: flex; flex-direction: column; min-width: 0; min-height: 100%; border-inline-start: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); }
/* 弹窗里：撑满弹窗高度，内容少时底部操作条也贴着弹窗底边 */
.mm-td.flat { border-inline-start: none; background: transparent; }
.mm-td__close { position: absolute; top: 14px; inset-inline-end: 14px; width: 30px; height: 30px; border-radius: var(--radius-3); border: none; background: transparent; color: var(--color-text-secondary); cursor: pointer; font-size: 18px; display: grid; place-items: center; z-index: 1; transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease; }
.mm-td__close:hover { background: var(--color-bg-hover); color: var(--color-text-primary); }
.mm-td__close:active { transform: scale(0.94); }
.mm-td__back {
  display: inline-flex; align-items: center; gap: 5px; height: 26px; margin: -4px 0 0 -8px; padding: 0 10px 0 6px; border: none; border-radius: var(--radius-3);
  background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; cursor: pointer;
  transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-td__back:hover { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-td__back:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-td__back > i { font-size: 15px; }
[dir='rtl'] .mm-td__back > i { transform: scaleX(-1); }
.mm-td__loading { margin: 0; padding: 24px; color: var(--color-text-secondary); display: flex; gap: 6px; align-items: center; }
.mm-td__err { margin: 16px 52px 0 24px; }

/* ① 概要 */
.mm-td__head { padding: 20px 52px 16px 24px; display: grid; gap: 10px; justify-items: start; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-td__head h3 { margin: 0; font-size: 19px; font-weight: 700; letter-spacing: -.015em; line-height: 1.35; text-wrap: balance; }
.mm-td__tags { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
.mm-td__facts { margin: 2px 0 0; justify-self: stretch; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 280px), 1fr)); gap: 8px 24px; font-size: 13px; }
.mm-td__facts > div { display: grid; grid-template-columns: 84px minmax(0, 1fr); gap: 10px; align-items: baseline; min-width: 0; }
.mm-td__facts dt { color: var(--color-text-muted); font-size: 12.5px; }
.mm-td__facts dd { margin: 0; min-width: 0; line-height: 1.55; }
.mm-td__facts .bad { color: var(--color-danger); }
/* 任务负责人：一行，不折行；其余收成 +N（点开浮层看全部） */
.mm-td__chips { display: flex; flex-wrap: nowrap; align-items: center; gap: 4px; min-width: 0; }
.mm-td__chips > :deep(.mm-pc) { min-width: 0; flex: 0 1 auto; }
.mm-td__more-wrap { position: relative; flex: none; }
.mm-td__more {
  height: 22px; min-width: 30px; padding: 0 7px; border-radius: var(--radius-pill); border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card);
  color: var(--color-text-secondary); font: inherit; font-size: 12px; font-weight: 600; cursor: pointer; font-variant-numeric: tabular-nums;
}
.mm-td__more:hover, .mm-td__more[aria-expanded='true'] { border-color: var(--color-brand); color: var(--color-brand); }
.mm-td__more:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-td__owners-pop {
  position: absolute; top: calc(100% + 6px); inset-inline-start: 0; z-index: 5; display: grid; gap: 6px; min-width: 180px; max-height: 240px; overflow-y: auto;
  padding: 10px 12px; border-radius: var(--radius-4); border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); box-shadow: var(--shadow-lg, 0 12px 32px rgba(0, 0, 0, .16));
  animation: mm-reveal-enter 160ms var(--mm-ease-out, ease) both;
}
.mm-td__progfact { display: grid; gap: 2px; }
/* 关联对象的标签：项目、会议同一种样子（和顶部归属路径一致：图标 + 名称，点了跳过去，可以返回） */
.mm-td__chip {
  display: inline-flex; align-items: center; gap: 4px; max-width: 100%; min-width: 0; padding: 2px 9px; border-radius: var(--radius-pill);
  border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-bg-hover) 65%, transparent);
  color: var(--color-text-primary); font: inherit; font-size: 12px; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-td__chip span { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-td__chip i { flex: none; color: var(--color-text-muted); }
.mm-td__chip:hover { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 45%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.mm-td__chip:hover i { color: var(--color-brand); }
.mm-td__chip:active { transform: scale(0.97); }
.mm-td__chip:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }

/* ② 参考信息 + ③ 现在要处理的 + ④ 动态 */
.mm-td__body { flex: 1; padding: 18px 24px 22px; display: grid; gap: 18px; align-content: start; }
.mm-td__now { display: grid; gap: 12px; padding-top: 14px; border-top: 1px dashed var(--mm-line, var(--color-border)); }
.mm-td__now-title { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 700; color: var(--color-text-secondary); }
.mm-td__now-title i { color: var(--color-warning); }
.mm-td__sec { display: grid; gap: 6px; }
.mm-td__sec h4 { margin: 0; font-size: 12.5px; font-weight: 650; color: var(--color-text-muted); }
.mm-td__sec .pre { margin: 0; white-space: pre-wrap; font-size: 13.5px; line-height: 1.65; }
.mm-td__last { margin: 0; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-td__prog { display: flex; align-items: center; gap: 10px; min-width: 0; }
.mm-td__prog em { font-style: normal; color: var(--color-text-muted); font-variant-numeric: tabular-nums; font-size: 12.5px; }
.mm-bar { flex: 1; min-width: 60px; max-width: 240px; height: 5px; border-radius: 3px; background: var(--color-bg-hover); overflow: hidden; display: block; }
.mm-bar b { display: block; height: 100%; border-radius: 3px; background: var(--color-brand); }
.mm-bar.bad b { background: var(--color-danger); }
.mm-td__form {
  display: grid; gap: 10px; padding: 14px 16px; border-radius: var(--radius-5);
  border: 1px solid var(--mm-line-soft, var(--color-border-subtle));
  background: color-mix(in srgb, var(--color-bg-hover) 58%, transparent);
  animation: mm-reveal-enter 180ms var(--mm-ease-out) both;
}
.mm-td__form h4 { margin: 0; font-size: 14px; font-weight: 650; }
.mm-td__form .ss-muted { margin: 0; }
.mm-td__range { display: flex; align-items: center; gap: 10px; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-td__range input[type="range"] { flex: 1; accent-color: var(--color-brand); }
.mm-td__range input.num { width: 64px; height: 30px; border-radius: var(--radius-3); border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; text-align: right; padding: 0 8px; font-variant-numeric: tabular-nums; }
.mm-td__range em { font-style: normal; }
.mm-td__status { margin: 0; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; color: var(--color-text-secondary); }
.mm-td__status small { font-size: 12px; }
.mm-td__radios { display: flex; gap: 6px; flex-wrap: wrap; }
.mm-td__radios label {
  display: inline-flex; align-items: center; gap: 6px; padding: 5px 12px; border-radius: var(--radius-pill);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); font-size: 12.5px; cursor: pointer;
  transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-td__radios label:hover:not(.on) { border-color: color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); }
.mm-td__radios label.on { border-color: var(--color-brand); color: var(--color-brand); background: var(--color-brand-subtle); font-weight: 600; }
.mm-td__radios input { position: absolute; opacity: 0; pointer-events: none; }
.mm-td__radios label:focus-within { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-td__pending, .mm-td__rejected { display: grid; gap: 6px; padding: 12px 14px; border-radius: var(--radius-5); border: 1px solid color-mix(in srgb, var(--color-warning) 30%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-warning) 5.5%, var(--color-bg-card)); }
.mm-td__rejected { border-color: color-mix(in srgb, var(--color-danger) 24%, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-danger) 4%, var(--color-bg-card)); }
.mm-td__pending header, .mm-td__rejected header { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 13px; }
.mm-td__pending time, .mm-td__rejected time { margin-inline-start: auto; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-td__pending .ss-muted { margin: 0; font-size: 12.5px; }
.mm-td__review { display: grid; gap: 8px; }

/* ④ 动态：一条时间线，每条一个类型图标 */
.mm-td__feed { display: grid; gap: 10px; padding-top: 14px; border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-td__feed-head { display: flex; align-items: center; gap: 8px 16px; flex-wrap: wrap; }
.mm-td__feed-head h4 { margin: 0; font-size: 13.5px; font-weight: 700; display: inline-flex; align-items: baseline; gap: 6px; }
.mm-td__feed-head h4 em, .mm-td__rec-tabs em { font-style: normal; font-weight: 400; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-td__rec-tabs em { margin-inline-start: 4px; }
.mm-td__rec-tabs { display: inline-flex; gap: 2px; padding: 3px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); }
.mm-td__rec-tabs button { height: 26px; padding: 0 10px; border: none; border-radius: var(--radius-3); background: none; font: inherit; font-size: 12.5px; color: var(--color-text-secondary); cursor: pointer; }
.mm-td__rec-tabs button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }
.mm-td__rec-tabs button:focus-visible, .mm-td__feed-more:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-td__feed-empty { margin: 0; font-size: 12.5px; color: var(--color-text-muted); }
.mm-feed { list-style: none; margin: 0; padding: 0; display: grid; }
.mm-feed__item { position: relative; display: grid; grid-template-columns: 26px minmax(0, 1fr); gap: 10px; padding-bottom: 14px; }
.mm-feed__item:not(:last-child)::before { content: ''; position: absolute; inset-inline-start: 12.5px; top: 28px; bottom: 2px; width: 1px; background: var(--mm-line-soft, var(--color-border-subtle)); }
.mm-feed__ico {
  width: 26px; height: 26px; border-radius: 50%; display: grid; place-items: center; font-size: 13px;
  background: var(--color-bg-hover); color: var(--color-text-secondary); border: 1px solid var(--color-border-subtle);
}
.mm-feed__item.k-progress .mm-feed__ico { background: color-mix(in srgb, var(--color-brand) 10%, var(--color-bg-card)); color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 24%, transparent); }
.mm-feed__item.k-done .mm-feed__ico, .mm-feed__item.k-accepted .mm-feed__ico { background: color-mix(in srgb, var(--color-success) 12%, var(--color-bg-card)); color: var(--color-success); border-color: color-mix(in srgb, var(--color-success) 26%, transparent); }
.mm-feed__item.k-rejected .mm-feed__ico { background: color-mix(in srgb, var(--color-danger) 10%, var(--color-bg-card)); color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 24%, transparent); }
.mm-feed__item.k-change .mm-feed__ico, .mm-feed__item.k-nudged .mm-feed__ico { background: color-mix(in srgb, var(--color-warning) 12%, var(--color-bg-card)); color: var(--color-warning); border-color: color-mix(in srgb, var(--color-warning) 26%, transparent); }
.mm-feed__body { display: grid; gap: 4px; min-width: 0; padding-top: 3px; }
.mm-feed__line { margin: 0; display: flex; align-items: baseline; gap: 6px; flex-wrap: wrap; font-size: 13px; line-height: 1.5; }
.mm-feed__line time { margin-inline-start: auto; font-size: 12px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
.mm-feed__note { margin: 0; padding: 6px 10px; border-radius: var(--radius-3); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere; }
.mm-feed__note.bad { background: color-mix(in srgb, var(--color-danger) 6%, var(--color-bg-card)); color: var(--color-text-primary); }
.mm-feed__ok { margin: 0; font-size: 12px; color: var(--color-success); }
.mm-td__feed-more { justify-self: start; display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; }

/* ⑤ 底部固定操作条：滚到哪都在底边；按钮只在这里 */
.mm-td__bar {
  position: sticky; bottom: 0; z-index: 4; display: flex; align-items: center; gap: 8px; flex-wrap: wrap; margin-top: auto;
  padding: 12px 24px; border-top: 1px solid var(--mm-line, var(--color-border)); background: color-mix(in srgb, var(--color-bg-card) 94%, transparent);
  backdrop-filter: blur(6px); box-shadow: 0 -6px 16px color-mix(in srgb, var(--color-text-primary) 5%, transparent);
}
.mm-td__bar-own, .mm-td__bar-ext { display: contents; }
.mm-td__bar-grow { flex: 1; }
.mm-td__cap { font-size: 12.5px; color: var(--color-text-secondary); margin-inline-end: 2px; }
.mm-td__bar .ss-btn.danger { background: var(--color-danger); border-color: var(--color-danger); color: var(--color-on-accent, #fff); }
.mm-tl__note { color: var(--color-text-secondary); white-space: pre-wrap; margin: 0; font-size: 13px; }

.mm-tag { display: inline-flex; align-items: center; padding: 2px 8px; border-radius: var(--radius-3); font-size: 11.5px; font-weight: 600; white-space: nowrap; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-tag.sm { padding: 0 6px; font-size: 11px; }
.mm-tag.bad { background: color-mix(in srgb, var(--color-danger) 10%, transparent); color: var(--color-danger); }
.mm-tag.warn { background: color-mix(in srgb, var(--color-warning) 14%, transparent); color: var(--color-warning); }
.mm-tag.brand { background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); }
.mm-tag.ok { background: color-mix(in srgb, var(--color-success) 13%, transparent); color: var(--color-success); }
.spin { animation: mm-td-spin .85s linear infinite; }
@keyframes mm-td-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-td__form, .mm-td__rec-body { animation: none; }
  .mm-td__close:active, .mm-td__chip:active { transform: none; }
  .spin { animation: none; }
}
</style>

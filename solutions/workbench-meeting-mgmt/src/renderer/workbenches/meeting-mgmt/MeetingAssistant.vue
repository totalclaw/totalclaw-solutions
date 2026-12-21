<template>
  <aside class="mm-mchat mm-asst" :class="{ overlay }" :aria-label="$t('会议助手')" data-test="mm-assistant">
    <header class="mm-mchat__head">
      <span class="mm-mchat__ico" aria-hidden="true"><i class="ri-sparkling-2-line"></i></span>
      <div class="mm-mchat__title">
        <h4>{{ $t('会议助手') }}</h4>
        <small :title="focusText" data-test="mm-assistant-focus">{{ focusText }}</small>
      </div>
      <button v-if="msgs.length" type="button" class="mm-mchat__icon" :disabled="applying" :title="$t('清空对话')" :aria-label="$t('清空对话')" data-test="mm-assistant-clear" @click="clearChat">
        <i class="ri-delete-bin-6-line" aria-hidden="true"></i>
      </button>
      <button type="button" class="mm-mchat__icon" :title="$t('收起会议助手')" :aria-label="$t('收起会议助手')" data-test="mm-assistant-close" @click="emit('close')">
        <i class="ri-side-bar-line" aria-hidden="true"></i>
      </button>
    </header>

    <div ref="listEl" class="mm-mchat__list" aria-live="polite" data-test="mm-assistant-list">
      <p class="mm-asst__note">{{ $t('本机最多保留最近 {n} 轮对话，超出后自动删除最早的记录。', { n: MAX_HISTORY_TURNS }) }}</p>
      <div v-if="!msgs.length" class="mm-mchat__intro">
        <!-- 2.5.2（用户截图「删除篮筐内容」）：原来这里一大段能力介绍去掉；「可以这样说」挪到输入框正上方 -->
        <p class="mm-asst__limit"><i class="ri-shield-check-line" aria-hidden="true"></i>{{ $t('建任务、建会议、指派、更新进度、删除这类操作先给你一张确认卡，你点了才执行；改动先给你看。') }}</p>
      </div>

      <template v-for="(msg, i) in msgs" :key="msg.id">
        <div v-if="msg.role === 'user'" class="mm-mchat__msg me" :data-test="`mm-assistant-q-${i}`">
          <p>{{ msg.text }}</p>
          <ul v-if="msg.files?.length" class="mm-asst__qfiles"><li v-for="f in msg.files" :key="f.path"><i :class="fileIcon(f)" aria-hidden="true"></i>{{ f.name }}</li></ul>
        </div>
        <p v-else-if="msg.role === 'note'" class="mm-asst__note" :data-test="`mm-assistant-note-${i}`"><i class="ri-information-line" aria-hidden="true"></i>{{ msg.text }}</p>
        <div v-else class="mm-mchat__msg ai" :class="{ err: !!msg.errorText, wide: isCard(msg) }" :data-test="`mm-assistant-a-${i}`" :data-kind="msg.reply?.kind">
          <p v-if="msg.errorText" class="mm-mchat__err" role="alert"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ msg.errorText }}</p>

          <template v-else-if="msg.reply?.kind === 'text'"><p>{{ msg.reply.text }}</p></template>

          <!-- 问这场会议：带原话引用，点引用在会议里定位 -->
          <template v-else-if="msg.reply?.kind === 'meeting_answer'">
            <p :class="{ 'mm-mchat__plain': msg.reply.answer.noAnswer }" data-test="mm-assistant-answer">{{ msg.reply.answer.answer }}</p>
            <span v-if="msg.reply.answer.citations.length" class="mm-cites">
              <button
                v-for="(c, j) in msg.reply.answer.citations"
                :key="j"
                type="button"
                class="mm-cite"
                :title="c.quote"
                :disabled="!canJump(msg.reply.meetingId)"
                :data-test="`mm-assistant-cite-${c.segmentId}`"
                @click="jump(msg.reply.meetingId, c.segmentId)"
              ><i class="ri-chat-quote-line" aria-hidden="true"></i><span>{{ citeHead(c) }}</span><q>{{ short(c.quote) }}</q></button>
            </span>
          </template>

          <!-- 问全部：链接到答案依据的会议 / 任务 / 项目 / 部门 -->
          <template v-else-if="msg.reply?.kind === 'overall_answer'">
            <p :class="{ 'mm-mchat__plain': msg.reply.answer.noAnswer }" data-test="mm-assistant-answer">{{ msg.reply.answer.answer }}</p>
            <span v-if="msg.reply.answer.links.length" class="mm-cites">
              <button
                v-for="l in msg.reply.answer.links"
                :key="`${l.kind}:${l.id}`"
                type="button"
                class="mm-cite"
                :disabled="l.kind === 'dept' && !bus.pickDept"
                :data-test="`mm-assistant-link-${l.kind}-${l.id}`"
                @click="openRef(l)"
              ><i :class="LINK_ICON[l.kind]" aria-hidden="true"></i><q>{{ short(l.label, 24) }}</q></button>
            </span>
          </template>

          <!-- 改纪要：说改了什么；预览在会议纪要里 -->
          <template v-else-if="msg.reply?.kind === 'minutes'">
            <p data-test="mm-assistant-reply">{{ msg.reply.revision.reply }}</p>
            <ul v-if="minutesNotes(msg).length" class="mm-mchat__changes">
              <li v-for="n in minutesNotes(msg)" :key="n"><i class="ri-checkbox-blank-circle-fill" aria-hidden="true"></i>{{ n }}</li>
            </ul>
            <span v-if="msg.status && msg.status !== 'proposed'" class="mm-mchat__state" :class="msg.status" data-test="mm-assistant-state">{{ draftStateText(msg, $t('纪要')) }}</span>
          </template>

          <!-- 改总结报告 -->
          <template v-else-if="msg.reply?.kind === 'summary'">
            <p data-test="mm-assistant-reply">{{ msg.reply.revision.reply }}</p>
            <ul v-if="msg.reply.revision.changes?.length" class="mm-mchat__changes">
              <li v-for="c in msg.reply.revision.changes" :key="c.heading + c.kind"><i class="ri-checkbox-blank-circle-fill" aria-hidden="true"></i>{{ summaryChangeText(c) }}</li>
            </ul>
            <p v-if="msg.reply.revision.dropped" class="mm-asst__warn">{{ $t('有 {n} 句带了材料里没有的数字，已删掉', { n: msg.reply.revision.dropped }) }}</p>
            <ul v-if="msg.reply.revision.skipped?.length" class="mm-asst__skipped"><li v-for="x in msg.reply.revision.skipped" :key="x">{{ x }}</li></ul>
            <span v-if="msg.status && msg.status !== 'proposed'" class="mm-mchat__state" :class="msg.status" data-test="mm-assistant-state">{{ draftStateText(msg, $t('总结报告')) }}</span>
          </template>

          <!-- 改发言原文：逐段看改了哪儿（可以不要某段），点「应用到发言」才保存 -->
          <template v-else-if="msg.reply?.kind === 'transcript'">
            <p data-test="mm-assistant-reply">{{ msg.reply.reply }}</p>
            <ul v-if="msg.reply.edits.length" class="mm-asst__edits" data-test="mm-assistant-edits">
              <li v-for="e in msg.reply.edits" :key="e.segmentId" :class="{ off: isOff(msg, e.segmentId) }">
                <label class="mm-asst__edithead">
                  <input
                    v-if="msg.status === 'pending'"
                    type="checkbox"
                    :checked="!isOff(msg, e.segmentId)"
                    :data-test="`mm-assistant-edit-on-${e.segmentId}`"
                    @change="toggleOff(msg, e.segmentId)"
                  />
                  <button type="button" class="ss-link" :disabled="!canJump(msg.reply.meetingId)" @click.prevent="jump(msg.reply.meetingId, e.segmentId)">{{ e.speakerName }} · {{ fmtClock(e.start) }}</button>
                </label>
                <p class="mm-asst__diff">
                  <span>{{ diffOf(e).pre }}</span><del v-if="diffOf(e).del">{{ diffOf(e).del }}</del><ins v-if="diffOf(e).ins">{{ diffOf(e).ins }}</ins><span>{{ diffOf(e).post }}</span>
                </p>
              </li>
            </ul>
            <ul v-if="msg.reply.skipped.length" class="mm-asst__skipped"><li v-for="x in msg.reply.skipped" :key="x">{{ x }}</li></ul>
            <div v-if="msg.status === 'pending'" class="mm-asst__ops">
              <button type="button" class="ss-btn sm" :disabled="applying" data-test="mm-assistant-transcript-discard" @click="discardMsg(msg)">{{ $t('放弃') }}</button>
              <button type="button" class="ss-btn sm primary" :disabled="applying || offAll(msg)" data-test="mm-assistant-transcript-apply" @click="applyTranscript(msg)">
                <i :class="applying ? 'ri-loader-4-line spin' : 'ri-check-line'" aria-hidden="true"></i>{{ $t('应用到发言') }}
              </button>
            </div>
            <span v-else-if="msg.status && msg.reply.edits.length" class="mm-mchat__state" :class="msg.status" data-test="mm-assistant-state">{{ draftStateText(msg, $t('发言')) }}</span>
            <p v-if="msg.result" class="mm-asst__result">{{ msg.result }}</p>
            <p v-if="msg.actionError" class="mm-mchat__err" role="alert"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ msg.actionError }}</p>
          </template>

          <!-- 改执行方案：直接填进清单（还没保存），可以撤销 -->
          <template v-else-if="msg.reply?.kind === 'plan'">
            <p data-test="mm-assistant-reply">{{ planText(msg) }}</p>
            <ul v-if="msg.reply.revision.changes.length && msg.status" class="mm-mchat__changes">
              <li v-for="c in msg.reply.revision.changes" :key="c"><i class="ri-checkbox-blank-circle-fill" aria-hidden="true"></i>{{ c }}</li>
            </ul>
            <ul v-if="msg.reply.revision.skipped.length" class="mm-asst__skipped"><li v-for="x in msg.reply.revision.skipped" :key="x">{{ x }}</li></ul>
            <p v-if="msg.reply.revision.ask" class="mm-asst__ask">{{ msg.reply.revision.ask }}</p>
            <div v-if="msg.status === 'applied' && isLastPlan(msg)" class="mm-asst__ops">
              <button type="button" class="ss-link" :disabled="!canUndoPlan" data-test="mm-assistant-plan-undo" @click="undoPlan(msg)"><i class="ri-arrow-go-back-line" aria-hidden="true"></i>{{ $t('撤销这次修改') }}</button>
            </div>
            <span v-else-if="msg.status === 'undone'" class="mm-mchat__state discarded">{{ $t('已撤销') }}</span>
          </template>

          <!-- 动作：先确认再执行 -->
          <template v-else-if="msg.reply?.kind === 'action'">
            <div class="mm-asst__act" :data-test="`mm-assistant-action-${msg.reply.action.type}`">
              <b>{{ actionTitle(msg.reply.action) }}</b>
              <template v-if="msg.reply.action.type === 'nudge'">
                <p class="mm-asst__meta">{{ $t('等 {names} 处理 · {hint}', { names: msg.reply.action.targetNames.join($t('、')), hint: msg.reply.action.hint }) }}</p>
                <ul v-if="msg.reply.action.facts.length" class="mm-mchat__changes">
                  <li v-for="x in msg.reply.action.facts" :key="x"><i class="ri-checkbox-blank-circle-fill" aria-hidden="true"></i>{{ x }}</li>
                </ul>
                <textarea
                  v-if="msg.status === 'proposed' || msg.status === 'running'"
                  v-model="msg.note"
                  rows="3"
                  maxlength="300"
                  class="mm-asst__notein"
                  :aria-label="$t('催办时附上的话（可以改）')"
                  :disabled="msg.status === 'running'"
                  data-test="mm-assistant-nudge-msg"
                ></textarea>
                <p v-else-if="msg.note" class="mm-asst__quote">{{ msg.note }}</p>
              </template>
              <p v-else-if="msg.reply.action.type === 'dispatch_plan'" class="mm-asst__meta">{{ $t('确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。', { n: liveCount(msg.reply.action) }) }}</p>
              <p v-else-if="msg.reply.action.type === 'link_meeting_projects'" class="mm-asst__meta">
                {{ $t('关联的项目：{a} → {b}', { a: msg.reply.action.beforeNames.join($t('、')) || '-', b: msg.reply.action.projectNames.join($t('、')) || '-' }) }}
              </p>
              <p v-else-if="msg.reply.action.type === 'confirm_speech'" class="mm-asst__meta">{{ $t('确认你在这场会议上的 {n} 段发言无误；全部发言人确认后交主持人终审。', { n: msg.reply.action.segments }) }}</p>
              <template v-else-if="msg.reply.action.type === 'approve_minutes'">
                <p v-if="msg.reply.action.stale" class="mm-asst__meta warn" data-test="mm-assistant-approve-stale">{{ $t('发言人改过以后纪要还没重新整理，决议和摘要里可能还写着原来的人。') }}</p>
                <p class="mm-asst__meta">{{ $t('审核通过后纪要锁定，不能再改，并通知全部参会人。') }}</p>
              </template>
              <template v-else-if="msg.reply.action.type === 'review_progress'">
                <p class="mm-asst__meta">{{ msg.reply.action.kind === 'complete'
                  ? $t('{name} 提交：标记完成', { name: msg.reply.action.byName })
                  : $t('{name} 提交：进度 {n}%', { name: msg.reply.action.byName, n: msg.reply.action.percent }) }}</p>
                <p v-if="msg.reply.action.note" class="mm-asst__quote">{{ msg.reply.action.note }}</p>
                <p v-if="msg.reply.action.decision === 'approve'" class="mm-asst__meta">{{ $t('通过后这条进展生效。') }}</p>
              </template>
              <template v-else-if="msg.reply.action.type === 'handle_objection'">
                <p class="mm-asst__meta">{{ $t('异议：{text}', { text: msg.reply.action.reason || '-' }) }}</p>
                <p v-if="msg.reply.action.suggestion" class="mm-asst__meta">{{ $t('建议：{text}', { text: msg.reply.action.suggestion }) }}</p>
                <p class="mm-asst__meta" :class="{ danger: msg.reply.action.decision === 'cancel' }" data-test="mm-assistant-objection-effect">{{ objectionEffect(msg.reply.action) }}</p>
                <label v-if="msg.reply.action.decision === 'cancel' && msg.form && (msg.status === 'proposed' || msg.status === 'running')" class="mm-asst__ack">
                  <input v-model="msg.form.ack" type="checkbox" :disabled="msg.status === 'running'" data-test="mm-asst-cancel-ack" />{{ $t('我知道删除后不能恢复') }}
                </label>
              </template>
              <!-- 2.13.0：建任务 / 会议 / 项目（卡片上每一项能改）、按名字办事 -->
              <AssistCreateCard
                v-else-if="isCreateAction(msg.reply.action) && msg.form"
                :action="msg.reply.action"
                :form="msg.form"
                :readonly="msg.status !== 'proposed' && msg.status !== 'running'"
                :busy="msg.status === 'running'"
              />
              <AssistObjectCard
                v-else-if="isObjectAction(msg.reply.action)"
                :action="msg.reply.action"
                :form="msg.form ?? {}"
                :editable="msg.status === 'proposed' || msg.status === 'running'"
                :busy="msg.status === 'running'"
              />
              <!-- 2.14.0：点页面上的按钮（点了 = 页面上那个按钮，页面自己的确认框照常弹） -->
              <template v-else-if="msg.reply.action.type === 'page_action'">
                <p v-if="msg.reply.action.desc" class="mm-asst__meta" data-test="mm-assistant-page-desc">{{ msg.reply.action.desc }}</p>
                <ul v-if="msg.reply.action.hints.length" class="mm-asst__skipped"><li v-for="x in msg.reply.action.hints" :key="x">{{ x }}</li></ul>
              </template>
              <template v-else-if="msg.reply.action.type === 'link_task'">
                <p v-if="msg.reply.action.projectId !== undefined" class="mm-asst__meta">{{ $t('所属项目改为：{name}', { name: msg.reply.action.projectName || '-' }) }}</p>
                <p v-if="msg.reply.action.meetingId !== undefined" class="mm-asst__meta">{{ $t('来源会议改为：{name}', { name: msg.reply.action.meetingTitle || '-' }) }}</p>
              </template>
              <textarea
                v-if="(msg.reply.action.type === 'review_progress' && msg.reply.action.decision === 'reject') || (msg.reply.action.type === 'handle_objection' && msg.reply.action.stage !== 'dept_reply')"
                v-show="msg.status === 'proposed' || msg.status === 'running'"
                v-model="msg.note"
                rows="2"
                maxlength="500"
                class="mm-asst__notein"
                :placeholder="msg.reply.action.type === 'review_progress' ? $t('驳回原因（必填，执行人会看到）') : $t('处理说明（可不填）')"
                :aria-label="msg.reply.action.type === 'review_progress' ? $t('驳回原因') : $t('处理说明')"
                :disabled="msg.status === 'running'"
                data-test="mm-assistant-action-note"
              ></textarea>
              <p v-if="msg.status === 'proposed' && formHint(msg)" class="mm-asst__meta" data-test="mm-assistant-action-need">{{ formHint(msg) }}</p>
              <div v-if="msg.status === 'proposed' || msg.status === 'running'" class="mm-asst__ops">
                <button type="button" class="ss-btn sm" :disabled="msg.status === 'running'" data-test="mm-assistant-action-cancel" @click="cancelAction(msg)">{{ $t('取消') }}</button>
                <button type="button" class="ss-btn sm primary" :class="{ danger: isDanger(msg.reply.action) }" :disabled="msg.status === 'running' || (msg.reply.action.type === 'nudge' && !msg.note?.trim()) || (msg.reply.action.type === 'review_progress' && msg.reply.action.decision === 'reject' && !msg.note?.trim()) || !!formHint(msg)" data-test="mm-assistant-action-run" @click="runAction(msg)">
                  <i :class="msg.status === 'running' ? 'ri-loader-4-line spin' : ACTION_ICON[msg.reply.action.type]" aria-hidden="true"></i>{{ actionButton(msg.reply.action, msg.form) }}
                </button>
              </div>
              <span v-else class="mm-mchat__state" :class="msg.status === 'done' ? (msg.notDone ? 'pending' : 'applied') : 'discarded'" data-test="mm-assistant-state">{{ msg.status === 'done' ? (msg.result || $t('已执行')) : $t('取消了') }}</span>
              <!-- 2.16.0 试听：和指认面板的「试听」一样自动播放，同时只放一个 -->
              <audio v-if="msg.audio" :src="msg.audio" controls autoplay preload="auto" class="mm-asst__audio" data-test="mm-assistant-audio" @play="pauseOtherAudio($event.target)"></audio>
              <ul v-if="msg.status === 'done' && msg.notDone?.length" class="mm-asst__notdone" data-test="mm-assistant-not-done">
                <li v-for="(x, k) in msg.notDone" :key="k">{{ x }}</li>
              </ul>
              <div v-if="msg.status === 'done' && msg.link" class="mm-asst__ops">
                <button type="button" class="ss-link" data-test="mm-assistant-action-open" @click="openLink(msg.link)"><i :class="LINK_ICON[msg.link.kind] || 'ri-external-link-line'" aria-hidden="true"></i>{{ openText(msg.link) }}</button>
              </div>
              <p v-if="msg.actionError" class="mm-mchat__err" role="alert" data-test="mm-assistant-action-error"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ msg.actionError }}</p>
            </div>
          </template>
        </div>
      </template>

      <div v-if="busy" class="mm-mchat__msg ai busy" role="status" data-test="mm-assistant-busy">
        <p><i class="ri-loader-4-line spin" aria-hidden="true"></i>{{ $t('AI 正在处理…') }}</p>
      </div>
    </div>

    <!-- 纪要 / 总结报告的草稿：预览在页面上，应用 / 放弃固定在这里 -->
    <div v-if="pendingPage" class="mm-mchat__pending" data-test="mm-assistant-pending">
      <i class="ri-eye-line" aria-hidden="true"></i>
      <span>{{ pendingPage.text }}</span>
      <span class="mm-grow"></span>
      <button v-if="pendingPage.reveal" type="button" class="ss-link" data-test="mm-assistant-pending-show" @click="pendingPage.reveal()">{{ $t('去看看') }}</button>
      <button type="button" class="ss-btn sm" :disabled="applying" data-test="mm-assistant-discard" @click="discardMsg(pendingPage.msg)">{{ $t('放弃') }}</button>
      <button type="button" class="ss-btn sm primary" :disabled="applying || busy" :title="busy ? $t('AI 还在接着改，改完再应用') : undefined" data-test="mm-assistant-apply" @click="applyPage(pendingPage.msg)">
        <i :class="applying ? 'ri-loader-4-line spin' : 'ri-check-line'" aria-hidden="true"></i>{{ $t('应用') }}
      </button>
    </div>
    <p v-if="applyError" class="mm-mchat__applyerr" role="alert" data-test="mm-assistant-apply-error"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ applyError }}</p>

    <form class="mm-mchat__bar" @submit.prevent="send()">
      <!-- 「可以这样说」：紧挨着输入框，按现在看的页面换说法（2.5.2，用户「根据当前所在页面进行更换适合这个页面的建议」） -->
      <div v-if="!msgs.length && examples.length" class="mm-asst__suggest" data-test="mm-assistant-examples">
        <span class="mm-mchat__label">{{ $t('可以这样说') }}</span>
        <div class="mm-mchat__examples">
          <button v-for="(ex, i) in examples" :key="ex.text" type="button" class="mm-mchat__ex" :disabled="busy" :data-test="`mm-assistant-ex-${i}`" @click="send(ex.text, ex.tool)">
            <i :class="ex.icon" aria-hidden="true"></i>{{ ex.text }}
          </button>
        </div>
      </div>
      <!-- 2.16.0 附件：图片、表格、文档、PPT；AI 读里面的文字，更新进度 / 标记完成时一起挂到任务上 -->
      <ul v-if="attached.length" class="mm-asst__files" data-test="mm-assistant-files">
        <li v-for="(f, k) in attached" :key="f.path">
          <i :class="fileIcon(f)" aria-hidden="true"></i>
          <span :title="f.name">{{ f.name }}</span>
          <small>{{ fmtSize(f.size) }}</small>
          <button type="button" :aria-label="$t('移除')" :data-test="`mm-assistant-file-remove-${k}`" @click="attached.splice(k, 1)"><i class="ri-close-line" aria-hidden="true"></i></button>
        </li>
      </ul>
      <p v-if="attachNote" class="mm-asst__filenote" data-test="mm-assistant-file-note"><i class="ri-information-line" aria-hidden="true"></i>{{ attachNote }}</p>
      <div class="mm-mchat__input">
        <button
          type="button"
          class="mm-mchat__attach"
          :disabled="attached.length >= ASSIST_MAX_FILES"
          :title="$t('添加附件（图片、表格、文档、PPT）')"
          :aria-label="$t('添加附件')"
          data-test="mm-assistant-attach"
          @click="pickFiles"
        ><i class="ri-attachment-2" aria-hidden="true"></i></button>
        <textarea
          ref="inputEl"
          v-model="text"
          rows="1"
          maxlength="500"
          :placeholder="placeholder"
          :aria-label="$t('对会议助手说')"
          data-test="mm-assistant-input"
          @keydown.enter="onEnter"
          @input="autosize"
        ></textarea>
        <button type="submit" class="mm-mchat__send" :disabled="busy || !text.trim()" :title="$t('发送')" :aria-label="$t('发送')" data-test="mm-assistant-send">
          <i class="ri-send-plane-2-fill" aria-hidden="true"></i>
        </button>
      </div>
    </form>
  </aside>
</template>

<script setup lang="ts">
/**
 * 统一会议助手（2.5.0，用户 2026-12-11：「把嵌在内容区的会话窗口提出来做一个固定的会话窗口，统一回答会议管理系统里所有的内容，
 * 包括能修改拆解出来的任务等操作；边界是只能修改由用户填写的内容和由 AI 生成的内容」；后续定：原来的四个对话全部收进来、
 * 发言原文在终审之前可以改、动作先确认再执行）。
 *
 * 固定在工作台右侧，跨页签保留对话。每一句发给 assist.chat，带上：正在看什么（assistFocus）、页面上能预览的地方（assistTargets）、
 * 还没应用的草稿（接着改）。后台挑本事、按原来的权限判断，回来的东西：
 *   - 回答：问这场会议（引用原话，点了在会议里定位）/ 问全部（链接到会议、任务、项目、看板上的部门）；
 *   - 草稿：纪要摘要议题（会议纪要里预览）、总结报告（报告里预览）—— 底部「应用 / 放弃」；发言原文 —— 消息里逐段对比，可不要某段，「应用到发言」；
 *     执行方案 —— 直接填进任务清单（还没保存，可撤销，照旧由任务负责人保存 / 下发）；
 *   - 动作：确认卡（催办的话可以改），点了才走原来的动作。
 * 页面换了对象（另一场会议、另一个项目）或者已保存的内容被别处改了：没应用的草稿作废并说一句。
 */
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue';
import type { MmAssistAction, MmAssistCitation, MmAssistTool, MmAssistTranscriptEdit, MmAssistChatReply, MmLink } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { assistantHistoryKey, errorMessage, fmtClock, mm, openLink } from './shared';
import { gateDelete, gateSignOff, mmObject } from './orgGate';
import AssistCreateCard from './AssistCreateCard.vue';
import AssistObjectCard from './AssistObjectCard.vue';
import { ASSIST_MAX_FILE_BYTES, ASSIST_MAX_FILES, formProblem, initialForm, isCreateAction, isObjectAction, notDoneItems, resultLink, resultText, runSteps, type AssistFile, type AssistForm } from './assistActions';
import { loadPeople } from './meetingUi';
import { revisionChangeNotes, type MinutesPreview } from './pagesLogic';
import { planKey } from './planDraft';
import { assistBus as bus, assistFocus, assistPageOps, assistTargets, findPageOp } from './assistBus';
import { actionTitle, clipDiff, historyOf, replyText, mergeMinutes, minutesChanged, minutesKey, normalizeSummary, textDiff, type AssistMsg } from './assistChatLogic';

defineProps<{ /** 窄窗口：浮在内容上 */ overlay?: boolean }>();
const emit = defineEmits<{ (e: 'close'): void }>();
const notif = useNotificationStore();

const LINK_ICON: Record<string, string> = { meeting: 'ri-calendar-event-line', task: 'ri-task-line', project: 'ri-folder-2-line', dept: 'ri-team-line' };
const ACTION_ICON: Record<MmAssistAction['type'], string> = {
  nudge: 'ri-notification-3-line', dispatch_plan: 'ri-send-plane-line', link_meeting_projects: 'ri-links-line', link_task: 'ri-links-line',
  confirm_speech: 'ri-check-double-line', approve_minutes: 'ri-shield-check-line', review_progress: 'ri-checkbox-circle-line', handle_objection: 'ri-scales-3-line',
  create_task: 'ri-send-plane-line', create_meeting: 'ri-calendar-event-line', create_project: 'ri-folder-add-line', assign_task: 'ri-user-shared-line',
  accept_task: 'ri-checkbox-circle-line', update_progress: 'ri-progress-5-line', set_task_start: 'ri-calendar-2-line', request_change: 'ri-question-answer-line',
  delete_meeting: 'ri-delete-bin-6-line', retry_meeting: 'ri-refresh-line', edit_project_members: 'ri-team-line', close_project: 'ri-flag-2-line', generate_report: 'ri-file-chart-line',
  page_action: 'ri-cursor-line',
  change_speaker: 'ri-user-shared-line', play_speaker_clip: 'ri-play-circle-line', mark_speaker: 'ri-user-unfollow-line', dispute_segment: 'ri-user-unfollow-line',
  keep_disputed: 'ri-user-follow-line', proxy_confirm: 'ri-user-follow-line', return_speech: 'ri-arrow-go-back-line', reorganize_minutes: 'ri-magic-line',
  cancel_processing: 'ri-close-circle-line', approve_summary: 'ri-shield-check-line', regenerate_summary: 'ri-refresh-line',
};

const msgs = ref<AssistMsg[]>([]);
const text = ref('');
const busy = ref(false);
const applying = ref(false);
const applyError = ref('');
const listEl = ref<HTMLElement | null>(null);
const inputEl = ref<HTMLTextAreaElement | null>(null);
// 只保存可读的对话。旧确认卡、草稿、附件路径和音频不能在重进工作台后继续生效。
const historyKey = assistantHistoryKey();
const MAX_HISTORY_TURNS = 100;
// 一轮从用户提问开始，回答、错误和后续提示一起移除。
function trimHistory(keep: number): void {
  let turns = 0;
  for (let i = msgs.value.length - 1; i >= 0; i--) {
    if (msgs.value[i]!.role === 'user' && ++turns === keep) {
      if (i > 0) msgs.value.splice(0, i);
      return;
    }
  }
}

function recordOf(m: AssistMsg) {
  const { role, ctx, errorText } = m;
  let text = m.text ?? '';
  if (m.reply) {
    text = replyText(m.status === 'pending' ? { ...m, status: 'discarded' } : m, Infinity);
    if (m.reply.kind === 'action') {
      text = [text, m.note, m.result, m.actionError, m.status === 'proposed' ? i18nT('未确认') : ''].filter(Boolean).join('\n');
    }
  } else if (m.files?.length) {
    text = [text, ...m.files.map((f) => f.name)].join('\n');
  }
  return { role, ctx, text, errorText };
}
if (historyKey) {
  try {
    const rows = JSON.parse(localStorage.getItem(historyKey) ?? '[]');
    msgs.value = rows.map(({ role, ctx, text, errorText }: ReturnType<typeof recordOf>, i: number): AssistMsg => {
      if (!['user', 'ai', 'note'].includes(role) || typeof text !== 'string'
        || (ctx !== undefined && typeof ctx !== 'string') || (errorText !== undefined && typeof errorText !== 'string')) {
        throw new Error('Invalid meeting assistant history');
      }
      return { id: i + 1, role, ctx, errorText, ...(role === 'ai' ? { reply: { kind: 'text', text } as const } : { text }) };
    });
    if (msgs.value.length) scrollToEnd();
  } catch {
    notif.warn(i18nT('会议助手聊天记录读取失败'));
  }
  watch(() => msgs.value.map(recordOf), (rows) => {
    try {
      if (rows.length) localStorage.setItem(historyKey, JSON.stringify(rows));
      else localStorage.removeItem(historyKey);
    } catch {
      notif.warn(i18nT('会议助手聊天记录未能保存到本机'));
    }
  });
  trimHistory(MAX_HISTORY_TURNS);
}
let nextId = (msgs.value.at(-1)?.id ?? 0) + 1;
let seq = 0;

// ── 正在看什么 ──
const focusText = computed(() => {
  const f = assistFocus.value;
  return f.label ? i18nT('正在看：{what}', { what: f.label }) : i18nT('可以问会议、任务、项目的任何事');
});
/**
 * 「可以这样说」按现在看的页面给（2.5.2）：最上面那层优先 —— 任务详情（弹在页签上）> 会议 > 项目详情 > 页签。
 * 只给助手现在答得了 / 改得了的说法：问全部的事按任务 / 项目 / 会议的名字问（事实清单里有名字），改的东西要页面上有对应的地方才给。
 */
const examples = computed(() => {
  const f = assistFocus.value;
  const out: Array<{ text: string; icon: string; tool?: MmAssistTool }> = [];
  const ask = (text: string, tool: MmAssistTool = 'ask_overall') => out.push({ text, icon: 'ri-question-line', tool });
  const edit = (text: string, tool: MmAssistTool, icon = 'ri-edit-2-line') => out.push({ text, icon, tool });
  // 2.13.0：建任务 / 会议 / 项目在哪个页签都能说（出确认卡，点了才建）
  const create = (text: string, tool: MmAssistTool) => out.push({ text, icon: 'ri-add-circle-line', tool });
  const name = (label: string | undefined) => (label ?? '').replace(/^[^「]*「(.*)」$/, '$1');
  if (f.taskId) {
    const t = name(f.label);
    ask(t ? i18nT('任务「{t}」现在进度怎么样、谁在负责？', { t }) : i18nT('这个任务现在进度怎么样、谁在负责？'));
    ask(t ? i18nT('任务「{t}」是哪场会议定的？', { t }) : i18nT('这个任务是哪场会议定的？'));
    ask(i18nT('还有哪些任务和它一样逾期了？'));
  } else if (f.meetingId) {
    // 2.14.0：页面上这一步的按钮（不用选人的）放在最前面：说出来就是点它
    for (const op of assistPageOps.value.filter((x) => !x.people).slice(0, 2)) out.push({ text: op.label, icon: 'ri-cursor-line', tool: 'page_action' });
    if (bus.plan) {
      edit(i18nT('把第一项拆成两项'), 'revise_plan');
    }
    ask(i18nT('会上定了哪些事？'), 'ask_meeting');
    ask(i18nT('谁负责什么、什么时候完成？'), 'ask_meeting');
    if (bus.meeting?.canReviseMinutes() && !bus.plan) edit(i18nT('把摘要改得更简短'), 'revise_minutes');
  } else if (f.projectId) {
    const p = name(f.label);
    if (bus.summary && !bus.summary.disabledText()) edit(i18nT('把风险和问题一节写得更具体'), 'revise_summary');
    ask(p ? i18nT('项目「{p}」还有哪些任务没完成？', { p }) : i18nT('这个项目还有哪些任务没完成？'));
    ask(p ? i18nT('项目「{p}」有哪些任务逾期了？', { p }) : i18nT('这个项目有哪些任务逾期了？'));
    ask(p ? i18nT('项目「{p}」最近开了哪些会、定了什么？', { p }) : i18nT('这个项目最近开了哪些会、定了什么？'));
  } else if (f.tab === 'board') {
    create(i18nT('新建任务：周五前整理本周报表'), 'create_task');
    ask(i18nT('哪个部门逾期的任务最多？'));
    ask(i18nT('各部门任务完成得怎么样？'));
    ask(i18nT('哪些任务逾期最久？'));
  } else if (f.tab === 'tasks') {
    create(i18nT('新建任务：周五前整理本周报表'), 'create_task');
    ask(i18nT('哪些任务逾期了？'));
    ask(i18nT('这周有哪些任务到期？'));
    ask(i18nT('我负责的任务进度怎么样？'));
  } else if (f.tab === 'projects') {
    create(i18nT('新建一个项目'), 'create_project');
    ask(i18nT('哪个项目进度最慢？'));
    ask(i18nT('哪些项目有逾期任务？'));
    ask(i18nT('各项目任务完成了多少？'));
  } else if (f.tab === 'meetings') {
    create(i18nT('明天下午3点开个会'), 'create_meeting');
    ask(i18nT('最近开了哪些会、定了什么？'));
    ask(i18nT('哪些会议还没定稿？'));
    ask(i18nT('哪些会议在等我处理？'));
  } else {
    create(i18nT('新建任务：周五前整理本周报表'), 'create_task');
    ask(i18nT('我这周要做哪些事？'));
    ask(i18nT('哪些任务逾期了？'));
    ask(i18nT('有哪些事在等别人处理？'));
  }
  return out.slice(0, 5);
});
/** 输入框里的提示：改方案 / 会议照旧；其它用这一页的第一条说法 */
/** 输入框占位：都是短句、一行放得下（2.6.0：原来拿第一条建议当例子，项目页上太长折成两行；建议本来就列在输入框上方） */
const placeholder = computed(() => (attached.value.length ? i18nT('说说要拿这些附件做什么') : msgs.value.length ? i18nT('接着说…')
  : bus.plan ? i18nT('说一句怎么改方案')
    : assistFocus.value.taskId ? i18nT('问这个任务，或说要做什么')
      : bus.meeting && assistFocus.value.meetingId ? i18nT('问这场会，或说一句怎么改')
        : i18nT('直接问，或点上面的说法')));

// ── 草稿 ──
function lastPending(kind: MmAssistChatReply['kind']): AssistMsg | null {
  for (let k = msgs.value.length - 1; k >= 0; k--) {
    const x = msgs.value[k]!;
    if (x.reply?.kind === kind && x.status === 'pending') return x;
  }
  return null;
}
const pendingMinutes = computed(() => lastPending('minutes'));
const pendingSummary = computed(() => lastPending('summary'));
const minutesDraft = computed<MinutesPreview | null>(() => {
  const r = pendingMinutes.value?.reply;
  if (r?.kind !== 'minutes') return null;
  return { ...(r.revision.summaryLines ? { summaryLines: r.revision.summaryLines } : {}), ...(r.revision.topics ? { topics: r.revision.topics } : {}) };
});
const summaryDraft = computed<string | null>(() => {
  const r = pendingSummary.value?.reply;
  return r?.kind === 'summary' && r.revision.markdown ? r.revision.markdown : null;
});
watch([pendingMinutes, minutesDraft], () => {
  const r = pendingMinutes.value?.reply;
  bus.minutesPreview = r?.kind === 'minutes' && minutesDraft.value ? { meetingId: r.meetingId, draft: minutesDraft.value } : null;
}, { immediate: true });
watch([pendingSummary, summaryDraft], () => {
  const r = pendingSummary.value?.reply;
  bus.summaryPreview = r?.kind === 'summary' && summaryDraft.value !== null ? { projectId: r.projectId, markdown: summaryDraft.value } : null;
}, { immediate: true });
// 助手在忙、页面上开着总结报告：报告的「在线修改 / 通过」先锁住（和原来的总结助手一样）
watch(() => busy.value && !!bus.summary, (v) => { bus.summaryBusy = v; }, { immediate: true });

/** 页面上预览着的草稿（纪要 / 总结报告）：底部应用条 */
const pendingPage = computed(() => {
  const mm = pendingMinutes.value;
  if (mm?.reply?.kind === 'minutes') {
    const d = minutesDraft.value;
    const what = d?.summaryLines && d.topics ? i18nT('摘要和议题') : d?.summaryLines ? i18nT('摘要') : i18nT('议题');
    const host = bus.meeting?.meetingId === mm.reply.meetingId ? bus.meeting : null;
    return { msg: mm, text: i18nT('AI 改好的{what}已在会议纪要里预览', { what }), reveal: host ? () => host.revealMinutes() : null };
  }
  const sm = pendingSummary.value;
  if (sm?.reply?.kind === 'summary') return { msg: sm, text: i18nT('AI 改好的总结报告已在左边预览'), reveal: null };
  return null;
});

function minutesNotes(msg: AssistMsg): string[] {
  const r = msg.reply;
  if (r?.kind !== 'minutes' || !minutesChanged(r.revision)) return [];
  const host = bus.meeting?.meetingId === r.meetingId ? bus.meeting : null;
  if (!host) return [];
  const saved = host.savedMinutes();
  return revisionChangeNotes({ summaryLines: saved.summaryLines, topics: saved.topics as never }, r.revision);
}
function summaryChangeText(c: { heading: string; kind: 'edit' | 'add' | 'remove' }): string {
  return c.kind === 'add' ? i18nT('新增「{h}」', { h: c.heading }) : c.kind === 'remove' ? i18nT('删除「{h}」', { h: c.heading }) : i18nT('改写「{h}」', { h: c.heading });
}
function draftStateText(msg: AssistMsg, what: string): string {
  switch (msg.status) {
    case 'pending': return msg.reply?.kind === 'transcript' ? i18nT('还没保存') : i18nT('页面上是预览，还没保存');
    case 'applied': return i18nT('已应用到{what}', { what });
    case 'replaced': return i18nT('已被下一次修改替代');
    case 'discarded': return i18nT('没有应用');
    default: return '';
  }
}
function planText(msg: AssistMsg): string {
  const r = msg.reply;
  if (r?.kind !== 'plan') return '';
  const v = r.revision;
  if (msg.status === 'applied' || msg.status === 'undone') return i18nT('已改好，填进了任务清单（还没保存）：');
  if (v.ok && v.changes.length) return msg.text || v.reply;
  if (v.ok && v.skipped.length) return i18nT('没有改动，这些没照办：');
  if (v.ok && v.ask) return '';
  return v.reply || i18nT('这句话没改到任何内容');
}
function isCard(msg: AssistMsg): boolean {
  return msg.reply?.kind === 'action' || msg.reply?.kind === 'transcript';
}
function short(t: string | undefined, max = 30): string {
  const x = String(t || '').trim();
  return x.length > max ? `${x.slice(0, max)}…` : x;
}
function citeHead(c: MmAssistCitation): string {
  const host = bus.meeting;
  const label = host ? host.segLabel(c.segmentId) : '';
  return label || [c.speakerName, typeof c.start === 'number' ? fmtClock(c.start) : ''].filter(Boolean).join(' · ');
}
function canJump(meetingId: string): boolean {
  return bus.meeting?.meetingId === meetingId;
}
function jump(meetingId: string, segmentId: string): void {
  if (bus.meeting?.meetingId === meetingId) bus.meeting.jump(segmentId);
}
function openRef(l: { kind: string; id: string }): void {
  if (l.kind === 'dept') bus.pickDept?.(l.id);
  else openLink({ kind: l.kind as 'meeting' | 'task' | 'project', id: l.id });
}
const diffCache = new WeakMap<MmAssistTranscriptEdit, ReturnType<typeof clipDiff>>();
function diffOf(e: MmAssistTranscriptEdit): ReturnType<typeof clipDiff> {
  let d = diffCache.get(e);
  if (!d) { d = clipDiff(textDiff(e.before, e.after)); diffCache.set(e, d); }
  return d;
}
function isOff(msg: AssistMsg, id: string): boolean {
  return !!msg.off?.includes(id);
}
function toggleOff(msg: AssistMsg, id: string): void {
  msg.off = isOff(msg, id) ? (msg.off ?? []).filter((x) => x !== id) : [...(msg.off ?? []), id];
}
function offAll(msg: AssistMsg): boolean {
  return msg.reply?.kind === 'transcript' && msg.reply.edits.every((e) => isOff(msg, e.segmentId));
}
function isLastPlan(msg: AssistMsg): boolean {
  for (let k = msgs.value.length - 1; k >= 0; k--) {
    const x = msgs.value[k]!;
    if (x.reply?.kind === 'plan' && x.status === 'applied') return x === msg;
  }
  return false;
}
const canUndoPlan = computed(() => !!bus.plan?.canUndo());
/** 下发卡上的条数：方案还在眼前就按现在的清单数（建卡之后可能又改过），否则用建卡时的 */
function liveCount(a: MmAssistAction): number {
  if (a.type !== 'dispatch_plan') return 0;
  return bus.plan?.meetingId === a.meetingId ? bus.plan.draft().items.length : a.count;
}
function actionButton(a: MmAssistAction, f?: AssistForm): string {
  switch (a.type) {
    case 'nudge': return i18nT('催一下');
    case 'dispatch_plan': return i18nT('确认并下发');
    case 'confirm_speech': return i18nT('确认发言');
    case 'approve_minutes': return a.stale ? i18nT('仍然审核通过') : i18nT('审核通过');
    case 'review_progress': return a.decision === 'approve' ? i18nT('通过') : i18nT('驳回');
    case 'handle_objection': return ({
      adopt: i18nT('采纳'), reject: i18nT('驳回'), accept: i18nT('接受驳回'), escalate: i18nT('提交裁决'), keep: i18nT('维持原方案'), adjust: i18nT('按异议调整'), cancel: i18nT('删除任务'),
    } as const)[a.decision];
    case 'create_task': return i18nT('建好并下发');
    case 'create_meeting': case 'create_project': return i18nT('创建');
    case 'assign_task': return i18nT('指派');
    case 'accept_task': return i18nT('接收');
    case 'update_progress': return i18nT('提交');
    case 'request_change': return i18nT('提交');
    case 'delete_meeting': return i18nT('删除');
    case 'retry_meeting': return i18nT('重新处理');
    case 'close_project': return i18nT('发起结项');
    case 'generate_report': return i18nT('生成');
    // 和页面上那个按钮同一个字
    case 'page_action': return a.button;
    case 'change_speaker': return i18nT('改发言人');
    case 'play_speaker_clip': return i18nT('试听');
    case 'mark_speaker': return i18nT('标记');
    case 'dispute_segment': return i18nT('退回主持人');
    case 'keep_disputed': return i18nT('确认就是本人');
    case 'proxy_confirm': return (f?.mode ?? a.mode) === 'skip' ? i18nT('跳过') : i18nT('代为确认');
    case 'return_speech': return i18nT('退回');
    case 'reorganize_minutes': return i18nT('重新整理');
    case 'cancel_processing': return i18nT('取消处理');
    case 'approve_summary': return i18nT('通过并归档');
    case 'regenerate_summary': return i18nT('重新生成');
    default: return i18nT('确认修改');
  }
}

/** 处理异议卡上写明点了之后会怎样（和任务页异议面板的说法一致） */
function objectionEffect(a: Extract<MmAssistAction, { type: 'handle_objection' }>): string {
  switch (a.decision) {
    case 'adopt': return i18nT('采纳后截止日 {a} → {b}，任务回到待接收，等部门负责人重新确认。', { a: a.due, b: a.suggestedDue || a.due });
    case 'reject': return i18nT('驳回后等部门负责人回应。');
    case 'accept': return i18nT('接受后异议结束，任务回到发起前的状态，按原方案执行。');
    case 'escalate': return i18nT('提交后由项目负责人裁决，裁决结果为最终结果。');
    case 'keep': return i18nT('维持原方案，截止日仍是 {a}。', { a: a.due });
    case 'adjust': return i18nT('按异议调整：截止日 {a} → {b}，任务继续执行。', { a: a.due, b: a.suggestedDue || a.due });
    case 'cancel': return i18nT('删除后任务变为「已取消」（终态，结项时视同完成），并通知相关负责人，无法恢复。');
  }
  return '';
}

// ── 2.13.0 办事卡 ──
function todayYmd(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** 还差什么才能执行（'' = 可以点） */
function formHint(msg: AssistMsg): string {
  return msg.reply?.kind === 'action' ? formProblem(msg.reply.action, msg.form, todayYmd()) : '';
}
/** 试听：同时只放一个（和指认面板一样） */
function pauseOtherAudio(except?: EventTarget | null): void {
  document.querySelectorAll('audio').forEach((x) => { if (x !== except) x.pause(); });
}
function isDanger(a: MmAssistAction): boolean {
  return a.type === 'delete_meeting' || (a.type === 'handle_objection' && a.decision === 'cancel');
}
function openText(l: MmLink): string {
  return l.kind === 'task' ? i18nT('打开任务') : l.kind === 'meeting' || l.kind === 'meeting_plan' ? i18nT('打开会议') : i18nT('打开项目');
}

function scrollToEnd(): void {
  void nextTick(() => { const el = listEl.value; if (el) el.scrollTop = el.scrollHeight; });
}
function autosize(): void {
  const el = inputEl.value;
  if (!el) return;
  el.style.height = 'auto';
  el.style.height = `${Math.min(Math.max(el.scrollHeight, 38), 120)}px`;
  // 一行时内容（19.5px 行高 + 上下内边距 + 边框）比 38px 高一点点，overflow:auto 会常驻一条滚动条；到了最高 120px 才让它滚
  el.style.overflowY = el.scrollHeight > 120 ? 'auto' : 'hidden';
}
function onEnter(ev: KeyboardEvent): void {
  // 输入法拼字时的回车是选字；Shift+回车换行
  if (ev.isComposing || ev.keyCode === 229 || ev.shiftKey) return;
  ev.preventDefault();
  void send();
}
function push(m: Omit<AssistMsg, 'id'>): AssistMsg {
  const x = { id: nextId++, ...m } as AssistMsg;
  msgs.value.push(x);
  return msgs.value[msgs.value.length - 1]!;
}
/** receive 里按对象打标记用（那里把 push 换成了带 ctx 的） */
const pushMsg = (m: Omit<AssistMsg, 'id'>): AssistMsg => push(m);
function note(t: string): void {
  push({ role: 'note', text: t });
  scrollToEnd();
}

// ── 发一句 ──
/** 正在处理的那一句是在哪几份草稿上接着改的（放弃这几份时那一句一起作废；放弃别的不影响它） */
let inflightOn: number[] = [];
/**
 * 发出时已保存的内容（以及刚应用、页面还没刷新过来的那份）。回复到达时已保存的变了（别处改过、重新整理、重新生成），
 * 回复是按旧内容写的，不预览（审查发现：原来只作废已经出来的草稿，路上的那一句回来照样成了草稿，应用就盖掉新内容）。
 */
interface SentBase { minutes: string[]; summary: string[] }
function minutesKeyOf(h: { savedMinutes(): { summaryLines: string[]; topics: Array<{ title: string; segmentIds: string[] }> } }): string {
  const s = h.savedMinutes();
  return minutesKey(s.summaryLines, s.topics);
}
// ── 附件（2.16.0）──
const attached = ref<AssistFile[]>([]);
const pickNote = ref('');
const isMac = typeof navigator !== 'undefined' && /Mac/i.test(navigator.platform || navigator.userAgent || '');
const attachNote = computed(() => [pickNote.value, !isMac && attached.value.some((f) => f.image) ? i18nT('这台电脑读不了图片里的文字：图片可以当附件交，AI 看不到内容') : ''].filter(Boolean).join(' '));
async function pickFiles(): Promise<void> {
  pickNote.value = '';
  try {
    const got = (await mm<AssistFile[]>('task.pickAttachments')) ?? [];
    const big = got.filter((f) => f.size > ASSIST_MAX_FILE_BYTES);
    const next = [...attached.value];
    for (const f of got) if (f.size <= ASSIST_MAX_FILE_BYTES && !next.some((x) => x.path === f.path)) next.push(f);
    pickNote.value = [
      big.length ? i18nT('超过 50MB 的没加上：{list}', { list: big.map((f) => f.name).join(i18nT('、')) }) : '',
      next.length > ASSIST_MAX_FILES ? i18nT('一次最多 {n} 个附件，多出来的没加上', { n: ASSIST_MAX_FILES }) : '',
    ].filter(Boolean).join(' ');
    attached.value = next.slice(0, ASSIST_MAX_FILES);
  } catch (e) {
    pickNote.value = errorMessage(e);
  }
}
/** 这段对话（同一个对象）里发过的附件，新的在前，最多 10 个：每一问都带给后台读，进度卡默认带上 */
function convFiles(ctx: string): AssistFile[] {
  const out: AssistFile[] = [];
  for (const m of [...msgs.value].reverse()) {
    if (m.role !== 'user' || m.ctx !== ctx) continue;
    for (const f of m.files ?? []) if (!out.some((x) => x.path === f.path)) out.push(f);
  }
  return out.slice(0, ASSIST_MAX_FILES);
}
function fileIcon(f: AssistFile): string {
  if (f.image) return 'ri-image-line';
  const ext = (/\.([^.]+)$/.exec(f.name)?.[1] || '').toLowerCase();
  return ['xls', 'xlsx', 'csv'].includes(ext) ? 'ri-file-excel-2-line'
    : ['doc', 'docx'].includes(ext) ? 'ri-file-word-2-line'
      : ['ppt', 'pptx'].includes(ext) ? 'ri-file-ppt-2-line'
        : ext === 'pdf' ? 'ri-file-pdf-2-line' : 'ri-file-line';
}
function fmtSize(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '';
  return n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
}

async function send(raw?: string, tool?: MmAssistTool): Promise<void> {
  const q = String(raw ?? text.value).trim();
  if (!q || busy.value || applying.value) return;
  const my = ++seq;
  const { label: _label, ...focus } = assistFocus.value;
  const ctx = ctxOf(focus);
  trimHistory(MAX_HISTORY_TURNS - 1);
  const history = historyOf(msgs.value.filter((m) => m.ctx === ctx));
  const host = bus.meeting;
  const plan = bus.plan;
  const here = host && host.meetingId === focus.meetingId ? host : null;
  const saved = here ? here.savedMinutes() : null;
  // 刚应用、页面还没刷新过来：在应用的那份上接着改（不是在旧的已保存上）
  const applied = here && appliedMinutes?.meetingId === here.meetingId ? appliedMinutes : null;
  const base = applied ?? (saved ? { summaryLines: saved.summaryLines, topics: saved.topics } : null);
  const md = minutesDraft.value;
  const sumHost = bus.summary;
  const sumBase = sumHost && appliedSummary !== null && appliedSummaryFor === sumHost.projectId && sumHost.saved() !== appliedSummary ? appliedSummary : null;
  const drafts = {
    ...(base ? { minutes: { summaryLines: md?.summaryLines ?? base.summaryLines, topics: (md?.topics ?? base.topics).map((t) => ({ title: t.title, segmentIds: [...t.segmentIds] })) } } : {}),
    ...(plan ? { plan: plan.draft() } : {}),
    ...(sumHost && (summaryDraft.value ?? sumBase) !== null ? { summary: (summaryDraft.value ?? sumBase)! } : {}),
  };
  const sent: SentBase = {
    minutes: here ? [minutesKeyOf(here), ...(applied ? [minutesKey(applied.summaryLines, applied.topics)] : [])] : [],
    summary: sumHost ? [sumHost.saved(), ...(sumBase !== null ? [sumBase] : [])] : [],
  };
  inflightOn = [pendingMinutes.value?.id, pendingSummary.value?.id].filter((x): x is number => typeof x === 'number');
  const planSent = plan ? { id: plan.meetingId, key: planKey(drafts.plan!.items, drafts.plan!.summary) } : null;
  const withFiles = attached.value;
  push({ role: 'user', text: q, ctx, ...(withFiles.length ? { files: withFiles } : {}) });
  attached.value = [];
  pickNote.value = '';
  const files = convFiles(ctx).map((f) => ({ path: f.path, name: f.name }));
  if (raw === undefined) text.value = '';
  void nextTick(autosize);
  busy.value = true;
  applyError.value = '';
  scrollToEnd();
  try {
    // 2.14.0：页面上现在能替人点的按钮（只带说明，点的时候再按 id 找页面上的那个按钮）
    const pageOps = assistPageOps.value.map(({ id, label, button, desc, say, people }) => ({ id, label, button, desc, say, people }));
    const r = await mm<MmAssistChatReply>('assist.chat', { message: q, focus, history, targets: assistTargets.value, drafts, pageOps, ...(files.length ? { files } : {}), ...(tool ? { tool } : {}) });
    if (my !== seq) return;
    receive(r, planSent, sent, ctx);
  } catch (e) {
    if (my !== seq) return;
    push({ role: 'ai', errorText: errorMessage(e), ctx });
  } finally {
    if (my === seq) {
      busy.value = false;
      inflightOn = [];
      scrollToEnd();
    }
  }
}
/** 正在看的对象（会议 / 项目 / 任务）：对话记录按它分 */
function ctxOf(f: { meetingId?: string; projectId?: string; taskId?: string }): string {
  return `${f.meetingId || ''}|${f.projectId || ''}|${f.taskId || ''}`;
}

function receive(r: MmAssistChatReply, planSent: { id: string; key: string } | null, sent: SentBase, ctx: string): void {
  const push = (m: Omit<AssistMsg, 'id'>): AssistMsg => pushMsg({ ...m, ctx });
  switch (r.kind) {
    case 'minutes': {
      const revision = mergeMinutes(r.revision, minutesDraft.value);
      const changed = minutesChanged(revision);
      const host = bus.meeting?.meetingId === r.meetingId ? bus.meeting : null;
      if (changed && host && !sent.minutes.includes(minutesKeyOf(host))) {
        push({ role: 'ai', reply: { ...r, revision }, status: 'discarded' });
        note(i18nT('等回复的时候纪要被改过了（重新整理、改发言人或在别处保存），这次的修改是按改之前的内容写的，没有预览。需要的话请再说一次。'));
        return;
      }
      const here = !!host;
      if (changed && here) for (const x of msgs.value) if (x.reply?.kind === 'minutes' && x.status === 'pending') x.status = 'replaced';
      push({ role: 'ai', reply: { ...r, revision }, ...(changed ? { status: here ? 'pending' : 'discarded' } : {}) });
      if (changed && !here) note(i18nT('回复到的时候你已经离开了这场会议，这次的修改没有预览，请回到会议再说一遍。'));
      return;
    }
    case 'summary': {
      const revision = normalizeSummary(r.revision);
      if (revision.markdown && bus.summary?.projectId === r.projectId && !bus.summary.disabledText() && !sent.summary.includes(bus.summary.saved())) {
        push({ role: 'ai', reply: { ...r, revision }, status: 'discarded' });
        note(i18nT('等回复的时候总结报告被改过了，这次的修改是按改之前的内容写的，没有预览。需要的话请再说一次。'));
        return;
      }
      const here = bus.summary?.projectId === r.projectId && !bus.summary.disabledText();
      if (revision.markdown && here) for (const x of msgs.value) if (x.reply?.kind === 'summary' && x.status === 'pending') x.status = 'replaced';
      push({ role: 'ai', reply: { ...r, revision }, ...(revision.markdown ? { status: here ? 'pending' : 'discarded' } : {}) });
      if (revision.markdown && !here) note(bus.summary?.projectId === r.projectId ? bus.summary.disabledText() : i18nT('回复到的时候总结报告已经不在眼前了，这次的修改没有预览，请回到报告再说一遍。'));
      return;
    }
    case 'transcript': {
      const here = bus.meeting?.meetingId === r.meetingId;
      push({ role: 'ai', reply: r, ...(r.edits.length ? { status: here ? 'pending' : 'discarded' } : {}) });
      if (r.edits.length && !here) note(i18nT('回复到的时候你已经离开了这场会议，这次的修改没有套用，请回到会议再说一遍。'));
      return;
    }
    case 'plan': {
      const v = r.revision;
      const host = bus.plan;
      if (v.ok && v.changes.length) {
        if (!host || host.meetingId !== r.meetingId || !planSent || planSent.id !== r.meetingId) {
          push({ role: 'ai', reply: r });
          note(i18nT('回复到达时你已经离开了执行方案，这次的结果没有套用，请再说一遍。'));
          return;
        }
        const d = host.draft();
        if (planKey(d.items, d.summary) !== planSent.key) {
          push({ role: 'ai', reply: r });
          note(i18nT('等回复的时候任务清单又改过了，这次的结果没有套用，请再说一遍。'));
          return;
        }
        host.apply({ items: v.items, summary: v.summary, changedIds: v.changedIds || [] });
        push({ role: 'ai', reply: r, status: 'applied' });
        return;
      }
      push({ role: 'ai', reply: r });
      return;
    }
    case 'action': {
      const form = initialForm(r.action);
      // 更新进度 / 标记完成：这段对话里发过的附件默认带上（卡片上可以删）
      if (form && r.action.type === 'update_progress') form.files = convFiles(ctx);
      push({
        role: 'ai', reply: r, status: 'proposed', ...(form ? { form } : {}),
        ...(r.action.type === 'nudge' ? { note: r.action.message } : r.action.type === 'review_progress' ? { note: r.action.reason } : r.action.type === 'handle_objection' ? { note: r.action.note } : {}),
      });
      return;
    }
    default:
      push({ role: 'ai', reply: r });
  }
}

// ── 应用 / 放弃草稿 ──
/** 自己刚应用的：页面刷新成这一份时不算「别处改过」；页面还没刷新过来时接着改用它当底稿 */
let appliedMinutesKey: string | null = null;
let appliedMinutes: { meetingId: string; summaryLines: string[]; topics: Array<{ title: string; segmentIds: string[] }> } | null = null;
let appliedSummary: string | null = null;
let appliedSummaryFor = '';
async function applyPage(msg: AssistMsg): Promise<void> {
  if (applying.value || busy.value) return;
  const r = msg.reply;
  applying.value = true;
  applyError.value = '';
  try {
    if (r?.kind === 'minutes') {
      const d = minutesDraft.value;
      const host = bus.meeting;
      if (!d || host?.meetingId !== r.meetingId) throw new Error(i18nT('先回到这场会议再应用'));
      const saved = host.savedMinutes();
      const next = { meetingId: r.meetingId, summaryLines: d.summaryLines ?? saved.summaryLines, topics: (d.topics ?? saved.topics).map((t) => ({ title: t.title, segmentIds: [...t.segmentIds] })) };
      appliedMinutesKey = minutesKey(next.summaryLines, next.topics);
      await mm('meeting.minutes.save', {
        id: r.meetingId,
        ...(d.summaryLines ? { summaryLines: d.summaryLines } : {}),
        ...(d.topics ? { topics: d.topics.map((t) => ({ title: t.title, segmentIds: [...t.segmentIds] })) } : {}),
      });
      appliedMinutes = next;
    } else if (r?.kind === 'summary') {
      const md = summaryDraft.value;
      const host = bus.summary;
      if (md === null || host?.projectId !== r.projectId) throw new Error(i18nT('先回到总结报告再应用'));
      appliedSummary = md;
      appliedSummaryFor = r.projectId;
      // basedOn：草稿是按这一版改的；服务端发现已保存的已经变了就不存（旧草稿不盖新内容）
      await mm('project.summary.save', { id: r.projectId, markdown: md, basedOn: host.saved() });
    } else return;
    msg.status = 'applied';
    notif.success(r.kind === 'minutes' ? i18nT('已应用到纪要') : i18nT('已应用到总结报告'));
  } catch (e) {
    applyError.value = errorMessage(e);
  } finally {
    applying.value = false;
    scrollToEnd();
  }
}
function discardMsg(msg: AssistMsg): void {
  // 正在接着改的那一句是在这份草稿上改的：一起作废，不然它回来又把草稿带回来（别的问题不受影响）
  if (busy.value && inflightOn.includes(msg.id)) { seq++; busy.value = false; inflightOn = []; note(i18nT('已放弃。AI 正在处理的那一句也不用了。')); }
  msg.status = 'discarded';
  applyError.value = '';
}
async function applyTranscript(msg: AssistMsg): Promise<void> {
  const r = msg.reply;
  if (r?.kind !== 'transcript' || applying.value) return;
  msg.actionError = '';
  const host = bus.meeting;
  if (host?.meetingId !== r.meetingId) { msg.actionError = i18nT('先回到这场会议再应用'); return; }
  const chosen = r.edits.filter((e) => !isOff(msg, e.segmentId));
  // 等回复的时候被手动改过的段不套（这一份是按旧文字改的）
  const stale = chosen.filter((e) => host.segText(e.segmentId) !== e.before);
  const ok = chosen.filter((e) => !stale.includes(e));
  if (!ok.length) { msg.actionError = i18nT('这些发言在等回复的时候已经被改过了，没有套用，请再说一遍。'); return; }
  applying.value = true;
  const rc = await host.askReconfirm(ok.map((e) => e.segmentId)).catch(() => null);
  if (rc === null) { applying.value = false; return; }
  try {
    await mm('assist.transcript.apply', {
      id: r.meetingId,
      edits: ok.map((e) => ({ segmentId: e.segmentId, text: e.after, ...(rc[e.segmentId] !== undefined ? { reconfirm: rc[e.segmentId] } : {}) })),
    });
    msg.status = 'applied';
    msg.result = stale.length ? i18nT('已应用 {n} 段；{m} 段等回复的时候被改过，没有套用。', { n: ok.length, m: stale.length }) : '';
    notif.success(i18nT('已应用到发言'));
  } catch (e) {
    msg.actionError = errorMessage(e);
  } finally {
    applying.value = false;
  }
}
function undoPlan(msg: AssistMsg): void {
  const host = bus.plan;
  if (!host?.canUndo()) return;
  host.undo();
  msg.status = 'undone';
}

// ── 动作 ──
function cancelAction(msg: AssistMsg): void {
  msg.status = 'cancelled';
  msg.actionError = '';
}
/** 助手卡片上的签核动作的标题（统一权限的提示和审计用）；不是签核返回 null */
function signOffTitle(a: MmAssistAction): string | null {
  if (a.type === 'approve_minutes') return i18nT('纪要审核通过（定稿）');
  if (a.type === 'review_progress') return a.decision === 'approve' ? i18nT('任务进展审核：通过') : i18nT('任务进展审核：驳回');
  if (a.type === 'handle_objection' && a.stage !== 'dept_reply') return a.stage === 'review' ? i18nT('任务异议复核') : i18nT('任务异议裁决');
  // 2.16.0：和页面上同一个签核（纪要页「退回给发言人」、总结页「通过并归档」）；代确认、维持原样页面上不过签核，这里也不过
  if (a.type === 'return_speech') return i18nT('纪要审核：退回发言重新确认');
  if (a.type === 'approve_summary') return i18nT('项目结项审核通过并归档');
  return null;
}

async function runAction(msg: AssistMsg): Promise<void> {
  const r = msg.reply;
  if (r?.kind !== 'action' || msg.status !== 'proposed') return;
  const a = r.action;
  const problem = formProblem(a, msg.form, todayYmd());
  if (problem) { msg.actionError = problem; return; }
  // 先标成「执行中」再等权限确认：确认框弹出来之前连点两下也只办一次；取消 / 没权限时退回去
  msg.status = 'running';
  msg.actionError = '';
  try {
    // 签核类动作（纪要定稿、进展审核、异议复核 / 裁决）：按钮是人点的，和页面上的签核按钮一样先过统一权限
    const signOff = signOffTitle(a);
    if (signOff && !(await gateSignOff(signOff, undefined, 'taskId' in a ? mmObject('task', a.taskId) : 'meetingId' in a ? mmObject('meeting', a.meetingId) : 'projectId' in a ? mmObject('project', a.projectId) : undefined))) { msg.status = 'proposed'; return; }
    // 删除（会议 / 异议复核裁决时删任务）：卡片上勾了「我知道删除后不能恢复」就是工作台自己的确认，再过统一权限（和页面上的删除按钮同一个）
    if (a.type === 'delete_meeting' && !(await gateDelete(i18nT('删除会议'), async () => true, mmObject('meeting', a.meetingId)))) { msg.status = 'proposed'; return; }
    if (a.type === 'handle_objection' && a.decision === 'cancel' && !(await gateDelete(i18nT('删除任务'), async () => true, mmObject('task', a.taskId)))) { msg.status = 'proposed'; return; }
    const steps = runSteps(a, msg.form);
    if (steps) {
      // 一张卡几步（改几处发言人 / 维持几段）：一步一步走，出错停在那一步；已经做完的再点不重做
      let res: unknown;
      for (let k = msg.stepsDone ?? 0; k < steps.length; k++) {
        try {
          res = await mm<unknown>(steps[k]!.channel, steps[k]!.payload);
        } catch (e) {
          if (k > 0) throw new Error(i18nT('已做完 {a} / {b} 处，第 {c} 处没成：{err}', { a: k, b: steps.length, c: k + 1, err: errorMessage(e) }));
          throw e;
        }
        msg.stepsDone = k + 1;
      }
      if (a.type === 'play_speaker_clip') {
        const url = (res as { dataUrl?: string } | null)?.dataUrl;
        if (!url) throw new Error(i18nT('这位发言人没有可试听的片段'));
        msg.audio = url;
      }
      const names: Record<string, string> = { ...(('names' in a ? a.names : {}) as Record<string, string>) };
      const r0 = (res && typeof res === 'object' ? res : {}) as { assigneeId?: string; assigneeName?: string };
      if (r0.assigneeId && r0.assigneeName) names[r0.assigneeId] = r0.assigneeName;
      if (a.type === 'assign_task' && a.toId && a.toName) names[a.toId] = a.toName;
      const ppl = await loadPeople().catch(() => null);
      msg.result = resultText(a, msg.form ?? {}, res, (id) => names[id] || ppl?.people.find((p) => p.id === id)?.name || '');
      msg.notDone = notDoneItems(a, res) ?? undefined;
      msg.link = resultLink(a, res) ?? undefined;
      msg.status = 'done';
      return;
    }
    switch (a.type) {
      case 'nudge': {
        const noteText = String(msg.note ?? '').trim();
        const res = await mm<{ sent?: number }>('followup.nudge', { id: a.followupId, ...(noteText ? { note: noteText } : {}) });
        msg.result = i18nT('已催办，通知了 {n} 人', { n: res?.sent ?? a.targetNames.length });
        break;
      }
      case 'dispatch_plan': {
        const host = bus.plan;
        if (host?.meetingId !== a.meetingId) throw new Error(i18nT('先打开这场会议的执行方案再下发'));
        const problem = host.problemText();
        if (problem) throw new Error(problem);
        if (!(await host.dispatch())) { msg.status = 'proposed'; return; }
        msg.result = i18nT('方案已确认，任务已下发');
        break;
      }
      case 'link_meeting_projects':
        await mm('meeting.projects.set', { id: a.meetingId, projectIds: a.projectIds });
        msg.result = i18nT('已修改会议关联的项目');
        break;
      case 'confirm_speech':
        // 带上建卡时的版本：主持人之后又改过你的发言就不让确认（和页面上的确认按钮一样）
        await mm('meeting.confirm', { id: a.meetingId, rev: a.rev });
        msg.result = i18nT('已确认你的发言');
        break;
      case 'approve_minutes':
        await mm('meeting.review.approve', { id: a.meetingId });
        msg.result = i18nT('纪要已定稿，已通知参会人');
        break;
      case 'review_progress': {
        const reason = String(msg.note ?? '').trim();
        if (a.decision === 'reject' && !reason) throw new Error(i18nT('请写明驳回原因'));
        await mm('task.progress.review', { id: a.taskId, decision: a.decision, ...(a.decision === 'reject' ? { reason } : {}) });
        msg.result = a.decision === 'approve' ? i18nT('已通过，进展已生效') : i18nT('已驳回，执行人会看到原因');
        break;
      }
      case 'handle_objection': {
        const n = String(msg.note ?? '').trim();
        if (a.decision === 'cancel') {
          // 和异议面板的「删除该任务」同一个动作：复核 = 采纳并删除；裁决 = 按异议调整并删除
          const note = n || i18nT('删除该任务');
          if (a.stage === 'review') await mm('task.objection.review', { id: a.taskId, decision: 'adopt', note, changes: { cancel: true } });
          else await mm('task.objection.arbitrate', { id: a.taskId, decision: 'adjust', note, changes: { cancel: true } });
          msg.result = i18nT('任务已删除');
          break;
        }
        const changes = (a.decision === 'adopt' || a.decision === 'adjust') && a.suggestedDue ? { due: a.suggestedDue } : undefined;
        if (a.stage === 'review') await mm('task.objection.review', { id: a.taskId, decision: a.decision, note: n, ...(changes ? { changes } : {}) });
        else if (a.stage === 'dept_reply') await mm('task.objection.reply', { id: a.taskId, decision: a.decision });
        else await mm('task.objection.arbitrate', { id: a.taskId, decision: a.decision, note: n, ...(changes ? { changes } : {}) });
        msg.result = ({
          adopt: i18nT('已采纳，任务回到待接收，等待部门负责人重新确认'), reject: i18nT('已驳回，等待部门负责人回应'),
          accept: i18nT('已接受驳回'), escalate: i18nT('已提交项目负责人裁决'), keep: i18nT('已裁决：维持原方案'), adjust: i18nT('已裁决：按异议调整'),
        } as const)[a.decision];
        break;
      }
      case 'page_action': {
        // 点了以后再找页面上的按钮：会议已经往下走了、离开了这个页面，按钮就不在了（不悄悄做别的）
        const op = findPageOp(a.opId);
        if (!op) throw new Error(i18nT('页面上现在没有「{label}」这个按钮了（会议可能已经往下一步走了，或者你离开了这个页面），刷新后再说一遍', { label: a.button }));
        if (!(await op.run({ personIds: a.personIds }))) { msg.status = 'proposed'; return; }
        msg.result = a.personNames.length
          ? i18nT('已点「{label}」：{names}', { label: a.button, names: a.personNames.join(i18nT('、')) })
          : i18nT('已点「{label}」', { label: a.button });
        break;
      }
      case 'link_task':
        await mm('task.link', { id: a.taskId, ...(a.projectId !== undefined ? { projectId: a.projectId } : {}), ...(a.meetingId !== undefined ? { meetingId: a.meetingId } : {}) });
        msg.result = i18nT('已修改任务的关联');
        break;
    }
    msg.status = 'done';
  } catch (e) {
    msg.status = 'proposed';
    msg.actionError = errorMessage(e);
  }
}

function clearChat(): void {
  seq++;
  busy.value = false;
  msgs.value = [];
  attached.value = [];
  pickNote.value = '';
  applyError.value = '';
  inputEl.value?.focus();
}

// ── 页面换了对象 / 内容被别处改了：没应用的草稿作废 ──
function dropWhere(pred: (m: AssistMsg) => boolean, why: string): void {
  let n = 0;
  for (const x of msgs.value) if (x.status === 'pending' && pred(x)) { x.status = 'discarded'; n++; }
  if (n) note(why);
}
watch(() => bus.meeting?.meetingId ?? '', (id) => {
  dropWhere((x) => (x.reply?.kind === 'minutes' || x.reply?.kind === 'transcript') && x.reply.meetingId !== id,
    i18nT('离开了那场会议，没应用的修改已作废（它是按那时的内容写的）。'));
});
watch(() => bus.summary?.projectId ?? '', (id) => {
  dropWhere((x) => x.reply?.kind === 'summary' && x.reply.projectId !== id, i18nT('离开了总结报告，没应用的修改已作废。'));
});
// 总结报告开始重新生成：没应用的修改作废（生成完会整份换掉）
watch(() => !!bus.summary?.disabledText(), (v) => {
  if (v) dropWhere((x) => x.reply?.kind === 'summary', i18nT('总结报告开始重新生成，没应用的修改已作废。生成好后可以再说一次。'));
});
// 不能再改纪要了（进了下一步 / 项目不在进行中）：没应用的纪要修改作废
watch(() => bus.meeting?.canReviseMinutes() ?? true, (v) => {
  if (!v) dropWhere((x) => x.reply?.kind === 'minutes', i18nT('这场会议的纪要现在不能改了，没应用的修改已作废。'));
});
const savedMinutesKey = computed(() => {
  const h = bus.meeting;
  if (!h) return '';
  const s = h.savedMinutes();
  return `${h.meetingId}|${minutesKey(s.summaryLines, s.topics)}`;
});
watch(savedMinutesKey, (k, old) => {
  if (appliedMinutes && (!k.startsWith(`${appliedMinutes.meetingId}|`) || k.slice(k.indexOf('|') + 1) !== appliedMinutesKey)) {
    // 页面刷新到了别的内容 / 换了会议：应用的那份不再当底稿（刷新成它自己时留着也一样）
    if (k.slice(k.indexOf('|') + 1) !== appliedMinutesKey) appliedMinutes = null;
  }
  if (!old || !k || k.split('|')[0] !== old.split('|')[0]) return;
  if (applying.value || k.slice(k.indexOf('|') + 1) === appliedMinutesKey) return;
  dropWhere((x) => x.reply?.kind === 'minutes', i18nT('纪要刚被改过（重新整理、改发言人或在别处保存），没应用的修改是按改之前的内容写的，已作废。需要的话请再说一次。'));
});
watch(() => bus.summary?.saved() ?? null, (v, old) => {
  if (v === null || old === null || v === old || applying.value || v === appliedSummary) return;
  dropWhere((x) => x.reply?.kind === 'summary', i18nT('总结报告刚被改过，没应用的修改是按改之前的内容写的，已作废。需要的话请再说一次。'));
});

// 卸载（换身份）：路上的回复不再处理，页面上的预览和锁都收掉（不然页面卡在预览里、总结的按钮一直不让点）
onBeforeUnmount(() => {
  seq++;
  bus.minutesPreview = null;
  bus.summaryPreview = null;
  bus.summaryBusy = false;
});

defineExpose({ send, focusInput: () => inputEl.value?.focus() });
</script>

<style scoped src="./mmChat.css"></style>
<style scoped>
.mm-asst .mm-mchat__input textarea { overflow-y: hidden; }
/* 固定在工作台右侧：整栏高，消息区自己滚，输入框贴底 */
.mm-asst { height: 100%; border-radius: 0; border-block: none; border-inline-end: none; }
.mm-asst.overlay { box-shadow: var(--shadow-lg, 0 12px 40px rgba(0, 0, 0, .18)); }
.mm-asst .mm-mchat__msg.wide { max-width: 100%; width: 100%; box-sizing: border-box; }
.mm-asst__suggest { display: grid; gap: 6px; }
.mm-asst__limit { display: flex; align-items: flex-start; gap: 6px; }
.mm-asst__limit i { color: var(--color-success); margin-top: 2px; }
.mm-asst__note { margin: 0; display: flex; align-items: flex-start; gap: 6px; font-size: 12px; line-height: 1.5; color: var(--color-text-secondary); }
.mm-asst__note i { margin-top: 2px; }
.mm-asst__warn { color: var(--color-warning); font-size: 12px; }
.mm-asst__skipped { margin: 0; padding-inline-start: 18px; display: grid; gap: 2px; font-size: 12px; color: var(--color-warning); }
.mm-asst__ask { font-weight: 600; }
.mm-asst__ops { display: flex; align-items: center; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
.mm-asst__ops .ss-btn, .mm-asst__ops .ss-link { display: inline-flex; align-items: center; gap: 4px; }
.mm-asst__result { font-size: 12px; color: var(--color-text-secondary); }
.mm-asst__notdone { margin: 6px 0 0; padding-left: 18px; font-size: 12px; color: var(--color-text-secondary); display: grid; gap: 2px; }
.mm-asst__act { display: grid; gap: 6px; }
.mm-asst__act > b { font-size: 13px; }
.mm-asst__meta { font-size: 12.5px; color: var(--color-text-secondary); }
.mm-asst__meta.warn { color: var(--color-warning, #b7791f); }
.mm-asst__meta.danger { color: var(--color-danger); }
.mm-asst__ack { display: inline-flex; align-items: center; gap: 6px; font-size: 12.5px; }
.mm-asst__ops .ss-btn.primary.danger { background: var(--color-danger); border-color: var(--color-danger); color: var(--color-on-accent, #fff); }
.mm-asst__audio { width: 100%; height: 32px; margin-top: 4px; }
.mm-asst__quote { padding: 6px 10px; border-inline-start: 3px solid color-mix(in srgb, var(--color-brand) 40%, transparent); background: var(--color-bg-card); font-size: 12.5px; }
.mm-asst__files { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 6px; }
.mm-asst__files li {
  display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 30px; padding: 0 4px 0 10px; box-sizing: border-box;
  border-radius: var(--radius-pill); border: 1px solid var(--color-border); background: var(--color-bg-card); font-size: 12px;
}
.mm-asst__files li > i { color: var(--color-brand); font-size: 14px; }
.mm-asst__files li span { max-width: 150px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-asst__files li small { color: var(--color-text-muted); }
.mm-asst__files button { display: grid; place-items: center; width: 22px; height: 22px; padding: 0; border: 0; border-radius: 50%; background: none; color: var(--color-text-secondary); cursor: pointer; }
.mm-asst__files button:hover { color: var(--color-danger); background: var(--color-bg-hover); }
.mm-asst__filenote { display: flex; gap: 5px; margin: 0; font-size: 12px; color: var(--color-warning, #d97706); }
.mm-mchat__attach {
  display: grid; place-items: center; width: 38px; height: 38px; flex: none; padding: 0; border-radius: 50%; cursor: pointer; font-size: 17px;
  border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-secondary);
}
.mm-mchat__attach:hover:not(:disabled) { color: var(--color-brand); border-color: var(--color-brand); }
.mm-mchat__attach:disabled { opacity: .4; cursor: default; }
.mm-asst__qfiles { list-style: none; margin: 6px 0 0; padding: 0; display: grid; gap: 3px; font-size: 12px; opacity: .92; }
.mm-asst__qfiles li { display: flex; align-items: center; gap: 5px; overflow-wrap: anywhere; }
.mm-asst__notein {
  width: 100%; box-sizing: border-box; resize: vertical; min-height: 64px; padding: 8px 10px; border-radius: var(--radius-4);
  border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.55;
}
.mm-asst__notein:focus { outline: none; border-color: var(--color-brand); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-brand) 14%, transparent); }
.mm-asst__edits { list-style: none; margin: 0; padding: 0; display: grid; gap: 8px; }
.mm-asst__edits li { display: grid; gap: 3px; padding: 8px 10px; border-radius: var(--radius-4); background: var(--color-bg-card); border: 1px solid var(--color-border); }
.mm-asst__edits li.off { opacity: .55; }
.mm-asst__edithead { display: flex; align-items: center; gap: 6px; font-size: 12px; }
.mm-asst__edithead .ss-link { font-size: 12px; }
.mm-asst__diff { font-size: 12.5px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-asst__diff del { color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 10%, transparent); text-decoration: line-through; }
.mm-asst__diff ins { color: var(--color-success); background: color-mix(in srgb, var(--color-success) 12%, transparent); text-decoration: none; font-weight: 600; }
.mm-asst .mm-cite:disabled { cursor: default; opacity: .7; }
</style>

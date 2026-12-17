<template>
  <section class="mm-plan" data-test="mm-plan">
    <p v-if="!plan" class="mm-plan__empty">{{ $t('纪要定稿后，主持人选择「生成任务」，AI 会在这里按决议事项生成执行方案和任务清单。') }}</p>
    <template v-else>
      <header class="mm-plan__head">
        <h4>{{ $t('AI 执行方案') }}</h4>
        <span class="ss-muted">{{ $t('生成于 {t}', { t: fmtMs(plan.generatedAt) }) }}</span>
        <span class="mm-grow"></span>
        <span class="ss-chip" :class="owners.length ? 'brand' : 'warn'" data-test="mm-plan-owner-chip">{{ owners.length ? $t('任务负责人：{name}', { name: ownerNames }) : $t('还没有指定任务负责人') }}</span>
        <span v-if="plan.confirmedAt" class="ss-chip ok">{{ $t('{t} 已确认', { t: fmtMs(plan.confirmedAt) }) }}</span>
      </header>

      <!-- 主持人指定任务负责人：只在还没指定时出现；指定以后这一栏收起，负责人看右上角的标签（用户 2026-12-06：不要「更换任务负责人」这一栏） -->
      <div v-if="canAssign" class="mm-plan__owner" data-test="mm-plan-owner">
        <i class="ri-user-star-line" aria-hidden="true"></i>
        <span class="mm-plan__owner-text">
          <b>{{ $t('指定任务负责人（可多选）') }}</b>
          <small data-test="mm-plan-owner-desc">{{ $t('任务负责人负责确认方案，其中任何一位确认即可；确认后自动按部门下发给各部门负责人') }}</small>
        </span>
        <PersonSearchSelect v-model:values="ownerPicks" multiple :max="10" class="mm-plan__owner-pick" :people="people" :aria-label="$t('任务负责人')" data-test="mm-plan-owner-select" />
        <button type="button" class="ss-btn sm primary" :disabled="!ownerPicks.length || samePicks || !!busy" data-test="mm-plan-owner-save" @click="assignOwner">
          <i :class="busy === 'owner' ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('指定') }}
        </button>
      </div>
      <p v-else-if="m.status === 'pending_owner'" class="ss-note"><i class="ri-time-line"></i>{{ $t('等待主持人 {name} 指定任务负责人', { name: nameOf(m.hostId) }) }}</p>
      <p v-else-if="m.status === 'plan_confirm' && !detail.my.isPlanOwner" class="ss-note"><i class="ri-time-line"></i>{{ $t('等待任务负责人 {name} 确认方案', { name: ownerNames }) }}</p>

      <!-- 2.5.0：原来左边的「和 AI 对话改任务」收进工作台右侧的会议助手（改好的照旧填进这里的清单，还没保存，可撤销） -->
      <div class="mm-plan__work">
      <div ref="mainEl" class="mm-plan__main" :class="{ compact }">
      <!-- 方案概述 -->
      <div class="mm-plan__summary" :class="{ flash: summaryFlash }" data-test="mm-plan-summary">
        <div class="mm-plan__sumhead">
          <b>{{ $t('方案概述') }}</b>
          <button v-if="canEdit && !editSummary" type="button" class="ss-link" @click="editSummary = true">{{ $t('编辑') }}</button>
        </div>
        <textarea v-if="editSummary" v-model="summary" rows="6" class="mm-plan__textarea" @input="dirty = true"></textarea>
        <!-- eslint-disable-next-line vue/no-v-html -- renderMarkdown 已过 sanitizeHtml -->
        <div v-else-if="summary.trim()" class="mm-plan__md" v-html="renderMarkdown(summary)"></div>
        <p v-else class="ss-muted">{{ $t('（没有概述）') }}</p>
      </div>

      <!-- 任务清单 -->
      <div class="mm-plan__sumhead">
        <b>{{ $t('任务清单 · {n} 项', { n: items.length }) }}</b>
        <span class="mm-grow"></span>
        <!-- 2.1.1：默认只读表格，靠左边的对话改；对话改不了（比如 AI 服务没配）时再手动编辑 -->
        <button v-if="canEdit && items.length" type="button" class="ss-link" data-test="mm-plan-edit-toggle" @click="manualEdit = !manualEdit">
          <i :class="manualEdit ? 'ri-check-line' : 'ri-edit-line'" aria-hidden="true"></i>{{ manualEdit ? $t('完成编辑') : $t('手动编辑') }}
        </button>
      </div>
      <!--
        按部门切换（2026-12-05 用户要的样式）：上面一排部门标签（「全部」+ 方案里出现的每个部门，带件数；有没填完的标橙点），
        下面每个部门一张卡片（部门名 + 默认下发给谁）。「全部」时各部门卡片依次排开，点某个部门只看它。
        行号、行里的输入框、下发给、换部门的下拉都还在原来的 data-test 上（按方案里的总序号），保存 / 确认的逻辑不变。
      -->
      <div v-if="items.length" class="mm-plan__dtabs" role="tablist" :aria-label="$t('按部门查看')" data-test="mm-plan-depts">
        <button type="button" role="tab" class="mm-plan__dtab" :class="{ on: !deptTab }" :aria-selected="!deptTab" data-test="mm-plan-dtab-all" @click="deptTab = ''">
          {{ $t('全部') }}<span class="n">{{ items.length }}</span>
        </button>
        <button
          v-for="g in deptGroups"
          :key="g.key || '-'"
          type="button"
          role="tab"
          class="mm-plan__dtab"
          :class="{ on: deptTab === (g.key || '-') }"
          :aria-selected="deptTab === (g.key || '-')"
          :data-test="`mm-plan-dtab-${g.key || 'none'}`"
          @click="deptTab = g.key || '-'"
        >
          {{ g.name }}<span class="n">{{ g.rows.length }}</span><i v-if="canEdit && g.warn" class="dot" :title="$t('这个部门还有没填完的任务')"></i>
        </button>
      </div>
      <p v-if="!items.length" class="mm-plan__none">{{ $t('AI 没有从决议里拆出任务') }}</p>
      <!-- 只读表格（2.1.1 默认）：一张表、按部门标签筛；改内容在左边的对话里说（「把第 2 项推迟一周」「第 1 项交给张晶晶」） -->
      <div v-if="!editing && items.length" class="ss-table-wrap" data-test="mm-plan-table">
        <table class="ss-table mm-plan__table ro">
          <colgroup>
            <col class="c-no" /><col /><col class="c-dept" /><col class="c-to" /><col class="c-due" /><col /><col class="c-act" />
          </colgroup>
          <thead>
            <tr>
              <th>#</th><th>{{ $t('执行事项') }}</th><th>{{ $t('责任部门') }}</th><th>{{ $t('下发给') }}</th><th>{{ $t('开始 / 完成') }}</th><th>{{ $t('交付标准') }}</th><th>{{ $t('行动计划') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="r in shownRows" :key="r.x.id" :class="{ flash: flashIds.has(r.x.id) }" :data-test="`mm-plan-item-${r.i}`">
              <td class="num">{{ r.i + 1 }}</td>
              <td class="wrap c-title">
                <span class="mm-plan__title" :class="{ 'mm-plan__warn': !r.x.title.trim() }">{{ r.x.title.trim() || $t('（没有写执行事项）') }}</span>
                <div v-if="decisionNo(r.x.decisionId) || projects.length || canEdit || r.x.support?.trim()" class="mm-plan__meta">
                  <small v-if="decisionNo(r.x.decisionId)" class="mm-plan__from">{{ $t('来自决议 {n}', { n: decisionNo(r.x.decisionId) }) }}</small>
                  <small v-if="projects.length" class="mm-plan__projtxt" :data-test="`mm-plan-projtxt-${r.i}`"><i class="ri-folder-2-line" aria-hidden="true"></i>{{ projectLabel(r.x) }}</small>
                  <button
                    v-if="canEdit || r.x.support?.trim()"
                    type="button"
                    class="mm-plan__ai"
                    :class="{ on: !!r.x.support?.trim() }"
                    :title="r.x.support?.trim() ? $t('查看 / 修改这项任务的AI分析建议') : $t('还没有AI分析建议，点开可以生成')"
                    :data-test="`mm-plan-ai-${r.i}`"
                    @click="openSupport(r.x.id)"
                  ><i :class="supportBusyId === r.x.id ? 'ri-loader-4-line spin' : 'ri-lightbulb-flash-line'" aria-hidden="true"></i>{{ $t('AI分析建议') }}</button>
                </div>
              </td>
              <td :data-test="`mm-plan-deptcell-${r.i}`">
                <span v-if="r.x.deptId">{{ deptName(r.x.deptId) }}</span>
                <span v-else class="mm-plan__warn">{{ $t('未选部门') }}</span>
              </td>
              <td class="mm-plan__to" :data-test="`mm-plan-tocell-${r.i}`">
                <span v-if="assigneeName(r.x)">{{ assigneeName(r.x) }}</span>
                <span v-else-if="r.x.deptId" class="mm-plan__warn" :title="$t('企微通讯录里这个部门没有设置负责人，确认后无法下发')">{{ $t('部门没有负责人') }}</span>
                <span v-else>-</span>
              </td>
              <td class="c-due">
                <!-- 2.6.2 开始日期：没填 = 下发当天 -->
                <small class="mm-plan__start" :data-test="`mm-plan-start-ro-${r.i}`">{{ r.x.start ? $t('{d} 开始', { d: r.x.start }) : $t('下发当天开始') }}</small>
                <span class="mm-plan__due" :class="{ late: r.x.due && r.x.due < today }">{{ r.x.due || '-' }}</span>
              </td>
              <td class="wrap c-std">{{ r.x.standard || '-' }}</td>
              <!-- 2.14.0 行动计划（用户「默认在任务清单的最后一列增加行动计划」）：生成方案时 AI 默认写好，一行一步 -->
              <td class="wrap c-act" :data-test="`mm-plan-actcell-${r.i}`">
                <span v-if="r.x.actions?.trim()" class="mm-plan__acts">{{ r.x.actions }}</span>
                <span v-else class="ss-muted">-</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <!-- 手动编辑（点「手动编辑」才出现）：按部门分卡片的表单，和 2.1.1 以前一样 -->
      <template v-if="editing">
      <section v-for="g in shownGroups" :key="g.key || '-'" class="mm-plan__dcard" :data-test="`mm-plan-dept-${g.key || 'none'}`">
        <header class="mm-plan__dhead">
          <span class="mm-plan__dico" aria-hidden="true">{{ g.name.slice(0, 1) }}</span>
          <b>{{ g.name }}</b>
          <span class="ss-muted">{{ $t('{n} 项', { n: g.rows.length }) }}</span>
          <span class="mm-grow"></span>
          <span v-if="g.key" class="mm-plan__dlead">{{ g.lead }}</span>
          <button v-if="editing" type="button" class="ss-link" :data-test="`mm-plan-add-${g.key || 'none'}`" @click="add(g.key)"><i class="ri-add-line"></i>{{ $t('加一项') }}</button>
        </header>
        <div class="ss-table-wrap">
          <table class="ss-table mm-plan__table" :class="{ edit: editing }">
            <colgroup>
              <col class="c-no" /><col /><col class="c-to" /><col class="c-due" /><col /><col class="c-act" /><col v-if="editing" class="c-ops" />
            </colgroup>
            <thead>
              <tr>
                <th>#</th><th>{{ $t('执行事项') }}</th><th>{{ $t('下发给') }}</th><th>{{ $t('开始 / 完成') }}</th><th>{{ $t('交付标准') }}</th><th>{{ $t('行动计划') }}</th><th v-if="editing"></th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="r in g.rows" :key="r.x.id" :class="{ flash: flashIds.has(r.x.id) }" :data-test="`mm-plan-item-${r.i}`">
                <td class="num">{{ r.i + 1 }}</td>
                <td class="wrap c-title">
                  <input v-if="editing" v-model="r.x.title" type="text" class="wide" :placeholder="$t('执行事项')" @input="dirty = true" />
                  <span v-else class="mm-plan__title">{{ r.x.title }}</span>
                  <!-- 次要信息一行（2.1.0）：来自决议 · 归属项目 · AI 建议 —— 不另开列，方案页已经很挤 -->
                  <div v-if="decisionNo(r.x.decisionId) || projects.length || editing || r.x.support?.trim()" class="mm-plan__meta">
                    <small v-if="decisionNo(r.x.decisionId)" class="mm-plan__from">{{ $t('来自决议 {n}', { n: decisionNo(r.x.decisionId) }) }}</small>
                    <template v-if="projects.length">
                      <label v-if="editing" class="mm-plan__proj" :title="$t('这项任务归哪个项目')">
                        <i class="ri-folder-2-line" aria-hidden="true"></i>
                        <select :value="projectOf(r.x)" :aria-label="$t('所属项目')" :data-test="`mm-plan-proj-${r.i}`" @change="setProject(r.x, ($event.target as HTMLSelectElement).value)">
                          <option v-for="pj in projects" :key="pj.id" :value="pj.id">{{ pj.name }}</option>
                          <option value="">{{ $t('不挂项目') }}</option>
                          <option v-if="projectOf(r.x) && !projects.some((pj) => pj.id === projectOf(r.x))" :value="projectOf(r.x)" disabled>{{ $t('（已不在会议关联的项目里）') }}</option>
                        </select>
                      </label>
                      <small v-else class="mm-plan__projtxt" :data-test="`mm-plan-projtxt-${r.i}`"><i class="ri-folder-2-line" aria-hidden="true"></i>{{ projectLabel(r.x) }}</small>
                    </template>
                    <button
                      v-if="editing || r.x.support?.trim()"
                      type="button"
                      class="mm-plan__ai"
                      :class="{ on: !!r.x.support?.trim() }"
                      :title="r.x.support?.trim() ? $t('查看 / 修改这项任务的AI分析建议') : $t('还没有AI分析建议，点开可以生成')"
                      :data-test="`mm-plan-ai-${r.i}`"
                      @click="openSupport(r.x.id)"
                    ><i :class="supportBusyId === r.x.id ? 'ri-loader-4-line spin' : 'ri-lightbulb-flash-line'" aria-hidden="true"></i>{{ $t('AI分析建议') }}</button>
                  </div>
                </td>
                <td class="mm-plan__to">
                  <template v-if="editing">
                    <!-- 不选 = 部门默认下发人（显示在占位里）；部门没设负责人或要交给别人时直接选人 -->
                    <PersonSearchSelect
                      :model-value="r.x.assigneeId || ''"
                      :people="people"
                      :pinned="deptMembers(r.x.deptId)"
                      :pinned-label="$t('本部门')"
                      :placeholder="defaultOf(r.x.deptId) ? (defaultOf(r.x.deptId)!.remembered ? $t('默认：{name}（上次选的）', { name: defaultOf(r.x.deptId)!.name }) : $t('默认：{name}', { name: defaultOf(r.x.deptId)!.name })) : $t('选择下发给谁')"
                      :aria-label="$t('下发给')"
                      clearable
                      :data-test="`mm-plan-to-${r.i}`"
                      @update:model-value="(v: string) => setAssignee(r.x, v)"
                    />
                    <small v-if="r.x.deptId && !r.x.assigneeId && !leaderOf(r.x.deptId) && people.depts.length" class="mm-plan__warn">{{ $t('部门没有负责人，请选人') }}</small>
                  </template>
                  <template v-else>
                    <span v-if="assigneeName(r.x)">{{ assigneeName(r.x) }}</span>
                    <span v-else-if="r.x.deptId" class="mm-plan__warn" :title="$t('企微通讯录里这个部门没有设置负责人，确认后无法下发')">{{ $t('部门没有负责人') }}</span>
                    <span v-else>-</span>
                  </template>
                </td>
                <td class="c-due">
                  <DateInput v-if="editing" v-model="r.x.start" :placeholder="$t('开始（不填=下发当天）')" :aria-label="$t('开始日期')" :data-test="`mm-plan-start-${r.i}`" class="mm-plan__startin" @change="dirty = true" />
                  <small v-else class="mm-plan__start" :data-test="`mm-plan-start-ro-${r.i}`">{{ r.x.start ? $t('{d} 开始', { d: r.x.start }) : $t('下发当天开始') }}</small>
                  <DateInput v-if="editing" v-model="r.x.due" :aria-label="$t('完成时间')" :data-test="`mm-plan-due-${r.i}`" @change="dirty = true" />
                  <span v-else class="mm-plan__due" :class="{ late: r.x.due && r.x.due < today }">{{ r.x.due || '-' }}</span>
                  <small v-if="editing && r.x.due && r.x.due < today" class="mm-plan__warn">{{ $t('早于今天') }}</small>
                  <small v-if="editing && r.x.start && r.x.due && r.x.start > r.x.due" class="mm-plan__warn" :data-test="`mm-plan-start-warn-${r.i}`">{{ $t('开始晚于完成') }}</small>
                </td>
                <td class="wrap c-std">
                  <input v-if="editing" v-model="r.x.standard" type="text" class="wide" :placeholder="$t('交付标准')" @input="dirty = true" />
                  <span v-else>{{ r.x.standard || '-' }}</span>
                </td>
                <td class="wrap c-act">
                  <textarea
                    v-if="editing"
                    v-model="r.x.actions"
                    rows="3"
                    class="mm-plan__actin"
                    :placeholder="$t('行动计划（一行一步）')"
                    :aria-label="$t('行动计划')"
                    :data-test="`mm-plan-act-${r.i}`"
                    @input="dirty = true"
                  ></textarea>
                  <span v-else-if="r.x.actions?.trim()" class="mm-plan__acts">{{ r.x.actions }}</span>
                  <span v-else class="ss-muted">-</span>
                </td>
                <td v-if="editing" class="mm-plan__ops">
                  <!-- 换部门：这一项会挪到对应部门的卡片里 -->
                  <select v-model="r.x.deptId" :aria-label="$t('责任部门')" :title="$t('换部门')" :data-test="`mm-plan-deptsel-${r.i}`" @change="dirty = true">
                    <option value="">{{ $t('选择部门') }}</option>
                    <option v-for="d in people.depts" :key="d.id" :value="d.id">{{ d.name }}</option>
                  </select>
                  <button type="button" class="ss-link mm-plan__del" :title="$t('删除这项任务')" @click="remove(r.i)"><i class="ri-delete-bin-line"></i></button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
      </template>

      <!-- 底部停靠栏：保存 / 确认按钮停在可视区域底部；上下排时对话也在这里 -->
      <!-- 主持人在待指定负责人时也能改（2.6.0），但没有「确认并下发」：没东西要保存时不放空的停靠栏 -->
      <div v-if="canEdit && (canDispatch || dirty || editing || stale || !!error)" ref="dockEl" class="mm-plan__dock" data-test="mm-plan-dock">
        <p v-if="stale" class="ss-note warn mm-plan__stale" data-test="mm-plan-stale">
          <i class="ri-refresh-line"></i>
          <span>{{ $t('方案刚被别的任务负责人改过并保存了。你这里还有没保存的修改，继续保存会盖掉对方的版本。') }}</span>
          <button type="button" class="ss-link" data-test="mm-plan-stale-reset" @click="reset">{{ $t('放弃我的修改，看最新的') }}</button>
        </p>
        <ul v-if="problems.length && showProblems" class="mm-plan__problems">
          <li v-for="p in problems" :key="p">{{ p }}</li>
        </ul>
        <p v-if="error" class="ss-note danger mm-plan__err"><i class="ri-error-warning-line"></i>{{ error }}</p>
        <div class="ss-actions">
          <button v-if="editing" type="button" class="ss-btn sm" data-test="mm-plan-add" @click="add(deptTab && deptTab !== '-' ? deptTab : '')"><i class="ri-add-line"></i>{{ $t('添加任务') }}</button>
          <span class="grow"></span>
          <span v-if="dirty" class="mm-plan__unsaved" data-test="mm-plan-unsaved"><i class="ri-edit-circle-line" aria-hidden="true"></i>{{ $t('有没保存的修改') }}</span>
          <button v-if="dirty" type="button" class="ss-link" :disabled="!!busy" data-test="mm-plan-discard" @click="reset">{{ $t('放弃修改') }}</button>
          <button v-if="dirty" type="button" class="ss-btn sm" :disabled="!!busy" data-test="mm-plan-save" @click="save()">
            <i :class="busy === 'save' ? 'ri-loader-4-line spin' : 'ri-save-3-line'"></i>{{ $t('保存修改') }}
          </button>
          <button v-if="canDispatch" type="button" class="ss-btn primary" :disabled="!!busy" data-test="mm-plan-confirm" @click="confirmPlan">
            <i :class="busy === 'confirm' ? 'ri-loader-4-line spin' : 'ri-send-plane-line'"></i>{{ $t('确认方案并下发') }}
          </button>
        </div>
      </div>
      </div>
      </div>
    </template>
    <PlanItemSupport
      v-if="supportItem"
      :title="supportItem.title"
      :support="supportItem.support || ''"
      :editable="canEdit"
      :busy="supportBusyId === supportItem.id"
      :error="supportErr"
      @update="(v: string) => setSupport(supportItem!, v)"
      @regenerate="regenSupport(supportItem!)"
      @close="supportOpen = ''"
    />
    <p v-if="error && !(plan && canEdit)" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
  </section>
</template>

<script setup lang="ts">
/**
 * 会议详情 · 执行方案：AI 方案概述 + 任务清单。
 * 主持人指定任务负责人（meeting.plan.owner）；任务负责人编辑 / 增删任务、设完成时间（meeting.plan.save）、确认方案（meeting.plan.confirm → 已派发）。
 * 2.1.0：
 *   - 每项任务的「任务理解与支持」建议（support）：左侧对话框快捷按钮整批生成，条目上的「AI 建议」小标签点开侧滑面板看 / 改 / 单项重新生成；
 *     都只改草稿，随「保存修改」/「确认方案并下发」一起提交，下发时随任务带给接收人。
 *   - 每项任务归哪个项目（projectId）：会议关联了项目时，条目次要信息行里一个小下拉（会议关联的项目 + 不挂项目）；
 *     没选过 = 第一个关联项目（AI 在多个项目时会给每项建议一个）。会议没关联项目时不显示。
 */
import { computed, getCurrentInstance, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { MmPlanItem } from '../../../shared/meetingMgmt/types';
import { t as i18nT } from '../../i18n';
import { renderMarkdown } from '../../utils/markdown';
import { useNotificationStore } from '../../stores/notification';
import { errorMessage, mm } from './shared';
import { fmtMs, loadPeople, ymd, type MmMeetingDetail, type MmPeople } from './meetingUi';
import PersonSearchSelect from './PersonSearchSelect.vue';
import DateInput from './DateInput.vue';
import PlanItemSupport from './PlanItemSupport.vue';
import { dropPlanDraft, getPlanDraft, planKey, setPlanDraft, type PlanRevision } from './planDraft';
import { scrollParent } from './usePaneFit';
import { mmConfirm } from './mmConfirm';
import { useAssistHost, useAssistPageOps, type AssistPlanHost } from './assistBus';

/** stickyTop：会议详情里吸顶的部分（会议头）一共多高 —— 把改过的行滚出来时别停在它下面 */
const props = withDefaults(defineProps<{ detail: MmMeetingDetail; stickyTop?: number }>(), { stickyTop: 0 });
const emit = defineEmits<{ (e: 'changed'): void }>();

const notif = useNotificationStore();
const people = ref<MmPeople>({ depts: [], people: [] });
const items = ref<MmPlanItem[]>([]);
const summary = ref('');
const dirty = ref(false);
const editSummary = ref(false);
const showProblems = ref(false);
const ownerPicks = ref<string[]>([]);
const busy = ref<'' | 'owner' | 'save' | 'confirm'>('');
const error = ref('');
const today = ymd(Date.now());

const m = computed(() => props.detail.meeting);
const plan = computed(() => m.value.plan);
/** 能改方案：方案待确认时的任务负责人；待指定负责人时的主持人（2.6.0「这个拆解的任务应该也能修改」） */
// 2.10.0：方案待确认时主持人也能改（改了通知任务负责人看过再确认）；「确认方案并下发」仍只有任务负责人
const canEdit = computed(() => (m.value.status === 'plan_confirm' && (props.detail.my.isPlanOwner || props.detail.my.isHost))
  || (m.value.status === 'pending_owner' && props.detail.my.isHost && !!plan.value));
/** 确认并下发：只有任务负责人、方案待确认时 */
const canDispatch = computed(() => m.value.status === 'plan_confirm' && props.detail.my.isPlanOwner);
const canAssign = computed(() => props.detail.my.isHost && m.value.status === 'pending_owner');
/** 2.1.1：任务清单默认只读（表格），改内容靠左边的对话；点「手动编辑」才出现表单 */
const manualEdit = ref(false);
const editing = computed(() => canEdit.value && manualEdit.value);

function nameOf(id: string): string {
  return props.detail.names[id]?.name || people.value.people.find((p) => p.id === id)?.name || id;
}
function deptName(id: string): string { return people.value.depts.find((d) => d.id === id)?.name || id || '-'; }
/**
 * 部门默认下发给谁：主进程按「通讯录第一负责人 → 上次给这个部门手工选的人」算好（detail.deptLeaders，和下发时 planItemAssignee 一致）；
 * 旧主进程没给这一项时，退回只看通讯录的第一位负责人（不在同步范围或已离职就当没有）。
 */
function defaultOf(deptId: string): { name: string; remembered: boolean } | null {
  const dl = props.detail.deptLeaders;
  if (dl && deptId in dl) { const v = dl[deptId]; return v ? { name: v.name, remembered: !!v.remembered } : null; }
  const lid = people.value.depts.find((x) => x.id === deptId)?.leaderIds?.[0];
  const p = lid ? people.value.people.find((x) => x.id === lid) : undefined;
  return p && !p.left ? { name: p.name, remembered: false } : null;
}
function leaderOf(deptId: string): string {
  return defaultOf(deptId)?.name || '';
}
function deptMembers(deptId: string): string[] {
  return deptId ? people.value.people.filter((p) => p.deptId === deptId && !p.left).map((p) => p.id) : [];
}
/** 这一项会下发给谁：指定了就是指定的人，否则是部门第一负责人 */
function assigneeName(x: MmPlanItem): string {
  return x.assigneeId ? nameOf(x.assigneeId) : leaderOf(x.deptId);
}
function setAssignee(x: MmPlanItem, id: string): void {
  if (id) x.assigneeId = id;
  else delete x.assigneeId;
  dirty.value = true;
}
/** 会议关联的项目（2.1.0 meeting.get 新加的 projects；旧主进程不给时当没有） */
interface PlanProject { id: string; name: string; status: string }
const projects = computed<PlanProject[]>(() => props.detail.projects ?? []);
/** 这一项归哪个项目：选过就用选的（'' = 不挂）；没选过 = 第一个关联项目 */
function projectOf(x: MmPlanItem): string {
  if (typeof x.projectId === 'string') return x.projectId;
  return projects.value[0]?.id ?? '';
}
function projectLabel(x: MmPlanItem): string {
  const id = projectOf(x);
  if (!id) return i18nT('不挂项目');
  return projects.value.find((pj) => pj.id === id)?.name || i18nT('（已不在会议关联的项目里）');
}
function setProject(x: MmPlanItem, id: string): void {
  x.projectId = id;
  dirty.value = true;
}

// ── 任务支持建议（2.1.0 需求 1）──
/** 打开着侧滑面板的那一项（条目 id） */
const supportOpen = ref('');
const supportItem = computed(() => (supportOpen.value ? items.value.find((x) => x.id === supportOpen.value) ?? null : null));
/** 正在单项重新生成的那一项 */
const supportBusyId = ref('');
const supportErr = ref('');
function openSupport(id: string): void {
  supportErr.value = '';
  supportOpen.value = id;
}
function setSupport(x: MmPlanItem, v: string): void {
  if (v.trim()) x.support = v.trim();
  else delete x.support;
  dirty.value = true;
}
/** 会议助手整批生成的结果：按条目 id 填进草稿（那期间被删掉的项跳过），填进去的行闪一下；返回填进去几项 */
function applySupport(v: { supports: Record<string, string>; missing: string[] }): number {
  const ids: string[] = [];
  for (const x of items.value) {
    const text = v.supports[x.id];
    if (!text) continue;
    x.support = text;
    ids.push(x.id);
  }
  if (!ids.length) return 0;
  dirty.value = true;
  flash(ids, false);
  return ids.length;
}
/** 侧滑面板里「重新生成这一项」 */
async function regenSupport(x: MmPlanItem): Promise<void> {
  if (supportBusyId.value) return;
  supportBusyId.value = x.id;
  supportErr.value = '';
  try {
    const r = await mm<{ supports: Record<string, string>; missing: string[] }>('meeting.plan.support', { id: m.value.id, items: items.value, ids: [x.id] });
    const text = r?.supports?.[x.id];
    const cur = items.value.find((y) => y.id === x.id);
    if (text && cur) setSupport(cur, text);
    else if (!text) supportErr.value = i18nT('这一项没有生成出来，请稍后再试');
  } catch (e) {
    supportErr.value = errorMessage(e);
  } finally {
    supportBusyId.value = '';
  }
}

function decisionNo(id?: string): number {
  if (!id) return 0;
  return m.value.decisions.findIndex((d) => d.id === id) + 1;
}

/** AI 改过的每一步（撤销用，后改的先撤） */
const revs = ref<PlanRevision[]>([]);
/** 有没保存的修改时，已保存的方案被别人改了 */
const stale = ref(false);
/** 已保存方案的指纹：内容真变了才算「被改了」（每次刷新详情对象都是新的，不能按引用判） */
const savedKey = computed(() => planKey(plan.value?.items || [], plan.value?.summary || ''));
/** 本地草稿是基于哪一版已保存方案改的 */
let baseKey = '';
/** 自己刚保存过：接下来这次「已保存的方案变了」是自己那次保存的回声，不算别人改的 */
let ownSaveUntil = 0;

function reset(): void {
  items.value = (plan.value?.items || []).map((x) => ({ ...x }));
  summary.value = plan.value?.summary || '';
  dirty.value = false;
  editSummary.value = false;
  showProblems.value = false;
  revs.value = [];
  stale.value = false;
  baseKey = savedKey.value;
  dropPlanDraft(m.value.id);
}
/**
 * 打开面板：先按已保存的方案摆好，再看有没有上次没保存的草稿（切页签 / 跳去别处再回来，面板是重建的）——
 * 还能改就接着用；已保存的方案在这期间变了的标出来，由任务负责人决定留哪份。
 */
function load(): void {
  const draft = getPlanDraft(m.value.id);
  reset();
  if (!draft || !canEdit.value) return;
  items.value = draft.items.map((x) => ({ ...x }));
  summary.value = draft.summary;
  revs.value = draft.revs;
  baseKey = draft.base;
  dirty.value = true;
  stale.value = draft.base !== savedKey.value;
}
load();
// 主进程推来新方案时，没改过就跟着刷新；改了一半的不覆盖，但要告诉任务负责人已保存的那份变了
watch(savedKey, (k) => {
  if (!dirty.value) { reset(); return; }
  // 保存后刷新还没回来就又接着改了：这次变化是自己那次保存，草稿改为基于它
  if (Date.now() < ownSaveUntil) { ownSaveUntil = 0; baseKey = k; return; }
  if (k !== baseKey) stale.value = true;
});
// 方案不能改了（别人已确认下发 / 换了任务负责人）：没保存的草稿作废，显示已保存的那份——否则只读状态下看到的是自己没保存的版本
watch(canEdit, (v) => { if (!v) reset(); });
// 面板里那一项没了（被删 / 撤销掉了）：关掉
watch(supportItem, (x) => { if (!x && supportOpen.value) supportOpen.value = ''; });
// 草稿随改随存（内存里，按会议）：面板重建后接着用
watch([items, summary, dirty], () => {
  if (dirty.value && canEdit.value) setPlanDraft(m.value.id, { base: baseKey, items: items.value.map((x) => ({ ...x })), summary: summary.value, revs: revs.value });
}, { deep: true });
/** 任务负责人（可多位；旧数据只有 ownerId） */
const owners = computed<string[]>(() => {
  const pl = plan.value;
  if (!pl) return [];
  return pl.ownerIds?.length ? pl.ownerIds : pl.ownerId ? [pl.ownerId] : [];
});
const ownerNames = computed(() => owners.value.map((id) => nameOf(id)).filter(Boolean).join(i18nT('、')));
const samePicks = computed(() => ownerPicks.value.length === owners.value.length && ownerPicks.value.every((id) => owners.value.includes(id)));
watch(() => owners.value.join(','), () => { ownerPicks.value = [...owners.value]; }, { immediate: true });

const problems = computed(() => {
  const out: string[] = [];
  if (!items.value.length) out.push(i18nT('至少保留一项任务'));
  items.value.forEach((x, i) => {
    const n = i + 1;
    if (!x.deptId) out.push(i18nT('第 {n} 项没有选责任部门', { n }));
    if (!x.title.trim()) out.push(i18nT('第 {n} 项没有填执行事项', { n }));
    if (!/^\d{4}-\d{2}-\d{2}$/.test(x.due || '')) out.push(i18nT('第 {n} 项没有设完成时间', { n }));
    if (x.start && !/^\d{4}-\d{2}-\d{2}$/.test(x.start)) out.push(i18nT('第 {n} 项的开始日期不对', { n }));
    else if (x.start && x.due && x.start > x.due) out.push(i18nT('第 {n} 项的开始日期晚于完成时间', { n }));
    if (x.deptId && !x.assigneeId && people.value.depts.length && !leaderOf(x.deptId)) out.push(i18nT('第 {n} 项的部门没有负责人，请在「下发给」里选人', { n }));
    // 选过的项目后来从会议里解除了关联（下发时会被拒）：让任务负责人重新选
    if (x.projectId && projects.value.length && !projects.value.some((pj) => pj.id === x.projectId)) out.push(i18nT('第 {n} 项选的项目已不在这场会议关联的项目里，请重新选择', { n }));
  });
  return out;
});

/** 对话改任务回填：替换草稿（没保存），改过 / 新加 / 挪过的行高亮几秒并滚到第一处；记下改之前的样子供撤销 */
const flashIds = ref<Set<string>>(new Set());
const summaryFlash = ref(false);
let flashTimer: ReturnType<typeof setTimeout> | undefined;
const self = getCurrentInstance();
function flash(ids: string[], summaryChanged: boolean): void {
  flashIds.value = new Set(ids);
  summaryFlash.value = summaryChanged;
  // 正看着某个部门，而改动落在别的部门（或改了部门）：切回「全部」，免得改了看不见
  if (deptTab.value && items.value.some((x) => flashIds.value.has(x.id) && (x.deptId || '-') !== deptTab.value)) deptTab.value = '';
  if (flashTimer) clearTimeout(flashTimer);
  flashTimer = setTimeout(() => { flashIds.value = new Set(); summaryFlash.value = false; }, 4000);
  // 改动不在眼前就滚过去（清单长的时候改的那一行常在屏幕外）
  void nextTick(() => {
    const root = self?.proxy?.$el as HTMLElement | undefined;
    const el = root?.querySelector?.<HTMLElement>(ids.length ? 'tr.flash' : '.mm-plan__summary.flash');
    if (el) reveal(el);
  });
}
/**
 * 把改过的那一行（或概述）露出来：只有它在屏幕外、或被吸顶的会议头 / 底部按钮栏挡住时才滚，而且只滚到刚好露出。
 * （不居中：居中会把整页往回带，左边对话栏跟着忽高忽低。）
 */
function reveal(el: HTMLElement): void {
  if (!pane) { el.scrollIntoView?.({ block: 'nearest' }); return; }
  const r = el.getBoundingClientRect();
  const p = pane.getBoundingClientRect();
  const top = p.top + props.stickyTop + 12;
  const bottom = Math.min(p.bottom, window.innerHeight) - (dockEl.value?.getBoundingClientRect().height ?? 0) - 12;
  if (r.top < top) pane.scrollBy?.({ top: r.top - top, behavior: 'smooth' });
  else if (r.bottom > bottom) pane.scrollBy?.({ top: r.bottom - bottom, behavior: 'smooth' });
}
function applyRevision(v: { items: MmPlanItem[]; summary: string; changedIds?: string[] }): void {
  const before = new Map(items.value.map((x) => [x.id, JSON.stringify(x)] as const));
  const prev: PlanRevision = { items: items.value.map((x) => ({ ...x })), summary: summary.value, dirty: dirty.value, afterKey: '' };
  const summaryChanged = v.summary !== summary.value;
  items.value = v.items.map((x) => ({ ...x }));
  summary.value = v.summary;
  prev.afterKey = planKey(items.value, summary.value);
  revs.value.push(prev);
  dirty.value = true;
  showProblems.value = false;
  error.value = '';
  const ids = new Set(v.changedIds || []);
  for (const x of items.value) if (before.get(x.id) !== JSON.stringify(x)) ids.add(x.id);
  flash([...ids], summaryChanged);
}
/** 清单还是 AI 上一次改完的样子（之后没手动动过）才能整步撤销 */
const canUndo = computed(() => {
  const last = revs.value[revs.value.length - 1];
  return !!last && planKey(items.value, summary.value) === last.afterKey;
});
/** 撤销 AI 的上一次修改：回到改之前的草稿（连同当时「有没有没保存的修改」） */
function undoRevision(): void {
  if (!canUndo.value) return;
  const last = revs.value.pop()!;
  const now = new Map(items.value.map((x) => [x.id, JSON.stringify(x)] as const));
  const summaryChanged = last.summary !== summary.value;
  items.value = last.items.map((x) => ({ ...x }));
  summary.value = last.summary;
  dirty.value = last.dirty;
  showProblems.value = false;
  error.value = '';
  if (!dirty.value) dropPlanDraft(m.value.id);
  flash(items.value.filter((x) => now.get(x.id) !== JSON.stringify(x)).map((x) => x.id), summaryChanged);
}
onBeforeUnmount(() => { if (flashTimer) clearTimeout(flashTimer); });

/*
 * compact —— 清单栏不够放六列的表（< TABLE_MIN：固定列约 600px，执行事项和交付标准各要 200px）：每项任务排成两行
 *            （执行事项 / 下发给 / 完成时间；交付标准 / 部门）。
 * 2.5.0：左边的对话栏收进了工作台右侧的会议助手，方案区域不再左右排。
 */
const TABLE_MIN = 1000;
const dockEl = ref<HTMLElement | null>(null);
const mainEl = ref<HTMLElement | null>(null);
const mainW = ref(0);
const compact = computed(() => canEdit.value && mainW.value > 0 && mainW.value < TABLE_MIN);
let geoRo: ResizeObserver | null = null;
/** pane：会议详情（自己滚）—— 把改过的行滚出来用 */
let pane: HTMLElement | null = null;
function measure(): void {
  mainW.value = mainEl.value?.clientWidth || 0;
}
onMounted(() => {
  const root = self?.proxy?.$el as HTMLElement | undefined;
  if (!root) return;
  pane = scrollParent(root);
  if (typeof ResizeObserver === 'undefined') return;
  geoRo = new ResizeObserver(() => measure());
  geoRo.observe(root);
  window.addEventListener('resize', measure);
  measure();
});
// 方案出现 / 能不能改变了之后，清单栏宽度要重量
watch([plan, canEdit], () => {
  void nextTick(() => {
    if (mainEl.value && geoRo) geoRo.observe(mainEl.value);
    measure();
  });
}, { flush: 'post' });
onBeforeUnmount(() => {
  geoRo?.disconnect();
  geoRo = null;
  window.removeEventListener('resize', measure);
});

// ── 会议助手（2.5.0）：任务负责人改方案时登记为「方案」宿主 ──
let alive = true;
onBeforeUnmount(() => { alive = false; });
/** 整批生成 AI 分析建议（原来方案对话框的快捷按钮）：都有了就全部重新生成，否则只生成还没有的 */
async function runSupportAll(): Promise<{ done: number; missing: number }> {
  const titled = items.value.filter((x) => x.title.trim());
  const lacking = titled.filter((x) => !x.support?.trim());
  const ids = (lacking.length ? lacking : titled).map((x) => x.id);
  if (!ids.length) throw new Error(i18nT('先给任务填上执行事项，再生成AI分析建议。'));
  const r = await mm<{ supports: Record<string, string>; missing: string[] }>('meeting.plan.support', { id: m.value.id, items: items.value, ids });
  // 回复到达时已经离开了这一页（清单不在眼前）：不悄悄改
  if (!alive) throw new Error(i18nT('回复到达时你已经离开了执行方案，这次的结果没有套用，请再说一遍。'));
  const supports = r?.supports || {};
  const missing = Array.isArray(r?.missing) ? r.missing : [];
  const done = applySupport({ supports, missing });
  return { done, missing: ids.length - done };
}
/** 会议助手里点「确认并下发」：助手的确认卡就是确认，不再弹一次；出错抛给助手显示 */
async function dispatchFromAssistant(): Promise<boolean> {
  if (!canDispatch.value) throw new Error(i18nT('先指定任务负责人，由任务负责人确认并下发'));
  showProblems.value = true;
  if (problems.value.length) throw new Error(i18nT('还有没填完的任务，先补齐再确认'));
  if (dirty.value && !(await save(true))) throw new Error(error.value || i18nT('方案没保存成功，请重试'));
  busy.value = 'confirm';
  error.value = '';
  try {
    await mm('meeting.plan.confirm', { id: m.value.id });
    notif.success(i18nT('方案已确认，任务已下发'));
    emit('changed');
    return true;
  } finally {
    busy.value = '';
  }
}
let assistHost: AssistPlanHost | null = null;
useAssistHost('plan', () => {
  if (!canEdit.value || !plan.value) return null;
  const id = m.value.id;
  if (assistHost?.meetingId === id) return assistHost;
  assistHost = {
    meetingId: id,
    draft: () => ({ items: items.value.map((x) => ({ ...x })), summary: summary.value }),
    apply: (v) => applyRevision(v),
    undo: () => undoRevision(),
    canUndo: () => canUndo.value,
    runSupport: () => runSupportAll(),
    dispatch: () => dispatchFromAssistant(),
    problemText: () => (problems.value.length ? i18nT('还有没填完的任务，先补齐再确认') : ''),
  };
  return assistHost;
});

// 会议助手（2.14.0）：「指定任务负责人」登记给助手（用户截图「指定刘延泽为任务负责人」被当成问会议原话）。
// 点卡片 = 在选人框里选好这些人、点「指定」（同一个 assignOwner）
useAssistPageOps(() => (canAssign.value ? [{
  id: `plan:${m.value.id}:owner`,
  label: i18nT('指定任务负责人'),
  button: i18nT('指定'),
  desc: i18nT('任务负责人负责确认方案，其中任何一位确认即可；确认后自动按部门下发给各部门负责人'),
  // 比对模式，不是界面文案
  say: ['任务负责人', '方案负责人', '指定负责人', '当负责人', '做负责人', '为负责人', '作为负责人', 'task owner', 'plan owner'],
  people: true,
  run: async ({ personIds }: { personIds: string[] }): Promise<boolean> => {
    if (busy.value) throw new Error(i18nT('页面上正在处理别的操作，稍等再点'));
    if (!personIds.length) throw new Error(i18nT('先说要指定谁'));
    ownerPicks.value = [...new Set(personIds)].slice(0, 10);
    await assignOwner();
    if (error.value) throw new Error(error.value);
    return true;
  },
}] : []));

function add(deptId = ''): void {
  items.value.push({ id: `new-${Date.now().toString(36)}-${items.value.length}`, deptId, title: '', standard: '', due: '' });
  dirty.value = true;
}

/** 按部门切换：'' = 全部，'-' = 还没选部门的，其余是部门 id */
const deptTab = ref('');
interface DeptGroup { key: string; name: string; lead: string; warn: boolean; rows: Array<{ x: MmPlanItem; i: number }> }
/** 方案里出现的部门（按第一次出现的先后），没选部门的排最后；行带着在整个方案里的序号 */
const deptGroups = computed<DeptGroup[]>(() => {
  const map = new Map<string, DeptGroup>();
  items.value.forEach((x, i) => {
    const key = x.deptId || '';
    let g = map.get(key);
    if (!g) {
      const d = key ? defaultOf(key) : null;
      g = {
        key,
        name: key ? deptName(key) : i18nT('未选部门'),
        lead: d ? (d.remembered ? i18nT('默认下发：{name}（上次选的）', { name: d.name }) : i18nT('默认下发：{name}', { name: d.name })) : i18nT('没有默认下发人，请逐项选人'),
        warn: false,
        rows: [],
      };
      map.set(key, g);
    }
    g.rows.push({ x, i });
    if (!x.deptId || !x.title.trim() || !/^\d{4}-\d{2}-\d{2}$/.test(x.due || '') || (!x.assigneeId && people.value.depts.length && !leaderOf(x.deptId))) g.warn = true;
  });
  const list = [...map.values()];
  return [...list.filter((g) => g.key), ...list.filter((g) => !g.key)];
});
const shownGroups = computed(() => (!deptTab.value ? deptGroups.value : deptGroups.value.filter((g) => (g.key || '-') === deptTab.value)));
/** 只读表格的行：方案里的顺序（序号不变），选了部门标签只留这个部门的 */
const shownRows = computed(() => items.value.map((x, i) => ({ x, i })).filter((r) => !deptTab.value || (r.x.deptId || '-') === deptTab.value));
// 选中的部门已经没有任务了（都挪走 / 删掉了）：回到「全部」
watch(deptGroups, (gs) => { if (deptTab.value && !gs.some((g) => (g.key || '-') === deptTab.value)) deptTab.value = ''; });
function remove(i: number): void {
  items.value.splice(i, 1);
  dirty.value = true;
}

async function assignOwner(): Promise<void> {
  if (!ownerPicks.value.length || busy.value) return;
  busy.value = 'owner';
  error.value = '';
  try {
    const ids = [...ownerPicks.value];
    await mm('meeting.plan.owner', { id: m.value.id, ownerIds: ids });
    notif.success(i18nT('已指定 {name} 为任务负责人，已通知确认方案', { name: ids.map((id) => nameOf(id)).join(i18nT('、')) }));
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}
async function save(silent = false): Promise<boolean> {
  showProblems.value = true;
  if (problems.value.length) { error.value = i18nT('还有没填完的任务，先补齐再保存'); return false; }
  busy.value = 'save';
  error.value = '';
  try {
    await mm('meeting.plan.save', { id: m.value.id, items: items.value.map((x) => ({ ...x, title: x.title.trim(), standard: x.standard.trim() })), summary: summary.value });
    dirty.value = false;
    editSummary.value = false;
    // 保存之后不能再撤销到保存之前（那一步已经落库了）；草稿清掉
    revs.value = [];
    stale.value = false;
    ownSaveUntil = Date.now() + 5000;
    dropPlanDraft(m.value.id);
    if (!silent) notif.success(i18nT('方案已保存'));
    emit('changed');
    return true;
  } catch (e) {
    error.value = errorMessage(e);
    return false;
  } finally {
    busy.value = '';
  }
}
async function confirmPlan(): Promise<void> {
  showProblems.value = true;
  if (problems.value.length) { error.value = i18nT('还有没填完的任务，先补齐再确认'); return; }
  if (!(await mmConfirm(i18nT('确认后将生成 {n} 项任务，按「下发给」一栏下发，方案不能再改。确定？', { n: items.value.length })))) return;
  if (dirty.value && !(await save(true))) return;
  busy.value = 'confirm';
  error.value = '';
  try {
    await mm('meeting.plan.confirm', { id: m.value.id });
    notif.success(i18nT('方案已确认，任务已下发'));
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = '';
  }
}

onMounted(async () => {
  try { people.value = await loadPeople(); } catch (e) { error.value = errorMessage(e); }
});
</script>

<style scoped>
.mm-plan { display: grid; gap: 12px; min-width: 0; }
.mm-plan__work { display: grid; gap: 12px; min-width: 0; }
.mm-plan__main { display: grid; gap: 12px; min-width: 0; align-content: start; }
/* 按钮栏只在清单这一栏：靠对话栏的一侧少伸一点，靠卡片边的一侧撑到边（用逻辑方向，阿拉伯语从右到左时两栏对调也对） */
/*
  清单栏不够宽放六列的表时（多数窗口都不够）：每项任务排成两行——
  第一行 序号 / 执行事项 / 下发给 / 完成时间，第二行 交付标准，第三行 行动计划 / 换部门 + 删除。表头不要了（格子里有占位提示）。
*/
.mm-plan__main.compact .mm-plan__table.edit, .mm-plan__main.compact .mm-plan__table.edit tbody { display: block; }
.mm-plan__main.compact .mm-plan__table.edit colgroup, .mm-plan__main.compact .mm-plan__table.edit thead { display: none; }
.mm-plan__main.compact .mm-plan__table.edit tr {
  display: grid; grid-template-columns: 26px minmax(0, 1fr) minmax(0, 190px) 136px; grid-template-areas: "no title to due" "no std std std" "no act act ops";
  gap: 6px 8px; padding: 10px 12px; border-bottom: 1px solid var(--color-border);
}
.mm-plan__main.compact .mm-plan__table.edit tr:last-child { border-bottom: none; }
.mm-plan__main.compact .mm-plan__table.edit td { display: block; padding: 0; border: none; min-width: 0; }
.mm-plan__main.compact .mm-plan__table.edit td.num { grid-area: no; padding-top: 7px; }
.mm-plan__main.compact .mm-plan__table.edit td.c-title { grid-area: title; }
.mm-plan__main.compact .mm-plan__table.edit td.mm-plan__to { grid-area: to; }
.mm-plan__main.compact .mm-plan__table.edit td.c-due { grid-area: due; }
.mm-plan__main.compact .mm-plan__table.edit td.c-std { grid-area: std; }
.mm-plan__main.compact .mm-plan__table.edit td.c-act { grid-area: act; }
.mm-plan__main.compact .mm-plan__table.edit td.mm-plan__ops { grid-area: ops; display: flex; }
/*
  底部停靠栏：粘在滚动区域底边（会议详情自己滚，见 MeetingsTab 的 --mm-pane-h），左右撑到卡片边（详情卡片左右内边距 26px）。
  底色不透明，上沿一条线 + 一点阴影，和上面滚动的任务清单分开。
  bottom 是 -26px 不是 0：sticky 的参照范围不含滚动容器的内边距，写 0 会停在离底边 26px 的地方，下面漏出一截正在滚的任务行。
*/
.mm-plan__dock {
  position: sticky; bottom: -26px; z-index: 2; display: grid; gap: 8px; min-width: 0;
  margin: 0 -26px -26px; padding: 10px 26px 14px;
  background: color-mix(in srgb, var(--color-bg-card) 94%, transparent);
  backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
  border-top: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: 0 0 var(--radius-6) var(--radius-6);
  box-shadow: 0 -10px 20px -16px color-mix(in srgb, var(--color-text-primary) 28%, transparent);
}
.mm-plan__dock .ss-note, .mm-plan__dock .mm-plan__problems { margin: 0; }
.mm-plan__dock .mm-plan__problems { max-height: 96px; overflow-y: auto; }
.mm-plan__stale { align-items: center; flex-wrap: wrap; }
.mm-plan__stale span { flex: 1; min-width: 200px; }
.mm-plan__unsaved { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--color-warning); }
/* 对话改任务回填后，改过 / 新加 / 挪过的行闪一下；概述改了闪概述 */
.mm-plan__table tr.flash td { animation: mm-plan-flash 4s ease-out; }
/* 两行排法：整行（连同格子之间的空隙）一起闪，不然只有格子底下露出几条色带 */
.mm-plan__main.compact .mm-plan__table.edit tr.flash { animation: mm-plan-flash 4s ease-out; }
.mm-plan__main.compact .mm-plan__table.edit tr.flash td { animation: none; }
.mm-plan__summary.flash { animation: mm-plan-flash 4s ease-out; }
@keyframes mm-plan-flash { 0%, 60% { background: color-mix(in srgb, var(--color-brand) 12%, transparent); } 100% { background: transparent; } }
.mm-plan__empty { margin: 0; padding: 14px; border-radius: var(--radius-4); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; }
.mm-plan__head { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
.mm-plan__head h4 { margin: 0; font-size: 16px; }
.mm-grow { flex: 1; }
.mm-plan__owner { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 12px 14px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 30%, var(--color-border)); font-size: var(--font-size-md); }
.mm-plan__owner i { color: var(--color-brand); font-size: 18px; }
.mm-plan__owner-text { flex: 1; min-width: 220px; display: grid; gap: 2px; }
.mm-plan__owner-text b { font-weight: 600; }
.mm-plan__owner-text small { color: var(--color-text-secondary); font-size: 12.5px; line-height: 1.5; }
.mm-plan__owner .mm-plan__owner-pick { flex: 1 1 320px; max-width: 560px; }
.mm-plan__summary { display: grid; gap: 6px; padding: 12px 14px; border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 28%, var(--color-bg-card)); }
.mm-plan__sumhead { display: flex; align-items: baseline; gap: 10px; flex-wrap: wrap; font-size: var(--font-size-md); }
.mm-plan__md { font-size: var(--font-size-md); line-height: 1.7; }
.mm-plan__md :deep(p) { margin: 0 0 6px; }
.mm-plan__md :deep(ul), .mm-plan__md :deep(ol) { margin: 0 0 6px; padding-inline-start: 20px; }
.mm-plan__textarea { width: 100%; box-sizing: border-box; padding: 9px 11px; border-radius: var(--mm-ctl-r, 8px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13px; line-height: 1.6; resize: vertical; }
/* 部门标签（按部门切换） */
.mm-plan__dtabs { display: flex; flex-wrap: wrap; gap: 6px; }
.mm-plan__dtab {
  position: relative; display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 13px; border-radius: var(--radius-pill);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12.5px; font-weight: 500; cursor: pointer;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-plan__dtab:hover:not(.on) { border-color: color-mix(in srgb, var(--color-brand) 42%, var(--color-border)); color: var(--color-text-primary); }
.mm-plan__dtab .n { font-size: 11.5px; color: var(--color-text-muted); font-variant-numeric: tabular-nums; }
.mm-plan__dtab.on { background: var(--color-text-primary); border-color: var(--color-text-primary); color: var(--color-bg-card); font-weight: 600; }
.mm-plan__dtab.on .n { color: inherit; opacity: .75; }
.mm-plan__dtab .dot { position: absolute; top: 4px; inset-inline-end: 4px; width: 6px; height: 6px; border-radius: 50%; background: var(--color-warning); }
/* 每个部门一张卡片 */
.mm-plan__dcard { border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-4); background: var(--color-bg-card); overflow: hidden; }
.mm-plan__dcard .ss-table-wrap { border: none; border-radius: 0; }
.mm-plan__dhead { display: flex; align-items: center; gap: 10px; padding: 10px 14px; border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); background: color-mix(in srgb, var(--color-bg-hover) 40%, var(--color-bg-card)); flex-wrap: wrap; }
.mm-plan__dhead b { font-size: 15px; }
.mm-plan__dico {
  width: 30px; height: 30px; border-radius: var(--radius-3); display: grid; place-items: center; flex: none;
  background: var(--color-text-primary); color: var(--color-bg-card); font-weight: 800; font-size: 14px;
}
.mm-plan__dlead { font-size: 12.5px; color: var(--color-text-secondary); }
/* 固定列宽：执行事项 / 交付标准吃剩下的宽度，其余列定宽，输入框撑满单元格，提示文字换行——不再横向溢出 */
.mm-plan__table { table-layout: fixed; width: 100%; }
.mm-plan__table col.c-no { width: 40px; }
.mm-plan__table col.c-due { width: 148px; }
.mm-plan__table col.c-to { width: 240px; }
.mm-plan__table col.c-ops { width: 168px; }
/* 2.14.0 行动计划：最后一列，和交付标准一样吃剩下的宽度（不定宽），一行一步照原样换行 */
.mm-plan__acts { display: block; white-space: pre-wrap; font-size: 12.5px; line-height: 1.6; color: var(--color-text-secondary); }
.mm-plan__actin { width: 100%; box-sizing: border-box; min-width: 0; padding: 6px 8px; border-radius: var(--mm-ctl-r, 8px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 12.5px; line-height: 1.55; resize: vertical; }
/* 只读时时间 / 下发给都是短文字，多让些宽度给执行事项和交付标准 */
.mm-plan__table:not(.edit) col.c-due { width: 118px; }
.mm-plan__start { display: block; font-size: 11.5px; color: var(--color-text-muted); }
.mm-plan__startin { margin-bottom: 4px; }
.mm-plan__table.ro col.c-dept { width: 120px; }
/*
  2.14.0 加了「行动计划」一列后，只读表格有三列吃剩下的宽度：会议列表展开、方案栏很窄时三列会被挤成一个字宽（竖着排）。
  给表格一个最小宽度，窄了在表格框里左右滚，不再挤字（框本身 overflow-x: auto）
*/
.mm-plan__table.ro { min-width: 780px; }
.mm-plan__table:not(.edit) col.c-to { width: 120px; }
.mm-plan__title { font-weight: 700; }
.mm-plan__due.late { color: var(--color-danger); font-weight: 600; }
.mm-plan__ops { display: flex; align-items: center; gap: 6px; }
.mm-plan__ops select { flex: 1; min-width: 0; }
.mm-plan__table td, .mm-plan__table th { white-space: normal; vertical-align: top; }
.mm-plan__table select, .mm-plan__table input { width: 100%; box-sizing: border-box; min-width: 0; }
.mm-plan__table td.wrap { white-space: normal; word-break: break-word; }
.mm-plan__table input.wide { width: 100%; box-sizing: border-box; min-width: 0; }
.mm-plan__from { font-size: 11px; color: var(--color-brand); }
/* 条目的次要信息一行：来自决议 · 归属项目 · AI 建议（2.1.0）。都很小、能换行，不撑宽表格 */
.mm-plan__meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 10px; margin-top: 4px; min-width: 0; }
.mm-plan__proj { display: inline-flex; align-items: center; gap: 3px; min-width: 0; max-width: 100%; color: var(--color-text-secondary); font-size: 11.5px; }
.mm-plan__proj i, .mm-plan__projtxt i { font-size: 13px; flex: none; }
.mm-plan__table .mm-plan__proj select {
  width: auto; max-width: 200px; min-width: 0; height: 22px; padding: 0 4px; font-size: 11.5px; border-radius: var(--radius-2);
  border: 1px solid var(--color-border); background: var(--color-bg-input); color: var(--color-text-primary);
}
.mm-plan__projtxt { display: inline-flex; align-items: center; gap: 3px; color: var(--color-text-secondary); font-size: 11.5px; max-width: 100%; overflow: hidden; text-overflow: ellipsis; }
.mm-plan__ai {
  display: inline-flex; align-items: center; gap: 3px; height: 20px; padding: 0 7px; border-radius: 999px; flex: none;
  border: 1px dashed var(--color-border); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 11px; cursor: pointer;
}
.mm-plan__ai i { font-size: 12px; }
.mm-plan__ai:hover { border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); color: var(--color-brand); }
.mm-plan__ai.on { border-style: solid; border-color: color-mix(in srgb, var(--color-brand) 40%, transparent); background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); font-weight: 600; }
.mm-plan__warn { display: block; font-size: 11px; color: var(--color-warning); }
.mm-plan__del { color: var(--color-danger); font-size: 16px; }
.mm-plan__to { min-width: 0; }
/* 选人框自带 220px 最小宽度：在格子里撑满、不再压到旁边的完成时间 */
.mm-plan__to :deep(.mm-pss) { min-width: 0; width: 100%; box-sizing: border-box; }
.mm-plan__none { margin: 0; padding: 14px; text-align: center; color: var(--color-text-secondary); border: 1px dashed var(--color-border); border-radius: var(--radius-4); }
.mm-plan__problems { margin: 0; padding: 8px 12px 8px 28px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-warning) 10%, transparent); color: var(--color-warning); font-size: 12.5px; display: grid; gap: 2px; }
.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>

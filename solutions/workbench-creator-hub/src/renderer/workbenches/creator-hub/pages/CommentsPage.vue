<template>
  <section class="ch-page" data-test="ch-comments">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm pri" :disabled="!!busy || !readable.length" data-test="ch-cm-read" @click="readAll()">
        <i :class="busy === 'read' ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('读取评论') }}
      </button>
      <button type="button" class="ch-btn sm" @click="hub.go('rules')"><i class="ri-robot-2-line"></i>{{ $t('自动评论规则') }}</button>
    </Teleport>

    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n">{{ t.n }}</small></button>
    </nav>

    <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status" data-test="ch-cm-msg">{{ message }}</p>

    <!-- 回复流程：读取 → 起草 → 确认 → 你发出 -->
    <template v-if="tab === 'flow'">
      <StickyProgress :title="$t('评论回复流程')" :metas="metas" :runtime="runtime" :current-key="currentKey" />

      <StepCard step-key="read" :index="0" :title="metas[0].title" :hint="metas[0].hint" :runtime="runtime.read" :is-current="currentKey === 'read'">
        <div class="ch-tiles">
          <div v-for="p in readable" :key="p.id" class="ch-tile" :data-platform="p.platform" :data-account="p.id">
            <small>{{ accountName(b, p.id) }}</small>
            <strong class="sm">{{ lastSyncText(p.id) }}</strong>
            <small>{{ intervalText(params[p.platform]?.intervalHours || 0) }} · {{ (params[p.platform]?.recentWorks ?? 5) === 0 ? $t('只读评论列表页') : $t('近 {n} 条作品', { n: params[p.platform]?.recentWorks ?? 5 }) }}</small>
          </div>
        </div>
        <p v-if="!readable.length" class="ch-empty">{{ $t('当前视角下没有已登录的平台：先在「平台账号」里登录你自己的账号') }}</p>
        <div class="ch-row">
          <button type="button" class="ch-btn pri" :disabled="!!busy || !readable.length" data-test="ch-cm-read-all" @click="readAll()">
            <i :class="busy === 'read' ? 'ri-loader-4-line spin' : 'ri-chat-download-line'"></i>{{ $t('按读取设置读取（列表页 + 近期作品页）') }}
          </button>
          <button type="button" class="ch-btn ghost" @click="tab = 'settings'"><i class="ri-settings-3-line"></i>{{ $t('读取设置') }}</button>
        </div>
        <ul v-if="Object.keys(readResults).length" class="ch-list" data-test="ch-cm-read-results">
          <li v-for="(r, pid) in readResults" :key="pid">
            <span class="ch-chip">{{ accountName(b, String(pid)) }}</span>
            <template v-if="r.error"><span class="ch-chip failed">{{ $t('停下') }}</span><span class="grow">{{ errorMessage(r.error) }}</span></template>
            <template v-else>
              <span class="grow">{{ $t('读了 {p0} 页，新增 {p1} 条，丢弃 {p2} 条对不上原文的', { p0: r.pages, p1: r.added, p2: r.dropped }) }}</span>
              <small v-for="s in r.skipped" :key="s.target" class="warn">{{ $t('{p0}：{p1}', { p0: s.target, p1: serverNotice(s.reason, $t('已跳过')) }) }}</small>
            </template>
          </li>
        </ul>
        <details class="ch-sub">
          <summary>{{ $t('只读右侧浏览器当前停着的页面') }}</summary>
          <p class="ch-muted">{{ $t('想读到更多楼中楼回复：先点「打开」，在右侧页面里自己展开回复、翻到想要的位置，再点「读当前页」。') }}</p>
          <div class="ch-form inline">
            <label class="ch-field"><span>{{ $t('平台') }}</span>
              <select v-model="manualPlatform" class="ch-in">
                <option v-for="p in readable" :key="p.id" :value="p.id">{{ accountName(b, p.id) }}</option>
              </select>
            </label>
            <label class="ch-field"><span>{{ $t('页面') }}</span>
              <select v-model="manualTarget" class="ch-in">
                <option value="list">{{ $t('评论列表页') }}</option>
                <option v-for="w in manualWorks" :key="w.id" :value="w.id">{{ w.title.slice(0, 40) }}</option>
              </select>
            </label>
            <button type="button" class="ch-btn" :disabled="!manualPlatform" @click="openManual()"><i class="ri-external-link-line"></i>{{ $t('打开') }}</button>
            <button type="button" class="ch-btn" :disabled="!manualPlatform || !!busy" data-test="ch-cm-read-current" @click="readManual()">
              <i :class="busy === 'current' ? 'ri-loader-4-line spin' : 'ri-file-search-line'"></i>{{ $t('读当前页') }}
            </button>
          </div>
        </details>
        <p class="ch-muted">{{ $t('只读你本人账号的评论页和你自己作品的作品页；每条评论回页面原文核对，对不上的丢弃；主评 / 楼中楼按页面缩进与「回复 @」字样判断，判断不了标「未识别」。两页之间至少间隔 {n} 秒。', { n: gapSec }) }}</p>
      </StepCard>

      <StepCard step-key="draft" :index="1" :title="metas[1].title" :hint="metas[1].hint" :runtime="runtime.draft" :is-current="currentKey === 'draft'">
        <div class="ch-row ch-toolbar">
          <div class="ch-seg">
            <button v-for="l in levelFilters" :key="l.id" type="button" :class="{ on: draftLevel === l.id }" @click="draftLevel = l.id">{{ l.label }}<small>{{ l.n }}</small></button>
          </div>
          <label class="ch-check"><input type="checkbox" :checked="allPicked" @change="toggleAll(($event.target as HTMLInputElement).checked)" />{{ $t('全选') }}</label>
          <select v-model="personaId" class="ch-in narrow" :aria-label="$t('回复人设')">
            <option value="">{{ $t('按平台默认人设') }}</option>
            <option v-for="p in personas" :key="p.id" :value="p.id">{{ p.name }}</option>
            <option value="custom">{{ $t('自定义一句话…') }}</option>
          </select>
          <input v-if="personaId === 'custom'" v-model="personaText" class="ch-in" :placeholder="$t('例如：像朋友聊天，简短，带一点幽默')" maxlength="200" />
          <input v-model="hint" class="ch-in" :placeholder="$t('补充要求（可空），例如：提到下周更新')" maxlength="200" />
        </div>
        <div class="ch-row">
          <button type="button" class="ch-btn pri" :disabled="!picked.length || !!busy || (personaId === 'custom' && !personaText.trim())" data-test="ch-cm-draft" @click="draftPicked()">
            <i :class="busy === 'draft' ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('AI 起草勾选的（{n} 条）', { n: picked.length }) }}
          </button>
          <button type="button" class="ch-btn" :disabled="!!busy || !(b.ext?.rules?.rules)" :title="b.ext?.rules?.rules ? '' : $t('还没有启用的规则')" @click="runRules()">
            <i :class="busy === 'rules' ? 'ri-loader-4-line spin' : 'ri-robot-2-line'"></i>{{ $t('按规则起草') }}
          </button>
          <span class="ch-muted">{{ $t('只起草，不会发送。') }}</span>
        </div>
        <ul class="ch-comments" data-test="ch-cm-new">
          <li v-for="c in newList" :key="c.id" :data-comment="c.id">
            <div class="ch-chead">
              <input v-model="pickedIds" type="checkbox" :value="c.id" :aria-label="$t('勾选')" />
              <span class="ch-chip">{{ accountName(b, c.accountId || c.platform) }}</span>
              <strong>{{ c.author }}</strong>
              <span class="ch-chip" :class="c.level === 'reply' ? 'warn' : ''">{{ levelText(c.level) }}</span>
              <small v-if="c.replyTo">{{ $t('回复 {p0}', { p0: c.replyTo }) }}</small>
              <small v-if="c.region">{{ c.region }}</small>
              <small v-if="c.workTitle">{{ $t('《{p0}》', { p0: c.workTitle.slice(0, 30) }) }}</small>
              <small>{{ c.time || fmtTime(c.fetchedAt) }}</small>
            </div>
            <p class="ch-ctext">{{ c.text }}</p>
            <p v-if="c.ruleName" class="ch-pnote">{{ $t('规则「{p0}」命中，交给你来写', { p0: c.ruleName }) }}<template v-if="c.draftNote">{{ $t('：{p0}', { p0: c.draftNote }) }}</template></p>
            <div class="ch-row">
              <button type="button" class="ch-btn xs" @click="writeOwn(c)"><i class="ri-edit-line"></i>{{ $t('自己写并确认') }}</button>
              <button type="button" class="ch-btn xs ghost" @click="skip(c)">{{ $t('不回复') }}</button>
            </div>
          </li>
        </ul>
        <p v-if="!newList.length" class="ch-empty">{{ $t('没有待处理的新评论') }}</p>
      </StepCard>

      <StepCard step-key="confirm" :index="2" :title="metas[2].title" :hint="metas[2].hint" :runtime="runtime.confirm" :is-current="currentKey === 'confirm'">
        <div class="ch-row">
          <label class="ch-check"><input type="checkbox" :checked="allDraftPicked" @change="toggleAllDrafts(($event.target as HTMLInputElement).checked)" />{{ $t('全选') }}</label>
          <button type="button" class="ch-btn" :disabled="!confirmPicked.length || !!busy" data-test="ch-cm-approve-batch" @click="approveBatch()">
            <i class="ri-check-double-line"></i>{{ $t('批量确认勾选的（{n} 条）', { n: confirmPicked.length }) }}
          </button>
          <span class="ch-muted">{{ $t('批量确认只确认过了草稿检查的；没过的留着让你逐条看。') }}</span>
        </div>
        <ul class="ch-comments" data-test="ch-cm-drafted">
          <li v-for="c in draftedList" :key="c.id" :data-comment="c.id">
            <div class="ch-chead">
              <input v-model="confirmPicked" type="checkbox" :value="c.id" :aria-label="$t('勾选')" />
              <span class="ch-chip">{{ accountName(b, c.accountId || c.platform) }}</span>
              <strong>{{ c.author }}</strong>
              <span class="ch-chip" :class="c.level === 'reply' ? 'warn' : ''">{{ levelText(c.level) }}</span>
              <small v-if="c.workTitle">{{ $t('《{p0}》', { p0: c.workTitle.slice(0, 30) }) }}</small>
              <small>{{ originText(c) }}</small>
            </div>
            <p class="ch-ctext">{{ c.text }}</p>
            <textarea v-model="edits[c.id]" class="ch-in" rows="2" :placeholder="$t('回复内容')" :aria-label="$t('回复内容')"></textarea>
            <div v-if="issuesOf(c).length || c.draftNote" class="ch-row">
              <span v-for="i in issuesOf(c)" :key="i" class="ch-chip failed">{{ issueText(i) }}</span>
              <small v-if="c.draftNote" class="warn">{{ c.draftNote }}</small>
            </div>
            <div class="ch-row">
              <button type="button" class="ch-btn xs pri" :disabled="!!busy || !(edits[c.id] || '').trim()" data-test="ch-cm-approve" @click="approve(c)"><i class="ri-check-line"></i>{{ $t('确认这条回复') }}</button>
              <button type="button" class="ch-btn xs" :disabled="!!busy" @click="rewrite(c)"><i :class="busy === `rw:${c.id}` ? 'ri-loader-4-line spin' : 'ri-refresh-line'"></i>{{ $t('AI 重写') }}</button>
              <button type="button" class="ch-btn xs ghost" @click="skip(c)">{{ $t('不回复') }}</button>
            </div>
          </li>
        </ul>
        <p v-if="!draftedList.length" class="ch-empty">{{ $t('没有等你确认的草稿') }}</p>
      </StepCard>

      <StepCard step-key="send" :index="3" :title="metas[3].title" :hint="metas[3].hint" :runtime="runtime.send" :is-current="currentKey === 'send'">
        <p class="ch-note"><i class="ri-hand-heart-line"></i>{{ $t('工作台不会替你发出任何回复：点「复制并打开」后，回复已在剪贴板，右侧打开那条评论所在页面并描出它；你在平台上粘贴、亲自点发送，再回来点「我已在平台发出」。') }}</p>
        <ul class="ch-comments" data-test="ch-cm-approved">
          <li v-for="c in approvedList" :key="c.id" class="is-approved" :data-comment="c.id">
            <div class="ch-chead">
              <span class="ch-chip">{{ accountName(b, c.accountId || c.platform) }}</span>
              <strong>{{ c.author }}</strong>
              <small v-if="c.workTitle">{{ $t('《{p0}》', { p0: c.workTitle.slice(0, 30) }) }}</small>
              <span class="ch-chip approved">{{ $t('已确认，待你发出') }}</span>
            </div>
            <p class="ch-ctext">{{ c.text }}</p>
            <p class="ch-ctext"><i class="ri-reply-line"></i> {{ c.final }}</p>
            <div class="ch-row">
              <button type="button" class="ch-btn xs pri" @click="goSend(c)"><i class="ri-clipboard-line"></i>{{ $t('复制并打开') }}</button>
              <button type="button" class="ch-btn xs" data-test="ch-cm-sent" @click="markSent(c)"><i class="ri-check-double-line"></i>{{ $t('我已在平台发出') }}</button>
              <button type="button" class="ch-btn xs ghost" @click="unapprove(c)">{{ $t('改回复') }}</button>
            </div>
          </li>
        </ul>
        <p v-if="!approvedList.length" class="ch-empty">{{ $t('没有等你发出的回复') }}</p>
        <template v-if="recentSent.length">
          <h4 class="ch-h4">{{ $t('最近发出的') }}</h4>
          <ul class="ch-list">
            <li v-for="c in recentSent" :key="c.id"><span class="ch-chip sent">{{ accountName(b, c.accountId || c.platform) }}</span><strong>{{ c.author }}</strong><span class="grow ellipsis">{{ c.final }}</span><small>{{ fmtTime(c.sentAt) }}</small></li>
          </ul>
        </template>
      </StepCard>
    </template>

    <!-- F05 评论记录 -->
    <template v-else-if="tab === 'records'">
      <div class="ch-row ch-toolbar">
        <select v-model="f.status" class="ch-in narrow" :aria-label="$t('状态')">
          <option value="">{{ $t('全部状态') }}</option>
          <option value="todo">{{ $t('待处理（新 + 已起草）') }}</option>
          <option v-for="s in STATUSES" :key="s" :value="s">{{ commentStatusLabel(s) }}</option>
        </select>
        <select v-model="f.level" class="ch-in narrow" :aria-label="$t('层级')">
          <option value="">{{ $t('全部层级') }}</option>
          <option value="top">{{ $t('主评') }}</option>
          <option value="reply">{{ $t('楼中楼') }}</option>
          <option value="unknown">{{ $t('未识别') }}</option>
        </select>
        <select v-model="f.region" class="ch-in narrow" :aria-label="$t('地区')">
          <option value="">{{ $t('全部地区') }}</option>
          <option v-for="r in regions" :key="r" :value="r">{{ r }}</option>
        </select>
        <select v-model="f.work" class="ch-in narrow" :aria-label="$t('作品')">
          <option value="">{{ $t('全部作品') }}</option>
          <option v-for="w in workTitles" :key="w" :value="w">{{ w.slice(0, 30) }}</option>
        </select>
        <input v-model="f.q" class="ch-in search" :placeholder="$t('搜索作者 / 内容 / 回复')" />
        <span class="ch-muted">{{ $t('共 {n} 条', { n: records.length }) }}</span>
      </div>
      <div class="ch-row">
        <label class="ch-check"><input type="checkbox" :checked="allRecPicked" @change="toggleAllRecords(($event.target as HTMLInputElement).checked)" />{{ $t('全选本页') }}</label>
        <button type="button" class="ch-btn sm" :disabled="!recPicked.length" data-test="ch-cm-del" @click="deletePicked()"><i class="ri-delete-bin-line"></i>{{ $t('删除勾选的（{n} 条）', { n: recPicked.length }) }}</button>
        <select v-model="cleanStatus" class="ch-in narrow" :aria-label="$t('按状态清理')">
          <option value="sent">{{ $t('清理：已发出') }}</option>
          <option value="skipped">{{ $t('清理：已跳过') }}</option>
          <option value="new">{{ $t('清理：新评论') }}</option>
          <option value="drafted">{{ $t('清理：已起草') }}</option>
        </select>
        <button type="button" class="ch-btn sm" @click="cleanByStatus()"><i class="ri-eraser-line"></i>{{ $t('按状态清理') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!records.length" data-test="ch-cm-export" @click="exportRecords()"><i class="ri-file-excel-2-line"></i>{{ $t('导出 Excel') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="clearTombstones()">{{ $t('允许删过的评论重新出现') }}</button>
      </div>
      <div class="ch-table-wrap">
        <table class="ch-table compact" data-test="ch-cm-records">
          <thead><tr><th></th><th>{{ $t('平台') }}</th><th>{{ $t('作者') }}</th><th>{{ $t('层级') }}</th><th>{{ $t('地区') }}</th><th>{{ $t('作品') }}</th><th>{{ $t('评论内容') }}</th><th>{{ $t('回复') }}</th><th>{{ $t('状态') }}</th><th>{{ $t('读取时间') }}</th></tr></thead>
          <tbody>
            <tr v-for="c in recPage" :key="c.id" :data-comment="c.id">
              <td><input v-model="recPicked" type="checkbox" :value="c.id" :aria-label="$t('勾选')" /></td>
              <td>{{ accountName(b, c.accountId || c.platform) }}</td>
              <td>{{ c.author }}</td>
              <td>{{ levelText(c.level) }}</td>
              <td>{{ c.region || '—' }}</td>
              <td class="title">{{ c.workTitle || '—' }}</td>
              <td class="title">{{ c.text }}</td>
              <td class="title">{{ c.final || c.draft || '' }}</td>
              <td><span class="ch-chip" :class="c.status">{{ commentStatusLabel(c.status) }}</span></td>
              <td>{{ fmtTime(c.fetchedAt) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div v-if="records.length > PAGE" class="ch-row">
        <button type="button" class="ch-btn xs" :disabled="recNo === 0" @click="recNo -= 1">{{ $t('上一页') }}</button>
        <span class="ch-muted">{{ recNo + 1 }} / {{ recPages }}</span>
        <button type="button" class="ch-btn xs" :disabled="recNo + 1 >= recPages" @click="recNo += 1">{{ $t('下一页') }}</button>
      </div>
      <p v-if="!records.length" class="ch-empty">{{ allComments.length ? $t('没有符合筛选条件的评论') : $t('还没有评论记录：先在「回复流程」里读取') }}</p>
      <p class="ch-muted">{{ $t('删除只删本机记录，不影响平台上的评论；删过的评论下次读到也不会再加回来（可在上面恢复）。「已确认、待你发出」的回复不会被批量删除。最多保留 600 条，先淘汰最早的已处理记录。') }}</p>
    </template>

    <!-- F04 读取设置 -->
    <template v-else>
      <div class="ch-card">
        <h3><i class="ri-settings-3-line"></i>{{ $t('逐作品读取设置') }}</h3>
        <p class="ch-muted">{{ $t('每个平台单独设置：读最近几条作品、只读多少天内发布的、每页往下滚几屏、多久自动读一次。自动读取不低于当前风控方案的下限（{n} 小时），夜间休眠时段不读。', { n: minIntervalHours }) }}</p>
        <div class="ch-table-wrap">
          <table class="ch-table compact" data-test="ch-cm-params">
            <thead><tr><th>{{ $t('平台') }}</th><th>{{ $t('读评论列表页') }}</th><th>{{ $t('最近几条作品') }}</th><th>{{ $t('只读多少天内的') }}</th><th>{{ $t('每页滚几屏') }}</th><th>{{ $t('自动读取') }}</th><th>{{ $t('可读作品') }}</th><th></th></tr></thead>
            <tbody>
              <tr v-for="p in settingPlatforms" :key="p.id" :data-platform="p.id">
                <td>{{ platformName(p.id) }}<small v-if="statusOf(p.id) !== 'logged_in'" class="warn"> · {{ $t('未登录') }}</small></td>
                <template v-if="form[p.id]">
                  <td><input v-model="form[p.id].includeList" type="checkbox" :aria-label="$t('读评论列表页')" /></td>
                  <td><input v-model.number="form[p.id].recentWorks" type="number" min="0" max="20" class="ch-in tiny" :title="$t('0 = 不逐条打开作品页，只读评论列表页')" :data-test="`ch-cm-recent-${p.id}`" /></td>
                  <td><input v-model.number="form[p.id].lastDays" type="number" min="0" max="90" class="ch-in tiny" :title="$t('0 = 不限')" /></td>
                  <td><input v-model.number="form[p.id].pageDepth" type="number" min="0" max="5" class="ch-in tiny" /></td>
                  <td>
                    <select v-model.number="form[p.id].intervalHours" class="ch-in narrow">
                      <option v-for="h in SYNC_INTERVALS" :key="h" :value="h" :disabled="h > 0 && h < minIntervalHours">{{ intervalText(h) }}</option>
                    </select>
                  </td>
                  <td>{{ withUrlCount(p.id) }}</td>
                  <td><button type="button" class="ch-btn xs" :data-test="`ch-cm-params-save-${p.id}`" @click="saveParams(p.id)">{{ $t('保存') }}</button></td>
                </template>
                <td v-else colspan="7" class="ch-muted">{{ $t('加载中…') }}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="ch-muted">{{ $t('「最近几条作品」填 0 = 不逐条打开作品页，只读评论列表页（这时要勾上「读评论列表页」）。') }}</p>
        <p class="ch-muted">{{ $t('作品页链接来自「本账号作品」：没有链接的作品读不了评论区，先去那里读一次作品。') }}</p>
      </div>
      <div class="ch-card">
        <h3><i class="ri-history-line"></i>{{ $t('最近的读取') }}</h3>
        <ul class="ch-list">
          <li v-for="r in runs" :key="`${r.platform}:${r.at}`">
            <span class="ch-chip">{{ platformName(r.platform) }}</span>
            <span class="ch-chip">{{ r.trigger === 'auto' ? $t('自动') : $t('手动') }}</span>
            <span class="grow">{{ $t('读了 {p0} 页，新增 {p1} 条，丢弃 {p2} 条对不上原文的', { p0: r.pages, p1: r.added, p2: r.dropped }) }}</span>
            <small v-if="r.error" class="warn">{{ errorMessage(r.error) }}</small>
            <small>{{ fmtTime(r.at) }}</small>
          </li>
        </ul>
        <p v-if="!runs.length" class="ch-empty">{{ $t('还没有读取记录') }}</p>
      </div>
    </template>
  </section>
</template>

<script setup lang="ts">
/**
 * 评论监控（F02–F05）：逐作品读取本账号评论（主评 / 楼中楼 / 地区）→ AI 或规则起草 → 你逐条确认 → 你在平台上亲自发出。
 * 评论记录可筛选、删除、按状态清理、导出 Excel。工作台不发送任何东西。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import StickyProgress from '../../service-settlement/StickyProgress.vue';
import StepCard from '../../service-settlement/StepCard.vue';
import type { StepMeta, StepRuntime } from '../../service-settlement/shared';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { CommentStatus, PlatformWorks } from '../../../../shared/creatorHub/types';
import { SYNC_INTERVALS, type DraftIssue, type PersonaPreset, type RichComment, type SyncParams, type SyncRun } from '../../../../shared/creatorHub/interact/types';
import { inScope, TaskCancelled, useHub } from '../console/hubContext';
import { accountName, commentStatusLabel, errorMessage, fmtTime, hub as call, loggedInAccounts, serverNotice, platformName } from '../shared';
import { accArg } from '../accountRunner';
import { contextFor, openForUser } from '../pageIo';
import { intervalText, isSoft, issueText, levelText, prepareCommentSend, readCurrentPage, syncPlatform, type SyncOutcome } from '../interact/api';
import '../interact/jobs';

const hub = useHub();
const b = computed(() => hub.boot.value!);
const scope = computed(() => hub.platform.value);
const PAGE = 50;
const STATUSES: CommentStatus[] = ['new', 'drafted', 'approved', 'sent', 'skipped'];

type Tab = 'flow' | 'records' | 'settings';
const tab = ref<Tab>('flow');
const busy = ref('');
const message = ref('');
const messageBad = ref(false);
function say(text: string, bad = false): void { message.value = text; messageBad.value = bad; }

/** 平台登录状态：同平台多个账号时任一个登录了就算已登录 */
const statusOf = (id: string) => (loggedInAccounts(b.value, id as CreatorPlatformId).length ? 'logged_in' : b.value.accounts[id]?.status || 'unknown');
const allComments = computed<RichComment[]>(() => (b.value.comments as RichComment[]).filter((c) => inScope(scope.value, c.platform)));
/** 视角内已登录的账号（id = 账号 id，默认账号 = 平台 id）：同平台多个账号各读各的评论 */
const readable = computed<Array<{ id: string; platform: CreatorPlatformId; def: CreatorPlatformDef }>>(() => loggedInAccounts(b.value, scope.value)
  .map((a) => ({ id: a.id || a.platform, platform: a.platform, def: b.value.platforms.find((p) => p.id === a.platform)! }))
  .filter((x) => !!x.def));

// ── 读取设置（F04） ──
const params = ref<Record<string, SyncParams>>({});
const form = reactive<Record<string, SyncParams>>({});
const minIntervalHours = ref(3);
const gapSec = ref(10);
const lastSyncAt = ref<Record<string, number>>({});
const runs = ref<SyncRun[]>([]);
const settingPlatforms = computed(() => b.value.platforms.filter((p) => inScope(scope.value, p.id)));
async function loadParams(): Promise<void> {
  try {
    const r = await call<{ params: Record<string, SyncParams>; minIntervalHours: number; gapSec: number; lastSyncAt: Record<string, number>; runs: SyncRun[] }>('cm.params');
    params.value = r.params;
    for (const [k, v] of Object.entries(r.params)) form[k] = { ...v };
    minIntervalHours.value = r.minIntervalHours;
    gapSec.value = r.gapSec;
    lastSyncAt.value = r.lastSyncAt;
    runs.value = r.runs.filter((x) => inScope(scope.value, x.platform));
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function saveParams(p: string): Promise<void> {
  try {
    const saved = await call<SyncParams>('cm.params.save', { platform: p, params: form[p] });
    form[p] = { ...saved };
    params.value = { ...params.value, [p]: saved };
    say(i18nT('{p0} 的读取设置已保存', { p0: platformName(p) }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}
function withUrlCount(p: string): number {
  const w = (b.value.works as Record<string, PlatformWorks>)[p];
  return w ? w.items.filter((x) => !!x.url).length : 0;
}
function lastSyncText(p: string): string {
  const at = lastSyncAt.value[p];
  return at ? i18nT('上次读取 {p0}', { p0: fmtTime(at) }) : i18nT('还没读过');
}

// ── 第 1 步：读取（F02 / F03） ──
const readResults = ref<Record<string, SyncOutcome & { error?: string }>>({});
async function readAll(): Promise<void> {
  if (busy.value) return;
  busy.value = 'read';
  readResults.value = {};
  say('');
  try {
    for (const p of readable.value) {
      try {
        const acc = accArg(p.platform, p.id);
        const r = await hub.runTask({ type: 'comments.read', title: i18nT('读取评论：{p0}', { p0: accountName(b.value, p.id) }), platform: p.platform, ...acc, estimateSec: 30 * (1 + (params.value[p.platform]?.recentWorks ?? 5)), page: 'comments' }, (t) => syncPlatform(p.platform, 'manual', t, acc));
        readResults.value = { ...readResults.value, [p.id]: r };
      } catch (e) {
        readResults.value = { ...readResults.value, [p.id]: { pages: 0, added: 0, dropped: 0, skipped: [], error: e instanceof TaskCancelled ? i18nT('已取消') : errorMessage(e) } };
        if (e instanceof TaskCancelled) break;
      }
    }
  } finally {
    busy.value = '';
    await Promise.all([hub.reload(), loadParams()]);
  }
}
const manualPlatform = ref('');
const manualTarget = ref('list');
// manualPlatform：账号 id（默认账号 = 平台 id）
const manualWorks = computed(() => {
  const w = (b.value.works as Record<string, PlatformWorks>)[manualPlatform.value];
  return w ? w.items.filter((x) => !!x.url).slice(0, 30) : [];
});
watch(readable, (list) => { if (!list.some((p) => p.id === manualPlatform.value)) manualPlatform.value = list[0]?.id || ''; }, { immediate: true });
watch(manualPlatform, () => { manualTarget.value = 'list'; });
const manualDef = () => readable.value.find((p) => p.id === manualPlatform.value)?.def;
async function openManual(): Promise<void> {
  const def = manualDef();
  if (!def) return;
  const url = manualTarget.value === 'list' ? def.urls.comments : manualWorks.value.find((w) => w.id === manualTarget.value)?.url;
  if (!url) return;
  try { await openForUser(def.browser, def.id, url, contextFor(manualPlatform.value)); } catch (e) { say(errorMessage(e), true); }
}
async function readManual(): Promise<void> {
  const def = manualDef();
  if (!def || busy.value) return;
  busy.value = 'current';
  const key = manualPlatform.value;
  try {
    const r = await hub.runTask({ type: 'comments.read', title: i18nT('读当前页评论：{p0}', { p0: accountName(b.value, key) }), platform: def.id, ...accArg(def.id, key), estimateSec: 30, page: 'comments' }, async (t) => {
      t.stage(i18nT('读取页面'));
      return readCurrentPage(def, manualTarget.value, key);
    });
    if (isSoft(r)) say(serverNotice(r.message, i18nT('这次没读到内容，请稍后再试')), true);
    else say(i18nT('新增 {p0} 条评论，丢弃 {p1} 条对不上原文的', { p0: r.added, p1: r.dropped }));
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

// ── 第 2 步：起草 ──
const personas = ref<PersonaPreset[]>([]);
const personaId = ref('');
const personaText = ref('');
const hint = ref('');
const draftLevel = ref<'all' | 'top' | 'reply' | 'unknown'>('all');
const pickedIds = ref<string[]>([]);
const newAll = computed(() => allComments.value.filter((c) => c.status === 'new'));
const newList = computed(() => newAll.value.filter((c) => draftLevel.value === 'all' || (c.level || 'unknown') === draftLevel.value));
const levelFilters = computed(() => [
  { id: 'all' as const, label: i18nT('全部'), n: newAll.value.length },
  { id: 'top' as const, label: i18nT('主评'), n: newAll.value.filter((c) => c.level === 'top').length },
  { id: 'reply' as const, label: i18nT('楼中楼'), n: newAll.value.filter((c) => c.level === 'reply').length },
  { id: 'unknown' as const, label: i18nT('未识别'), n: newAll.value.filter((c) => !c.level).length },
]);
const picked = computed(() => pickedIds.value.filter((id) => newList.value.some((c) => c.id === id)).slice(0, 20));
const allPicked = computed(() => newList.value.length > 0 && newList.value.slice(0, 20).every((c) => pickedIds.value.includes(c.id)));
function toggleAll(on: boolean): void { pickedIds.value = on ? newList.value.slice(0, 20).map((c) => c.id) : []; }
async function loadPersonas(): Promise<void> {
  try { personas.value = (await call<{ personas: PersonaPreset[] }>('rules.list')).personas; } catch { personas.value = []; }
}
async function draftPicked(): Promise<void> {
  if (!picked.value.length || busy.value) return;
  busy.value = 'draft';
  try {
    const r = await call<{ drafted: number; flagged: number }>('cm.draft', { ids: picked.value, personaId: personaId.value, personaText: personaText.value, hint: hint.value });
    pickedIds.value = [];
    say(r.flagged ? i18nT('起草了 {p0} 条，其中 {p1} 条没过草稿检查，请在下一步逐条看', { p0: r.drafted, p1: r.flagged }) : i18nT('起草了 {p0} 条，请在下一步确认', { p0: r.drafted }));
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}
async function runRules(): Promise<void> {
  if (busy.value) return;
  busy.value = 'rules';
  try {
    const r = await hub.runTask({ type: 'rules.run', title: i18nT('按规则起草评论回复'), estimateSec: 40, page: 'comments' }, async (t) => {
      t.stage(i18nT('匹配规则并起草（不发送）'));
      return call<{ matched: number; drafted: number; manual: number; skipped: number }>('rules.run', { source: 'comments', ...(scope.value !== 'all' ? { platform: scope.value } : {}) });
    });
    say(i18nT('规则命中 {p0} 条：起草 {p1} 条，交给你写 {p2} 条，跳过 {p3} 条（都未发送）', { p0: r.matched, p1: r.drafted, p2: r.manual, p3: r.skipped }));
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}
async function writeOwn(c: RichComment): Promise<void> {
  const text = await hub.prompt(i18nT('写给「{p0}」的回复（确认后由你在平台上发出）', { p0: c.author }), c.final || c.draft || '');
  if (text === null || !text.trim()) return;
  await approveText(c, text.trim());
}
async function skip(c: RichComment): Promise<void> {
  try { await call('cm.update', { id: c.id, status: 'skipped' }); await hub.reload(); } catch (e) { say(errorMessage(e), true); }
}

// ── 第 3 步：确认 ──
const draftedList = computed(() => allComments.value.filter((c) => c.status === 'drafted'));
const edits = reactive<Record<string, string>>({});
watch(draftedList, (list) => {
  for (const c of list) if (edits[c.id] === undefined) edits[c.id] = c.final ?? c.draft ?? '';
}, { immediate: true });
const confirmPicked = ref<string[]>([]);
const allDraftPicked = computed(() => draftedList.value.length > 0 && draftedList.value.every((c) => confirmPicked.value.includes(c.id)));
function toggleAllDrafts(on: boolean): void { confirmPicked.value = on ? draftedList.value.map((c) => c.id) : []; }
function issuesOf(c: RichComment): DraftIssue[] {
  return Array.isArray(c.draftIssues) ? c.draftIssues : [];
}
function originText(c: RichComment): string {
  if (c.ruleName) return i18nT('规则「{p0}」· {p1}', { p0: c.ruleName, p1: c.draftOrigin === 'template' ? i18nT('模板') : i18nT('AI 起草') });
  return c.draftOrigin === 'manual' ? i18nT('你写的') : i18nT('AI 起草');
}
async function approveText(c: RichComment, text: string, force = false): Promise<void> {
  try {
    const r = await call<{ ok: boolean; issues?: DraftIssue[] }>('cm.update', { id: c.id, status: 'approved', final: text, force });
    if (r.ok === false) {
      const go = await hub.confirm(i18nT('这条回复没过草稿检查：{p0}。仍要确认吗？', { p0: (r.issues || []).map(issueText).join(i18nT('、')) }), { danger: true });
      if (go) await approveText(c, text, true);
      return;
    }
    delete edits[c.id];
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function approve(c: RichComment): Promise<void> {
  const text = (edits[c.id] || '').trim();
  if (text) await approveText(c, text);
}
async function approveBatch(): Promise<void> {
  try {
    // 先把改过的文字存下来，再批量确认
    for (const id of confirmPicked.value) {
      const c = draftedList.value.find((x) => x.id === id);
      const text = (edits[id] || '').trim();
      if (c && text && text !== (c.final ?? c.draft ?? '')) await call('cm.update', { id, final: text });
    }
    const r = await call<{ approved: number; held: Array<{ id: string; issues: DraftIssue[] }> }>('cm.approveBatch', { ids: confirmPicked.value });
    confirmPicked.value = r.held.map((h) => h.id);
    say(r.held.length ? i18nT('确认了 {p0} 条；{p1} 条没过草稿检查，留着让你逐条看', { p0: r.approved, p1: r.held.length }) : i18nT('确认了 {p0} 条', { p0: r.approved }), r.held.length > 0);
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function rewrite(c: RichComment): Promise<void> {
  if (busy.value) return;
  busy.value = `rw:${c.id}`;
  try {
    const it = await call<RichComment>('cm.rewrite', { id: c.id, hint: hint.value, ...(personaId.value ? { personaId: personaId.value, personaText: personaText.value } : {}) });
    edits[c.id] = it.draft || '';
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}

// ── 第 4 步：你发出 ──
const approvedList = computed(() => allComments.value.filter((c) => c.status === 'approved'));
const recentSent = computed(() => allComments.value.filter((c) => c.status === 'sent').sort((x, y) => (y.sentAt || 0) - (x.sentAt || 0)).slice(0, 8));
async function goSend(c: RichComment): Promise<void> {
  const r = await prepareCommentSend(b.value, c);
  say(r.text, r.bad);
}
async function markSent(c: RichComment): Promise<void> {
  if (!(await hub.confirm(i18nT('确认你已经在平台上亲自发出了这条回复？')))) return;
  try { await call('cm.update', { id: c.id, status: 'sent' }); await hub.reload(); } catch (e) { say(errorMessage(e), true); }
}
async function unapprove(c: RichComment): Promise<void> {
  try {
    await call('cm.update', { id: c.id, status: 'new' });
    edits[c.id] = c.final || c.draft || '';
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

// ── 步骤条：每步独立状态，由数据推出 ──
const metas: StepMeta[] = [
  { key: 'read', title: i18nT('读取'), hint: i18nT('读你本账号的评论列表页与近期作品页，逐条核对原文') },
  { key: 'draft', title: i18nT('起草'), hint: i18nT('勾选评论让 AI 起草，或按规则起草；也可以自己写') },
  { key: 'confirm', title: i18nT('确认'), hint: i18nT('逐条看、改，确认要发的文字；没过草稿检查的会标出来') },
  { key: 'send', title: i18nT('你发出'), hint: i18nT('复制回复、打开那条评论，你在平台上亲自发出') },
];
const runtime = reactive<Record<string, StepRuntime>>({ read: { state: 'todo' }, draft: { state: 'todo' }, confirm: { state: 'todo' }, send: { state: 'todo' } });
const readError = computed(() => Object.values(readResults.value).find((r) => r.error)?.error || '');
const hasSent = computed(() => allComments.value.some((c) => c.status === 'sent'));
function setStep(k: string, patch: Partial<StepRuntime>): void {
  const keepStart = patch.state === 'running' && runtime[k].state === 'running' ? runtime[k].startedAt : undefined;
  Object.assign(runtime[k], { error: undefined, summary: undefined, ...patch }, keepStart ? { startedAt: keepStart } : {});
}
watch([busy, allComments, readResults, lastSyncAt], () => {
  const any = allComments.value.length > 0;
  const nNew = newAll.value.length;
  const nDraft = draftedList.value.length;
  const nApproved = approvedList.value.length;
  const synced = Object.keys(lastSyncAt.value).some((k) => inScope(scope.value, k));
  if (busy.value === 'read' || busy.value === 'current') setStep('read', { state: 'running', startedAt: Date.now() });
  else if (readError.value && !any) setStep('read', { state: 'failed', error: readError.value });
  else if (any || synced) setStep('read', { state: 'done', summary: i18nT('共 {p0} 条评论，{p1} 条待处理', { p0: allComments.value.length, p1: nNew + nDraft }) });
  else setStep('read', { state: 'todo' });
  if (busy.value === 'draft' || busy.value === 'rules') setStep('draft', { state: 'running', startedAt: Date.now() });
  else if (any && nNew === 0) setStep('draft', { state: 'done', summary: i18nT('没有待起草的新评论') });
  else setStep('draft', { state: 'todo' });
  if (any && nNew === 0 && nDraft === 0 && (nApproved > 0 || hasSent.value)) setStep('confirm', { state: 'done', summary: i18nT('草稿都处理完了') });
  else setStep('confirm', { state: 'todo' });
  if (any && nApproved === 0 && nDraft === 0 && hasSent.value) setStep('send', { state: 'done', summary: i18nT('确认过的回复都已发出') });
  else setStep('send', { state: 'todo' });
}, { immediate: true });
const currentKey = computed(() => {
  if (busy.value === 'read' || busy.value === 'current') return 'read';
  if (!allComments.value.length) return 'read';
  if (approvedList.value.length) return 'send';
  if (draftedList.value.length) return 'confirm';
  if (newAll.value.length) return 'draft';
  return 'read';
});

// ── F05 评论记录 ──
const f = reactive({ status: '', level: '', region: '', work: '', q: '' });
const regions = computed(() => [...new Set(allComments.value.map((c) => c.region).filter((x): x is string => !!x))].sort().slice(0, 100));
const workTitles = computed(() => [...new Set(allComments.value.map((c) => c.workTitle).filter((x): x is string => !!x))].slice(0, 100));
const records = computed(() => {
  const q = f.q.trim().toLowerCase();
  return allComments.value.filter((c) => {
    if (f.status === 'todo' ? c.status !== 'new' && c.status !== 'drafted' : f.status && c.status !== f.status) return false;
    if (f.level && (c.level || 'unknown') !== f.level) return false;
    if (f.region && c.region !== f.region) return false;
    if (f.work && c.workTitle !== f.work) return false;
    if (q && ![c.author, c.text, c.final || c.draft || ''].some((x) => x.toLowerCase().includes(q))) return false;
    return true;
  }).sort((x, y) => y.fetchedAt - x.fetchedAt);
});
const recNo = ref(0);
const recPages = computed(() => Math.max(1, Math.ceil(records.value.length / PAGE)));
const recPage = computed(() => records.value.slice(recNo.value * PAGE, (recNo.value + 1) * PAGE));
watch([() => JSON.stringify(f), scope], () => { recNo.value = 0; });
const recPicked = ref<string[]>([]);
const allRecPicked = computed(() => recPage.value.length > 0 && recPage.value.every((c) => recPicked.value.includes(c.id)));
function toggleAllRecords(on: boolean): void { recPicked.value = on ? recPage.value.map((c) => c.id) : []; }
async function deletePicked(): Promise<void> {
  if (!(await hub.confirm(i18nT('删除勾选的 {n} 条评论记录？只删本机记录，不影响平台。', { n: recPicked.value.length }), { danger: true }))) return;
  try {
    const r = await call<{ removed: number }>('cm.delete', { ids: recPicked.value });
    recPicked.value = [];
    say(i18nT('删除了 {n} 条（已确认待你发出的不删）', { n: r.removed }));
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
const cleanStatus = ref<CommentStatus>('sent');
async function cleanByStatus(): Promise<void> {
  const label = commentStatusLabel(cleanStatus.value);
  if (!(await hub.confirm(i18nT('清理所有「{p0}」的评论记录？只删本机记录。', { p0: label }), { danger: true }))) return;
  try {
    const r = await call<{ removed: number }>('cm.delete', { status: cleanStatus.value, ...(scope.value !== 'all' ? { platform: scope.value } : {}) });
    say(i18nT('清理了 {n} 条', { n: r.removed }));
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function exportRecords(): Promise<void> {
  try {
    const r = await call<{ file: string; rows: number }>('cm.export', { pick: true, filter: { ids: records.value.map((c) => c.id), ...(scope.value !== 'all' ? { platform: scope.value } : {}) } });
    if (r.file) say(i18nT('已导出 {n} 条：{p0}', { n: r.rows, p0: r.file }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}
async function clearTombstones(): Promise<void> {
  try {
    const r = await call<{ cleared: number }>('cm.tombstones.clear');
    say(i18nT('已恢复：{n} 条删过的评论下次读到时会重新出现', { n: r.cleared }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

const tabs = computed(() => [
  { id: 'flow' as Tab, label: i18nT('回复流程'), n: newAll.value.length + draftedList.value.length + approvedList.value.length },
  { id: 'records' as Tab, label: i18nT('评论记录'), n: allComments.value.length },
  { id: 'settings' as Tab, label: i18nT('读取设置') },
]);

// 从「本账号作品」点「评论」带过来：只看那条作品的评论记录
watch(() => hub.query.value?.title, (title) => {
  if (title) { tab.value = 'records'; f.work = String(title); }
}, { immediate: true });
watch(scope, () => { void loadParams(); });
onMounted(() => { void loadParams(); void loadPersonas(); });
</script>

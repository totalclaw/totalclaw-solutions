<template>
  <section class="ch-page" data-test="ch-accounts">
    <Teleport defer to="#ch-page-actions">
      <button type="button" class="ch-btn sm" :disabled="!!batchRun" data-test="ch-check-all" @click="batchCheck(visible.map((a) => a.id), true)">
        <i :class="batchRun ? 'ri-loader-4-line spin' : 'ri-shield-check-line'"></i>{{ $t('逐个检测并刷新资料') }}
      </button>
      <button v-if="invalidList.length" type="button" class="ch-btn sm pri" data-test="ch-relogin" @click="startRelogin"><i class="ri-login-circle-line"></i>{{ $t('逐个补登（{n}）', { n: invalidList.length }) }}</button>
    </Teleport>

    <p class="ch-note">
      <i class="ri-shield-user-line"></i>
      <span>{{ $t('登录由你本人在浏览器里完成（扫码 / 密码 / 验证码），工作台不保存账号密码。每个平台的第一个账号用 TotalClaw 账号的默认浏览器分区；同一平台再加的账号各用一个独立浏览器档案（Cookie 与登录互相隔离，只是普通的会话隔离，不改指纹、不换代理）。YouTube 因 Google 限制在外部 Chrome 里登录，只支持一个账号。') }}</span>
    </p>
    <p v-if="multiChecked && !multiOk" class="ch-note warn" data-test="ch-multi-unsupported">
      <i class="ri-information-line"></i><span>{{ multiAccountNote() }}</span>
    </p>

    <nav class="ch-tabs" role="tablist">
      <button v-for="t in tabs" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :data-tab="t.id" @click="tab = t.id">{{ t.label }}<small v-if="t.n !== undefined">{{ t.n }}</small></button>
    </nav>

    <!-- A08 连续补登向导 -->
    <div v-if="relogin" class="ch-card ch-relogin" data-test="ch-relogin-wizard">
      <h3><i class="ri-login-circle-line"></i>{{ $t('逐个补登失效账号') }}<small>{{ $t('第 {a} / {b} 个', { a: relogin.index + 1, b: relogin.list.length }) }}</small></h3>
      <div class="ch-steps-inline">
        <em v-for="(id, i) in relogin.list" :key="id" :class="relogin.done.includes(id) ? 'done' : i === relogin.index ? 'running' : ''">{{ nameOf(id) }}</em>
      </div>
      <p class="ch-muted">{{ $t('已在浏览器打开 {p0} 的登录页：请你本人扫码或输入验证码完成登录，然后点「检测并下一个」。', { p0: nameOf(relogin.list[relogin.index]) }) }}</p>
      <div class="ch-row">
        <button type="button" class="ch-btn sm" @click="openLogin(accOf(relogin.list[relogin.index]))"><i class="ri-external-link-line"></i>{{ $t('重新打开登录页') }}</button>
        <button type="button" class="ch-btn sm pri" :disabled="busy === relogin.list[relogin.index]" @click="reloginNext(true)"><i class="ri-shield-check-line"></i>{{ $t('检测并下一个') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="reloginNext(false)">{{ $t('跳过这个') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="relogin = null">{{ $t('结束') }}</button>
      </div>
    </div>

    <!-- 账号矩阵 -->
    <template v-if="tab === 'matrix'">
      <div class="ch-row ch-toolbar">
        <input v-model="q" class="ch-in search" :placeholder="$t('搜索平台、备注、标签、昵称')" />
        <div class="ch-seg">
          <button v-for="f in statusFilters" :key="f.id" type="button" :class="{ on: statusFilter === f.id }" :data-filter="f.id" @click="statusFilter = f.id">{{ f.label }}<small>{{ f.n }}</small></button>
        </div>
        <select v-model="groupFilter" class="ch-in narrow" :aria-label="$t('人设组')">
          <option value="">{{ $t('全部人设组') }}</option>
          <option value="-">{{ $t('未分组') }}</option>
          <option v-for="g in b.groups" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
        <select v-model="sortKey" class="ch-in narrow" :aria-label="$t('排序')">
          <option value="pinned">{{ $t('置顶优先') }}</option>
          <option value="status">{{ $t('按登录状态') }}</option>
          <option value="followers">{{ $t('按粉丝数') }}</option>
          <option value="checked">{{ $t('按最近检测') }}</option>
        </select>
        <div class="ch-seg">
          <button type="button" :class="{ on: view === 'cards' }" :title="$t('分组卡片')" @click="view = 'cards'"><i class="ri-layout-grid-line"></i></button>
          <button type="button" :class="{ on: view === 'table' }" :title="$t('运维总表')" data-test="ch-view-table" @click="view = 'table'"><i class="ri-table-line"></i></button>
        </div>
      </div>

      <!-- A10 添加同平台的另一个账号 -->
      <div class="ch-row ch-addbar" data-test="ch-add-account">
        <i class="ri-user-add-line"></i>
        <span>{{ $t('同一平台再登录一个账号：') }}</span>
        <select v-model="addPlatform" class="ch-in narrow" :aria-label="$t('平台')" data-test="ch-add-platform">
          <option v-for="p in addablePlatforms" :key="p.id" :value="p.id">{{ platformName(p.id) }}</option>
        </select>
        <button type="button" class="ch-btn sm pri" :disabled="!addPlatform || !!busy || !multiOk" data-test="ch-add-account-btn" :title="multiOk ? '' : multiAccountNote()" @click="addAccount(addPlatform)">
          <i class="ri-add-line"></i>{{ $t('添加账号') }}
        </button>
        <small class="ch-muted">{{ $t('新账号用自己的独立浏览器档案，登录后和这个平台的其它账号互不影响。') }}</small>
      </div>

      <!-- A15 批量操作 -->
      <div v-if="selected.length" class="ch-batchbar" data-test="ch-batchbar">
        <strong>{{ $t('已选 {n} 个', { n: selected.length }) }}</strong>
        <select v-model="batchGroup" class="ch-in narrow">
          <option value="">{{ $t('划到人设组…') }}</option>
          <option value="-">{{ $t('移出分组') }}</option>
          <option v-for="g in b.groups" :key="g.id" :value="g.id">{{ g.name }}</option>
        </select>
        <button type="button" class="ch-btn sm" :disabled="!batchGroup" @click="applyBatch({ groupId: batchGroup === '-' ? '' : batchGroup })">{{ $t('划组') }}</button>
        <input v-model="batchTags" class="ch-in narrow" :placeholder="$t('标签，逗号分隔')" />
        <button type="button" class="ch-btn sm" :disabled="!batchTags.trim()" @click="applyBatch({ addTags: batchTags })">{{ $t('加标签') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!batchTags.trim()" @click="applyBatch({ removeTags: batchTags })">{{ $t('去标签') }}</button>
        <button type="button" class="ch-btn sm" @click="applyBatch({ pinned: true })"><i class="ri-pushpin-line"></i>{{ $t('置顶') }}</button>
        <button type="button" class="ch-btn sm" :disabled="!!batchRun" @click="batchCheck(selected, true)"><i class="ri-shield-check-line"></i>{{ $t('检测并刷新资料') }}</button>
        <button type="button" class="ch-btn sm danger" @click="removeMany(selected)"><i class="ri-delete-bin-line"></i>{{ $t('删除账号记录') }}</button>
        <button type="button" class="ch-btn sm ghost" @click="selected = []">{{ $t('取消选择') }}</button>
      </div>

      <p v-if="batchRun" class="ch-msg" role="status"><i class="ri-loader-4-line spin"></i> {{ batchRun }}</p>

      <template v-if="view === 'cards'">
        <div v-for="g in grouped" :key="g.id" class="ch-sub">
          <h4 class="ch-ghead"><span class="ch-gdot" :style="{ background: g.color }"></span>{{ g.name }}<small v-if="g.purpose">{{ g.purpose }}</small><small>{{ g.items.length }}</small></h4>
          <div class="ch-grid">
            <article
              v-for="a in g.items"
              :key="a.id"
              class="ch-pcard"
              :class="[`is-${statusOf(a.id)}`, { sel: selected.includes(a.id), extra: isExtra(a) }]"
              :data-platform="a.platform"
              :data-account="a.id"
              :data-status="statusOf(a.id)"
            >
              <header>
                <input v-model="selected" type="checkbox" :value="a.id" :aria-label="$t('选择')" />
                <span class="ch-mark" :style="{ background: defOf(a).color }">{{ defOf(a).mark }}</span>
                <strong class="ellipsis">{{ platformName(a.platform) }}<small v-if="cardLabel(a)"> · {{ cardLabel(a) }}</small></strong>
                <button type="button" class="ch-icon" :class="{ on: meta(a.id).pinned }" :title="meta(a.id).pinned ? $t('取消置顶') : $t('置顶')" @click="setMeta(a.id, { pinned: !meta(a.id).pinned })"><i :class="meta(a.id).pinned ? 'ri-pushpin-fill' : 'ri-pushpin-line'"></i></button>
                <em class="ch-chip" :class="riskOf(a.id) ? 'warn' : statusOf(a.id)">{{ riskOf(a.id) || accountStatusLabel(statusOf(a.id)) }}</em>
              </header>
              <p v-if="isExtra(a)" class="ch-pnote ch-profchip" :title="$t('这个账号的 Cookie、登录状态只在它自己的浏览器档案里，和同平台其它账号互不影响')">
                <i class="ri-fingerprint-line"></i>{{ $t('独立浏览器档案') }}
                <span v-if="multiChecked && !multiOk" class="ch-chip warn">{{ $t('需要 App {p0}+', { p0: MULTI_ACCOUNT_MIN_APP }) }}</span>
              </p>
              <div v-if="profileOf(a.id)" class="ch-profile">
                <strong>{{ profileOf(a.id)!.nickname || '—' }}</strong>
                <span>{{ $t('粉丝') }} <b>{{ fmtNum(profileOf(a.id)!.metrics.followers) }}</b></span>
                <span>{{ $t('获赞') }} <b>{{ fmtNum(profileOf(a.id)!.metrics.likesTotal) }}</b></span>
                <span>{{ $t('作品') }} <b>{{ fmtNum(profileOf(a.id)!.metrics.worksCount) }}</b></span>
                <small v-if="profileOf(a.id)!.unverified.length" class="warn" :title="$t('页面上找不到这些数字，没有采用')">{{ $t('{n} 项未核实', { n: profileOf(a.id)!.unverified.length }) }}</small>
              </div>
              <p class="ch-pnote">
                {{ accRec(a.id)?.note || (defOf(a).browser === 'external' ? $t('在外部 Chrome 里登录') : $t('在右侧内置浏览器里登录')) }}
                <small v-if="accRec(a.id)?.checkedAt">· {{ fmtTime(accRec(a.id)?.checkedAt) }}</small>
              </p>
              <p v-if="meta(a.id).remark" class="ch-pnote ch-remark"><i class="ri-sticky-note-line"></i> {{ meta(a.id).remark }}</p>
              <!-- A03 小红书 / 海外小红书 主站登录 -->
              <p v-if="defOf(a).urls.main" class="ch-pnote">
                <span class="ch-chip" :class="accRec(a.id)?.mainStatus || ''">{{ $t('{p0}：{p1}', { p0: $t('主站'), p1: accountStatusLabel(accRec(a.id)?.mainStatus) }) }}</span>
                <button type="button" class="ch-btn xs" :disabled="busy === `${a.id}:main` || blockedExtra(a)" :data-test="`ch-main-${a.id}`" @click="checkMain(a)">{{ $t('检测主站登录') }}</button>
                <small v-if="accRec(a.id)?.mainNote">{{ accRec(a.id)?.mainNote }}</small>
              </p>
              <p v-if="cardError[a.id]" class="ch-pnote ch-perr" role="alert" :data-test="`ch-error-${a.id}`"><i class="ri-error-warning-line"></i> {{ cardError[a.id] }}</p>
              <div class="ch-tagrow">
                <span v-if="groupOf(a.id)" class="ch-chip" :style="{ background: `${groupOf(a.id)!.color}22`, color: groupOf(a.id)!.color }">{{ groupOf(a.id)!.name }}</span>
                <span v-for="t in meta(a.id).tags || []" :key="t" class="ch-chip">#{{ t }}</span>
                <button type="button" class="ch-btn xs ghost" :data-test="`ch-meta-${a.id}`" @click="editMeta(a.id)"><i class="ri-edit-line"></i>{{ $t('备注 / 标签') }}</button>
              </div>
              <div v-if="defOf(a).worksOnProfile" class="ch-row">
                <input v-model="profiles[a.id]" class="ch-in grow" :placeholder="$t('你自己的主页链接（读本账号作品只认它）')" :data-test="`ch-profile-${a.id}`" />
                <button type="button" class="ch-btn sm" :disabled="!(profiles[a.id] || '').trim()" @click="saveProfile(a)">{{ $t('保存') }}</button>
              </div>
              <footer>
                <button type="button" class="ch-btn sm" :disabled="blockedExtra(a)" :data-test="`ch-login-${a.id}`" @click="openLogin(a)"><i class="ri-login-box-line"></i>{{ $t('打开登录页') }}</button>
                <button type="button" class="ch-btn sm pri" :disabled="busy === a.id || blockedExtra(a)" :data-test="`ch-check-${a.id}`" @click="check(a)">
                  <i :class="busy === a.id ? 'ri-loader-4-line spin' : 'ri-shield-check-line'"></i>{{ $t('检测登录态') }}
                </button>
                <button type="button" class="ch-btn sm" :disabled="busy === `${a.id}:profile` || statusOf(a.id) !== 'logged_in' || blockedExtra(a)" :data-test="`ch-refresh-${a.id}`" @click="refreshProfile(a)"><i class="ri-user-shared-line"></i>{{ $t('刷新资料') }}</button>
                <button type="button" class="ch-btn sm ghost" :disabled="blockedExtra(a)" :title="$t('打开这个账号的浏览器页面，你可以在里面手动操作')" @click="openAccountBrowser(a)"><i class="ri-window-line"></i>{{ $t('打开账号浏览器') }}</button>
                <button v-if="statusOf(a.id) !== 'logged_in'" type="button" class="ch-btn sm ghost" :data-test="`ch-confirm-${a.id}`" @click="confirmLogin(a, 'logged_in')">{{ $t('我已登录') }}</button>
                <button v-else type="button" class="ch-btn sm ghost" @click="confirmLogin(a, 'logged_out')">{{ $t('标记未登录') }}</button>
                <button v-if="accRec(a.id)" type="button" class="ch-btn sm ghost danger" :data-test="`ch-remove-${a.id}`" @click="removeOne(a.id)"><i class="ri-delete-bin-line"></i>{{ $t('删除账号') }}</button>
              </footer>
            </article>
          </div>
        </div>
        <p v-if="!filtered.length" class="ch-empty">{{ $t('没有符合筛选条件的账号') }}</p>
      </template>

      <!-- A13 密集运维总表 -->
      <div v-else class="ch-table-wrap" data-test="ch-ops-table">
        <table class="ch-table compact">
          <thead>
            <tr>
              <th><input type="checkbox" :checked="selected.length === filtered.length && filtered.length > 0" @change="selected = ($event.target as HTMLInputElement).checked ? filtered.map((a) => a.id) : []" /></th>
              <th>{{ $t('平台') }}</th><th>{{ $t('备注') }}</th><th>{{ $t('人设组') }}</th><th>{{ $t('标签') }}</th><th>{{ $t('登录') }}</th><th>{{ $t('主站') }}</th>
              <th>{{ $t('昵称') }}</th><th>{{ $t('粉丝') }}</th><th>{{ $t('7 天净增') }}</th><th>{{ $t('风控') }}</th><th>{{ $t('最近检测') }}</th><th></th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="a in sorted" :key="a.id" :data-platform="a.platform" :data-account="a.id">
              <td><input v-model="selected" type="checkbox" :value="a.id" /></td>
              <td><span class="ch-mark sm" :style="{ background: defOf(a).color }">{{ defOf(a).mark }}</span> {{ platformName(a.platform) }}<i v-if="meta(a.id).pinned" class="ri-pushpin-fill pin"></i><i v-if="isExtra(a)" class="ri-fingerprint-line pin" :title="$t('独立浏览器档案')"></i></td>
              <td>{{ cardLabel(a) || '—' }}</td>
              <td>{{ groupOf(a.id)?.name || '—' }}</td>
              <td>{{ (meta(a.id).tags || []).join($t('、')) || '—' }}</td>
              <td><span class="ch-chip" :class="statusOf(a.id)">{{ accountStatusLabel(statusOf(a.id)) }}</span></td>
              <td>{{ defOf(a).urls.main ? accountStatusLabel(accRec(a.id)?.mainStatus) : '—' }}</td>
              <td>{{ profileOf(a.id)?.nickname || '—' }}</td>
              <td>{{ fmtNum(profileOf(a.id)?.metrics.followers) }}</td>
              <td>{{ delta(a.id) }}</td>
              <td>{{ riskOf(a.id) || '—' }}</td>
              <td>{{ fmtTime(accRec(a.id)?.checkedAt) }}</td>
              <td class="ops">
                <button type="button" class="ch-btn xs" :disabled="busy === a.id || blockedExtra(a)" @click="check(a)">{{ $t('检测') }}</button>
                <button type="button" class="ch-btn xs" :disabled="statusOf(a.id) !== 'logged_in' || blockedExtra(a)" @click="refreshProfile(a)">{{ $t('资料') }}</button>
                <button type="button" class="ch-btn xs ghost" :disabled="blockedExtra(a)" @click="openLogin(a)">{{ $t('登录') }}</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="message" class="ch-msg" :class="{ bad: messageBad }" role="status" data-test="ch-accounts-msg">{{ message }}</p>
    </template>

    <!-- A11 人设组 -->
    <div v-else-if="tab === 'groups'" class="ch-cols">
      <div class="ch-card">
        <h3><i class="ri-team-line"></i>{{ editingGroup.id ? $t('编辑人设组') : $t('新建人设组') }}</h3>
        <div class="ch-form">
          <label class="ch-field"><span>{{ $t('组名') }}</span><input v-model="editingGroup.name" class="ch-in" :placeholder="$t('如「露营博主」')" data-test="ch-group-name" /></label>
          <label class="ch-field"><span>{{ $t('用途') }}</span><input v-model="editingGroup.purpose" class="ch-in" :placeholder="$t('如「同一人设的抖音 + 小红书 + B 站号」')" /></label>
          <label class="ch-field"><span>{{ $t('色标') }}</span><input v-model="editingGroup.color" type="color" class="ch-color" /></label>
          <div class="ch-row">
            <button type="button" class="ch-btn pri" :disabled="!editingGroup.name.trim()" data-test="ch-group-save" @click="saveGroup">{{ $t('保存') }}</button>
            <button v-if="editingGroup.id" type="button" class="ch-btn ghost" @click="resetGroup">{{ $t('取消') }}</button>
          </div>
        </div>
        <p class="ch-muted">{{ $t('把同一人设的多平台账号归一组（同一平台的几个账号可以分到不同的组），概览、筛选、批量操作都能按组来。分配代理、切换内核这类功能不提供。') }}</p>
      </div>
      <div class="ch-card">
        <h3><i class="ri-list-unordered"></i>{{ $t('已有人设组') }}<small>{{ b.groups.length }}</small></h3>
        <ul class="ch-list">
          <li v-for="g in b.groups" :key="g.id">
            <span class="ch-gdot" :style="{ background: g.color }"></span>
            <strong>{{ g.name }}</strong>
            <span class="grow ellipsis ch-muted">{{ g.purpose || '' }}</span>
            <span class="ch-chip">{{ $t('{n} 个账号', { n: countInGroup(g.id) }) }}</span>
            <button type="button" class="ch-btn xs" @click="editGroup(g)">{{ $t('编辑') }}</button>
            <button type="button" class="ch-btn xs ghost" @click="removeGroup(g.id, g.name)">{{ $t('删除') }}</button>
          </li>
        </ul>
        <p v-if="!b.groups.length" class="ch-empty">{{ $t('还没有人设组') }}</p>
      </div>
    </div>

    <!-- A14 浏览器运行墙 -->
    <div v-else-if="tab === 'browsers'" class="ch-card" data-test="ch-browser-wall">
      <h3>
        <i class="ri-window-2-line"></i>{{ $t('本工作台打开的平台页面') }}<small>{{ openTabs.length }}</small>
        <span class="grow"></span>
        <button type="button" class="ch-btn sm" @click="refreshTabs"><i class="ri-refresh-line"></i>{{ $t('刷新') }}</button>
        <button type="button" class="ch-btn sm danger" :disabled="!openTabs.length" @click="closeAllTabs"><i class="ri-close-circle-line"></i>{{ $t('一键全关') }}</button>
      </h3>
      <ul class="ch-list">
        <li v-for="t in openTabs" :key="t.id">
          <span class="ch-chip">{{ tabPlatform(t.contextId) }}</span>
          <strong class="grow ellipsis">{{ t.title || t.url }}</strong>
          <small class="ellipsis url">{{ t.url }}</small>
          <i v-if="t.loading" class="ri-loader-4-line spin"></i>
          <button type="button" class="ch-btn xs" @click="activateTab(t.id)">{{ $t('切到这个页面') }}</button>
          <button type="button" class="ch-btn xs ghost" @click="closeTab(t.id)">{{ $t('关闭') }}</button>
        </li>
      </ul>
      <p v-if="!openTabs.length" class="ch-empty">{{ $t('现在没有打开的平台页面') }}</p>
      <p class="ch-muted">{{ $t('YouTube 在外部 Chrome 里，请直接在那个窗口里关闭。') }}</p>
      <!-- A20 孤儿档案回收 -->
      <div v-if="orphans.length" class="ch-sub" data-test="ch-orphan-profiles">
        <h4 class="ch-ghead"><i class="ri-delete-bin-6-line"></i>{{ $t('没有账号在用的浏览器档案') }}<small>{{ orphans.length }}</small></h4>
        <p class="ch-muted">{{ $t('这些是本工作台以前给账号建的独立浏览器档案，账号已经删除了，档案（含登录状态）还留在这台电脑上。清理后无法恢复。') }}</p>
        <div class="ch-row">
          <span v-for="o in orphans" :key="o" class="ch-chip">{{ o }}</span>
          <button type="button" class="ch-btn sm danger" @click="clearOrphans"><i class="ri-delete-bin-line"></i>{{ $t('全部清理') }}</button>
        </div>
      </div>
    </div>

    <!-- A23 账号级操作日志 -->
    <div v-else-if="tab === 'log'" class="ch-card" data-test="ch-account-log">
      <h3><i class="ri-history-line"></i>{{ $t('账号操作日志') }}<small>{{ hub.platform.value === 'all' ? $t('全部平台') : platformName(hub.platform.value) }}</small></h3>
      <div class="ch-row">
        <select v-model="logKind" class="ch-in narrow">
          <option value="">{{ $t('全部动作') }}</option>
          <option v-for="k in logKinds" :key="k" :value="k">{{ auditKindLabel(k) }}</option>
        </select>
      </div>
      <div class="ch-table-wrap">
        <table class="ch-table compact">
          <thead><tr><th>{{ $t('时间') }}</th><th>{{ $t('平台') }}</th><th>{{ $t('动作') }}</th><th>{{ $t('结果') }}</th><th>{{ $t('通道') }}</th><th>{{ $t('风险信号') }}</th></tr></thead>
          <tbody>
            <tr v-for="(a, i) in accountLog" :key="i">
              <td>{{ fmtTime(a.at) }}</td>
              <td>{{ a.platform ? accountName(b, a.accountId || a.platform) : '—' }}</td>
              <td>{{ auditKindLabel(a.kind) }}</td>
              <td class="title">{{ a.result }}</td>
              <td>{{ a.channel }}</td>
              <td><span v-if="a.risk" class="ch-chip failed">{{ a.risk }}</span></td>
            </tr>
          </tbody>
        </table>
      </div>
      <p v-if="!accountLog.length" class="ch-empty">{{ $t('还没有记录') }}</p>
    </div>

    <!-- Z04 平台能力一览 -->
    <div v-else class="ch-table-wrap" data-test="ch-capabilities">
      <table class="ch-table">
        <thead><tr><th>{{ $t('平台') }}</th><th>{{ $t('登录在') }}</th><th>{{ $t('本账号作品') }}</th><th>{{ $t('发布路线') }}</th><th>{{ $t('关键词采集') }}</th><th>{{ $t('主页监控') }}</th><th>{{ $t('作品保存') }}</th><th>{{ $t('多个账号') }}</th></tr></thead>
        <tbody>
          <tr v-for="p in visiblePlatforms" :key="p.id">
            <td><span class="ch-mark sm" :style="{ background: p.color }">{{ p.mark }}</span> {{ platformName(p.id) }}</td>
            <td>{{ p.browser === 'external' ? $t('外部 Chrome') : $t('内置浏览器') }}</td>
            <td>{{ p.worksOnProfile ? $t('读你填写的本人主页') : $t('读创作者后台') }}</td>
            <td>{{ routeLabel(p.publish) }}</td>
            <td>{{ p.monitor.keyword ? '✓' : '—' }}</td>
            <td>{{ p.monitor.profile ? '✓' : '—' }}</td>
            <td>{{ p.download === 'direct' ? $t('可保存本账号作品') : $t('下载请用平台后台自带功能') }}</td>
            <td>{{ p.browser === 'external' ? $t('只支持一个') : $t('每个账号一个独立浏览器档案') }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup lang="ts">
/**
 * 平台账号（A03 A05 A08–A15 A18–A21 A23，Z04）。
 * 登录由用户本人完成；只按页面可见内容判断登录态、读资料，数字回原文核对。批量动作一次一个账号、不并发。
 *
 * 同一平台多个账号（A10 / A20 / U08）：每张卡片是一个账号。每个平台的默认账号（id = 平台 id，旧版本迁移来的那个）
 * 用默认浏览器分区；「添加账号」给新账号一个独立浏览器档案，它的登录页、检测、读资料都开在自己的档案里。
 * 删除后加的账号时一并清掉它的档案（= 在本机退出这个账号）。宿主不支持独立档案时不让加，已加的也打不开（不串号）。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { t as i18nT } from '../../../i18n';
import type { CreatorPlatformDef, CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { AccountMeta, CreatorAccount, PersonaGroup } from '../../../../shared/creatorHub/types';
import { MULTI_ACCOUNT_MIN_APP, isDefaultAccountId } from '../../../../shared/creatorHub/accounts';
import { followerDelta } from '../../../../shared/creatorHub/stats';
import { inScope, useHub } from '../console/hubContext';
import { accountName, accountStatusLabel, errorMessage, fmtNum, fmtTime, hub as call, platformAccounts, platformName, routeLabel } from '../shared';
import { accountIdInContext, contextFor, multiAccountNote, openForUser, profilesSupported } from '../pageIo';
import { checkLoginOnce, checkMainLoginOnce, readProfileOnce } from '../accountRunner';
import { auditKindLabel } from '../console/auditLabels';

const hub = useHub();
const b = computed(() => hub.boot.value!);

type Tab = 'matrix' | 'groups' | 'browsers' | 'log' | 'caps';
const tab = ref<Tab>('matrix');
const view = ref<'cards' | 'table'>('cards');
const q = ref('');
const statusFilter = ref<'all' | 'logged_in' | 'logged_out' | 'unknown' | 'risk'>('all');
const groupFilter = ref('');
const sortKey = ref<'pinned' | 'status' | 'followers' | 'checked'>('pinned');
/** 勾选的账号 id（默认账号的 id 就是平台 id） */
const selected = ref<string[]>([]);
const batchGroup = ref('');
const batchTags = ref('');
const busy = ref('');
const batchRun = ref('');
const message = ref('');
const messageBad = ref(false);
const cardError = reactive<Record<string, string>>({});
const profiles = reactive<Record<string, string>>({});

// ── 宿主是否支持同平台多账号（独立浏览器档案） ──
const multiOk = ref(false);
const multiChecked = ref(false);
onMounted(async () => {
  multiOk.value = await profilesSupported();
  multiChecked.value = true;
});

/** 界面里的账号一律带 id（默认账号的 id = 平台 id） */
type Acc = CreatorAccount & { id: string };
/** 视角内的账号卡：每个平台的默认账号（没记录也给一张，和旧版本一样）+ 后加的账号 */
const visiblePlatforms = computed(() => b.value.platforms.filter((p) => inScope(hub.platform.value, p.id)));
const visible = computed<Acc[]>(() => visiblePlatforms.value.flatMap((p) => platformAccounts(b.value, p.id)).map((a) => ({ ...a, id: a.id || a.platform })));

watch(() => b.value.accounts, () => {
  for (const a of visible.value) if (defOf(a).worksOnProfile && profiles[a.id] === undefined) profiles[a.id] = b.value.accounts[a.id]?.profileUrl || '';
}, { immediate: true });

// 函数声明（会提升）：上面的 immediate watcher 首次运行就要用它，写成 const 箭头函数会撞「初始化前访问」
function defOf(a: Pick<CreatorAccount, 'platform'>): CreatorPlatformDef { return b.value.platforms.find((p) => p.id === a.platform)!; }
const accRec = (id: string): CreatorAccount | undefined => b.value.accounts[id];
const accOf = (id: string): Acc => visible.value.find((a) => a.id === id) || { ...(b.value.accounts[id] || { platform: id as CreatorPlatformId, status: 'unknown' as const }), id };
const isExtra = (a: Pick<CreatorAccount, 'id'>) => !isDefaultAccountId(a.id);
/** 后加的账号在不支持独立档案的 App 上：打不开它的页面（免得和默认账号共用一个登录） */
const blockedExtra = (a: Pick<CreatorAccount, 'id'>) => isExtra(a) && multiChecked.value && !multiOk.value;
const statusOf = (id: string) => b.value.accounts[id]?.status || 'unknown';
const meta = (id: string): AccountMeta => b.value.accountMeta[id] || {};
const groupOf = (id: string): PersonaGroup | undefined => b.value.groups.find((g) => g.id === meta(id).groupId);
const profileOf = (id: string) => b.value.profiles[id];
const nameOf = (id: string) => accountName(b.value, id);
/** 卡片标题后面的称呼：同平台只有一个账号时只显示备注（和旧版本一样），多个账号时总带上区分 */
const cardLabel = (a: Acc) => (platformAccounts(b.value, a.platform).length > 1 ? accountName(b.value, a.id, { withPlatform: false }) : meta(a.id).alias || '');
function riskOf(id: string): string {
  const r = b.value.risk[id];
  if (!r || r.level <= 0) return '';
  return r.needsManual ? i18nT('风控：等你解除') : i18nT('风控冷却中');
}
function delta(id: string): string {
  const d = followerDelta(b.value.followerSnapshots, id, 7, Date.now());
  return d === null ? '—' : d > 0 ? `+${fmtNum(d)}` : d < 0 ? `-${fmtNum(-d)}` : '0';
}

const tabs = computed(() => [
  { id: 'matrix' as Tab, label: i18nT('账号矩阵'), n: visible.value.length },
  { id: 'groups' as Tab, label: i18nT('人设组'), n: b.value.groups.length },
  { id: 'browsers' as Tab, label: i18nT('打开的页面'), n: openTabs.value.length || undefined },
  { id: 'log' as Tab, label: i18nT('操作日志') },
  { id: 'caps' as Tab, label: i18nT('平台能力') },
]);

const statusFilters = computed(() => {
  const list = visible.value;
  return [
    { id: 'all' as const, label: i18nT('全部'), n: list.length },
    { id: 'logged_in' as const, label: i18nT('已登录'), n: list.filter((a) => statusOf(a.id) === 'logged_in').length },
    { id: 'logged_out' as const, label: i18nT('未登录'), n: list.filter((a) => statusOf(a.id) === 'logged_out').length },
    { id: 'unknown' as const, label: i18nT('未检测'), n: list.filter((a) => statusOf(a.id) === 'unknown').length },
    { id: 'risk' as const, label: i18nT('风控中'), n: list.filter((a) => riskOf(a.id)).length },
  ];
});

const filtered = computed(() => {
  const needle = q.value.trim().toLowerCase();
  return visible.value.filter((a) => {
    const id = a.id;
    if (statusFilter.value === 'risk' ? !riskOf(id) : statusFilter.value !== 'all' && statusOf(id) !== statusFilter.value) return false;
    if (groupFilter.value === '-' ? !!meta(id).groupId : groupFilter.value && meta(id).groupId !== groupFilter.value) return false;
    if (!needle) return true;
    const hay = [platformName(a.platform), a.platform, id, meta(id).alias, meta(id).remark, ...(meta(id).tags || []), profileOf(id)?.nickname, groupOf(id)?.name].join(' ').toLowerCase();
    return hay.includes(needle);
  });
});

const STATUS_RANK: Record<string, number> = { logged_out: 0, unknown: 1, logged_in: 2 };
const sorted = computed(() => [...filtered.value].sort((x, y) => {
  switch (sortKey.value) {
    case 'status': return (STATUS_RANK[statusOf(x.id)] ?? 1) - (STATUS_RANK[statusOf(y.id)] ?? 1);
    case 'followers': return (profileOf(y.id)?.metrics.followers ?? -1) - (profileOf(x.id)?.metrics.followers ?? -1);
    case 'checked': return (accRec(y.id)?.checkedAt || 0) - (accRec(x.id)?.checkedAt || 0);
    default: return Number(!!meta(y.id).pinned) - Number(!!meta(x.id).pinned);
  }
}));

const grouped = computed(() => {
  const out: Array<{ id: string; name: string; color: string; purpose?: string; items: Acc[] }> = [];
  for (const g of b.value.groups) {
    const items = sorted.value.filter((a) => meta(a.id).groupId === g.id);
    if (items.length) out.push({ id: g.id, name: g.name, color: g.color, purpose: g.purpose, items });
  }
  const rest = sorted.value.filter((a) => !groupOf(a.id));
  if (rest.length) out.push({ id: '-', name: b.value.groups.length ? i18nT('未分组') : i18nT('全部账号'), color: 'var(--color-border)', items: rest });
  return out;
});

const invalidList = computed(() => visible.value.filter((a) => statusOf(a.id) === 'logged_out' && !blockedExtra(a)).map((a) => a.id));

function say(text: string, bad = false): void {
  message.value = text;
  messageBad.value = bad;
}

/** 这个账号的标签上下文（默认账号 = creator-hub-<平台>；后加的账号 = creator-hub-<账号 id>，开在它自己的浏览器档案里） */
const ctxOf = (a: Acc) => contextFor(a.id || a.platform);
const accIdArg = (a: Acc) => (isExtra(a) ? a.id : undefined);

async function openLogin(a: Acc): Promise<void> {
  const p = defOf(a);
  delete cardError[a.id];
  try {
    await openForUser(p.browser, p.id, p.urls.login, p.browser === 'external' ? undefined : ctxOf(a));
    say(p.browser === 'external'
      ? i18nT('{p0} 已在弹出的 Chrome 窗口打开，请你本人完成登录，然后回来点「检测登录态」', { p0: nameOf(a.id) })
      : i18nT('{p0} 已在右侧内置浏览器打开，请你本人完成登录，然后回来点「检测登录态」', { p0: nameOf(a.id) }));
  } catch (e) {
    cardError[a.id] = errorMessage(e);
  }
}

/** A21 打开账号浏览器：创作者后台首页（作品在本人主页的平台打开本人主页） */
async function openAccountBrowser(a: Acc): Promise<void> {
  const p = defOf(a);
  const url = p.worksOnProfile ? accRec(a.id)?.profileUrl || p.urls.login : p.urls.profile || p.urls.works || p.urls.login;
  try {
    await openForUser(p.browser, p.id, url, p.browser === 'external' ? undefined : ctxOf(a));
  } catch (e) {
    cardError[a.id] = errorMessage(e);
  }
}

async function check(a: Acc): Promise<boolean> {
  const p = defOf(a);
  const id = a.id;
  busy.value = id;
  delete cardError[id];
  try {
    const r = await hub.runTask({ type: 'login.check', title: i18nT('检测登录态：{p0}', { p0: nameOf(id) }), platform: p.id, accountId: accIdArg(a), estimateSec: 15, page: 'accounts' }, async (t) => {
      t.stage(i18nT('读取页面'));
      return checkLoginOnce(p, { accountId: accIdArg(a) });
    });
    // 结果（状态 + 说明，例如「页面是空白的，查网络 / 代理」）已经写在这个账号的卡片上，卡片视图里不在底部状态行再说一遍；
    // 运维总表没有说明列，才在状态行给出来
    if (view.value === 'table') say(`${nameOf(id)}${i18nT('：')}${r.account.note || accountStatusLabel(r.account.status)}`, r.account.status !== 'logged_in');
    return r.account.status === 'logged_in';
  } catch (e) {
    cardError[id] = errorMessage(e);
    return false;
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

async function checkMain(a: Acc): Promise<void> {
  const p = defOf(a);
  const id = a.id;
  busy.value = `${id}:main`;
  delete cardError[id];
  try {
    await hub.runTask({ type: 'login.main', title: i18nT('检测主站登录：{p0}', { p0: nameOf(id) }), platform: p.id, accountId: accIdArg(a), estimateSec: 15, page: 'accounts' }, () => checkMainLoginOnce(p, accIdArg(a)));
  } catch (e) {
    cardError[id] = errorMessage(e);
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

async function refreshProfile(a: Acc): Promise<boolean> {
  const p = defOf(a);
  const id = a.id;
  busy.value = `${id}:profile`;
  delete cardError[id];
  try {
    const prof = await hub.runTask({ type: 'profile.read', title: i18nT('刷新资料：{p0}', { p0: nameOf(id) }), platform: p.id, accountId: accIdArg(a), estimateSec: 25, page: 'accounts' }, async (t) => {
      t.stage(i18nT('读取页面'));
      return readProfileOnce(p, 'manual', accIdArg(a));
    });
    say(i18nT('{p0}：粉丝 {n}{u}', { p0: nameOf(id), n: fmtNum(prof.metrics.followers), u: prof.unverified.length ? i18nT('（{k} 项页面上找不到，未采用）', { k: prof.unverified.length }) : '' }));
    return true;
  } catch (e) {
    cardError[id] = errorMessage(e);
    return false;
  } finally {
    busy.value = '';
    await hub.reload();
  }
}

/** A18 批量顺序探活 / 刷新资料：一次一个账号，不并发；风控中的、当前 App 打不开的跳过 */
async function batchCheck(ids: string[], withProfile: boolean): Promise<void> {
  const list = ids.map(accOf).filter((a) => !riskOf(a.id) && !blockedExtra(a));
  const skipped = ids.length - list.length;
  let ok = 0;
  for (let i = 0; i < list.length; i += 1) {
    const a = list[i];
    batchRun.value = i18nT('正在检测 {p0}（{a} / {b}）', { p0: nameOf(a.id), a: i + 1, b: list.length });
    const logged = await check(a);
    if (logged) ok += 1;
    if (logged && withProfile) await refreshProfile(a);
  }
  batchRun.value = '';
  say(i18nT('检测完成：{a} 个已登录{s}', { a: ok, s: skipped ? i18nT('，{n} 个风控中已跳过', { n: skipped }) : '' }));
}

async function confirmLogin(a: Acc, status: 'logged_in' | 'logged_out'): Promise<void> {
  try {
    await call('account.confirm', { platform: a.platform, status, ...(isExtra(a) ? { accountId: a.id } : {}) });
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function saveProfile(a: Acc): Promise<void> {
  try {
    await call('account.profile', { platform: a.platform, url: (profiles[a.id] || '').trim(), ...(isExtra(a) ? { accountId: a.id } : {}) });
    await hub.reload();
    say(i18nT('已记下你的 {p0} 主页：读本账号作品时只读这个主页', { p0: nameOf(a.id) }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

async function setMeta(id: string, patch: Partial<AccountMeta>): Promise<void> {
  try {
    await call('account.meta', { platform: id, patch });
    await hub.reload();
  } catch (e) {
    say(errorMessage(e), true);
  }
}

/** 备注名（区分同平台的几个账号）/ 说明 / 标签 */
async function editMeta(id: string): Promise<void> {
  const alias = await hub.prompt(i18nT('{p0} 的备注（如「主号」「采集小号」）', { p0: nameOf(id) }), meta(id).alias || '');
  if (alias === null) return;
  const remark = await hub.prompt(i18nT('说明（只在本机，可不填）'), meta(id).remark || '');
  if (remark === null) return;
  const tags = await hub.prompt(i18nT('标签，逗号分隔（最多 8 个）'), (meta(id).tags || []).join(', '));
  if (tags === null) return;
  await setMeta(id, { alias, remark, tags: tags as any });
}

async function applyBatch(op: Record<string, unknown>): Promise<void> {
  try {
    const r = await call<{ count: number }>('account.batch', { platforms: selected.value, op });
    batchTags.value = '';
    batchGroup.value = '';
    await hub.reload();
    say(i18nT('已更新 {n} 个账号', { n: r.count }));
  } catch (e) {
    say(errorMessage(e), true);
  }
}

// ── A10 添加同平台的另一个账号 ──
const addablePlatforms = computed(() => visiblePlatforms.value.filter((p) => p.browser !== 'external'));
const addPlatform = ref('');
watch(addablePlatforms, (list) => { if (!list.some((p) => p.id === addPlatform.value)) addPlatform.value = list[0]?.id || ''; }, { immediate: true });

async function addAccount(platform: string): Promise<void> {
  if (!platform) return;
  if (!(await profilesSupported())) {
    multiOk.value = false;
    say(multiAccountNote(), true);
    return;
  }
  const alias = await hub.prompt(i18nT('给新的 {p0} 账号起个备注（如「小号」「门店号」，可不填）', { p0: platformName(platform) }), '');
  if (alias === null) return;
  busy.value = 'add';
  try {
    const acc = await call<CreatorAccount>('acct.add', { platform, profiles: true, alias });
    await hub.reload();
    // 新账号的登录页开在它自己的独立浏览器档案里（空白会话，和这个平台已登录的账号不相干）
    await openLogin({ ...acc, id: acc.id || '' } as Acc);
    say(i18nT('已添加 {p0}：右侧打开的是它自己的浏览器页面，请登录另一个账号，然后点这张卡片上的「检测登录态」', { p0: nameOf(acc.id || '') }));
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    busy.value = '';
  }
}

// ── A19 删除账号 ──
/** 删一个账号：记录删掉；后加的账号顺带清掉它的浏览器档案（= 在本机退出这个账号） */
async function removeAccountNow(id: string): Promise<string> {
  const r = await call<{ id: string; browserProfile?: string }>('acct.remove', { accountId: id });
  if (r.browserProfile) {
    const api = (window as any).electronAPI?.browserTabs;
    if (typeof api?.clearProfile === 'function') {
      try { await api.clearProfile(r.browserProfile); } catch (e) { return i18nT('账号记录已删除，但清理它的浏览器档案没成功：{p0}', { p0: errorMessage(e) }); }
    }
  }
  return '';
}

async function removeOne(id: string): Promise<void> {
  const a = accOf(id);
  const text = isExtra(a)
    ? i18nT('删除「{p0}」？会清掉它的独立浏览器档案（Cookie、登录状态），等于在这台电脑上退出这个账号；作品、评论、发布等历史数据保留。平台上的账号本身不受影响。', { p0: nameOf(id) })
    : i18nT('删除「{p0}」的账号记录与资料？它用的是 TotalClaw 的默认浏览器分区（和其它平台共用），这里不会清掉浏览器里的登录，要退出请在平台页面里退出；作品、评论、发布等历史数据保留。', { p0: nameOf(id) });
  if (!(await hub.confirm(text, { danger: true }))) return;
  try {
    const warn = await removeAccountNow(id);
    selected.value = selected.value.filter((x) => x !== id);
    say(warn || i18nT('已删除 {p0}', { p0: nameOf(id) }), !!warn);
  } catch (e) {
    say(errorMessage(e), true);
  } finally {
    await hub.reload();
  }
}

/** A19 批量删除：登录记录与资料删掉，后加的账号清掉浏览器档案；作品 / 评论 / 发布等历史保留 */
async function removeMany(ids: string[]): Promise<void> {
  const extra = ids.filter((id) => !isDefaultAccountId(id)).length;
  const ok = await hub.confirm(extra
    ? i18nT('删除 {n} 个账号的登录记录与资料？其中 {k} 个后加的账号会清掉各自的浏览器档案（在本机退出）；默认账号的浏览器登录不受影响。作品、评论、发布等历史数据会保留。', { n: ids.length, k: extra })
    : i18nT('删除 {n} 个账号的登录记录与资料？作品、评论、发布等历史数据会保留；浏览器里的登录状态不受影响。', { n: ids.length }), { danger: true });
  if (!ok) return;
  const warns: string[] = [];
  for (const id of ids) {
    try {
      const w = await removeAccountNow(id);
      if (w) warns.push(w);
    } catch (e) {
      warns.push(errorMessage(e));
    }
  }
  selected.value = [];
  if (warns.length) say(warns.join(i18nT('；')), true);
  await hub.reload();
}

// ── A08 连续补登 ──
const relogin = ref<{ list: string[]; index: number; done: string[] } | null>(null);
async function startRelogin(): Promise<void> {
  if (!invalidList.value.length) return;
  relogin.value = { list: [...invalidList.value], index: 0, done: [] };
  await openLogin(accOf(relogin.value.list[0]));
}
async function reloginNext(checkFirst: boolean): Promise<void> {
  const r = relogin.value;
  if (!r) return;
  const id = r.list[r.index];
  if (checkFirst) {
    const ok = await check(accOf(id));
    if (!ok) {
      say(i18nT('{p0} 还没有登录成功，请在浏览器里完成登录后再点一次', { p0: nameOf(id) }), true);
      return;
    }
    r.done.push(id);
  }
  if (r.index + 1 >= r.list.length) {
    say(i18nT('补登结束：{a} / {b} 个已恢复', { a: r.done.length, b: r.list.length }));
    relogin.value = null;
    return;
  }
  r.index += 1;
  await openLogin(accOf(r.list[r.index]));
}

// ── A11 人设组 ──
const editingGroup = reactive({ id: '', name: '', purpose: '', color: '#6366f1' });
function resetGroup(): void {
  Object.assign(editingGroup, { id: '', name: '', purpose: '', color: '#6366f1' });
}
function editGroup(g: PersonaGroup): void {
  Object.assign(editingGroup, { id: g.id, name: g.name, purpose: g.purpose || '', color: g.color });
}
async function saveGroup(): Promise<void> {
  try {
    await call('group.save', { ...editingGroup });
    resetGroup();
    await hub.reload();
  } catch (e) {
    hub.toast('error', errorMessage(e));
  }
}
async function removeGroup(id: string, name: string): Promise<void> {
  if (!(await hub.confirm(i18nT('删除人设组「{p0}」？组里的账号会变成未分组。', { p0: name }), { danger: true }))) return;
  await call('group.remove', { id });
  await hub.reload();
}
/** 组里的账号数：只数还存在的账号（同平台的几个账号分别计） */
const countInGroup = (gid: string) => Object.entries(b.value.accountMeta).filter(([id, m]) => m.groupId === gid && (isDefaultAccountId(id) || !!b.value.accounts[id])).length;

// ── A14 浏览器运行墙 ──
interface TabInfo { id: string; contextId: string; title: string; url: string; loading: boolean }
const openTabs = ref<TabInfo[]>([]);
async function refreshTabs(): Promise<void> {
  try {
    const snap = await (window as any).electronAPI?.browserTabs?.list?.();
    openTabs.value = (Array.isArray(snap?.tabs) ? snap.tabs : []).filter((t: TabInfo) => /^creator-hub-/.test(String(t.contextId || '')));
  } catch {
    openTabs.value = [];
  }
  void refreshOrphans();
}
function tabPlatform(contextId: string): string {
  // 后加账号的标签：上下文名里带着账号 id
  const acc = accountIdInContext(contextId);
  if (acc) return nameOf(acc);
  const id = String(contextId).replace(/^creator-hub-/, '').replace(/-(main|dm|danmaku)$/, '');
  if (id === 'watch') return i18nT('监控 / 采集');
  return b.value.platforms.some((p) => p.id === id) ? platformName(id) : id;
}
async function activateTab(id: string): Promise<void> {
  await (window as any).electronAPI?.browserTabs?.activate?.(id);
  await (window as any).electronAPI?.browserTabs?.setVisible?.(true);
}
async function closeTab(id: string): Promise<void> {
  await (window as any).electronAPI?.browserTabs?.close?.(id);
  await refreshTabs();
}
async function closeAllTabs(): Promise<void> {
  if (!(await hub.confirm(i18nT('关闭本工作台打开的 {n} 个平台页面？登录状态会保留。', { n: openTabs.value.length })))) return;
  for (const t of openTabs.value) {
    try { await (window as any).electronAPI?.browserTabs?.close?.(t.id); } catch { /* 已经关了 */ }
  }
  await refreshTabs();
}

// ── A20 孤儿档案：本工作台建过、但已没有账号在用的浏览器档案 ──
const orphans = ref<string[]>([]);
async function refreshOrphans(): Promise<void> {
  const api = (window as any).electronAPI?.browserTabs;
  if (!(await profilesSupported()) || typeof api?.listProfiles !== 'function') { orphans.value = []; return; }
  try {
    const list = await api.listProfiles();
    const r = await call<{ orphans: string[] }>('acct.orphans', { profiles: (Array.isArray(list) ? list : []).map((x: any) => String(x?.profile || '')) });
    orphans.value = r.orphans || [];
  } catch {
    orphans.value = [];
  }
}
async function clearOrphans(): Promise<void> {
  if (!(await hub.confirm(i18nT('清理 {n} 个没有账号在用的浏览器档案？里面的登录状态会一起清掉，无法恢复。', { n: orphans.value.length }), { danger: true }))) return;
  const api = (window as any).electronAPI?.browserTabs;
  for (const o of orphans.value) {
    try { await api?.clearProfile?.(o); } catch { /* 下次再清 */ }
  }
  await refreshOrphans();
}
watch(tab, (t) => { if (t === 'browsers') void refreshTabs(); });

// ── A23 账号级操作日志 ──
const ACCOUNT_KINDS = ['login.check', 'login.confirm', 'login.main', 'profile.read', 'account.batch', 'account.add', 'account.remove', 'account.retire', 'risk.stop', 'risk.recover', 'risk.probe', 'risk.clear'];
const logKind = ref('');
const logKinds = ACCOUNT_KINDS;
const accountLog = computed(() => b.value.audit
  .filter((a) => ACCOUNT_KINDS.includes(a.kind) && (!logKind.value || a.kind === logKind.value) && (hub.platform.value === 'all' || a.platform === hub.platform.value))
  .slice(0, 200)
  .map((a) => {
    const detail = String(a.detail || '');
    const risk = /risk:([^\s·]+)/.exec(detail)?.[1] || (a.kind === 'risk.stop' ? detail.split(' · ')[0] : '');
    const p = a.platform ? b.value.platforms.find((x) => x.id === a.platform) : undefined;
    return { ...a, result: detail.replace(/\s*·\s*risk:[^\s·]+/, ''), risk, channel: p ? (p.browser === 'external' ? i18nT('外部 Chrome') : i18nT('内置浏览器')) : '—' };
  }));

// 概览「检测全部登录态」/ 告警「登录失效」带过来的动作
onMounted(() => {
  const qy = hub.query.value;
  if (qy.filter === 'logged_out') statusFilter.value = 'logged_out';
  if (qy.action === 'checkAll') void batchCheck(visible.value.map((a) => a.id), true);
  if (qy.action === 'add' && qy.platform) void addAccount(qy.platform);
  if (qy.tab && ['matrix', 'groups', 'browsers', 'log', 'caps'].includes(qy.tab)) tab.value = qy.tab as Tab;
  void refreshTabs();
});
</script>

<style scoped>
.ch-toolbar .search { width: 220px; }
.ch-in.narrow { width: auto; min-width: 120px; }
.ch-addbar { align-items: center; gap: 8px; padding: 8px 12px; border: 1px dashed var(--color-border); border-radius: var(--radius-4); }
.ch-addbar > i { color: var(--color-brand); font-size: 16px; }
.ch-batchbar { position: sticky; top: 0; z-index: 3; display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 8px 12px; border: 1px solid color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.ch-btn.danger { color: var(--color-danger); }
.ch-btn.danger:hover:not(:disabled) { border-color: var(--color-danger); color: var(--color-danger); }
.ch-pcard.sel { box-shadow: 0 0 0 2px color-mix(in srgb, var(--color-brand) 35%, transparent); }
.ch-pcard.extra { border-style: dashed; }
.ch-pcard header strong small { font-weight: 400; color: var(--color-text-secondary); }
.ch-profchip { display: flex; align-items: center; gap: 6px; color: var(--color-text-secondary); }
.ch-remark { color: var(--color-text-secondary); }
.ch-icon { border: 0; background: transparent; color: var(--color-text-secondary); cursor: pointer; padding: 2px; font-size: 15px; }
.ch-icon.on { color: var(--color-brand); }
.ch-profile { display: flex; flex-wrap: wrap; gap: 4px 12px; align-items: baseline; font-size: 12.5px; }
.ch-profile b { font-variant-numeric: tabular-nums; }
.ch-profile small.warn { color: var(--color-warning); }
.ch-tagrow { display: flex; flex-wrap: wrap; gap: 4px; align-items: center; }
.ch-ghead { display: flex; align-items: center; gap: 8px; margin: 6px 0 0; }
.ch-ghead small { color: var(--color-text-secondary); font-weight: 400; }
.ch-gdot { width: 10px; height: 10px; border-radius: 3px; display: inline-block; flex: 0 0 auto; }
.ch-color { width: 48px; height: 30px; border: 1px solid var(--color-border); border-radius: var(--radius-4); padding: 2px; background: var(--color-bg-card); }
.ch-relogin { border-color: color-mix(in srgb, var(--color-warning) 50%, var(--color-border)); position: sticky; top: 0; z-index: 4; }
.pin { color: var(--color-brand); margin-inline-start: 4px; }
.url { max-width: 280px; color: var(--color-text-secondary); }
</style>

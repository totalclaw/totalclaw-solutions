<template>
  <!-- 2.5.0：左边工作台（自己滚），右边固定的会议助手（可收起；窗口窄时浮在内容上） -->
  <div ref="frameEl" class="mm-wbframe" :class="{ 'assist-on': assistShown, 'assist-overlay': assistOverlay }" :style="wbHeadStyle">
  <div ref="rootEl" class="mm-wb" :style="wbHeadStyle" data-test="mm-workbench">
    <section ref="headEl" class="mm-head">
      <div class="mm-head__top">
        <!-- 左边只放「我在哪」：返回、标识、产品名（主线口号挪到首页「从这里开始」当主线图的标题） -->
        <div class="mm-head__where">
          <PageBackButton />
          <span class="mm-mark" aria-hidden="true"></span>
          <h1>{{ $t('泰途会议智能管理') }}</h1>
        </div>
        <span class="mm-grow"></span>
        <!-- 右边一组：全局状态（企微连接 + 没发出去的通知合成一个标记）· 手机端 · 配置引导 · 会议助手 · 当前身份（2.6.0 去掉「帮助」按钮；重看引导 / 名词解释 / 演示在首页「开始使用」里） -->
        <div class="mm-head__tools">
          <div v-if="boot" ref="statusRoot" class="mm-status">
            <button
              type="button"
              class="mm-wecom"
              :class="statusTone"
              aria-haspopup="dialog"
              :aria-expanded="statusOpen"
              :title="statusDetail"
              data-test="mm-wecom"
              @click="statusOpen = !statusOpen"
            ><i :class="statusIcon" aria-hidden="true"></i>{{ statusText }}<i class="ri-arrow-down-s-line mm-wecom__caret" aria-hidden="true"></i></button>
            <!-- 点开看连接详情；有企微通知没发出去（只有管理员有数）时给入口，直达「系统设置 → 消息推送 → 推送失败记录」去重发（2026-12-07 的入口，2.2.0 收进这个标记） -->
            <Transition name="mm-pop">
              <div v-if="statusOpen" class="mm-status__panel" role="dialog" :aria-label="$t('通知状态')" data-test="mm-wecom-panel">
                <p class="mm-status__conn" :class="connTone"><i :class="connIcon" aria-hidden="true"></i><strong>{{ connText }}</strong></p>
                <p class="mm-status__desc">{{ connDetail }}</p>
                <template v-if="pushFailed">
                  <p class="mm-status__fail"><i class="ri-error-warning-line" aria-hidden="true"></i>{{ $t('{n} 条通知的企微卡片没发出去，系统内消息照常有。', { n: pushFailed }) }}</p>
                  <button type="button" class="ss-btn sm primary" data-test="mm-push-failed-entry" @click="openPushFailed">{{ $t('查看原因并重发') }}</button>
                </template>
                <button v-else-if="me?.isAdmin" type="button" class="ss-link" data-test="mm-wecom-settings" @click="openWecomSettings">{{ $t('消息推送设置') }}<i class="ri-arrow-right-s-line" aria-hidden="true"></i></button>
              </div>
            </Transition>
          </div>
          <!-- 手机端：原来在首页底部的横条，收进这个按钮（点开是同一张卡：服务开关、地址、本人专属二维码） -->
          <div v-if="boot && !bindNeeded" ref="mobRoot" class="mm-mobbtn">
            <button
              type="button"
              class="ss-btn sm"
              :class="{ on: mobileOpen }"
              :aria-expanded="mobileOpen"
              :title="boot.mobile?.running ? $t('手机页服务运行中，点开扫码') : $t('手机页服务未开启')"
              data-test="mm-mobile-toggle"
              @click="mobileOpen = !mobileOpen"
            >
              <i class="ri-smartphone-line"></i>{{ $t('手机端') }}<i class="mm-mobbtn__dot" :class="{ on: boot.mobile?.running }" aria-hidden="true"></i>
            </button>
            <Transition name="mm-pop">
              <div v-if="mobileOpen" class="mm-mobbtn__panel" role="dialog" :aria-label="$t('手机端')" data-test="mm-mobile-panel">
                <MobileAccessCard />
              </div>
            </Transition>
          </div>
          <button v-if="boot && (me?.isAdmin || needPickMe || boot.binding?.canConfigure)" type="button" class="ss-btn sm" data-test="mm-setup-open" @click="setupOpen = true"><i class="ri-settings-4-line"></i>{{ $t('配置引导') }}</button>
          <!-- 会议助手（2.5.0）开关 -->
          <button
            v-if="boot && me?.person"
            type="button"
            class="ss-btn sm mm-assist-toggle"
            :class="{ on: assistShown }"
            :aria-pressed="assistShown"
            :title="assistShown ? $t('收起会议助手') : $t('打开会议助手：问会议、任务、项目，一句话改纪要和方案')"
            data-test="mm-assist-toggle"
            @click="toggleAssist"
          ><i class="ri-sparkling-2-line" aria-hidden="true"></i>{{ $t('会议助手') }}</button>
          <HelpMenu ref="helpRef" no-button :can-demo="canDemoNow" :demo-busy="demoBusy" @tour="replayTour" @demo="startDemo" />
          <!-- 组织数据范围（2.7.0）：公司管理员限了当前身份能看哪些数据时写明白（没限就不出现） -->
          <span
            v-if="me?.dataScope"
            class="mm-scope"
            :class="{ warn: me.dataScope.via === 'unmatched' || me.dataScope.via === 'expired' }"
            :title="orgScopeReason(me.dataScope.via)"
            data-test="mm-data-scope"
          ><i class="ri-eye-line" aria-hidden="true"></i>{{ $t('能看：{scopes}', { scopes: orgScopeLabels(me.dataScope.scopes) }) }}</span>
          <div ref="idRoot" class="mm-id">
            <button
              type="button"
              class="mm-id__pill"
              :class="{ switchable: canSwitch, open: switcherOpen }"
              :disabled="!boot"
              :title="boot?.account ? $t('身份和角色按登录账号（企业管理）') : canSwitch ? $t('切换当前身份') : $t('只有管理员可以切换身份')"
              data-test="mm-identity"
              @click="toggleSwitcher"
            >
              <!-- 2.10.0：在组织里只显示登录账号（企业管理给的角色 · 登录账号的名字），不能切成别人 -->
              <template v-if="boot?.account">{{ accountRole }} · {{ boot.account.name }}</template>
              <template v-else-if="me?.person">{{ roleLabel }} · {{ me.person.name }}</template>
              <template v-else>{{ $t('选择身份') }}</template>
              <i v-if="canSwitch" class="ri-arrow-down-s-line mm-id__caret"></i>
            </button>
            <Transition name="mm-pop">
              <div v-if="switcherOpen" class="mm-id__panel" data-test="mm-identity-panel">
                <p class="mm-id__tip">{{ $t('切换后按这个人的角色显示按钮（管理员代办、演示用）') }}</p>
                <button
                  v-if="operatorAdminId && operatorAdminId !== me?.person?.id && operatorName"
                  type="button"
                  class="mm-id__back"
                  @click="switchTo(operatorAdminId)"
                ><i class="ri-arrow-go-back-line"></i>{{ $t('回到 {name}（管理员）', { name: operatorName }) }}</button>
                <input v-model="idQuery" class="mm-id__search" type="search" :placeholder="$t('搜索姓名')" />
                <p v-if="idLoading" class="mm-id__state"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载人员…') }}</p>
                <!-- 切换失败的原因写在列表上面、列表留着（点别人或再点一次就是重试）；人员没加载出来时给「重试」 -->
                <p v-if="!idLoading && idError" class="mm-id__state danger" data-test="mm-identity-error">
                  {{ idError }}<button v-if="!people.people.length" type="button" class="ss-link" data-test="mm-identity-retry" @click="openSwitcher">{{ $t('重试') }}</button>
                </p>
                <div v-if="!idLoading && (people.people.length || !idError)" class="mm-id__list">
                  <template v-for="g in idGroups" :key="g.id">
                    <h5>{{ g.name }}</h5>
                    <button
                      v-for="p in g.people"
                      :key="p.id"
                      type="button"
                      class="mm-id__row"
                      :class="{ on: p.id === me?.person?.id }"
                      :disabled="switching"
                      :data-test="`mm-identity-${p.id}`"
                      @click="switchTo(p.id)"
                    >
                      <span class="mm-av" :style="{ background: avatarOf(p.name).color }">{{ avatarOf(p.name).text }}</span>
                      <span class="mm-id__name">{{ p.name }}</span>
                      <small>{{ p.title || '' }}</small>
                      <span v-if="isAdminId(p.id)" class="mm-id__tag">{{ $t('管理员') }}</span>
                    </button>
                  </template>
                  <p v-if="!idGroups.length" class="mm-id__state">{{ $t('找不到人员请联系管理员同步通讯录') }}</p>
                </div>
              </div>
            </Transition>
          </div>
        </div>
      </div>
      <!-- 页签分组（2.2.0，顺序不变）：首页 ｜ 会议 任务（主线）｜ 项目 看板（归类与汇总）……… 系统设置（后台，最右） -->
      <!-- 2.10.0：在组织里还没对应身份时页签也不显示（什么都不能做） -->
      <nav v-if="!bindNeeded" ref="tabsEl" class="mm-tabs" :class="{ 'has-ink': tabInk.ready }" role="tablist" :aria-label="$t('工作台页签')" data-test="mm-tabs">
        <template v-for="(g, gi) in tabGroups" :key="g.key">
          <span v-if="gi > 0 && g.key !== 'admin'" class="mm-tabs__sep" aria-hidden="true"></span>
          <div class="mm-tabs__group" :class="`g-${g.key}`" role="presentation" :data-test="`mm-tabgroup-${g.key}`">
            <button
              v-for="t in g.tabs"
              :key="t.key"
              type="button"
              role="tab"
              class="mm-tab"
              :class="{ active: active === t.key }"
              :aria-selected="active === t.key"
              :data-test="`mm-tab-${t.key}`"
              @click="goTab(t.key)"
            >
              <span>{{ t.title }}</span><em v-if="badgeOf(t.key)" class="mm-badge">{{ badgeOf(t.key) }}</em>
            </button>
          </div>
        </template>
        <span class="mm-tabs__ink" :class="{ animate: tabInk.animate }" :style="tabInkStyle" aria-hidden="true"></span>
      </nav>
    </section>

    <p v-if="loadError && !boot" class="ss-note danger">
      <i class="ri-error-warning-line"></i><span>{{ loadError }}</span>
      <button type="button" class="ss-link" @click="reload">{{ $t('重试') }}</button>
    </p>
    <p v-else-if="!boot" class="ss-note"><i class="ri-loader-4-line spin"></i>{{ $t('正在加载工作台…') }}</p>
    <template v-else>
      <!--
        2.12.2：会议还不能用（在组织里还没对应身份 / 还没有组织人员 / 还没选身份，下面没有内容）时整块给一张说明卡，
        不再只留一行提示、下面一片空白（用户 2026-12-17「赋予权限了之后首次进入也不能白啊」）：为什么、接下来会怎样、找谁、能点什么。
      -->
      <section v-if="blocked" class="mm-blocked" data-test="mm-blocked" :data-kind="blocked">
        <div class="mm-blocked__card" role="status">
          <span class="mm-blocked__icon" aria-hidden="true"><i :class="blocked === 'bind' ? 'ri-lock-2-line' : blocked === 'no-org' ? 'ri-team-line' : 'ri-user-search-line'"></i></span>
          <h2 class="mm-blocked__title">{{ blocked === 'bind' ? $t('会议还不能用') : blocked === 'no-org' ? $t('还没有组织人员') : $t('还没有选择当前身份') }}</h2>
          <!-- 2.10.0：在组织里还没对应身份 —— 什么都不能做：先配置企业微信组织架构（能进「设置」的人），再对应 -->
          <p v-if="blocked === 'bind'" class="mm-blocked__why" data-test="mm-bind-needed">
            <template v-if="boot.binding?.orgReady && boot.binding?.mode === 'cloud'">
              <!-- 2.11.0：对应由企业管理员在「工作台权限」授权时选；会议里不弹选人窗口，只告诉他找谁 -->
              <span v-if="boot.binding?.wecomName" data-test="mm-bind-missing">{{ $t('你登录的是 {name}，对应的是企业微信里的「{p0}」，这台电脑上的企业微信组织架构里没有这个人：先同步企业微信通讯录。', { name: boot.account?.name || '-', p0: boot.binding.wecomName }) }}</span>
              <!-- 2.11.1：所有者 / 企业管理员自己就是管理员，在 App 里给自己授权时选 -->
              <span v-else-if="companyAdmin" data-test="mm-bind-self-grant">{{ $t('你登录的是 {name}（企业管理员），还没有对应企业微信里的人：到「企业管理 → 工作台权限」给自己授权会议（已经有授权的点「编辑」），授权时选出你在企业微信里是谁。', { name: boot.account?.name || '-' }) }}</span>
              <span v-else data-test="mm-bind-contact-admin">{{ $t('你登录的是 {name}，还没有对应企业微信里的人：请联系企业管理员在「企业管理 → 工作台权限」给你授权会议时选出你在企业微信里是谁。', { name: boot.account?.name || '-' }) }}</span>
            </template>
            <span v-else-if="boot.binding?.orgReady">{{ $t('你登录的是 {name}：先对应你在企业微信组织架构里是哪一位，对应好之后才能操作。', { name: boot.account?.name || '-' }) }}</span>
            <!-- 2.12.0：企业微信由企业管理统一配置：通讯录在企业管理里配，配好后这台电脑自动取 -->
            <!-- 2.12.2：快照比官网旧（unsupported）时不叫人更新 App：企业管理员在企业管理里保存一次企业微信配置后整份重取 -->
            <span v-else-if="boot.wecomOrg?.unavailable" data-test="mm-bind-managed">{{ boot.wecomOrg.unavailable === 'old-app' ? $t('这台电脑上还没有企业微信组织架构。企业微信在「企业管理 → 企业微信」统一配置，这台电脑的泰途 App 版本太旧，收不到企业管理里的配置：请更新到最新版后重新打开会议。') : $t('这台电脑上还没有企业微信组织架构。企业微信在「企业管理 → 企业微信」统一配置，这台电脑还没收到企业管理里的企业微信配置：企业管理员在「企业管理 → 企业微信」保存一次后会自动收到（企业管理里有任何改动也会）。') }}</span>
            <span v-else-if="boot.wecomOrg" data-test="mm-bind-managed">{{ boot.wecomOrg.following ? $t('正在取企业管理里的企业微信配置、同步通讯录…') : companyAdmin ? $t('这台电脑上还没有企业微信组织架构：到「企业管理 → 企业微信」配置自建应用（或导入通讯录表格），配好后全企业的电脑自动用上。') : $t('这台电脑上还没有企业微信组织架构：请企业管理员到「企业管理 → 企业微信」配置，配好后这台电脑自动用上。') }}</span>
            <span v-else>{{ $t('这台电脑上还没有企业微信组织架构：先同步企业微信通讯录（或导入企业微信导出的通讯录表格），再对应你的身份。') }}</span>
          </p>
          <p v-else-if="blocked === 'no-org'" class="mm-blocked__why" data-test="mm-no-org">{{ canAdmin ? $t('还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。') : $t('还没有组织人员，请联系管理员同步通讯录。') }}</p>
          <p v-else class="mm-blocked__why">{{ $t('还没有选择当前身份：点右上角选择你是谁，按钮按你的角色显示。') }}</p>
          <p v-if="blockedNext" class="mm-blocked__next" data-test="mm-blocked-next"><i class="ri-time-line" aria-hidden="true"></i><span>{{ blockedNext }}</span></p>
          <!-- 找谁：企业所有者 / 企业管理员自己就是管理员，不给；宿主给了名单（App 2.0.39 起）就列出来 -->
          <div v-if="blocked === 'bind' && !companyAdmin" class="mm-blocked__contact" data-test="mm-blocked-contact">
            <i class="ri-customer-service-2-line" aria-hidden="true"></i>
            <div>
              <strong>{{ $t('请联系企业管理员') }}</strong>
              <span v-if="adminList" data-test="mm-blocked-admins">{{ $t('企业管理员：{p0}', { p0: adminList }) }}</span>
            </div>
          </div>
          <div class="mm-blocked__actions">
            <!-- 2.12.2：这台电脑还没收到企业管理的企业微信配置（unsupported）时也给：企业管理员在企业管理里保存一次就会收到 -->
            <button v-if="blocked === 'bind' && !boot.binding?.orgReady && boot.wecomOrg && boot.wecomOrg.unavailable !== 'old-app' && companyAdmin" type="button" class="ss-btn primary" data-test="mm-bind-open-wecom" @click="openEnterpriseWecom">{{ $t('去企业管理配置') }}</button>
            <button v-else-if="blocked === 'bind' && (!boot.binding?.orgReady || (boot.binding?.mode === 'cloud' && boot.binding?.wecomName)) && boot.binding?.canConfigure && !(boot.wecomOrg && !boot.binding?.orgReady)" type="button" class="ss-btn primary" data-test="mm-bind-setup" @click="setupOpen = true">{{ $t('去配置') }}</button>
            <button v-if="blocked === 'bind' && boot.binding?.orgReady && boot.binding?.mode === 'cloud' && !boot.binding?.wecomName && companyAdmin" type="button" class="ss-btn primary" data-test="mm-bind-open-grants" @click="openWorkbenchGrants">{{ $t('去工作台权限') }}</button>
            <button v-if="blocked === 'no-org' && canAdmin" type="button" class="ss-btn primary" :disabled="demoBusy" data-test="mm-demo-load" @click="startDemo">
              <i :class="demoBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('载入演示数据') }}
            </button>
            <button v-if="blocked === 'no-person' && canSwitch" type="button" class="ss-btn primary" @click="openSwitcher">{{ $t('选择身份') }}</button>
            <button type="button" class="ss-btn" :disabled="rechecking" data-test="mm-blocked-refresh" @click="recheck">
              <i :class="rechecking ? 'ri-loader-4-line spin' : 'ri-refresh-line'" aria-hidden="true"></i>{{ rechecking ? $t('正在刷新…') : $t('刷新') }}
            </button>
          </div>
        </div>
      </section>
      <p v-else-if="boot.org.peopleCount === 0" class="ss-note info mm-setup" data-test="mm-no-org">
        <i class="ri-team-line"></i>
        <span>{{ canAdmin ? $t('还没有组织人员：可在「系统设置 → 通讯录同步」同步企业微信通讯录，也可以先载入演示数据走一遍全流程。') : $t('还没有组织人员，请联系管理员同步通讯录。') }}</span>
        <button v-if="canAdmin" type="button" class="ss-btn sm primary" :disabled="demoBusy" data-test="mm-demo-load" @click="startDemo">
          <i :class="demoBusy ? 'ri-loader-4-line spin' : 'ri-magic-line'"></i>{{ $t('载入演示数据') }}
        </button>
      </p>
      <!-- 返回（2.2.0）：从一个对象点到别的页签后，回到原来的页签、对象和滚动位置 -->
      <Transition name="mm-reveal">
        <div v-if="backLabel && !mmBackInline" class="mm-backrow">
          <button type="button" class="mm-backrow__btn" data-test="mm-back" @click="mmBack()">
            <i class="ri-arrow-left-line" aria-hidden="true"></i>{{ $t('返回{name}', { name: backLabel }) }}
          </button>
        </div>
      </Transition>
      <div v-if="!blocked" :key="identityKey" class="mm-body">
        <template v-if="me?.person">
          <HomeTab v-if="active === 'home'" ref="tabRef" :demo-busy="demoBusy" @role="setRole('home', $event)" @tour="replayTour" @glossary="openGlossary" @demo="startDemo" />
          <MeetingsTab v-else-if="active === 'meetings'" ref="tabRef" @role="setRole('meetings', $event)" />
          <TasksTab v-else-if="active === 'tasks'" ref="tabRef" @role="setRole('tasks', $event)" />
          <ProjectsTab v-else-if="active === 'projects'" ref="tabRef" @role="setRole('projects', $event)" />
          <BoardTab v-else-if="active === 'board' && me.canSeeBoard" ref="tabRef" @open-task="(id) => openLink({ kind: 'task', id })" />
        </template>
        <SettingsTab v-if="active === 'settings'" ref="tabRef" />
      </div>
    </template>
    <SetupWizard v-if="setupOpen" @close="setupOpen = false" @done="onSetupDone" />
    <AccountBindDialog v-if="bindDialogOpen" :account-name="boot?.account?.name || ''" @done="onBound" />
    <FirstTour ref="tourRef" :auto="tourAuto" />
  </div>
  <!--
    切换身份时重新载入本人的记录，未确认的操作不跨会话。
    收起只是藏起来（v-show）：对话、没应用的草稿、正在处理的那一句都还在，页面上的预览也还能回来应用（审查发现：卸载会把页面卡在预览里）。
  -->
  <MeetingAssistant v-if="boot && me?.person" v-show="assistShown" :key="assistantHistoryKey() + identityKey" class="mm-wbframe__assist" :overlay="assistOverlay" @close="toggleAssist" />
  <!--
    收起后在右边缘留一条把手（用户 2026-12-11：「收起来就无法再找到了」—— 页头那颗按钮混在一排按钮里不显眼，面板从哪儿收的就从哪儿拿回来）。
    有没应用的修改时把手上亮一个点，提醒回去应用或放弃。
  -->
  <button
    v-if="boot && me?.person && !assistShown"
    type="button"
    class="mm-assist-rail"
    :title="assistPending ? $t('打开会议助手：有 AI 改的内容还没应用') : $t('打开会议助手')"
    :aria-label="$t('打开会议助手')"
    data-test="mm-assist-rail"
    @click="toggleAssist"
  >
    <i class="ri-sparkling-2-line" aria-hidden="true"></i>
    <span class="mm-assist-rail__text">{{ $t('会议助手') }}</span>
    <i v-if="assistPending" class="mm-assist-rail__dot" data-test="mm-assist-rail-dot" aria-hidden="true"></i>
  </button>
  </div>
</template>

<script setup lang="ts">
/**
 * 解决方案 · 会议智能管理（workbench-meeting-mgmt）外壳。docs/meeting-mgmt-workbench.md
 * 顶部（2.2.0 分区）：左边只放「我在哪」（返回 + 标识 + 产品名）；右边一组 = 全局状态标记（企微连接与没发出去的通知合成一个，
 * 点开看详情和入口）· 手机端 · 配置引导 · 帮助（重看新手引导 / 名词解释 / 看一遍演示）· 当前身份胶囊（管理员可切换身份）。
 * 页签分组、顺序不变：首页 ｜ 会议 任务 ｜ 项目 看板 ……… 系统设置（仅管理员，最右）；看板只给 canSeeBoard 的人。
 * 跨页签打开对象后，页签下面出「← 返回…」（shared.ts mmHistory / mmBack），回到原来的页签、对象和滚动位置。
 * 第一次进来给一段可跳过的新手引导（FirstTour，每台电脑一次）。
 * 页签内容：首页、会议在 workbenches/meeting-mgmt/{HomeTab,MeetingsTab}.vue；任务、项目、系统设置在同目录的 Tasks/Projects/SettingsTab.vue。
 * 页签组件可以 emit('role', '主持人') 告诉外壳在胶囊里显示什么角色；defineExpose({ refresh }) 的页签在数据变了时会被叫刷新。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, onUnmounted, reactive, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { t as i18nT } from '../i18n';
import { useNotificationStore } from '../stores/notification';
import { useDialog } from '../composables/useDialog';
import PageBackButton from '../components/PageBackButton.vue';
import HomeTab from '../workbenches/meeting-mgmt/HomeTab.vue';
import MeetingsTab from '../workbenches/meeting-mgmt/MeetingsTab.vue';
import TasksTab from '../workbenches/meeting-mgmt/TasksTab.vue';
import BoardTab from '../workbenches/meeting-mgmt/BoardTab.vue';
import ProjectsTab from '../workbenches/meeting-mgmt/ProjectsTab.vue';
import SettingsTab from '../workbenches/meeting-mgmt/SettingsTab.vue';
import SetupWizard from '../workbenches/meeting-mgmt/SetupWizard.vue';
import AccountBindDialog from '../workbenches/meeting-mgmt/AccountBindDialog.vue';
import MobileAccessCard from '../workbenches/meeting-mgmt/MobileAccessCard.vue';
import HelpMenu from '../workbenches/meeting-mgmt/HelpMenu.vue';
import FirstTour from '../workbenches/meeting-mgmt/FirstTour.vue';
import MeetingAssistant from '../workbenches/meeting-mgmt/MeetingAssistant.vue';
import { assistBus, useAssistFocus } from '../workbenches/meeting-mgmt/assistBus';
import {
  avatarOf, errorMessage, goSettings, goTab, mm, mmBack, mmBackInline, mmBackLabel, assistantHistoryKey, mmBoot, mmHere, mmNav, mmRestoreScroll, mmSetupAutoShown, onMmEvent, openLink,
  openEnterpriseWecom, parseOpenParam, refreshBoot, resetMmSession, setMmScrollReader, type MmTab,
} from '../workbenches/meeting-mgmt/shared';
import {
  clearPeopleCache, groupPeopleByDept, lastMeetingId, loadPeople, operatorAdminId, orgScopeLabels, orgScopeReason, rememberOperatorAdmin, type MmPeople,
} from '../workbenches/meeting-mgmt/meetingUi';
import '../workbenches/service-settlement/styles.css';
import '../workbenches/meeting-mgmt/mmPolish.css';

const TABS: Array<{ key: MmTab; title: string }> = [
  { key: 'home', title: i18nT('首页') },
  { key: 'meetings', title: i18nT('会议') },
  { key: 'tasks', title: i18nT('任务') },
  { key: 'projects', title: i18nT('项目') },
  // 看板（2.1.0）：管理员 / 管理层看全公司，部门负责人看自己负责的部门；其他人看不到这个页签
  // （2.9.0 在组织里：授了「看板」页才有；全公司要看板页上有「读取明细」）
  { key: 'board', title: i18nT('看板') },
  { key: 'settings', title: i18nT('系统设置') },
];
/** 页签分组（2.2.0）：工作（首页）｜ 主线（会议、任务）｜ 归类与汇总（项目、看板）｜ 后台（系统设置，挪到最右） */
const TAB_GROUPS: Array<{ key: 'work' | 'main' | 'org' | 'admin'; tabs: MmTab[] }> = [
  { key: 'work', tabs: ['home'] },
  { key: 'main', tabs: ['meetings', 'tasks'] },
  { key: 'org', tabs: ['projects', 'board'] },
  { key: 'admin', tabs: ['settings'] },
];

const notif = useNotificationStore();
const dialog = useDialog();
const boot = mmBoot;
const me = computed(() => boot.value?.me ?? null);
/** 没发出去的企微通知条数：主进程只给管理员数（别人恒为 0） */
const pushFailed = computed(() => (me.value?.isAdmin ? boot.value?.pushFailed || 0 : 0));
const active = computed<MmTab>(() => mmNav.value.tab);
const loadError = ref('');
const demoBusy = ref(false);
const reloadKey = ref(0);
const tabRef = ref<{ refresh?: () => unknown } | null>(null);
const roleByTab = reactive<Partial<Record<MmTab, string>>>({});
/** 配置引导：管理员第一次打开（还没走完）时自动弹一次；右上角按钮随时再打开 */
const setupOpen = ref(false);

/** 页签、管理员由企业管理决定（2.9.0，组织成员 + 新版 App）：这时工作台自己的管理员名单不起作用 */
const orgManaged = computed(() => !!me.value?.orgPages);
const canAdmin = computed(() => !!me.value?.isAdmin || (!orgManaged.value && (boot.value?.settings.adminIds.length ?? 0) === 0));
const canSwitch = computed(() => !!boot.value && !boot.value.account && (boot.value.canSwitchIdentity ?? (canAdmin.value || !!operatorAdminId.value)));
/** 2.10.0：在组织里还没对应企业微信组织架构里的人（什么都不能做） */
const bindNeeded = computed(() => !!boot.value?.binding && !boot.value.binding.personId);
/** 对应身份的弹窗：有企业微信组织架构了就弹（配置引导开着时先让引导走完，引导里同步完通讯录也会让选） */
// 2.11.0：对应在云端时会议里不弹选人窗口（企业管理员授权时选）；老 App 照旧本机弹窗对应
const bindDialogOpen = computed(() => bindNeeded.value && !!boot.value?.binding?.orgReady && boot.value?.binding?.mode !== 'cloud' && !setupOpen.value);
/** 右上角的角色：企业所有者 / 管理员按企业角色，其余按企业管理在这个工作台上给的角色（没给 = 成员） */
const accountRole = computed(() => {
  const a = boot.value?.account;
  if (!a) return '';
  if (a.companyRole === 'owner') return i18nT('所有者');
  if (a.companyRole === 'admin') return i18nT('管理员');
  if (a.roleNames.length) return a.roleNames.map((x) => i18nT(x)).join(i18nT('、'));
  return a.companyRole === 'auditor' ? i18nT('审计员') : i18nT('成员');
});
async function onBound(personName: string): Promise<void> {
  clearPeopleCache();
  resetMmSession();
  await refreshBoot().catch(() => null);
  reloadKey.value += 1;
  notif.success(i18nT('已对应：你在企业微信里是 {name}', { name: personName }));
}
/** 能不能进这个页签：系统设置只给管理员，看板只给 canSeeBoard 的人；在组织里会议 / 任务 / 项目也按授权的页面 */
function pageAllowed(k: MmTab): boolean {
  if (k === 'settings') return !!me.value?.isAdmin;
  if (k === 'board') return !!me.value?.canSeeBoard;
  const pages = me.value?.orgPages;
  return !pages || pages.includes(k);
}
const visibleTabs = computed(() => TABS.filter((t) => pageAllowed(t.key)));
/** 可见性规则和原来一样（上面 visibleTabs），只是按组摆；组里一个都看不到就整组不出 */
const tabGroups = computed(() => TAB_GROUPS
  .map((g) => ({ key: g.key, tabs: visibleTabs.value.filter((t) => g.tabs.includes(t.key)) }))
  .filter((g) => g.tabs.length));
const identityKey = computed(() => `${me.value?.person?.id || 'none'}:${reloadKey.value}`);

// ── 会议助手（2.5.0）：默认开着，开 / 关记在本机；工作台窄于 ASSIST_OVERLAY_BELOW 时浮在内容上，这时只在点了按钮后才出来 ──
const ASSIST_KEY = 'mm.assistant.open';
const ASSIST_OVERLAY_BELOW = 1100;
const frameEl = ref<HTMLElement | null>(null);
const frameW = ref(0);
function readAssistPref(): boolean {
  try { return localStorage.getItem(ASSIST_KEY) !== '0'; } catch { return true; }
}
const assistPref = ref(readAssistPref());
/** 窄窗口下这次点开过（浮层不记到本机，换回宽窗口按记下的来） */
const assistOverlayOpen = ref(false);
const assistOverlay = computed(() => frameW.value > 0 && frameW.value < ASSIST_OVERLAY_BELOW);
const assistShown = computed(() => !!boot.value && !!me.value?.person && (assistOverlay.value ? assistOverlayOpen.value : assistPref.value));
function toggleAssist(): void {
  if (assistOverlay.value) { assistOverlayOpen.value = !assistOverlayOpen.value; return; }
  assistPref.value = !assistPref.value;
  try { localStorage.setItem(ASSIST_KEY, assistPref.value ? '1' : '0'); } catch { /* 存不下就只管这次 */ }
}
watch(assistOverlay, (v) => { if (!v) assistOverlayOpen.value = false; });
/** 收着的助手里有没应用的修改（页面上正预览着） */
const assistPending = computed(() => !!assistBus.minutesPreview || !!assistBus.summaryPreview);
let frameRo: ResizeObserver | null = null;
onMounted(() => {
  const el = frameEl.value;
  if (!el) return;
  frameW.value = el.clientWidth;
  if (typeof ResizeObserver === 'undefined') return;
  frameRo = new ResizeObserver(() => { frameW.value = el.clientWidth; });
  frameRo.observe(el);
});
onBeforeUnmount(() => { frameRo?.disconnect(); frameRo = null; });
useAssistFocus(() => ({ tab: active.value }));

function badgeOf(k: MmTab): number {
  const b = boot.value?.badges;
  if (!b) return 0;
  return k === 'home' ? b.home : k === 'meetings' ? b.meetings : k === 'tasks' ? b.tasks : 0;
}
function setRole(tab: MmTab, label: unknown): void {
  roleByTab[tab] = typeof label === 'string' ? label : '';
}
/** 胶囊上的角色：页签告诉的优先；系统设置页固定「管理员」；其它按全局身份兜底 */
const roleLabel = computed(() => {
  if (active.value === 'settings') return i18nT('管理员');
  const r = roleByTab[active.value];
  if (r) return r;
  return me.value?.isAdmin ? i18nT('管理员') : i18nT('项目成员');
});

// ── 全局状态标记（企微连接 + 没发出去的通知）────────────
const statusRoot = ref<HTMLElement | null>(null);
const statusOpen = ref(false);
const connOn = computed(() => !!boot.value && (boot.value.wecomConnected || boot.value.pushChannel === 'webhook'));
const connText = computed(() => (boot.value?.wecomConnected ? i18nT('企微已连接') : boot.value?.pushChannel === 'webhook' ? i18nT('群机器人已连接') : i18nT('未连接企微')));
const connDetail = computed(() => (boot.value?.wecomConnected ? i18nT('通讯录与消息卡片走企业微信') : boot.value?.pushChannel === 'webhook' ? i18nT('通知发到企微群（群机器人）') : i18nT('没有配置企业微信：通知只进系统内消息中心')));
const connTone = computed(() => (connOn.value ? 'on' : 'warn'));
const connIcon = computed(() => (connOn.value ? 'ri-checkbox-circle-line' : 'ri-error-warning-line'));
/** 标记上的字：有没发出去的通知时它优先（标红），否则是连接状态 */
const statusText = computed(() => (pushFailed.value ? i18nT('{n} 条通知没发出去', { n: pushFailed.value }) : connText.value));
const statusTone = computed(() => (pushFailed.value ? 'bad' : connTone.value));
const statusIcon = computed(() => (pushFailed.value ? 'ri-error-warning-line' : connOn.value ? 'ri-wechat-line' : 'ri-error-warning-line'));
const statusDetail = computed(() => (pushFailed.value ? i18nT('这些通知的企微卡片没发出去（系统内消息照常有），点开查看原因并重发') : connDetail.value));
function openPushFailed(): void {
  statusOpen.value = false;
  goSettings('wecom', 'push-failed');
}
function openWecomSettings(): void {
  statusOpen.value = false;
  goSettings('wecom');
}

// ── 帮助、新手引导、演示 ─────────────────────────────
const helpRef = ref<{ openGlossary?: () => void } | null>(null);
const tourRef = ref<{ start?: () => void } | null>(null);
/** 看一遍演示：和「载入演示数据」同一个条件（管理员，或者还没有管理员） */
const canDemoNow = computed(() => !!boot.value && canAdmin.value && !boot.value.account);
/** 新手引导自动弹：加载好了、选了身份、没开配置引导、在首页（每台电脑一次，FirstTour 自己记） */
const tourAuto = computed(() => !!boot.value && !!me.value?.person && !setupOpen.value && active.value === 'home');
function replayTour(): void {
  if (active.value !== 'home') goTab('home');
  tourRef.value?.start?.();
}
function openGlossary(): void {
  helpRef.value?.openGlossary?.();
}

// ── 返回（2.2.0）────────────────────────────────────
const rootEl = ref<HTMLElement | null>(null);
const backLabel = mmBackLabel;
let restoreTimer: ReturnType<typeof setTimeout> | null = null;
/** 返回后：等页签内容出来（能滚到那么远了）再滚过去，最多等 2 秒；读走后置 null */
watch(mmRestoreScroll, (top) => {
  if (top == null) return;
  if (restoreTimer) clearTimeout(restoreTimer);
  const t0 = Date.now();
  const step = (): void => {
    restoreTimer = null;
    const el = rootEl.value;
    if (!el) { mmRestoreScroll.value = null; return; }
    const reachable = el.scrollHeight - el.clientHeight >= top;
    if (!reachable && Date.now() - t0 < 2000) { restoreTimer = setTimeout(step, 50); return; }
    el.scrollTop = top;
    mmRestoreScroll.value = null;
  };
  restoreTimer = setTimeout(step, 0);
});

// ── 身份切换 ──────────────────────────────────────
const idRoot = ref<HTMLElement | null>(null);
const switcherOpen = ref(false);
const idQuery = ref('');
const idLoading = ref(false);
const idError = ref('');
const switching = ref(false);
const people = ref<MmPeople>({ depts: [], people: [] });
const idGroups = computed(() => groupPeopleByDept(people.value, idQuery.value));
const operatorName = computed(() => people.value.people.find((p) => p.id === operatorAdminId.value)?.name || '');
/** 身份列表里的「管理员」标记：在组织里管理员由企业管理定，工作台自己的名单不算，不标 */
const isAdminId = (id: string) => !orgManaged.value && (boot.value?.settings.adminIds || []).includes(id);

async function openSwitcher(): Promise<void> {
  if (!canSwitch.value) return;
  switcherOpen.value = true;
  idQuery.value = '';
  idLoading.value = true;
  idError.value = '';
  try { people.value = await loadPeople(); } catch (e) { idError.value = errorMessage(e); } finally { idLoading.value = false; }
}
function toggleSwitcher(): void {
  if (switcherOpen.value) { switcherOpen.value = false; return; }
  void openSwitcher();
}
async function switchTo(personId: string): Promise<void> {
  if (switching.value) return;
  if (personId === me.value?.person?.id) { switcherOpen.value = false; return; }
  switching.value = true;
  idError.value = '';
  try {
    await mm('identity.set', { personId });
    await refreshBoot();
    switcherOpen.value = false;
    const name = me.value?.person?.name || '';
    notif.success(i18nT('当前身份已切换为 {name}', { name }));
  } catch (e) {
    idError.value = errorMessage(e);
    notif.error(errorMessage(e));
  } finally {
    switching.value = false;
  }
}
// ── 手机端（右上角按钮弹出） ──────────────────────
const mobRoot = ref<HTMLElement | null>(null);
const mobileOpen = ref(false);
function onDocKey(ev: KeyboardEvent): void {
  if (ev.key === 'Escape' && mobileOpen.value) mobileOpen.value = false;
  if (ev.key === 'Escape' && statusOpen.value) statusOpen.value = false;
}

function onDocDown(ev: MouseEvent): void {
  if (statusOpen.value && ev.target instanceof Node && !statusRoot.value?.contains(ev.target)) statusOpen.value = false;
  // 二维码放大层 Teleport 到 body，不在 mobRoot 里：点它不算点外面
  if (mobileOpen.value && ev.target instanceof Element && !mobRoot.value?.contains(ev.target) && !ev.target.closest('.mm-mob-modal')) mobileOpen.value = false;
  if (!switcherOpen.value) return;
  const root = idRoot.value;
  if (root && ev.target instanceof Node && root.contains(ev.target)) return;
  switcherOpen.value = false;
}

// ── 加载与刷新 ────────────────────────────────────
async function reload(): Promise<void> {
  loadError.value = '';
  try { await refreshBoot(); } catch (e) { loadError.value = errorMessage(e); }
}
/**
 * 载入演示数据（空组织时的「载入演示数据」、首页「看一遍演示」、帮助菜单共用）。
 * 现有的是正式数据时主进程不直接动手、返回 needConfirm：不在这里另做一个确认，交给「系统设置 → 演示数据」里原来那个
 * 列出会被替换多少的确认（只有管理员进得去；不是管理员时提示找管理员）。
 */
async function startDemo(): Promise<void> {
  if (demoBusy.value) return;
  // 起步区 / 帮助里的「看一遍演示」：和系统设置里的「载入」一样先说清会替换什么（演示数据写进当前账号，会盖掉现有的会议和任务）；
  // 还没有任何组织人员时没有可替换的，不问
  const ok = (boot.value?.org.peopleCount ?? 0) === 0 || await dialog.confirm({
    title: i18nT('载入演示数据'),
    message: i18nT('载入演示组织和示例项目？现有的组织、项目、会议（含上传的文件）、任务和通知会被演示数据替换。'),
    confirmLabel: i18nT('载入'),
  });
  if (!ok) return;
  demoBusy.value = true;
  try {
    const r = await mm<{ ok?: boolean; needConfirm?: unknown } | null>('demo.load');
    if (r && r.ok === false && r.needConfirm) {
      if (me.value?.isAdmin) {
        goSettings('demo');
        notif.info(i18nT('工作台里已有正式数据：请在「演示数据」里看清会替换哪些数据，确认后再载入'));
      } else {
        notif.warn(i18nT('工作台里已有正式数据，载入演示数据要管理员在「系统设置 → 演示数据」里确认'));
      }
      return;
    }
    clearPeopleCache();
    await refreshBoot();
    reloadKey.value += 1;
    notif.success(i18nT('演示数据已载入'));
  } catch (e) {
    notif.error(errorMessage(e));
  } finally {
    demoBusy.value = false;
  }
}

let timer: ReturnType<typeof setTimeout> | null = null;
function scheduleRefresh(): void {
  if (timer) return;
  timer = setTimeout(() => {
    timer = null;
    void refreshBoot().catch(() => { /* 下次事件再刷 */ });
    try { void tabRef.value?.refresh?.(); } catch { /* 页签自己处理 */ }
  }, 300);
}

/** 通讯录换了（企微同步 / 导入）、当前身份不在里面，且这台电脑上能选身份：要先选「你是谁」 */
const needPickMe = computed(() => !!boot.value && !me.value?.person && boot.value.org.peopleCount > 0 && !!boot.value.canSwitchIdentity);
// 2.10.0：在组织里已经有企业微信组织架构、还没对应身份时，先弹对应身份，对应好再自动弹配置引导
// 2.12.2：企业微信由企业管理统一配置、这台电脑还没有通讯录时也不自己弹 —— 引导里没有能在会议里做完的事（会议页上的说明卡告诉他怎么办）
const managedNoDirectory = computed(() => bindNeeded.value && !!boot.value?.wecomOrg && !boot.value?.binding?.orgReady);
watch(() => !!boot.value?.setupPending && !(bindNeeded.value && !!boot.value?.binding?.orgReady) && !managedNoDirectory.value, (p) => {
  if (p && !mmSetupAutoShown.value) { mmSetupAutoShown.value = true; setupOpen.value = true; }
}, { immediate: true });
// 进来就要选人：直接弹配置引导，第一屏就是「你是哪一位」（不用先去右上角找选身份）
watch(needPickMe, (v) => { if (v) setupOpen.value = true; }, { immediate: true });
function onSetupDone(): void {
  setupOpen.value = false;
  clearPeopleCache();
  reloadKey.value += 1;
  // 2.12.2：还不能用（等企业管理里的企业微信 / 等授权时选人）时不说「可以开始使用了」
  if (bindNeeded.value) notif.info(i18nT('配置引导已关闭：会议还不能用，按页面上的说明处理'));
  else notif.success(i18nT('配置已保存，可以开始使用了'));
}

// ── 2.12.2：会议还不能用时的整页说明卡 ─────────────────────
/**
 * 下面没有内容时（在组织里还没对应身份 / 还没有组织人员又没选身份 / 还没选身份）整块显示说明卡；
 * 正在看系统设置（不用选身份也能看）时不挡。
 */
const blocked = computed<'bind' | 'no-org' | 'no-person' | null>(() => {
  if (!boot.value) return null;
  if (bindNeeded.value) return 'bind';
  if (me.value?.person || active.value === 'settings') return null;
  return boot.value.org.peopleCount === 0 ? 'no-org' : 'no-person';
});
/** 接下来会怎样（只在组织里还没对应身份时说） */
const blockedNext = computed(() => {
  if (blocked.value !== 'bind') return '';
  const b = boot.value;
  if (b?.wecomOrg?.following) return i18nT('正在取企业管理里的企业微信配置，完成后这里会自动刷新。');
  if (b?.binding?.mode !== 'cloud' && b?.binding?.orgReady) return '';
  return companyAdmin.value
    ? i18nT('配好后这台电脑会自动收到，回到这个页面时会自动检查；也可以点「刷新」立即检查。')
    : i18nT('企业管理员处理好后，回到这个页面时会自动检查；也可以点「刷新」立即检查。');
});
/** 企业管理员名单（宿主 App 2.0.39 起给）：「林晓（所有者）、周启明（管理员）」 */
const adminList = computed(() => {
  const list = Array.isArray(boot.value?.admins) ? boot.value!.admins! : [];
  return list.slice(0, 5).filter((a) => a && a.name).map((a) => {
    const role = a.role === 'owner' ? i18nT('所有者') : i18nT('管理员');
    return a.title ? i18nT('{name}（{role} · {title}）', { name: a.name, role, title: a.title }) : i18nT('{name}（{role}）', { name: a.name, role });
  }).join(i18nT('、'));
});
const rechecking = ref(false);
/** 「刷新」：向组织核对一次、跟上企业管理里的企业微信，再重新加载工作台 */
async function recheck(): Promise<void> {
  if (rechecking.value) return;
  rechecking.value = true;
  try {
    if (bindNeeded.value) { try { await mm('org.recheck'); } catch { /* 老版本主进程没有这个动作：照样重新加载 */ } }
    clearPeopleCache();
    await refreshBoot();
    loadError.value = '';
  } catch (e) {
    notif.error(errorMessage(e));
  } finally {
    rechecking.value = false;
  }
}

// 管理员身份记下来：切成别人后还能切回来
watch(() => me.value, (m) => {
  if (m?.isAdmin && m.person?.id) rememberOperatorAdmin(m.person.id);
}, { immediate: true });
// 身份变了：角色胶囊重新由页签上报；换了人（不是第一次加载）时来路、正打开的对象、上次选中的会议都清掉
// （上一个人打开过的对象，这个人未必看得到；页签留在原处、回到列表）
watch(() => me.value?.person?.id, (id, prev) => {
  for (const k of Object.keys(roleByTab)) delete roleByTab[k as MmTab];
  if (!prev || id === prev) return;
  resetMmSession();
  lastMeetingId.value = '';
  if (mmNav.value.link) goTab(mmNav.value.tab);
});
// 系统设置只对管理员显示；看板只对 canSeeBoard 的人；在组织里没授的页面也回首页 ——
// 但从首页待办、通知点进去的那一条（mmHere）照常打开办理，关掉详情后再回首页
watch([active, () => me.value?.isAdmin, () => me.value?.canSeeBoard, () => me.value?.orgPages, mmHere, boot], () => {
  if (!boot.value || pageAllowed(active.value)) return;
  if ((active.value === 'settings' || active.value === 'board') || !mmHere.value) goTab('home');
});

// 点了「转写完成 / 失败」的系统通知：主进程把窗口导航到 ?mmOpen=meeting:<id>，这里打开会议详情，再把参数去掉（刷新不重复打开）
const route = useRoute();
const router = useRouter();
/** 2.11.1：组织里的企业所有者 / 企业管理员 —— 没对应企业微信时自己去「工作台权限」给自己授权 */
const companyAdmin = computed(() => ['owner', 'admin'].includes(String(boot.value?.account?.companyRole || '')));
/** 打开 App 的「企业管理 → 工作台权限」并选中本工作台（组织里的工作台 id 是 wb-meeting） */
function openWorkbenchGrants(): void {
  void router.push({ path: '/enterprise', query: { section: 'workbenches', wb: 'wb-meeting' } });
}
/**
 * 每次进工作台都从首页开始（用户 2026-12-06）：不记上次停在哪个页签，离开工作台（去了别的页面）时把页签收回首页、
 * 连同上次打开的对象一起清掉。只是地址栏参数变了不算离开 —— 通知入口去掉 ?mmOpen 后宿主按完整地址整页重挂一次，
 * 重挂后还要接着打开那场会议 / 任务。
 */
const entryPath = route?.path || '';
function resetNavOnLeave(): void {
  if ((route?.path || '') === entryPath) return;
  if (mmNav.value.tab !== 'home' || mmNav.value.link) goTab('home');
  // 2.2.0：来路、当前对象、各页签的筛选也一起清掉（每次进来都从首页开始）
  resetMmSession();
}
function applyRouteOpen(): void {
  const q = (route?.query || {}) as Record<string, unknown>;
  const link = parseOpenParam(q.mmOpen);
  if (!link) return;
  openLink(link);
  const rest: Record<string, any> = {};
  for (const [k, v] of Object.entries(q)) if (k !== 'mmOpen' && k !== 'mmN') rest[k] = v;
  try { void Promise.resolve(router?.replace?.({ path: route.path, query: rest })).catch(() => {}); } catch { /* 测试替身没有 replace */ }
}
watch(() => [route?.query?.mmOpen, route?.query?.mmN], applyRouteOpen, { immediate: true });

// ── 顶部页签滑动指示条（GPU transform，不触发重排）与固定页头高度测量 ──
const headEl = ref<HTMLElement | null>(null);
const headHeight = ref(0);
const wbHeadStyle = computed(() => (headHeight.value ? { '--mm-head-h': `${headHeight.value}px` } : undefined));
const tabsEl = ref<HTMLElement | null>(null);
const tabInk = reactive({ left: 0, width: 0, ready: false, animate: false });
const tabInkStyle = computed(() => (tabInk.ready
  ? { transform: `translateX(${tabInk.left}px) scaleX(${tabInk.width})`, opacity: '1' }
  : { opacity: '0' }));
let tabsRo: ResizeObserver | null = null;
function measureHeadHeight(): void {
  const h = headEl.value?.offsetHeight ?? 0;
  if (h > 0) headHeight.value = h;
}
function measureTabInk(allowAnimate = true): void {
  const nav = tabsEl.value;
  if (!nav) return;
  const cur = nav.querySelector<HTMLElement>('.mm-tab.active');
  if (!cur) { tabInk.ready = false; return; }
  const left = cur.offsetLeft;
  const width = cur.offsetWidth;
  if (width <= 0) { tabInk.ready = false; return; }
  tabInk.animate = allowAnimate && tabInk.ready;
  tabInk.left = left;
  tabInk.width = width;
  tabInk.ready = true;
}
watch([active, tabGroups], () => { void nextTick(() => measureTabInk(true)); });
// 对应好身份后页签才出来：重新挂上尺寸监听、量一次下划线
watch(bindNeeded, () => {
  void nextTick(() => {
    if (tabsEl.value && tabsRo) tabsRo.observe(tabsEl.value);
    measureHeadHeight();
    measureTabInk(false);
  });
});

let off: (() => void) | null = null;
onMounted(() => {
  // 「返回」要记下离开时滚到哪：滚动的是外壳根节点
  setMmScrollReader(() => rootEl.value?.scrollTop ?? 0);
  void nextTick(() => {
    measureHeadHeight();
    measureTabInk(false);
  });
  if (typeof ResizeObserver !== 'undefined') {
    tabsRo = new ResizeObserver(() => {
      measureHeadHeight();
      measureTabInk(false);
    });
    if (tabsEl.value) tabsRo.observe(tabsEl.value);
    if (headEl.value) tabsRo.observe(headEl.value);
  }
  void reload();
  off = onMmEvent((ev) => {
    if (!ev) return;
    if (ev.type === 'changed') {
      if (ev.scope === 'org' || ev.scope === 'all') clearPeopleCache();
      scheduleRefresh();
    } else if (ev.type === 'mobile' && boot.value) {
      boot.value = { ...boot.value, mobile: { running: ev.running, url: ev.url } };
    }
  });
  document.addEventListener('mousedown', onDocDown);
  document.addEventListener('keydown', onDocKey);
  window.addEventListener('focus', onWinFocus);
  document.addEventListener('visibilitychange', onWinFocus);
});
/** 2.11.0：还没对应（等企业管理员在「工作台权限」里选）时，回到窗口就再看一眼，管理员选好了直接能用 */
function onWinFocus(): void {
  if (document.visibilityState === 'hidden' || !bindNeeded.value || boot.value?.binding?.mode !== 'cloud') return;
  scheduleRefresh();
}
onBeforeUnmount(() => {
  window.removeEventListener('focus', onWinFocus);
  document.removeEventListener('visibilitychange', onWinFocus);
  off?.();
  tabsRo?.disconnect();
  tabsRo = null;
  if (timer) clearTimeout(timer);
  if (restoreTimer) clearTimeout(restoreTimer);
  setMmScrollReader(() => 0);
  document.removeEventListener('mousedown', onDocDown);
  document.removeEventListener('keydown', onDocKey);
});
// 页签都卸载完了再收回首页（它们在盯 mmNav，卸载前改会让正要走的页签再响应一次）
onUnmounted(resetNavOnLeave);
</script>

<style scoped>
/* 外框：左工作台、右会议助手（2.5.0）。外框接替原来 .mm-wb 在页面里的 flex: 1 */
.mm-wbframe { position: relative; display: flex; flex: 1; min-height: 0; width: 100%; }
.mm-wbframe__assist { flex: 0 0 360px; width: 360px; min-width: 0; }
/* 收起后的把手：贴在面板原来的位置（右边缘，从右到左时在左边缘），整条可点 */
.mm-assist-rail {
  position: relative; flex: 0 0 34px; width: 34px; display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 14px 0 0;
  margin-block-start: var(--mm-head-h, 0px); border: none; border-inline-start: 1px solid var(--mm-line, var(--color-border));
  background: var(--color-bg-card); color: var(--color-brand); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
  transition: background-color var(--mm-t-fast, .15s) ease;
}
.mm-assist-rail:hover { background: color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)); }
.mm-assist-rail:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-assist-rail > i { font-size: 17px; }
.mm-assist-rail__text { writing-mode: vertical-rl; letter-spacing: .12em; color: var(--color-text-secondary); }
.mm-assist-rail:hover .mm-assist-rail__text { color: var(--color-brand); }
.mm-assist-rail__dot { position: absolute; inset-block-start: 10px; inset-inline-end: 6px; width: 8px; height: 8px; border-radius: 50%; background: var(--color-warning, #f59e0b); box-shadow: 0 0 0 2px var(--color-bg-card); }
/* 浮层从页头下面开始：页头的「会议助手」开关、身份胶囊不被盖住 */
.mm-wbframe.assist-overlay .mm-wbframe__assist { position: absolute; inset-block-start: var(--mm-head-h, 0px); inset-block-end: 0; inset-inline-end: 0; z-index: 40; width: min(360px, 100%); height: auto; }
.mm-assist-toggle.on { border-color: var(--color-brand); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 8%, transparent); }
.mm-wb { display: grid; gap: 20px; padding: 0 28px 48px; max-width: 1360px; margin: 0 auto; width: 100%; box-sizing: border-box; flex: 1; min-height: 0; overflow-y: auto; align-content: start; }
/* 固定吸顶页头：滚动时始终停在顶部，毛玻璃背景同时适配白天 / 夜间主题 */
.mm-head {
  position: sticky; top: 0; z-index: 20;
  display: grid; gap: 2px;
  margin: 0 -28px; padding: 14px 28px 0;
  background: color-mix(in srgb, var(--color-bg-primary, var(--color-bg, #f6f7f8)) 90%, transparent);
  backdrop-filter: blur(12px); -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle));
}
.mm-head__top { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding-bottom: 10px; }
.mm-head__top :deep(.page-back) { align-self: center; }
.mm-mark { width: 8px; height: 8px; border-radius: 2.5px; background: var(--color-brand); flex: 0 0 auto; margin-inline-start: 2px; }
.mm-head h1 { margin: 0; font-size: 18px; font-weight: 700; letter-spacing: -.02em; white-space: nowrap; }
.mm-head__where { display: flex; align-items: center; gap: 10px; min-width: 0; }
.mm-head__tools { display: flex; align-items: center; gap: 6px; flex-wrap: wrap; justify-content: flex-end; }
.mm-grow { flex: 1; }

/* 全局状态标记：一个胶囊；正常灰、没连企微橙、有没发出去的通知红 */
.mm-status { position: relative; }
.mm-wecom {
  display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 9px 0 11px; border-radius: var(--radius-pill); cursor: pointer; white-space: nowrap;
  font: inherit; font-size: var(--font-size-sm); font-weight: 500; color: var(--color-text-secondary);
  border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card);
  transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-wecom:hover { border-color: color-mix(in srgb, var(--color-brand) 40%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 4%, var(--color-bg-card)); }
.mm-wecom:active { transform: scale(0.97); }
.mm-wecom:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 2px; }
.mm-wecom.on > i:first-child { color: var(--color-success); }
.mm-wecom.warn { color: var(--color-warning); border-color: color-mix(in srgb, var(--color-warning) 35%, var(--color-border)); }
.mm-wecom.bad {
  color: var(--color-danger); font-weight: 600;
  border-color: color-mix(in srgb, var(--color-danger) 35%, transparent); background: color-mix(in srgb, var(--color-danger) 8%, transparent);
}
.mm-wecom.bad:hover { background: color-mix(in srgb, var(--color-danger) 14%, transparent); }
.mm-wecom__caret { opacity: .65; transition: transform 180ms var(--mm-ease-out); }
.mm-wecom[aria-expanded="true"] .mm-wecom__caret { transform: rotate(180deg); }
.mm-status__panel {
  position: absolute; inset-inline-end: 0; top: calc(100% + 6px); z-index: 40; width: 296px; padding: 14px 16px; display: grid; gap: 8px; justify-items: start;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-elevated, var(--color-bg-card));
  box-shadow: var(--mm-shadow-pop); transform-origin: top right;
}
[dir='rtl'] .mm-status__panel { transform-origin: top left; }
.mm-status__conn { margin: 0; display: flex; align-items: center; gap: 6px; font-size: 13px; }
.mm-status__conn.on i { color: var(--color-success); }
.mm-status__conn.warn { color: var(--color-warning); }
.mm-status__desc { margin: 0; font-size: 12px; line-height: 1.55; color: var(--color-text-secondary); }
.mm-status__fail { margin: 0; display: flex; align-items: flex-start; gap: 6px; font-size: 12.5px; line-height: 1.55; color: var(--color-danger); }
.mm-status__fail i { margin-top: 2px; }
.mm-status__panel .ss-link { display: inline-flex; align-items: center; gap: 2px; font-size: 12.5px; }

.mm-mobbtn { position: relative; }
.mm-mobbtn > .ss-btn.on { border-color: var(--color-brand); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.mm-mobbtn__dot { width: 6px; height: 6px; border-radius: 50%; background: var(--color-text-tertiary, var(--color-border)); margin-inline-start: 2px; transition: background-color var(--mm-t-base) ease, box-shadow var(--mm-t-base) ease; }
.mm-mobbtn__dot.on { background: var(--color-success); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-success) 18%, transparent); }
.mm-mobbtn__panel { position: absolute; inset-inline-end: 0; top: calc(100% + 6px); z-index: 40; width: min(440px, calc(100vw - 48px)); max-height: min(640px, calc(100vh - 140px)); overflow-y: auto; border-radius: var(--radius-6); box-shadow: var(--mm-shadow-pop); transform-origin: top right; }
[dir='rtl'] .mm-mobbtn__panel { transform-origin: top left; }
.mm-mobbtn__panel :deep(.mm-mob) { margin: 0; }

/* 组织数据范围：比身份胶囊轻一级（说明性的，不能点） */
.mm-scope {
  display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 10px; border-radius: var(--radius-pill);
  border: 1px solid var(--color-border); background: var(--color-bg-card); color: var(--color-text-secondary);
  font-size: var(--font-size-sm); white-space: nowrap; cursor: help;
}
.mm-scope.warn { border-color: color-mix(in srgb, var(--color-warning) 40%, transparent); background: color-mix(in srgb, var(--color-warning) 10%, transparent); color: var(--color-warning); }
.mm-id { position: relative; }
.mm-id__pill {
  display: inline-flex; align-items: center; gap: 4px; height: 30px; padding: 0 12px; border-radius: var(--radius-pill);
  border: 1px solid color-mix(in srgb, var(--color-brand) 22%, transparent);
  background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand);
  font: inherit; font-size: var(--font-size-sm); font-weight: 600; white-space: nowrap; cursor: default;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, border-color var(--mm-t-fast) ease;
}
.mm-id__pill.switchable { cursor: pointer; }
.mm-id__pill.switchable:hover { background: color-mix(in srgb, var(--color-brand) 16%, transparent); border-color: color-mix(in srgb, var(--color-brand) 36%, transparent); }
.mm-id__pill.switchable:active { transform: scale(0.97); }
.mm-id__pill:disabled { opacity: .55; }
.mm-id__caret { transition: transform 180ms var(--mm-ease-out); }
.mm-id__pill.open .mm-id__caret { transform: rotate(180deg); }
.mm-id__panel {
  position: absolute; inset-inline-end: 0; top: calc(100% + 6px); z-index: 40; width: 304px; max-height: 460px;
  display: grid; grid-template-rows: auto auto auto minmax(0, 1fr); gap: 8px; padding: 12px;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-5); background: var(--color-bg-elevated, var(--color-bg-card));
  box-shadow: var(--mm-shadow-pop); transform-origin: top right;
}
[dir='rtl'] .mm-id__panel { transform-origin: top left; }
.mm-id__tip { margin: 0; font-size: 11.5px; color: var(--color-text-secondary); line-height: 1.5; }
.mm-id__back { display: inline-flex; align-items: center; gap: 6px; height: 30px; padding: 0 10px; border-radius: var(--radius-3); border: 1px dashed var(--color-brand); background: transparent; color: var(--color-brand); font: inherit; font-size: var(--font-size-sm); font-weight: 600; cursor: pointer; transition: background-color var(--mm-t-fast) ease; }
.mm-id__back:hover { background: color-mix(in srgb, var(--color-brand) 8%, transparent); }
.mm-id__search { height: 32px; border-radius: var(--radius-3); border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-input); color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); padding: 0 10px; transition: border-color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-id__search:focus { outline: none; background: var(--color-bg-card); border-color: var(--color-brand); box-shadow: var(--mm-ring); }
.mm-id__state { margin: 0; font-size: 12.5px; color: var(--color-text-secondary); display: flex; gap: 6px; align-items: center; }
.mm-id__state.danger { color: var(--color-danger); }
.mm-id__list { overflow-y: auto; min-height: 0; display: grid; gap: 2px; align-content: start; }
.mm-id__list h5 { margin: 8px 0 2px; padding: 0 6px; font-size: 11px; color: var(--color-text-muted); font-weight: 600; letter-spacing: .02em; }
.mm-id__row { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-primary); font: inherit; font-size: var(--font-size-md); text-align: start; cursor: pointer; transition: background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease; }
.mm-id__row:hover { background: var(--color-bg-hover); }
.mm-id__row.on { background: color-mix(in srgb, var(--color-brand) 10%, transparent); color: var(--color-brand); font-weight: 600; }
.mm-id__row small { color: var(--color-text-secondary); font-size: 11.5px; flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-id__name { white-space: nowrap; }
.mm-id__tag { font-size: 10.5px; font-weight: 600; padding: 1px 6px; border-radius: var(--radius-pill); background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-av { width: 24px; height: 24px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--color-on-accent); font-size: 11.5px; font-weight: 700; flex: 0 0 auto; }

/* 页签分组：直接贴齐页头底线，无额外外框 */
.mm-tabs { position: relative; display: flex; align-items: stretch; gap: 2px; margin-bottom: -1px; overflow-x: auto; overflow-y: hidden; scrollbar-width: none; }
.mm-tabs::-webkit-scrollbar { display: none; }
.mm-tabs__group { display: flex; gap: 2px; flex: none; }
.mm-tabs__group.g-admin { margin-inline-start: auto; padding-inline-start: 16px; }
.mm-tabs__sep { flex: none; align-self: center; width: 1px; height: 14px; margin: 0 8px; background: var(--mm-line-soft, var(--color-border-subtle)); }
.mm-tab {
  position: relative; display: inline-flex; align-items: center; gap: 6px; padding: 9px 14px 11px; border: none; background: transparent; cursor: pointer;
  font: inherit; font-size: 14px; font-weight: 500; color: var(--color-text-secondary); white-space: nowrap; flex: 0 0 auto;
  border-radius: var(--radius-3) var(--radius-3) 0 0;
  transition: color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease;
}
.mm-tab::after { content: ''; position: absolute; inset-inline: 10px; bottom: 0; height: 2px; border-radius: 2px 2px 0 0; background: transparent; transition: background-color var(--mm-t-fast) ease; }
.mm-tab:hover { color: var(--color-text-primary); background: color-mix(in srgb, var(--color-text-primary) 3%, transparent); }
.mm-tab:focus-visible { outline: 2px solid var(--color-brand); outline-offset: -2px; }
.mm-tab.active { color: var(--color-brand); font-weight: 600; }
.mm-tabs:not(.has-ink) .mm-tab.active::after { background: var(--color-brand); }
.mm-tabs__ink {
  position: absolute; left: 0; bottom: 0; width: 1px; height: 2.5px; border-radius: 2px 2px 0 0;
  background: var(--color-brand); transform-origin: 0 50%; pointer-events: none; opacity: 0;
}
.mm-tabs__ink.animate { transition: transform 240ms var(--mm-ease-in-out), opacity 140ms ease; }
.mm-badge { font-style: normal; font-size: 11px; font-weight: 700; min-width: 17px; height: 17px; padding: 0 5px; border-radius: 9px; background: var(--color-danger); color: var(--color-on-accent); display: inline-flex; align-items: center; justify-content: center; font-variant-numeric: tabular-nums; }

.mm-setup { align-items: center; }
.mm-setup span { flex: 1; }
/* 2.12.2：会议还不能用时的整页说明卡（占住正文区，不是一条横幅） */
.mm-blocked { display: flex; justify-content: center; align-items: flex-start; padding: clamp(28px, 9vh, 96px) 0 24px; min-height: 52vh; animation: mm-view-enter 210ms var(--mm-ease-out) both; }
.mm-blocked__card {
  display: grid; justify-items: center; gap: 12px; width: min(560px, 100%); box-sizing: border-box; padding: 36px 36px 28px; text-align: center;
  border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-6, 14px); background: var(--color-bg-card); box-shadow: var(--mm-shadow-hover, 0 4px 14px rgba(15, 23, 42, .08));
}
.mm-blocked__icon {
  display: grid; place-items: center; width: 56px; height: 56px; border-radius: 16px; font-size: 26px;
  color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 10%, var(--color-bg-card));
}
.mm-blocked[data-kind="bind"] .mm-blocked__icon { color: var(--color-warning, #d97706); background: color-mix(in srgb, var(--color-warning, #f59e0b) 12%, var(--color-bg-card)); }
.mm-blocked__title { margin: 4px 0 0; font-size: 19px; font-weight: 700; letter-spacing: -.01em; color: var(--color-text-primary); }
.mm-blocked__why { margin: 0; max-width: 46ch; font-size: 14px; line-height: 1.7; color: var(--color-text-secondary); }
.mm-blocked__next {
  display: flex; align-items: flex-start; gap: 6px; margin: 0; max-width: 46ch; padding: 8px 12px; border-radius: var(--mm-ctl-r, 8px);
  background: var(--mm-surface-quiet, var(--color-bg-hover)); font-size: 13px; line-height: 1.6; color: var(--color-text-secondary); text-align: start;
}
.mm-blocked__next > i { margin-top: 2px; flex: none; color: var(--color-text-tertiary, var(--color-text-secondary)); }
.mm-blocked__contact {
  display: flex; align-items: flex-start; gap: 10px; width: 100%; box-sizing: border-box; padding: 12px 14px; text-align: start;
  border: 1px solid var(--mm-line-soft, var(--color-border)); border-radius: var(--mm-ctl-r, 8px);
}
.mm-blocked__contact > i { font-size: 18px; color: var(--color-brand); margin-top: 1px; flex: none; }
.mm-blocked__contact > div { display: grid; gap: 2px; min-width: 0; }
.mm-blocked__contact strong { font-size: 14px; color: var(--color-text-primary); }
.mm-blocked__contact span { font-size: 13px; line-height: 1.6; color: var(--color-text-secondary); overflow-wrap: anywhere; }
.mm-blocked__actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-top: 6px; }
.mm-blocked__actions .ss-btn { display: inline-flex; align-items: center; gap: 6px; }
.mm-body { display: grid; grid-template-columns: minmax(0, 1fr); gap: 16px; min-width: 0; }
.mm-body > * { animation: mm-view-enter 210ms var(--mm-ease-out) both; }

/* 返回：页签下面一条窄行 */
.mm-backrow { display: flex; align-items: center; margin: -8px 0 -8px; }
.mm-backrow__btn {
  display: inline-flex; align-items: center; gap: 5px; height: 28px; padding: 0 10px 0 6px; border: none; border-radius: var(--radius-3); cursor: pointer;
  background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; font-weight: 500;
  transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease;
}
.mm-backrow__btn:hover { background: var(--color-bg-hover); color: var(--color-brand); }
.mm-backrow__btn:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-backrow__btn > i { font-size: 15px; transition: transform var(--mm-t-fast) var(--mm-ease-out); }
.mm-backrow__btn:hover > i { transform: translateX(-2px); }
[dir='rtl'] .mm-backrow__btn > i { transform: scaleX(-1); }
[dir='rtl'] .mm-backrow__btn:hover > i { transform: scaleX(-1) translateX(-2px); }
.spin { animation: mm-spin .85s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .mm-tabs__ink.animate { transition: none; }
  .mm-body > * { animation: mm-overlay-in 120ms ease both; }
  .mm-wecom:active, .mm-id__pill.switchable:active, .mm-backrow__btn:hover > i { transform: none; }
  .spin { animation: none; }
}
</style>

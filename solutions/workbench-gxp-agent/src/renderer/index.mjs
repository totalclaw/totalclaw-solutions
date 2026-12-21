/**
 * GxP AI 智能体平台（渲染入口，ESM）。左侧十一个模块，右侧页面；受控记录统一在记录页查看、审核、批准、导出。
 * 不 import 'vue'：用 sdk.vue。
 */
import { CSS, makeUi } from './ui.mjs';
import { recordView } from './record.mjs';
import { overviewPage, recordsPage, kbPage, agentsPage } from './pages-a.mjs';
import { translatePage, regsPage, checkPage, dataPage, auditPage, platformPage } from './pages-b.mjs';
import { connectPage, trialPage } from './pages-c.mjs';
import { meetingPage } from './pages-meeting.mjs';
import { acceptPage } from './pages-accept.mjs';
import { makeDemo } from './demo.mjs';
import { searchBox } from './search.mjs';

export default function createSolution(sdk) {
  const { defineComponent, h, reactive, onMounted, onUnmounted } = sdk.vue;
  const t = (s, p) => sdk.t(s, p);

  const store = reactive({
    nav: 'overview',
    meta: null,
    dash: null,
    busy: {},
    openId: null, // 正在查看的受控记录
    back: null,
    kbDocs: [],
    regs: [],
    agents: [],
    tick: 0, // 记录变化时 +1，列表页据此刷新
    navSeq: 0, // 演示模式切页时 +1，强制重建页面
    demoView: null, // 演示模式：{ nav, tab, payload } 让页面打开指定页签 / 结果
    jump: null, // 搜索框跳转：{ nav, tab, agentId, ask, q, need }，目标页面 setup 时取走一次
    jumpNote: null, // 搜索框按需求跳转后页面顶部的说明：{ need, label, via }
    demoMeeting: null,
    demo: null,
    modalErr: null, // 弹窗里显示的失败原因
    kbPick: null, // 知识库选文件弹窗：{ title, multiple, sel, q, only, resolve }
  });
  const ui = makeUi(sdk, store);

  /** 调主进程：busy 标记 + 失败提示；返回结果或 undefined */
  async function run(key, action, payload, o = {}) {
    store.busy[key] = true;
    store.modalErr = null;
    try {
      const r = await sdk.invoke(action, payload ? JSON.parse(JSON.stringify(payload)) : payload);
      if (o.ok) sdk.notify.success(typeof o.ok === 'function' ? o.ok(r) : o.ok);
      return r;
    } catch (e) {
      const msg = (e && e.message) || String(e);
      sdk.notify.error(msg);
      // 弹窗开着时宿主通知条被遮罩挡住，原因再写进弹窗里（ui.modal 显示）
      if (typeof document !== 'undefined' && document.querySelector('.gxp-mask')) store.modalErr = msg;
      if (o.throw) throw e;
      return undefined;
    } finally {
      store.busy[key] = false;
    }
  }
  const call = (action, payload) => sdk.invoke(action, payload ? JSON.parse(JSON.stringify(payload)) : payload);

  async function refreshMeta() {
    store.meta = await call('meta');
  }
  async function refreshDash() {
    store.dash = await call('dashboard').catch(() => store.dash);
  }
  async function refreshKb() {
    store.kbDocs = (await call('kb.list').catch(() => null)) || store.kbDocs;
  }
  async function refreshRegs() {
    store.regs = (await call('regs.list').catch(() => null)) || store.regs;
  }
  async function refreshAgents() {
    store.agents = (await call('agents.list').catch(() => null)) || store.agents;
  }
  function openRecord(r) {
    if (!r) return;
    store.back = store.nav;
    store.openId = r.id || r;
    store.tick++;
    void refreshDash();
  }
  function go(nav) {
    store.openId = null;
    store.jumpNote = null;
    store.nav = nav;
  }
  /** 跳到某页的某个页签（搜索框用）：navSeq+1 强制重建页面，页面 setup 里 initView 取走参数 */
  function jump(v) {
    store.jump = { ...v };
    store.jumpNote = v.need ? { need: v.need, label: v.label || '', via: v.via || '' } : null;
    store.openId = null;
    store.nav = v.nav;
    store.navSeq = (store.navSeq || 0) + 1;
  }
  /** 页面 setup 时取本页的初始视图：演示模式的 demoView 优先，其次搜索框的 jump（取一次即清掉） */
  function initView(nav) {
    if (store.demoView?.nav === nav) return store.demoView;
    if (store.jump?.nav === nav) {
      const v = store.jump;
      store.jump = null;
      return v;
    }
    return null;
  }

  /**
   * 从知识库选文件（各功能页「从知识库选择」按钮共用）：弹窗可筛选，单选 / 多选。
   * 返回选中的 id 数组；取消返回 null。o.only(d) 可再限定可选范围（默认排除已废止）。
   */
  function pickKb(o = {}) {
    void refreshKb();
    return new Promise((resolve) => {
      if (store.kbPick) store.kbPick.resolve(null);
      store.kbPick = { title: o.title || t('从知识库选择文件'), multiple: !!o.multiple, sel: [...(o.selected || [])], q: '', only: o.only || null, resolve };
    });
  }
  const kbDoc = (id) => store.kbDocs.find((d) => d.id === id) || null;
  const kbLabel = (id) => {
    const d = kbDoc(id);
    return d ? `${t('知识库')}：${d.title}${d.number ? `（${d.number}）` : ''}` : `${t('知识库')}：${id}`;
  };
  function kbPickerView() {
    const k = store.kbPick;
    if (!k) return null;
    const done = (v) => { store.kbPick = null; k.resolve(v); };
    const q = k.q.trim().toLowerCase();
    const docs = store.kbDocs
      .filter((d) => (k.only ? k.only(d) : d.status !== '废止'))
      .filter((d) => !q || `${d.title} ${d.number} ${d.fileName} ${d.docType} ${d.product || ''}`.toLowerCase().includes(q));
    const sub = (d) => [d.number, d.version ? `V${d.version}` : '', d.docType, d.status].filter(Boolean).join(' · ');
    const list = !store.kbDocs.length
      ? h('div', { class: 'gxp-warn' }, [t('知识库还没有文件。'), ui.btn(t('去知识库上传'), () => { done(null); jump({ nav: 'kb', tab: 'files' }); }, { sm: true })])
      : !docs.length
        ? h('div', { class: 'gxp-note', style: 'padding:6px 0' }, t('没有匹配的文件'))
        : k.multiple
          ? ui.multi(k, 'sel', docs.map((d) => ({ value: d.id, label: d.title, sub: sub(d) })), { maxH: 360 })
          : h('div', { class: 'gxp-list', style: 'max-height:360px' }, docs.map((d) => h('label', null, [h('input', { type: 'radio', name: 'gxp-kbpick', checked: k.sel[0] === d.id, onChange: () => { k.sel = [d.id]; }, onDblclick: () => done([d.id]) }), h('span', null, [d.title, h('small', { class: 'gxp-note' }, ` ${sub(d)}`)])])));
    return ui.modal(k.title, [
      h('input', { class: 'gxp-in', placeholder: t('按名称 / 编号 / 类型筛选'), value: k.q, onInput: (e) => { k.q = e.target.value; } }),
      list,
      h('p', { class: 'gxp-note' }, k.multiple ? t('已选 {p0} 份。', { p0: k.sel.length }) : t('选一份文件；出处可追溯到段落。')),
    ], [ui.btn(t('取消'), () => done(null)), ui.btn(t('确定'), () => done([...k.sel]), { pri: true, disabled: !k.multiple && !k.sel.length })], () => done(null));
  }

  /** 按需求跳过来时，页面顶部说明「按你的需求打开了哪里」，可关掉 */
  function jumpNoteView() {
    const n = store.jumpNote;
    return h('div', { class: 'gxp-jumpnote' }, [
      h('i', { class: 'ri-route-line' }),
      h('span', null, [t('按你的需求「{p0}」打开了：', { p0: n.need.slice(0, 60) }), h('b', null, n.label), n.via === 'model' ? h('small', null, t('（模型理解）')) : null]),
      h('button', { class: 'x', title: t('关闭'), onClick: () => { store.jumpNote = null; } }, '×'),
    ]);
  }

  const app = { sdk, store, ui, t, run, call, openRecord, go, jump, initView, pickKb, kbDoc, kbLabel, refreshMeta, refreshDash, refreshKb, refreshRegs, refreshAgents };
  /** 演示模式与示例数据入口：平台与设置里打开「显示演示与示例入口」才出现（交付客户时默认关闭）；演示进行中照常显示 */
  app.showDemo = () => !!(store.meta?.settings?.showDemo || store.demo?.running);
  app.demo = makeDemo(app);

  const NAV = [
    ['工作台', [['overview', '总览与需求追溯', 'ri-dashboard-3-line'], ['records', '受控记录', 'ri-file-shield-2-line']]],
    ['智能体', [['kb', '知识库', 'ri-book-2-line'], ['agents', '文档智能体', 'ri-robot-2-line'], ['translate', '翻译与英文库', 'ri-translate-2'], ['regs', '法规与标准', 'ri-scales-3-line']]],
    ['质量业务', [['check', '审核校对', 'ri-check-double-line'], ['data', '数据分析', 'ri-bar-chart-box-line'], ['minutes', '质量会议', 'ri-mic-line']]],
    ['管理', [['connect', '系统对接', 'ri-plug-2-line'], ['audit', '审计追踪', 'ri-shield-check-line'], ['accept', '验收与交付', 'ri-task-line'], ['trial', '试用与反馈', 'ri-feedback-line'], ['platform', '平台与设置', 'ri-settings-3-line']]],
  ];
  const PAGES = {
    overview: overviewPage(app),
    records: recordsPage(app),
    kb: kbPage(app),
    agents: agentsPage(app),
    translate: translatePage(app),
    regs: regsPage(app),
    check: checkPage(app),
    data: dataPage(app),
    minutes: meetingPage(app),
    audit: auditPage(app),
    connect: connectPage(app),
    accept: acceptPage(app),
    trial: trialPage(app),
    platform: platformPage(app),
  };
  const RecordView = recordView(app);
  const Search = searchBox(app);

  return defineComponent({
    name: 'GxpAgentWorkbench',
    setup() {
      let off = null;
      onMounted(async () => {
        if (!document.getElementById('gxp-style')) {
          const s = document.createElement('style');
          s.id = 'gxp-style';
          s.textContent = CSS;
          document.head.appendChild(s);
        }
        try {
          await refreshMeta();
          await Promise.all([refreshDash(), refreshKb(), refreshRegs(), refreshAgents()]);
          // 地址带 demo=1 时自动开始演示（汇报 / 展会用）
          if (/[?&]demo=1\b/.test(location.hash)) {
            app.demo.open();
            return;
          }
          if (!store.meta.settings.operator.name) {
            store.nav = 'platform';
            sdk.notify.info(t('请先填写操作人姓名（用于审计追踪与签署）'));
          }
        } catch (e) {
          sdk.notify.error(e.message);
        }
      });
      onUnmounted(() => off && off());
      return () => {
        const d = store.dash;
        const pend = d ? d.counts.review : 0;
        const op = store.meta?.settings?.operator || {};
        return h('div', { class: 'gxp-root' }, [
          h('nav', { class: 'gxp-nav' }, [
            h('div', { class: 'gxp-brand' }, [h('span', { class: 'gxp-logo' }, 'GxP'), h('div', null, [h('h1', null, t('GxP AI 智能体平台')), h('div', { class: 'ver' }, `v${store.meta?.version || ''}`)])]),
            app.demo && app.showDemo() ? h('button', { class: 'gxp-demo-btn', onClick: () => (store.demo.running ? app.demo.stop() : app.demo.open()) }, [h('i', { class: store.demo.running ? 'ri-stop-circle-line' : 'ri-play-circle-line' }), store.demo.running ? t('停止演示') : t('演示模式')]) : null,
            ...NAV.flatMap(([grp, items]) => [
              h('div', { class: 'gxp-navgrp' }, t(grp)),
              ...items.map(([k, label, icon]) => h('button', { class: ['item', store.nav === k && !store.openId && 'cur'], onClick: () => go(k) }, [h('i', { class: icon }), t(label), k === 'records' && pend ? h('span', { class: 'cnt', title: t('待审核') }, String(pend)) : null])),
            ]),
            h('div', { class: 'gxp-op', title: op.source === 'app' ? t('操作人取自 TotalClaw 登录账号，可在「平台与设置」改') : '' }, [h('span', { class: 'av' }, (op.name || '?').slice(-1)), h('div', null, [h('b', null, op.name || t('未设置操作人')), `${op.dept || t('未设部门')} · ${op.role === 'admin' ? t('管理员') : t('普通用户')}`])]),
          ]),
          h('main', { class: 'gxp-main' }, [h('div', { class: 'gxp-page' }, store.meta ? [app.demo ? app.demo.banner() : null, h(Search), store.jumpNote && !store.openId ? jumpNoteView() : null, store.openId ? h(RecordView, { key: `${store.openId}` }) : h(PAGES[store.nav], { key: `${store.nav}-${store.navSeq}` }), kbPickerView()] : [h('p', { class: 'gxp-note' }, t('加载中…'))])]),
        ]);
      };
    },
  });
}

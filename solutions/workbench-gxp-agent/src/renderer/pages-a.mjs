/**
 * 页面：总览与需求追溯 · 受控记录 · 知识库 · 文档智能体
 */
import { prefillFromNeed } from './search.mjs';

const PRI_TONE = { M: 'red', S: 'amber', C: 'gray' };
const MODULE_NAV = { agents: 'agents', translate: 'translate', check: 'check', regs: 'regs', kb: 'kb', data: 'data', records: 'records', audit: 'audit', platform: 'platform', minutes: 'minutes' };

export function overviewPage(app) {
  const { sdk, store, ui, t, run, openRecord, go } = app;
  const { defineComponent, h, onMounted } = sdk.vue;
  const { btn, card, table, badge, head, status, time } = ui;
  return defineComponent({
    setup() {
      onMounted(() => app.refreshDash());
      return () => {
        const d = store.dash;
        const c = d?.counts || {};
        const kpi = (label, v, nav, tone) => h('div', { class: 'gxp-kpi', onClick: () => go(nav) }, [h('b', { style: tone ? `color:${tone}` : '' }, String(v ?? 0)), h('span', null, label)]);
        return h('div', null, [
          ...head(t('GxP AI 智能体平台'), t('面向制药企业文件与质量工作。AI 输出一律为草稿，经授权人员审核批准后生效；引用与条款原文由程序核对，统计量由程序计算；每个动作进审计哈希链，并同步到 App 治理审计。'), [
            app.showDemo() && btn(t('加载示例数据'), async () => {
              const r = await run('demo', 'demo.load', null, { ok: (x) => t('已导入知识库 {p0} 份、演示法规 {p1} 部（虚构数据，仅供测试）', { p0: x.kb.filter((k) => !k.duplicate).length, p1: x.regs.length }) });
              if (r) await Promise.all([app.refreshKb(), app.refreshRegs(), app.refreshDash()]);
            }, { busy: 'demo', title: t('导入 resources/demo 下的虚构 SOP、批记录、工艺规程、说明书与演示法规条款') }),
          ]),
          !store.meta.hasModel ? h('div', { class: 'gxp-err' }, t('本机模型不可用：生成、问答、差距分析等需要模型的功能暂不可用；统计、比对、审计等程序功能不受影响。请在 App 设置里配置模型。')) : null,
          d && !d.audit.ok ? h('div', { class: 'gxp-err' }, t('审计追踪完整性校验未通过：{p0}（第 {p1} 条）', { p0: d.audit.reason, p1: d.audit.brokenAt })) : null,
          h('div', { class: 'gxp-kpis', style: 'margin-top:8px' }, [
            kpi(t('草稿'), c.draft, 'records'),
            kpi(t('待审核'), c.review, 'records', c.review ? 'var(--g-warn)' : ''),
            kpi(t('已批准'), c.approved, 'records', 'var(--g-ok)'),
            kpi(t('待人工确认项'), c.pending, 'records', c.pending ? 'var(--g-warn)' : ''),
            kpi(t('知识库文件'), c.kb, 'kb'),
            kpi(t('法规'), c.regs, 'regs'),
            kpi(t('术语'), c.terms, 'translate'),
            kpi(t('可接受标准'), c.criteria, 'regs'),
            kpi(t('审计条数'), d?.audit?.count, 'audit', d?.audit?.ok ? 'var(--g-ok)' : 'var(--g-bad)'),
          ]),
          d?.review?.length ? card(t('待审核'), table([t('记录'), t('类型'), t('版本'), t('更新')], d.review.map((r) => [r.title, r.kindLabel, `V${r.version}`, time(r.updatedAt)]), { onRow: (i) => openRecord(d.review[i]) })) : null,
          card(t('最近记录'), table([t('记录'), t('类型'), t('状态'), t('待确认'), t('更新')], (d?.recent || []).map((r) => [r.title, r.kindLabel, status(r), r.pending ? badge(String(r.pending), 'amber') : '', time(r.updatedAt)]), { onRow: (i) => openRecord(d.recent[i]), empty: t('还没有记录。可先「加载示例数据」，再到各模块试用。') })),
          card(t('需求追溯（URS V0.2 · 34 条）'), table([t('编号'), t('需求'), t('优先级'), t('验证方法'), t('系统实现与操作入口'), ''], store.meta.urs.map((u) => [h('span', { style: 'white-space:nowrap' }, u.id), u.desc, badge(u.priority, PRI_TONE[u.priority]), u.method, h('span', { class: 'gxp-note' }, u.how), btn(t('前往'), () => go(MODULE_NAV[u.module] || 'overview'), { sm: true })]), { maxH: 520 }), { sub: t('优先级为 URS 建议值；量化可接受标准待用户方定义。方案说明见方案包 docs/解决方案.md。') }),
        ]);
      };
    },
  });
}

export function recordsPage(app) {
  const { sdk, store, ui, t, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted, watch } = sdk.vue;
  const { card, table, badge, head, status, time, select } = ui;
  return defineComponent({
    setup() {
      const f = reactive({ kind: '', status: '' });
      const list = ref([]);
      const load = async () => { list.value = await call('records.list', { ...f }); };
      onMounted(load);
      watch(() => [f.kind, f.status, store.tick], load);
      return () =>
        h('div', null, [
          ...head(t('受控记录'), t('所有 AI 产出与程序核对结果都以受控记录保存：草稿 → 待审核 → 已批准；已批准只读，修改须升版。')),
          h('div', { class: 'gxp-row' }, [
            select(f, 'kind', [{ value: '', label: t('全部类型') }, ...Object.entries({ doc: '智能体文件', gap: '法规差距分析', proof: '包材校稿', param: '关键参数联动校对', anomaly: '异常审核', stats: '库房验证统计', factor: '异常因素分析', translate: '翻译', minutes: '会议纪要', doccheck: '文件信息核对' }).map(([v, l]) => ({ value: v, label: t(l) }))]),
            select(f, 'status', [{ value: '', label: t('全部状态') }, { value: 'draft', label: t('草稿') }, { value: 'review', label: t('待审核') }, { value: 'approved', label: t('已批准') }, { value: 'superseded', label: t('已替代') }, { value: 'void', label: t('已作废') }]),
          ]),
          card(null, table([t('记录'), t('编号'), t('类型'), t('版本'), t('状态'), t('待确认'), t('起草'), t('更新')], list.value.map((r) => [r.ai ? h('span', null, [r.title, ' ', badge(t('AI 起草'), 'ai')]) : r.title, r.docNo || '', r.kindLabel, `V${r.version}`, status(r), r.pending ? badge(String(r.pending), 'amber') : '', r.createdBy, time(r.updatedAt)]), { onRow: (i) => openRecord(list.value[i]), empty: t('暂无记录') })),
        ]);
    },
  });
}

export function kbPage(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, fileBtn, chips, head, tabs, time, multi } = ui;
  const STATUSES = ['生效', '草稿', '参考', '废止'];
  const TYPES = ['SOP', 'SMP', '批记录', '工艺规程', '验证方案', '验证报告', '注册标准', '质量标准', '检验记录', '质量协议', '年度回顾', '偏差', '变更', '包材', '法规', '其他'];
  return defineComponent({
    setup() {
      const s = reactive({ tab: 'files', q: '', status: '生效', sel: null, meta: {}, removeReason: '', ask: '', scope: [], dir: '', list: [], appDocs: null, appSel: [], syncRes: null, checkScope: [] });
      const qa = ref(null);
      const history = ref([]);
      const sync = ref(null);
      const jv = app.initView('kb');
      if (jv) {
        s.tab = jv.tab || s.tab;
        if (jv.payload) qa.value = jv.payload;
        if (jv.ask) s.ask = jv.ask;
        if (jv.q) s.q = jv.q;
      }
      onMounted(async () => {
        await app.refreshKb();
        history.value = await call('kb.qaHistory');
        sync.value = await call('kb.syncConfig');
        s.dir = sync.value.dir || '';
      });
      const filtered = () => store.kbDocs.filter((d) => !s.q || `${d.title} ${d.number} ${d.fileName}`.includes(s.q));
      const openDoc = async (d) => {
        s.sel = await call('kb.get', { id: d.id });
        s.meta = { title: d.title, number: d.number, version: d.version, docType: d.docType, product: d.product, effectiveDate: d.effectiveDate, status: d.status, depts: [...(d.depts || [])] };
      };

      function filesTab() {
        return [
          card(t('上传文件'), [
            h('div', { class: 'gxp-row' }, [
              h('span', { class: 'gxp-note' }, t('新文件状态')),
              select(s, 'status', STATUSES),
              fileBtn(t('选择文件上传'), async (fs) => {
                const r = await run('up', 'kb.upload', { files: fs, status: s.status });
                if (!r) return;
                const ok = r.filter((x) => x.ok && !x.duplicate).length;
                const dup = r.filter((x) => x.duplicate).length;
                const bad = r.filter((x) => !x.ok);
                sdk.notify[bad.length ? 'warn' : 'success'](t('已入库 {p0} 份，重复 {p1} 份{p2}', { p0: ok, p1: dup, p2: bad.length ? t('，失败：{p0}', { p0: bad.map((x) => `${x.name}（${x.error}）`).join('；') }) : '' }));
                await app.refreshKb();
              }, { pri: true, multiple: true }),
            ]),
            h('p', { class: 'gxp-note' }, t('支持 docx / pdf / txt / md / xlsx / csv。编号、名称、版本、生效日期、类型自动识别，可修改；扫描件 PDF 自动走 App OCR。同一文件（哈希相同）只存一份。')),
          ]),
          card(t('文件（{p0}）', { p0: store.kbDocs.length }), [
            h('div', { class: 'gxp-row' }, [h('input', { class: 'gxp-in', style: 'max-width:280px', placeholder: t('按名称 / 编号筛选'), value: s.q, onInput: (e) => { s.q = e.target.value; } })]),
            table([t('名称'), t('编号'), t('版本'), t('类型'), t('状态'), t('来源'), t('入库')], filtered().map((d) => [h('span', null, [d.title, d.ocr ? badge('OCR', 'amber') : null, (d.depts || []).length ? badge(d.depts.join('/'), 'gray') : null]), d.number || badge(t('未识别'), 'amber'), d.version || badge(t('未识别'), 'amber'), d.docType, badge(d.status, d.status === '生效' ? 'green' : d.status === '废止' ? 'gray strike' : 'gray'), d.source, time(d.addedAt)]), { onRow: (i) => openDoc(filtered()[i]), maxH: 520 }),
          ]),
          s.sel
            ? card(t('文件详情：{p0}', { p0: s.sel.fileName }), [
                h('div', { class: 'gxp-grid' }, [
                  field(t('名称'), input(s.meta, 'title')),
                  field(t('编号'), input(s.meta, 'number')),
                  field(t('版本'), input(s.meta, 'version')),
                  field(t('类型'), select(s.meta, 'docType', TYPES)),
                  field(t('产品'), input(s.meta, 'product')),
                  field(t('生效日期'), input(s.meta, 'effectiveDate', { ph: 'YYYY-MM-DD' })),
                  field(t('状态'), select(s.meta, 'status', STATUSES)),
                ]),
                store.meta.settings.operator.role === 'admin' && (store.meta.settings.departments || []).length ? field(t('可见部门（不选 = 全员可见；仅管理员可改）'), multi(s.meta, 'depts', store.meta.settings.departments.map((x) => ({ value: x, label: x })))) : (s.meta.depts || []).length ? h('p', { class: 'gxp-note' }, t('可见部门：{p0}', { p0: s.meta.depts.join('、') })) : null,
                h('div', { class: 'gxp-row' }, [
                  btn(t('保存元数据'), async () => { if (await run('meta', 'kb.update', { id: s.sel.id, meta: s.meta }, { ok: t('已保存') })) await app.refreshKb(); }, { pri: true, busy: 'meta' }),
                  h('input', { class: 'gxp-in', style: 'max-width:240px', placeholder: t('移出知识库的理由'), value: s.removeReason, onInput: (e) => { s.removeReason = e.target.value; } }),
                  btn(t('移出知识库'), async () => { if (await run('rm', 'kb.remove', { id: s.sel.id, reason: s.removeReason }, { ok: t('已移出') })) { s.sel = null; await app.refreshKb(); } }, { danger: true }),
                  btn(t('收起'), () => { s.sel = null; }),
                ]),
                h('p', { class: 'gxp-note' }, t('SHA-256：{p0} · {p1} 段 · 入库人 {p2}{p3}', { p0: s.sel.sha256, p1: s.sel.paraCount, p2: s.sel.addedBy, p3: s.sel.sourcePath ? ` · ${s.sel.sourcePath}` : '' })),
                h('div', { class: 'gxp-pre' }, s.sel.paras.slice(0, 400).map((p) => `§${p.i + 1}${p.page ? ` p${p.page}` : ''}  ${p.text}`).join('\n')),
              ])
            : null,
        ];
      }

      function askTab() {
        const a = qa.value;
        return [
          card(t('溯源问答'), [
            h('div', { class: 'gxp-row' }, [h('input', { class: 'gxp-in', style: 'flex:1', placeholder: t('如：纯化水回水电导率的要求是多少？依据哪份文件？'), value: s.ask, onInput: (e) => { s.ask = e.target.value; }, onKeydown: (e) => { if (e.key === 'Enter') ask(); } }), btn(t('提问'), ask, { pri: true, busy: 'ask' })]),
            h('details', null, [h('summary', { class: 'gxp-note', style: 'cursor:pointer' }, t('限定范围（不选 = 全部生效与参考文件）')), multi(s, 'scope', store.kbDocs.filter((d) => d.status !== '废止').map((d) => ({ value: d.id, label: d.title, sub: `${d.number} V${d.version}` })))]),
            h('p', { class: 'gxp-note' }, t('只依据知识库作答；每句话的出处原文由程序核对，核对不到的句子会标出，找不到依据时直接说明。')),
          ]),
          a ? card(t('回答'), a.found ? a.answer.map((x) => h('div', { class: 'gxp-para' }, [x.text, ...x.cites.map((c) => h('span', { class: 'gxp-cite', title: c.quote }, `${c.docNumber || c.docTitle} §${c.para + 1}${c.page ? ` p${c.page}` : ''}`)), x.unsupported ? badge(t('无出处'), 'red') : null, ...x.cites.map((c) => h('div', { class: 'gxp-note' }, `“${c.quote}” —— 《${c.docTitle}》${c.docVersion ? ` 第${c.docVersion}版` : ''}`))])) : [h('div', { class: 'gxp-warn' }, t('知识库里没有找到依据。'))], { sub: a.masked ? t('提问与资料经 App 脱敏服务处理后发送给模型') : '' }) : null,
          a && a.conflicts?.length ? card(t('资料之间不一致（系统不替你选，请人工裁定）'), a.conflicts.map((cf, ci) => h('div', { class: 'gxp-card', style: 'margin-top:8px' }, [
            h('b', null, cf.topic),
            table([t('文件'), t('规定'), t('原文'), ''], cf.sides.map((sd, si) => [`${sd.docTitle} ${sd.docNumber || ''}${sd.docVersion ? ` V${sd.docVersion}` : ''} §${sd.para + 1}`, sd.claim, h('span', { class: 'gxp-note' }, `“${sd.quote}”`), cf.ruling ? (cf.ruling.chosen.docId === sd.docId ? badge(t('裁定以此为准'), 'green') : '') : btn(t('以此为准'), async () => { const r = await run(`rule${ci}`, 'kb.rule', { qaId: a.id, index: ci, side: si, reason: s[`reason${ci}`] || '' }, { ok: t('已裁定，后续问答以裁定为准；请对另一份文件发起变更修订') }); if (r) qa.value = r; }, { sm: true })])),
            cf.ruling ? h('p', { class: 'gxp-note' }, t('裁定：{p0}（{p1}，{p2}）', { p0: cf.ruling.reason, p1: cf.ruling.by, p2: time(cf.ruling.at) })) : h('input', { class: 'gxp-in', placeholder: t('裁定理由（必填，如：以最新生效版本为准，另一份待修订）'), value: s[`reason${ci}`] || '', onInput: (e) => { s[`reason${ci}`] = e.target.value; } }),
          ]))) : null,
          card(t('最近的提问'), table([t('问题'), t('结果'), t('提问人'), t('时间')], history.value.map((x) => [x.q, h('span', null, [x.found ? badge(t('有出处'), 'green') : badge(t('无依据'), 'gray'), x.conflicts?.length ? badge(t('有冲突'), 'amber') : null]), x.by, time(x.at)]), { onRow: (i) => { qa.value = history.value[i]; } })),
        ];
      }
      async function ask() {
        const r = await run('ask', 'kb.ask', { q: s.ask, docIds: s.scope });
        if (r) {
          qa.value = r;
          history.value = await call('kb.qaHistory');
        }
      }

      function syncTab() {
        const res = s.syncRes;
        const ad = s.appDocs;
        return [
          card(t('文件管理系统对接：目录同步'), [
            h('p', { class: 'gxp-sub' }, t('指定文件管理系统（DMS）的导出目录或共享目录。按文件哈希增量导入；目录下放「清单.csv / manifest.csv」（文件名、编号、名称、版本、生效日期、状态）时以清单为准。目录里删掉的文件只提示，不自动删除。接口型对接待确定 DMS 名称与接口后接入。')),
            h('div', { class: 'gxp-row' }, [h('input', { class: 'gxp-in', style: 'flex:1', placeholder: t('目录路径'), value: s.dir, onInput: (e) => { s.dir = e.target.value; } }), btn(t('选择目录'), async () => { const d = await run('pick', 'kb.pickDir'); if (d) s.dir = d; }), btn(t('立即同步'), async () => { const r = await run('sync', 'kb.syncDir', { dir: s.dir }, { ok: (x) => t('新增 {p0}，未变 {p1}，失败 {p2}', { p0: x.added.length, p1: x.unchanged, p2: x.failed.length }) }); if (r) { s.syncRes = r; sync.value = await call('kb.syncConfig'); await app.refreshKb(); } }, { pri: true, busy: 'sync' })]),
            sync.value?.lastAt ? h('p', { class: 'gxp-note' }, t('上次同步：{p0}，扫描 {p1}，新增 {p2}，目录中已不存在 {p3}', { p0: time(sync.value.lastAt), p1: sync.value.last.scanned, p2: sync.value.last.added, p3: sync.value.last.missing })) : null,
            res && res.failed.length ? table([t('文件'), t('失败原因')], res.failed.map((x) => [x.file, x.error])) : null,
            res && res.missing.length ? h('div', { class: 'gxp-warn' }, t('目录中已不存在：{p0}', { p0: res.missing.map((x) => x.sourcePath).join('；') })) : null,
          ]),
          card(t('从 App 知识库导入'), [
            h('div', { class: 'gxp-row' }, [btn(t('读取 App 知识库'), async () => { s.appDocs = await run('appdocs', 'kb.appDocs'); }, { busy: 'appdocs' }), ad?.available ? btn(t('导入选中（{p0}）', { p0: s.appSel.length }), async () => { const r = await run('appimp', 'kb.importFromApp', { ids: s.appSel }, { ok: (x) => t('导入 {p0} 份', { p0: x.filter((y) => y.ok && !y.duplicate).length }) }); if (r) { s.appSel = []; await app.refreshKb(); } }, { pri: true, busy: 'appimp', disabled: !s.appSel.length }) : null]),
            ad && !ad.available ? h('div', { class: 'gxp-warn' }, t('App 知识库不可用：{p0}', { p0: ad.reason })) : null,
            ad?.available ? multi(s, 'appSel', ad.documents.map((d) => ({ value: d.id, label: d.name, sub: d.ext }))) : h('p', { class: 'gxp-note' }, t('App「知识库」里已有的文件可直接导入本平台（保留来源路径）。')),
          ]),
        ];
      }

      function checkTab() {
        return [
          card(t('文件信息核对（编号 / 名称 / 版本）'), [
            h('p', { class: 'gxp-sub' }, t('上传文件清单（主数据，xlsx / csv，含编号、名称、版本列）对照知识库核对；同时检查文件内引用的其他文件编号是否存在、引用版本是否为现行版本。')),
            h('div', { class: 'gxp-row' }, [
              fileBtn(t('选择文件清单'), (fs) => { s.list = fs.slice(0, 1); }, { accept: '.xlsx,.csv' }),
              chips(s.list, () => { s.list = []; }),
              btn(t('开始核对'), async () => { const r = await run('chk', 'kb.checkList', { list: s.list[0] || null, docIds: s.checkScope }); if (r) openRecord(r); }, { pri: true, busy: 'chk' }),
              app.showDemo() && btn(t('用示例清单'), async () => { s.list = [await call('demo.file', { name: '文件清单（示例）.csv' })]; }, { sm: true }),
            ]),
            h('details', null, [h('summary', { class: 'gxp-note', style: 'cursor:pointer' }, t('只核对部分文件的引用（不选 = 全部）')), multi(s, 'checkScope', store.kbDocs.map((d) => ({ value: d.id, label: d.title, sub: d.number })))]),
          ]),
        ];
      }

      return () => h('div', null, [...head(t('知识库'), t('公司受控文件、历史生效文件与参考资料。生成、问答、差距分析、参数联动都从这里取材，出处可追溯到文件、段落与页码。')), ui.tabs(s, 'tab', [['files', t('文件')], ['ask', t('溯源问答')], ['sync', t('对接与同步')], ['check', t('文件信息核对')]]), ...({ files: filesTab, ask: askTab, sync: syncTab, check: checkTab }[s.tab]())]);
    },
  });
}

export function agentsPage(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, check, multi, fileBtn, chips, head, tabs, urs, time } = ui;
  return defineComponent({
    setup() {
      const s = reactive({ tab: 'draft', id: 'sop', form: {}, files: [], tables: [], kbDocIds: [], regIds: [], useExemplars: true, header: { title: '', number: '', effectiveDate: '' }, tpl: null, tplNote: '', custom: null, skills: null, skillText: '' });
      const jv = app.initView('agents');
      if (jv?.tab) s.tab = jv.tab;
      if (jv?.agentId) s.id = jv.agentId;
      const agent = ref(null);
      const datasets = ref([]);
      const pick = async (id) => {
        s.id = id;
        agent.value = await call('agents.get', { id });
        s.form = {};
        s.files = [];
        s.tables = [];
        s.kbDocIds = [];
        s.regIds = [];
        s.header = { title: '', number: '', effectiveDate: '' };
        s.tpl = { sections: agent.value.sections.map((x) => ({ ...x, columns: (x.columns || []).join(',') })), rules: (agent.value.rules || []).join('\n') };
        s.skillText = '';
      };
      onMounted(async () => {
        await app.refreshAgents();
        await pick(s.id);
        // 从搜索框按需求过来：能认出的信息（如供应商名称）直接带进表单
        if (jv?.need && agent.value) Object.assign(s.form, prefillFromNeed(agent.value, jv.need));
        datasets.value = (await call('datasets.list').catch(() => [])) || [];
      });

      function agentList() {
        const groups = {};
        for (const a of store.agents) (groups[a.group] = groups[a.group] || []).push(a);
        return h('div', null, Object.entries(groups).map(([g, list]) => h('div', null, [h('div', { class: 'gxp-grp' }, t(g)), ...list.map((a) => h('div', { class: ['gxp-agent', s.id === a.id && 'cur'], onClick: () => pick(a.id) }, [h('b', null, t(a.name)), h('small', null, `${a.urs.join(' ')}${a.templateVersion > 1 ? ` · ${t('模板 V{p0}', { p0: a.templateVersion })}` : ''}`)]))])));
      }

      function draftForm(a) {
        const controls = a.inputs.map((i) => {
          if (i.type === 'text' || i.type === 'textarea') return field(t(i.label), input(s.form, i.key, { rows: i.type === 'textarea' ? 4 : 0, ph: i.hint ? t(i.hint) : '' }), { req: i.required, wide: i.type === 'textarea' });
          if (i.type === 'kbdoc') return field(t(i.label), select(s.form, i.key, [{ value: '', label: t('请选择') }, ...store.kbDocs.filter((d) => d.status !== '废止').map((d) => ({ value: d.id, label: `${d.title} ${d.number} V${d.version}` }))]), { req: i.required, wide: true });
          if (i.type === 'files') {
            const picked = s.kbDocIds.map((id) => store.kbDocs.find((d) => d.id === id)).filter(Boolean);
            return field(t(i.label), h('div', null, [
              h('div', { class: 'gxp-row' }, [
                fileBtn(t('上传'), (fs) => s.files.push(...fs), { multiple: true }),
                btn(t('从知识库选择'), async () => { const ids = await app.pickKb({ multiple: true, title: t('从知识库选择：{p0}', { p0: t(i.label) }), selected: s.kbDocIds }); if (ids) s.kbDocIds = ids; }),
                s.files.length || picked.length ? null : h('span', { class: 'gxp-note' }, t('上传文件，或直接选知识库里已有的文件')),
              ]),
              chips([...s.files, ...picked.map((d) => ({ name: app.kbLabel(d.id) }))], (k) => (k < s.files.length ? s.files.splice(k, 1) : s.kbDocIds.splice(s.kbDocIds.indexOf(picked[k - s.files.length].id), 1))),
            ]), { req: i.required, wide: true });
          }
          if (i.type === 'tables') return field(t(i.label), h('div', null, [h('div', { class: 'gxp-row' }, [fileBtn(t('上传数据表'), (fs) => s.tables.push(...fs), { multiple: true, accept: '.xlsx,.csv' }), datasets.value.length ? h('select', { class: 'gxp-in', style: 'max-width:320px', value: '', onChange: (e) => { const d = datasets.value.find((x) => x.id === e.target.value); if (d) s.tables.push({ datasetId: d.id, name: `${d.system}·${d.name}` }); e.target.value = ''; } }, [h('option', { value: '' }, t('或选对接来的数据集（LIMS / MES / QMS…）')), ...datasets.value.map((d) => h('option', { value: d.id }, `${d.system} · ${d.name}`))]) : null]), chips(s.tables, (k) => s.tables.splice(k, 1)), ['pqr', 'utility-review', 'supplier-review'].includes(a.id) ? h('small', { class: 'gxp-note' }, t('数值指标会自动做趋势分析（控制限、连续同侧 / 升降、超标），结果并入数据汇总。')) : null]), { req: i.required, wide: true });
          return null;
        });
        return [
          card([t(a.name), urs(a.urs || [])], [
            h('p', { class: 'gxp-sub' }, t(a.description || '')),
            h('div', { class: 'gxp-grid' }, controls),
            a.upgrade ? null : h('div', { class: 'gxp-grid', style: 'margin-top:10px' }, [field(t('文件名称（页眉）'), input(s.header, 'title', { ph: t('默认取规程名称') })), field(t('文件编号'), input(s.header, 'number', { ph: a.numberHint || '' })), field(t('生效日期'), input(s.header, 'effectiveDate', { ph: t('批准后填写') }))]),
            h('details', { style: 'margin-top:10px' }, [h('summary', { class: 'gxp-note', style: 'cursor:pointer' }, t('从知识库选参考文件（已选 {p0}）', { p0: s.kbDocIds.length })), multi(s, 'kbDocIds', store.kbDocs.filter((d) => d.status !== '废止').map((d) => ({ value: d.id, label: d.title, sub: `${d.number} V${d.version} · ${d.docType}` })))]),
            a.useRegs || store.regs.length ? h('details', { open: !!a.useRegs }, [h('summary', { class: 'gxp-note', style: 'cursor:pointer' }, t('引用法规（不选 = {p0}）', { p0: a.useRegs ? t('全部法规') : t('不引用') })), multi(s, 'regIds', store.regs.map((r) => ({ value: r.id, label: r.name, sub: `${r.authority} ${r.version} · ${r.clauseCount} 条` })), { empty: t('法规库为空，请先在「法规与标准」导入') })]) : null,
            a.upgrade ? null : check(s, 'useExemplars', t('以知识库中同类已生效文件为范例（学习格式与表述，范例清单写入追溯信息）')),
            h('div', { class: 'gxp-row', style: 'margin-top:10px' }, [
              btn(t('生成草稿'), async () => {
                const r = await run('gen', 'doc.generate', { agentId: a.id, form: s.form, files: s.files, tables: s.tables, kbDocIds: s.kbDocIds, regIds: s.regIds, useExemplars: s.useExemplars, header: s.header });
                if (r) { sdk.notify.success(t('草稿已生成')); openRecord(r); }
              }, { pri: true, busy: 'gen', disabled: !store.meta.hasModel }),
              store.busy.gen ? h('span', { class: 'gxp-note' }, t('正在起草，长文件可能需要一两分钟…')) : null,
            ]),
          ]),
          card(t('模板章节（第 {p0} 版）', { p0: a.templateVersion }), a.upgrade ? h('p', { class: 'gxp-note' }, t('以现行文件为基线逐段修改，不使用章节模板。')) : table([t('章节'), t('类型'), t('写作要求')], a.sections.map((x) => [x.title, x.kind === 'table' ? `${t('表格')}：${(x.columns || []).join(' / ')}` : t('正文'), h('span', { class: 'gxp-note' }, x.guide || '')]))),
        ];
      }

      function templateTab(a) {
        if (a.upgrade) return [card(t('模板'), h('p', { class: 'gxp-note' }, t('「文件优化升版」不使用章节模板。')))];
        const tp = s.tpl;
        return [
          card(t('受控模板：{p0}', { p0: a.name }), [
            h('p', { class: 'gxp-sub' }, t('模板修改另存为新版本（旧版本保留），生成的每份记录都写明所用模板版本。可上传公司现行模板（docx）自动识别章节。')),
            h('div', { class: 'gxp-row' }, [fileBtn(t('上传公司模板（docx）'), async (fs) => { const r = await run('tpl', 'template.fromDocx', { file: fs[0] }); if (!r) return; tp.docx = r.ref; tp.placeholders = r.placeholders; if (r.sections.length) { tp.sections = r.sections.map((x) => ({ ...x, columns: '' })); sdk.notify.success(t('识别到 {p0} 个章节、{p1} 个占位符，请补充写作要求后另存', { p0: r.sections.length, p1: r.placeholders.length })); } else sdk.notify.info(t('已载入模板文件（占位符 {p0} 个）；章节沿用当前设置', { p0: r.placeholders.length })); }, { accept: '.docx' }), btn(t('下载示例模板'), async () => { const f = await call('demo.file', { name: '公司SOP模板（示例，含占位符）.docx' }); const r = await run('tpl', 'template.fromDocx', { file: f }); if (r) { tp.docx = r.ref; tp.placeholders = r.placeholders; sdk.notify.info(t('已载入示例模板，另存后生效')); } }, { sm: true })]),
            h('div', { class: tp.docx || a.templateDocx ? 'gxp-ok' : 'gxp-warn' }, tp.docx ? t('待保存的模板文件：{p0}（占位符：{p1}）', { p0: tp.docx.name, p1: (tp.placeholders || []).join('、') || t('无') }) : a.templateDocx ? t('当前模板文件：{p0}。导出 Word 时以它为底：页眉 LOGO、样式、编号、页边距原样保留。', { p0: a.templateDocx.name }) : t('未上传公司模板文件：导出用平台受控格式。上传后格式以贵司模板为准；在模板里写 {{正文}} 指定正文位置，{{文件编号}} {{版本号}} {{生效日期}} {{文件名称}} {{批准人}} 等会自动填写。')),
            table([t('key'), t('章节标题'), t('类型'), t('表格列（逗号分隔）'), t('写作要求'), ''], tp.sections.map((x, i) => [h('input', { class: 'gxp-in', style: 'width:90px', value: x.key, onInput: (e) => { x.key = e.target.value; } }), h('input', { class: 'gxp-in', value: x.title, onInput: (e) => { x.title = e.target.value; } }), select(x, 'kind', [{ value: 'text', label: t('正文') }, { value: 'table', label: t('表格') }]), x.kind === 'table' ? h('input', { class: 'gxp-in', value: x.columns, onInput: (e) => { x.columns = e.target.value; } }) : '—', h('textarea', { class: 'gxp-in', rows: 2, value: x.guide, onInput: (e) => { x.guide = e.target.value; } }), btn('×', () => tp.sections.splice(i, 1), { sm: true })])),
            btn(t('+ 章节'), () => tp.sections.push({ key: `s${tp.sections.length + 1}`, title: '', kind: 'text', columns: '', guide: '' }), { sm: true }),
            field(t('写作规则（每行一条）'), input(tp, 'rules', { rows: 3 })),
            field(t('本次修订说明'), input(s, 'tplNote', { ph: t('如：按公司 2026 版 SOP 模板调整章节') }), { req: true }),
            h('div', { class: 'gxp-row' }, [btn(t('另存为第 {p0} 版', { p0: a.templateVersions + 1 }), async () => { const r = await run('tplsave', 'template.save', { agentId: a.id, sections: tp.sections, rules: tp.rules, note: s.tplNote, docx: tp.docx || null }, { ok: t('模板已另存') }); if (r) { s.tplNote = ''; await app.refreshAgents(); await pick(a.id); } }, { pri: true, busy: 'tplsave' })]),
          ]),
          card(t('版本历史'), table([t('版本'), t('说明'), t('保存人'), t('时间')], (a.history || []).map((v) => [`V${v.version}`, v.note, v.savedBy || '—', v.savedAt ? time(v.savedAt) : '—']))),
        ];
      }

      function customTab() {
        if (!s.custom) s.custom = { name: '', description: '', docType: '其他', numberHint: '', inputs: [{ key: 'subject', label: '主题', type: 'text', required: true, hint: '' }, { key: 'points', label: '要点', type: 'textarea', required: false, hint: '' }], sections: [{ key: 's1', title: '1 目的', kind: 'text', columns: '', guide: '' }], rules: '', useRegs: false, useCriteria: false };
        const c = s.custom;
        const TYPES = [{ value: 'text', label: t('单行') }, { value: 'textarea', label: t('多行') }, { value: 'files', label: t('文件') }, { value: 'tables', label: t('数据表') }, { value: 'kbdoc', label: t('知识库文件') }];
        return [
          card(t('自建智能体'), [
            h('p', { class: 'gxp-sub' }, t('不写代码：定义输入项、章节与写作规则，即成为一个新的文档智能体，与内置智能体一样走「出处核对 → 草稿 → 审核批准 → 审计」。保存后可在「App 技能」发布到 App 对话里使用。')),
            h('div', { class: 'gxp-grid' }, [field(t('名称'), input(c, 'name'), { req: true }), field(t('文件类型（用于选范例）'), input(c, 'docType')), field(t('编号规则提示'), input(c, 'numberHint')), field(t('说明'), input(c, 'description'), { wide: true })]),
            h('h4', null, t('输入项')),
            table([t('名称'), t('类型'), t('必填'), t('提示'), ''], c.inputs.map((x, i) => [h('input', { class: 'gxp-in', value: x.label, onInput: (e) => { x.label = e.target.value; } }), select(x, 'type', TYPES), h('input', { type: 'checkbox', checked: x.required, onChange: (e) => { x.required = e.target.checked; } }), h('input', { class: 'gxp-in', value: x.hint, onInput: (e) => { x.hint = e.target.value; } }), btn('×', () => c.inputs.splice(i, 1), { sm: true })])),
            btn(t('+ 输入项'), () => c.inputs.push({ key: `in${c.inputs.length + 1}`, label: '', type: 'textarea', required: false, hint: '' }), { sm: true }),
            h('h4', null, t('章节')),
            table([t('标题'), t('类型'), t('表格列'), t('写作要求'), ''], c.sections.map((x, i) => [h('input', { class: 'gxp-in', value: x.title, onInput: (e) => { x.title = e.target.value; } }), select(x, 'kind', [{ value: 'text', label: t('正文') }, { value: 'table', label: t('表格') }]), x.kind === 'table' ? h('input', { class: 'gxp-in', value: x.columns, onInput: (e) => { x.columns = e.target.value; } }) : '—', h('input', { class: 'gxp-in', value: x.guide, onInput: (e) => { x.guide = e.target.value; } }), btn('×', () => c.sections.splice(i, 1), { sm: true })])),
            btn(t('+ 章节'), () => c.sections.push({ key: `s${c.sections.length + 1}`, title: '', kind: 'text', columns: '', guide: '' }), { sm: true }),
            field(t('写作规则（每行一条）'), input(c, 'rules', { rows: 3 })),
            check(c, 'useRegs', t('起草时检索并引用法规库条款')),
            check(c, 'useCriteria', t('起草时引用可接受标准合集')),
            h('div', { class: 'gxp-row' }, [btn(t('保存智能体'), async () => { const r = await run('csave', 'agents.saveCustom', { agent: c }, { ok: t('已保存') }); if (r) { s.custom = null; await app.refreshAgents(); s.tab = 'draft'; await pick(r.id); } }, { pri: true, busy: 'csave' })]),
          ]),
        ];
      }

      function skillTab(a) {
        return [
          card(t('发布为 App 技能'), [
            h('p', { class: 'gxp-sub' }, t('把当前智能体（{p0}）的章节与规则写成 App 技能，团队可在 App 对话里用 /skill gxp-{p1} 调用起草；正式起草、出处核对与审批仍在本工作台完成。', { p0: a.name, p1: a.id })),
            h('div', { class: 'gxp-row' }, [btn(t('预览技能内容'), async () => { s.skillText = await run('sk', 'agents.skillPreview', { id: a.id }); }, { busy: 'sk' }), btn(t('发布到 App'), () => run('pub', 'agents.publishSkill', { id: a.id }, { ok: (x) => t('已发布技能 {p0}', { p0: x.skill }) }), { pri: true, busy: 'pub' })]),
            s.skillText ? h('div', { class: 'gxp-pre' }, s.skillText) : null,
          ]),
          card(t('App 里已有的技能'), [
            btn(t('读取'), async () => { s.skills = await run('skl', 'agents.appSkills'); }, { busy: 'skl', sm: true }),
            s.skills && !s.skills.available ? h('div', { class: 'gxp-warn' }, t('App 底层服务不可用：{p0}', { p0: s.skills.reason })) : null,
            s.skills?.available ? table([t('技能'), t('说明')], (s.skills.skills || []).map((x) => [x.name, h('span', { class: 'gxp-note' }, String(x.description || '').slice(0, 120))]), { maxH: 360 }) : null,
          ]),
        ];
      }

      return () => {
        const a = agent.value;
        return h('div', null, [
          ...head(t('文档智能体'), t('按公司受控模板起草 GMP 文件：资料与引用逐条核对出处，缺失信息标「【待确认】」不编造；输出一律为草稿，进入受控记录审核批准。')),
          tabs(s, 'tab', [['draft', t('起草')], ['template', t('模板')], ['custom', t('自建智能体')], ['skill', t('App 技能')]]),
          s.tab === 'custom' ? h('div', null, customTab()) : h('div', { class: 'gxp-split', style: 'margin-top:10px' }, [agentList(), h('div', null, a ? (s.tab === 'draft' ? draftForm(a) : s.tab === 'template' ? templateTab(a) : skillTab(a)) : [h('p', { class: 'gxp-note' }, t('加载中…'))])]),
        ]);
      };
    },
  });
}

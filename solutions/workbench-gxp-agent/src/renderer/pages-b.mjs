/**
 * 页面：翻译与英文库 · 法规与标准 · 审核校对 · 数据分析 · 会议纪要 · 审计追踪 · 平台与设置
 */

/** 文件、知识库文件或粘贴文字三选一的输入块（o.app 给出时有「从知识库选择」按钮） */
function sourceInput(ui, model, key, label, o = {}) {
  const { h, fileBtn, chips, btn, t } = ui;
  const v = model[key] || (model[key] = { file: null, text: '', docId: '' });
  return h('div', null, [
    h('div', { class: 'gxp-row' }, [
      h('b', { style: 'font-size:13px' }, label),
      fileBtn(t('上传文件'), (fs) => { v.file = fs[0]; v.text = ''; v.docId = ''; }),
      o.app ? btn(t('从知识库选择'), async () => { const ids = await o.app.pickKb({ title: t('从知识库选择：{p0}', { p0: label }), selected: v.docId ? [v.docId] : [] }); if (ids && ids[0]) { v.docId = ids[0]; v.file = null; v.text = ''; } }) : null,
      v.file ? chips([v.file], () => { v.file = null; }) : null,
      v.docId && o.app ? chips([{ name: o.app.kbLabel(v.docId) }], () => { v.docId = ''; }) : null,
      o.demo && o.app?.showDemo?.() ? btn(t('用示例'), o.demo, { sm: true }) : null,
    ]),
    !v.file && !v.docId && o.paste !== false ? h('textarea', { class: 'gxp-in', rows: o.rows || 4, placeholder: t('或直接粘贴文字'), value: v.text, onInput: (e) => { v.text = e.target.value; } }) : null,
  ]);
}
const srcPayload = (v) => (v?.docId ? { docId: v.docId } : v?.file ? { file: v.file } : { text: v?.text || '' });

export function translatePage(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, fileBtn, head, tabs, time, check } = ui;
  return defineComponent({
    setup() {
      const s = reactive({ autoExport: true, tab: 'translate', src: null, recId: '', chk: null, q: '', status: '', term: { zh: '', en: '', cat: '' }, sel: [] });
      const jv = app.initView('translate');
      if (jv?.tab) s.tab = jv.tab;
      const terms = ref([]);
      const docs = ref([]);
      const trs = ref([]); // 最近的翻译记录
      const loadTerms = async () => { terms.value = await call('terms.list', { q: s.q, status: s.status }); };
      const loadTrs = async () => { trs.value = ((await call('records.list', { kind: 'translate' }).catch(() => [])) || []).filter((r) => r.status !== 'void').slice(0, 20); };
      onMounted(async () => {
        await loadTerms();
        docs.value = await call('records.list', { kind: 'doc' });
        await loadTrs();
      });
      const exportBi = (id, key = `bi-${id}`) => run(key, 'record.export', { id, format: 'bilingual' }, { ok: (x) => (x && x.path ? t('双语 Word 已保存：{p0}', { p0: x.path }) : t('已取消导出')) });
      const translateTab = () => [
        card(t('翻译'), [
          h('p', { class: 'gxp-sub' }, t('与已完成的双语文件对照：翻译记忆完全匹配的句子直接复用；其余交模型，强制使用已批准术语，程序逐句核对术语是否按库翻译。译文作为草稿进入受控记录，可逐句修改后导出双语 Word（中文黑 / 英文蓝；标题英文接中文后；正文英文另起一行首行缩进 2 字符）。')),
          sourceInput(ui, s, 'src', t('待翻译'), { app }),
          h('div', { class: 'gxp-row' }, [h('span', { class: 'gxp-note' }, t('或翻译已生成的文件：')), h('select', { class: 'gxp-in', style: 'max-width:360px', value: s.recId, onChange: (e) => { s.recId = e.target.value; } }, [h('option', { value: '' }, t('不选')), ...docs.value.map((r) => h('option', { value: r.id }, `${r.title} V${r.version}（${r.statusLabel}）`))])]),
          check(s, 'autoExport', t('翻译完成后直接导出双语 Word（之后仍可在记录里逐句修改并重新导出）')),
          h('div', { class: 'gxp-row' }, [
            btn(s.autoExport ? t('翻译并导出双语 Word') : t('开始翻译'), async () => {
              const r = await run('tr', 'translate.run', s.recId ? { recordId: s.recId } : srcPayload(s.src));
              if (!r) return;
              if (s.autoExport) await exportBi(r.id, 'tr-ex');
              openRecord(r);
            }, { pri: true, busy: 'tr', disabled: !store.meta.hasModel || store.busy['tr-ex'] }),
            store.busy.tr ? h('span', { class: 'gxp-note' }, t('正在逐句翻译，长文件可能需要一两分钟…')) : null,
          ]),
        ]),
        card(t('最近的翻译'), trs.value.length
          ? table([t('译文'), t('版本'), t('状态'), t('时间'), ''], trs.value.map((r) => [
              r.title,
              `V${r.version}`,
              ui.status(r),
              time(r.updatedAt || r.createdAt),
              h('div', { class: 'gxp-row', style: 'margin:0;flex-wrap:nowrap' }, [btn(t('导出双语 Word'), () => exportBi(r.id), { sm: true, pri: true, busy: `bi-${r.id}` }), btn(t('打开逐句修改'), () => openRecord(r), { sm: true })]),
            ]))
          : h('p', { class: 'gxp-note' }, t('还没有翻译记录。翻译完成后会出现在这里，可随时导出双语 Word。'))),
      ];
      const checkTab = () => [
        card(t('译文核查'), [
          h('p', { class: 'gxp-sub' }, t('上传已有的双语文件：程序检查术语是否按英文库、同一中文是否多种译法；模型复核不精准、不符合制药行业习惯的译文并给出建议。采纳建议时可一键固化进专用英文库。')),
          sourceInput(ui, s, 'chk', t('双语文件'), { app, demo: async () => { s.chk.file = await call('demo.file', { name: '双语文件（示例）.txt' }); } }),
          btn(t('开始核查'), async () => { const r = await run('tc', 'translate.check', srcPayload(s.chk)); if (r) openRecord(r); }, { pri: true, busy: 'tc' }),
        ]),
      ];
      const termsTab = () => [
        card(t('专用英文库'), [
          h('div', { class: 'gxp-row' }, [
            h('input', { class: 'gxp-in', style: 'max-width:240px', placeholder: t('搜索'), value: s.q, onInput: (e) => { s.q = e.target.value; }, onChange: loadTerms }),
            select(s, 'status', [{ value: '', label: t('全部') }, { value: 'approved', label: t('已批准') }, { value: 'candidate', label: t('候选') }], { onChange: loadTerms }),
            fileBtn(t('导入已完成的双语文件'), async (fs) => { if (await run('imp', 'terms.importBilingual', { file: fs[0] }, { ok: (x) => t('对齐 {p0} 句，新增翻译记忆 {p1}，术语候选 {p2}', { p0: x.pairs, p1: x.tmAdded, p2: x.candidates }) })) await loadTerms(); }),
            s.sel.length ? btn(t('批准选中（{p0}）', { p0: s.sel.length }), async () => { if (await run('apv', 'terms.approve', { ids: s.sel }, { ok: t('已批准') })) { s.sel = []; await loadTerms(); } }, { pri: true }) : null,
          ]),
          h('div', { class: 'gxp-row' }, [input(s.term, 'zh', { ph: t('中文') }), input(s.term, 'en', { ph: t('英文') }), input(s.term, 'cat', { ph: t('类别') }), btn(t('添加 / 更新'), async () => { if (await run('ts', 'terms.save', { term: s.term }, { ok: t('已保存') })) { s.term = { zh: '', en: '', cat: '' }; await loadTerms(); } }, { pri: true })]),
          table(['', t('中文'), t('英文'), t('类别'), t('状态'), t('来源'), ''], terms.value.map((x) => [x.status === 'candidate' ? h('input', { type: 'checkbox', checked: s.sel.includes(x.id), onChange: (e) => { s.sel = e.target.checked ? [...s.sel, x.id] : s.sel.filter((y) => y !== x.id); } }) : '', x.zh, x.en, x.cat, badge(x.status === 'approved' ? t('已批准') : t('候选'), x.status === 'approved' ? 'green' : 'amber'), h('span', { class: 'gxp-note' }, x.source), btn(t('编辑'), () => { s.term = { id: x.id, zh: x.zh, en: x.en, cat: x.cat }; }, { sm: true })]), { maxH: 560 }),
          h('p', { class: 'gxp-note' }, t('内置初始术语为通用 GMP 表达，请贵司确认或修改；职务、部门、产品等专有名称请在此维护。每次增改都记入审计追踪。')),
        ]),
      ];
      return () => h('div', null, [...head(t('翻译与专用英文库'), t('保证同一内容（文件名称、职务、专有名词）译法一致，并把确认过的行业表达固化成专用英文库。')), tabs(s, 'tab', [['translate', t('翻译')], ['check', t('译文核查')], ['terms', t('专用英文库')]]), ...({ translate: translateTab, check: checkTab, terms: termsTab }[s.tab]())]);
    },
  });
}

export function regsPage(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, fileBtn, chips, multi, head, tabs, time } = ui;
  return defineComponent({
    setup() {
      const s = reactive({ tab: 'lib', file: [], meta: { name: '', short: '', authority: 'NMPA', version: '', effectiveDate: '', source: '' }, view: null, vq: '', gap: { docId: '', file: null, regIds: [], stdDocIds: [], focus: '' }, cq: '', item: null, extractDoc: '', rmReason: '' });
      const crit = ref([]);
      const jv = app.initView('regs');
      if (jv?.tab) s.tab = jv.tab;
      const loadCrit = async () => { crit.value = await call('criteria.list', { q: s.cq }); };
      onMounted(async () => { await app.refreshRegs(); await loadCrit(); });
      const libTab = () => [
        card(t('导入法规原文'), [
          h('p', { class: 'gxp-sub' }, t('法规原文由贵司从官方渠道获取后导入（本平台不内置法规条文，避免条文与版本不可核验）。导入时按「第 X 条 / § 211.x / Article / 章节号」自动拆条，记录发布机构、版本、生效日期与来源；起草和差距分析只能引用库中条款，引用文字由程序逐字核对。')),
          h('div', { class: 'gxp-row' }, [fileBtn(t('选择法规文件'), (fs) => { s.file = fs.slice(0, 1); if (!s.meta.name) s.meta.name = fs[0].name.replace(/\.[^.]+$/, ''); }), chips(s.file, () => { s.file = []; })]),
          h('div', { class: 'gxp-grid' }, [field(t('法规名称'), input(s.meta, 'name'), { req: true }), field(t('简称'), input(s.meta, 'short', { ph: 'GMP / 21 CFR 211' })), field(t('发布机构'), select(s.meta, 'authority', ['NMPA', 'FDA', 'EMA', 'ICH', 'PIC/S', 'WHO', '其他'])), field(t('版本'), input(s.meta, 'version', { ph: t('如 2010 年修订') })), field(t('生效日期'), input(s.meta, 'effectiveDate')), field(t('来源（网址 / 文号）'), input(s.meta, 'source'))]),
          btn(t('导入'), async () => { const r = await run('ri', 'regs.import', { file: s.file[0], meta: s.meta }, { ok: (x) => t('已导入，拆出 {p0} 条', { p0: x.clauseCount }) }); if (r) { s.file = []; s.meta = { name: '', short: '', authority: 'NMPA', version: '', effectiveDate: '', source: '' }; await app.refreshRegs(); } }, { pri: true, busy: 'ri', disabled: !s.file.length }),
        ]),
        card(t('法规库（{p0}）', { p0: store.regs.length }), table([t('名称'), t('机构'), t('版本'), t('条款'), t('导入'), ''], store.regs.map((r) => [h('span', null, [r.name, r.demo ? badge(t('演示'), 'amber') : null]), r.authority, r.version, r.clauseCount, `${r.importedBy} ${time(r.importedAt)}`, btn(t('查看'), async () => { s.view = await call('regs.get', { id: r.id }); }, { sm: true })]))),
        s.view ? card(`${s.view.name} ${s.view.version}`, [
          h('div', { class: 'gxp-row' }, [h('input', { class: 'gxp-in', style: 'max-width:240px', placeholder: t('按条号或文字筛选'), value: s.vq, onInput: (e) => { s.vq = e.target.value; } }), h('input', { class: 'gxp-in', style: 'max-width:240px', placeholder: t('删除理由'), value: s.rmReason, onInput: (e) => { s.rmReason = e.target.value; } }), btn(t('删除这部法规'), async () => { if (await run('rr', 'regs.remove', { id: s.view.id, reason: s.rmReason }, { ok: t('已删除') })) { s.view = null; await app.refreshRegs(); } }, { danger: true, sm: true }), btn(t('收起'), () => { s.view = null; }, { sm: true })]),
          h('p', { class: 'gxp-note' }, t('来源：{p0} · SHA-256 {p1}', { p0: s.view.source || '—', p1: s.view.sha256.slice(0, 16) })),
          table([t('条号'), t('章'), t('条文')], s.view.clauses.filter((c) => !s.vq || `${c.no}${c.text}`.includes(s.vq)).map((c) => [h('b', null, c.no), c.chapter, h('div', { style: 'white-space:pre-wrap' }, c.text)]), { maxH: 520 }),
        ]) : null,
        card(t('常用法规目录（只列名称，条文请自行导入）'), table([t('名称'), t('机构'), t('类别'), t('已导入')], store.meta.catalog.map((c) => [c.name, c.authority, c.kind, store.regs.some((r) => r.name.includes(c.name.slice(0, 8))) ? badge(t('是'), 'green') : '—']))),
      ];
      const gapTab = () => [
        card(t('差距分析'), [
          h('p', { class: 'gxp-sub' }, t('选择 SOP / 验证方案，与所选法规逐条对照：每个差距对应一条法规条款并摘抄原文（程序核对），注明文件现状位置，给出整改方案；差距逐条由人确认采纳。')),
          h('div', { class: 'gxp-row' }, [h('b', { style: 'font-size:13px' }, t('待分析文件')), btn(t('从知识库选择'), async () => { const ids = await app.pickKb({ title: t('选择待分析文件'), selected: s.gap.docId ? [s.gap.docId] : [] }); if (ids && ids[0]) { s.gap.docId = ids[0]; s.gap.file = null; s.gap.stdDocIds = s.gap.stdDocIds.filter((x) => x !== ids[0]); } }), fileBtn(t('或上传'), (fs) => { s.gap.file = fs[0]; s.gap.docId = ''; }), s.gap.docId ? chips([{ name: app.kbLabel(s.gap.docId) }], () => { s.gap.docId = ''; }) : null, s.gap.file ? chips([s.gap.file], () => { s.gap.file = null; }) : null]),
          field(t('对照公司内部现行标准（知识库中的 SOP / SMP / 工艺规程等，按条拆分后逐条核对）'), multi(s.gap, 'stdDocIds', store.kbDocs.filter((d) => d.status === '生效' && d.id !== s.gap.docId).map((d) => ({ value: d.id, label: d.title, sub: `${d.number} V${d.version} · ${d.docType}` })), { maxH: 160 })),
          field(t('对照法规（可与内部标准同时选）'), multi(s.gap, 'regIds', store.regs.map((r) => ({ value: r.id, label: r.name, sub: `${r.authority} ${r.version}` })), { empty: t('法规库为空，请先导入'), maxH: 160 })),
          field(t('关注重点（可选）'), input(s.gap, 'focus', { ph: t('如：数据完整性、清洁消毒频次') })),
          btn(t('开始分析'), async () => { const r = await run('gap', 'gap.run', { docId: s.gap.docId || undefined, file: s.gap.file || undefined, regIds: s.gap.regIds, stdDocIds: s.gap.stdDocIds, focus: s.gap.focus }); if (r) openRecord(r); }, { pri: true, busy: 'gap', disabled: !store.meta.hasModel }),
        ]),
      ];
      const blankItem = () => ({ project: '', stage: 'PQ', test: '', criterion: '', note: '', basis: [] });
      const critTab = () => {
        const it = s.item;
        return [
          card(t('可接受标准合集'), [
            h('p', { class: 'gxp-sub' }, t('各确认项目的可接受标准及其制定依据。依据可关联法规条款（条号 + 原文）或知识库文件原文，程序核对原文存在才标「已核实」；手写依据标「未关联原文」。')),
            h('div', { class: 'gxp-row' }, [
              h('input', { class: 'gxp-in', style: 'max-width:220px', placeholder: t('搜索'), value: s.cq, onInput: (e) => { s.cq = e.target.value; }, onChange: loadCrit }),
              btn(t('新增'), () => { s.item = blankItem(); }, { pri: true }),
              h('select', { class: 'gxp-in', style: 'max-width:260px', value: s.extractDoc, onChange: (e) => { s.extractDoc = e.target.value; } }, [h('option', { value: '' }, t('从知识库的验证文件抽取…')), ...store.kbDocs.map((d) => h('option', { value: d.id }, `${d.title} ${d.number}`))]),
              s.extractDoc ? btn(t('抽取'), async () => { if (await run('ce', 'criteria.extract', { docId: s.extractDoc }, { ok: (x) => t('抽取 {p0} 条（候选），丢弃 {p1} 条', { p0: x.added, p1: x.dropped }) })) await loadCrit(); }, { busy: 'ce' }) : null,
              fileBtn(t('导入表格'), async (fs) => { if (await run('ci', 'criteria.import', { file: fs[0] }, { ok: (x) => t('导入 {p0} 条', { p0: x.imported }) })) await loadCrit(); }, { accept: '.xlsx,.csv' }),
              btn(t('重新核对依据'), async () => { if (await run('cv', 'criteria.reverify', null, { ok: (x) => t('{p0} 条中 {p1} 条依据已核实', { p0: x.total, p1: x.ok }) })) await loadCrit(); }, { sm: true }),
            ]),
            table([t('确认项目'), t('阶段'), t('测试项'), t('可接受标准'), t('依据'), t('状态'), ''], crit.value.map((c) => [c.project, c.stage, c.test, c.criterion, h('div', null, c.basis.map((b) => h('div', { class: 'gxp-note' }, [badge(b.status === 'verified' ? t('已核实') : t('未核实'), b.status === 'verified' ? 'green' : 'red'), ' ', b.kind === 'reg' ? `${b.regName || ''} ${b.no || ''}` : b.kind === 'kb' ? b.docTitle || t('知识库文件') : b.text, b.reason ? `（${b.reason}）` : '']))), c.status === 'candidate' ? badge(t('候选'), 'amber') : badge(t('有效'), 'green'), btn(t('编辑'), () => { s.item = JSON.parse(JSON.stringify(c)); }, { sm: true })]), { maxH: 560 }),
          ]),
          it ? card(it.id ? t('编辑标准') : t('新增标准'), [
            h('div', { class: 'gxp-grid' }, [field(t('确认项目'), input(it, 'project', { ph: t('如：阴凉库温湿度分布') }), { req: true }), field(t('阶段'), select(it, 'stage', ['IQ', 'OQ', 'PQ', '再确认', '其他'])), field(t('测试项'), input(it, 'test'), { req: true }), field(t('可接受标准'), input(it, 'criterion', { rows: 2 }), { req: true, wide: true })]),
            h('h4', null, t('制定依据')),
            ...it.basis.map((b, i) => h('div', { class: 'gxp-row' }, [
              select(b, 'kind', [{ value: 'reg', label: t('法规条款') }, { value: 'kb', label: t('知识库文件') }, { value: 'text', label: t('手写') }]),
              b.kind === 'reg' ? h('select', { class: 'gxp-in', style: 'max-width:220px', value: b.regId || '', onChange: (e) => { b.regId = e.target.value; } }, [h('option', { value: '' }, t('选法规')), ...store.regs.map((r) => h('option', { value: r.id }, r.name))]) : null,
              b.kind === 'reg' ? h('input', { class: 'gxp-in', style: 'width:110px', placeholder: t('条号'), value: b.no || '', onInput: (e) => { b.no = e.target.value; } }) : null,
              b.kind === 'kb' ? h('select', { class: 'gxp-in', style: 'max-width:240px', value: b.docId || '', onChange: (e) => { b.docId = e.target.value; b.docTitle = store.kbDocs.find((d) => d.id === e.target.value)?.title || ''; } }, [h('option', { value: '' }, t('选文件')), ...store.kbDocs.map((d) => h('option', { value: d.id }, `${d.title} ${d.number}`))]) : null,
              h('input', { class: 'gxp-in', style: 'flex:1', placeholder: b.kind === 'text' ? t('依据说明') : t('原文摘录（逐字）'), value: b.kind === 'text' ? b.text || '' : b.quote || '', onInput: (e) => { if (b.kind === 'text') b.text = e.target.value; else b.quote = e.target.value; } }),
              b.status ? badge(b.status === 'verified' ? t('已核实') : t('未核实'), b.status === 'verified' ? 'green' : 'red') : null,
              btn('×', () => it.basis.splice(i, 1), { sm: true }),
            ])),
            btn(t('+ 依据'), () => it.basis.push({ kind: 'reg', regId: '', no: '', quote: '' }), { sm: true }),
            field(t('备注'), input(it, 'note')),
            h('div', { class: 'gxp-row' }, [btn(t('保存'), async () => { const r = await run('cs', 'criteria.save', { item: { ...it, status: 'active' } }); if (r) { sdk.notify[r.basisOk ? 'success' : 'warn'](r.basisOk ? t('已保存，依据已核实') : t('已保存，但有依据未核实')); s.item = null; await loadCrit(); } }, { pri: true, busy: 'cs' }), it.id ? h('input', { class: 'gxp-in', style: 'max-width:200px', placeholder: t('删除理由'), value: s.rmReason, onInput: (e) => { s.rmReason = e.target.value; } }) : null, it.id ? btn(t('删除'), async () => { if (await run('cd', 'criteria.remove', { id: it.id, reason: s.rmReason }, { ok: t('已删除') })) { s.item = null; await loadCrit(); } }, { danger: true }) : null, btn(t('取消'), () => { s.item = null; })]),
          ]) : null,
        ];
      };
      return () => h('div', null, [...head(t('法规与标准'), t('法规原文库、按法规或公司内部现行标准的条款审核与整改方案、确认项目可接受标准合集。')), tabs(s, 'tab', [['lib', t('法规库')], ['gap', t('条款审核 / 差距分析')], ['crit', t('可接受标准合集')]]), ...({ lib: libTab, gap: gapTab, crit: critTab }[s.tab]())]);
    },
  });
}

export function checkPage(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive } = sdk.vue;
  const { btn, card, field, input, check, multi, head, tabs, chips } = ui;
  return defineComponent({
    setup() {
      const s = reactive({ tab: 'flow', a: null, b: null, ignorePunct: false, title: '', docIds: [], product: '', an: null, useAi: true, flow: { docId: '', stdDocIds: [], regIds: [], focus: '' }, flowRes: null });
      const jv = app.initView('check');
      if (jv) {
        s.tab = jv.tab || s.tab;
        if (jv.payload) s.flowRes = jv.payload;
      }
      const flowTab = () => [
        card(t('一键文件审核工作流'), [
          h('p', { class: 'gxp-sub' }, t('封装好的流程，按顺序执行：① 编号 / 版本 / 引用核对（程序）→ ② 按公司内部现行标准（及所选法规）逐条审核，条款原文程序核对 → ③ 异常审核（程序规则 + 模型）。每步各出一条受控记录，步骤写进审计；某步出错即中断转人工，已完成的步骤保留。')),
          field(t('待审核文件'), h('div', { class: 'gxp-row' }, [btn(t('从知识库选择'), async () => { const ids = await app.pickKb({ title: t('选择待审核文件'), selected: s.flow.docId ? [s.flow.docId] : [] }); if (ids && ids[0]) { s.flow.docId = ids[0]; s.flow.stdDocIds = s.flow.stdDocIds.filter((x) => x !== ids[0]); } }), s.flow.docId ? chips([{ name: app.kbLabel(s.flow.docId) }], () => { s.flow.docId = ''; }) : h('span', { class: 'gxp-note' }, t('待审核文件须先入知识库'))]), { req: true }),
          field(t('作为审核依据的内部现行标准'), multi(s.flow, 'stdDocIds', store.kbDocs.filter((d) => d.status === '生效' && d.id !== s.flow.docId).map((d) => ({ value: d.id, label: d.title, sub: `${d.number} · ${d.docType}` })), { maxH: 150 })),
          field(t('同时对照法规（可选）'), multi(s.flow, 'regIds', store.regs.map((r) => ({ value: r.id, label: r.name })), { maxH: 120, empty: t('法规库为空') })),
          btn(t('运行工作流'), async () => { s.flowRes = await run('flow', 'flow.reviewDoc', { ...s.flow, useAi: s.useAi }); }, { pri: true, busy: 'flow', disabled: !s.flow.docId }),
        ]),
        s.flowRes ? card(t('工作流结果{p0}', { p0: s.flowRes.stopped ? t('（已中断，请人工处理）') : '' }), ui.table([t('步骤'), t('结果'), t('待人工确认'), t('用时'), ''], s.flowRes.steps.map((x) => [x.name, x.ok ? ui.badge(t('完成'), 'green') : h('span', null, [ui.badge(t('失败'), 'red'), ' ', x.error]), x.ok ? String(x.pending) : '—', `${x.ms} ms`, x.ok ? btn(t('打开'), () => openRecord({ id: x.recordId }), { sm: true }) : null]))) : null,
      ];
      const proofTab = () => [
        card(t('印刷性包材校稿'), [
          h('p', { class: 'gxp-sub' }, t('批准稿（注册批准的说明书 / 标签文字）与印刷样稿逐字比对，忽略空白与全半角差异；数字、规格类差异标高级别；批准文号、规格、有效期、贮藏等关键字段单独核对。样稿为扫描 PDF 时自动经 App OCR 识别。每处差异须校对人确认后才能提交审核。')),
          field(t('标题'), input(s, 'title', { ph: t('如：维生素C片说明书 2026 版') })),
          ui.h('div', { style: 'margin-top:8px' }, [sourceInputLocal('a', t('批准稿'), '说明书-批准稿（示例）.txt'), sourceInputLocal('b', t('印刷样稿'), '说明书-印刷样稿（示例，含差错）.txt')]),
          check(s, 'ignorePunct', t('忽略标点符号差异')),
          btn(t('开始比对'), async () => { const r = await run('pf', 'proof.run', { approved: srcPayload(s.a), sample: srcPayload(s.b), ignorePunct: s.ignorePunct, title: s.title }); if (r) openRecord(r); }, { pri: true, busy: 'pf' }),
        ]),
      ];
      function sourceInputLocal(key, label, demo) {
        return sourceInput(ui, s, key, label, { app, demo: async () => { s[key].file = await call('demo.file', { name: demo }); } });
      }
      const paramTab = () => [
        card(t('同类产品关键参数联动校对'), [
          h('p', { class: 'gxp-sub' }, t('选择同一产品的操作规程、批记录、工艺规程、验证方案等（≥2 份）。模型抽取关键参数、程序核对原文并按参数名对齐，列出数值不一致的参数；确定基准值后可导出各文件的修订稿（Word 修订痕迹），已生效文件不被改动。')),
          field(t('产品'), input(s, 'product', { ph: t('如：维生素C片') })),
          field(t('文件（≥2 份）'), multi(s, 'docIds', store.kbDocs.filter((d) => d.status !== '废止').map((d) => ({ value: d.id, label: d.title, sub: `${d.number} · ${d.docType}` })))),
          btn(t('开始校对（{p0} 份）', { p0: s.docIds.length }), async () => { const r = await run('pr', 'param.run', { docIds: s.docIds, product: s.product }); if (r) openRecord(r); }, { pri: true, busy: 'pr', disabled: s.docIds.length < 2 || !store.meta.hasModel }),
        ]),
      ];
      const anomalyTab = () => [
        card(t('文件 / 批记录异常审核'), [
          h('p', { class: 'gxp-sub' }, t('程序规则先查：空项、签名缺失、无效或未来日期、结果超出标准范围；模型再查计算错误（物料平衡、收率）、前后矛盾、与工艺不符等，模型给的原文位置由程序核对。每条异常须审核人确认「属实 / 不属实」并写意见，全部确认后才能提交审核。')),
          sourceInput(ui, s, 'an', t('待审核文件'), { app, demo: async () => { s.an.file = await call('demo.file', { name: 'BPR-2601 维生素C片批生产记录（示例，含异常）.txt' }); } }),
          check(s, 'useAi', t('同时用模型审查（只用程序规则可不勾）')),
          btn(t('开始审核'), async () => { const r = await run('an', 'anomaly.run', { ...srcPayload(s.an), useAi: s.useAi }); if (r) openRecord(r); }, { pri: true, busy: 'an' }),
        ]),
      ];
      return () => h('div', null, [...head(t('审核校对'), t('一键审核工作流、包材校稿、关键参数联动校对、批记录异常审核：机器先查，人逐条确认，确认过程进审计追踪。')), tabs(s, 'tab', [['flow', t('一键审核工作流')], ['proof', t('包材校稿')], ['param', t('参数联动校对')], ['anomaly', t('异常审核')]]), ...({ flow: flowTab, proof: proofTab, param: paramTab, anomaly: anomalyTab }[s.tab]())]);
    },
  });
}

export function dataPage(app) {
  const { sdk, store, ui, t, run, call, openRecord, go } = app;
  const { defineComponent, h, reactive } = sdk.vue;
  const { btn, card, table, field, input, select, fileBtn, chips, head, tabs, multi } = ui;
  return defineComponent({
    setup() {
      const ds = sdk.vue.ref([]);
      sdk.vue.onMounted(async () => { ds.value = (await call('datasets.list').catch(() => [])) || []; });
      const s = reactive({ tr: { datasetId: '', ref: null, name: '', specs: {}, cols: [], head: [] }, tab: 'trend', pv: null, sheet: '', o: { timeCol: '', probeCols: [], centerCol: '', setpoint: '', lower: '', upper: '', decimals: store.meta.settings.mapping.decimals }, title: '', ff: [], cols: [], target: { col: '', rule: 'lt', value: '', batches: '' } });
      const jv = app.initView('data');
      if (jv?.tab) s.tab = jv.tab;
      const sheetOf = () => s.pv?.sheets.find((x) => x.name === s.sheet) || s.pv?.sheets[0];
      async function preview(file) {
        const r = await run('pv', 'stats.preview', { file });
        if (!r) return;
        s.pv = r;
        s.sheet = r.sheets[0].name;
        const head0 = r.sheets[0].head;
        const tc = head0.findIndex((x) => /时间|日期|time|date/i.test(x));
        s.o.timeCol = tc >= 0 ? String(tc) : '';
        s.o.probeCols = head0.map((_, j) => j).filter((j) => j !== tc);
        s.title = t('库房验证统计：{p0}', { p0: r.ref.name });
      }
      const num = (v) => (v === '' || v == null ? null : Number(v));
      const mapTab = () => {
        const sh = sheetOf();
        return [
          card(t('库房验证统计'), [
            h('p', { class: 'gxp-sub' }, t('温湿度分布 / 冷链验证数据（xlsx / csv，第一行为表头：时间列 + 各测点列）。本机程序计算，几万个数据点秒级完成：最大、最小、平均最大、平均最小、波动度、均匀度、偏差、超限点、MKT。统计口径随结果输出，默认口径待用户方确认（URS 附录 B）。')),
            h('div', { class: 'gxp-row' }, [fileBtn(t('上传数据表'), (fs) => preview(fs[0]), { pri: true, accept: '.xlsx,.csv' }), app.showDemo() && btn(t('用示例数据'), async () => preview(await call('demo.file', { name: '阴凉库温度分布数据（示例）.csv' })), { sm: true }), s.pv ? h('span', { class: 'gxp-note' }, `${s.pv.ref.name} · ${sh.rows} ${t('行')}`) : null]),
          ]),
          s.pv
            ? card(t('设置'), [
                h('div', { class: 'gxp-grid' }, [
                  s.pv.sheets.length > 1 ? field(t('工作表'), select(s, 'sheet', s.pv.sheets.map((x) => x.name))) : null,
                  field(t('时间列'), select(s.o, 'timeCol', [{ value: '', label: t('无') }, ...sh.head.map((x, j) => ({ value: String(j), label: x }))])),
                  field(t('中心点（波动度取它）'), select(s.o, 'centerCol', [{ value: '', label: t('不指定（取各测点最大）') }, ...sh.head.map((x, j) => ({ value: String(j), label: x }))])),
                  field(t('设定值'), input(s.o, 'setpoint', { type: 'number', ph: t('可空') })),
                  field(t('下限'), input(s.o, 'lower', { type: 'number', ph: t('如 2 或 10') })),
                  field(t('上限'), input(s.o, 'upper', { type: 'number', ph: t('如 8 或 20') })),
                  field(t('小数位'), input(s.o, 'decimals', { type: 'number' })),
                  field(t('报告标题'), input(s, 'title'), { wide: true }),
                ]),
                field(t('测点列'), multi(s.o, 'probeCols', sh.head.map((x, j) => ({ value: j, label: x })).filter((x) => String(x.value) !== s.o.timeCol), { maxH: 160 })),
                table(sh.head, sh.sample, { maxH: 180 }),
                btn(t('计算'), async () => { const r = await run('mp', 'stats.mapping', { ref: s.pv.ref, sheet: sh.name, title: s.title, options: { timeCol: s.o.timeCol === '' ? -1 : Number(s.o.timeCol), probeCols: s.o.probeCols, centerCol: s.o.centerCol === '' ? null : Number(s.o.centerCol), setpoint: num(s.o.setpoint), lower: num(s.o.lower), upper: num(s.o.upper), decimals: Number(s.o.decimals) } }); if (r) openRecord(r); }, { pri: true, busy: 'mp' }),
              ])
            : null,
        ];
      };
      async function addFactorFiles(fs) {
        for (const f of fs) {
          const r = await run('fp', 'stats.preview', { file: f });
          if (!r) continue;
          s.ff.push(r.ref);
          for (const sh of r.sheets) for (const c of sh.head) if (c && !/批号|批次|batch|lot/i.test(c) && !s.cols.includes(c)) s.cols.push(c);
        }
      }
      const factorTab = () => [
        card(t('异常因素分析'), [
          h('p', { class: 'gxp-sub' }, t('上传物料检测、中间控制、生产参数、成品检验等数据表（每张表要有「批号」列），程序按批号整合，比较异常批与正常批，按关联强度给因素排序；模型据排序写辅助分析，其中的数字由程序核对。结果为辅助分析，不替代偏差调查。')),
          h('div', { class: 'gxp-row' }, [fileBtn(t('添加数据表'), addFactorFiles, { multiple: true, accept: '.xlsx,.csv' }), ds.value.length ? h('select', { class: 'gxp-in', style: 'max-width:300px', value: '', onChange: (e) => { const d = ds.value.find((x) => x.id === e.target.value); if (d) { s.ff.push({ datasetId: d.id, name: `${d.system}·${d.name}` }); for (const c of d.sheets[0]?.head || []) if (c && !/批号|批次|batch|lot/i.test(c) && !s.cols.includes(c)) s.cols.push(c); } e.target.value = ''; } }, [h('option', { value: '' }, t('或加数据集（LIMS / MES…）')), ...ds.value.map((d) => h('option', { value: d.id }, `${d.system} · ${d.name}`))]) : null, app.showDemo() && btn(t('用示例数据'), async () => addFactorFiles([await call('demo.file', { name: '批次数据（示例）.csv' })]), { sm: true }), chips(s.ff, (i) => s.ff.splice(i, 1))]),
          h('div', { class: 'gxp-grid' }, [
            field(t('异常判定'), select(s.target, 'rule', [{ value: 'lt', label: t('某指标低于') }, { value: 'gt', label: t('某指标高于') }, { value: 'list', label: t('指定异常批号') }])),
            s.target.rule !== 'list' ? field(t('指标列'), select(s.target, 'col', [{ value: '', label: t('请选择') }, ...s.cols])) : null,
            s.target.rule !== 'list' ? field(t('阈值'), input(s.target, 'value', { type: 'number' })) : field(t('异常批号（逗号或换行分隔）'), input(s.target, 'batches', { rows: 2 }), { wide: true }),
          ]),
          btn(t('分析'), async () => { const r = await run('fa', 'factor.run', { files: s.ff, target: { ...s.target, batches: String(s.target.batches).split(/[,，\s]+/).filter(Boolean) }, explain: store.meta.hasModel }); if (r) openRecord(r); }, { pri: true, busy: 'fa', disabled: !s.ff.length }),
        ]),
      ];
      const trendTab = () => {
        const tr = s.tr;
        const setHead = (hd) => {
          for (const c of hd) if (!tr.specs[c]) tr.specs[c] = { lsl: '', usl: '' };
          tr.head = hd;
        };
        const pickHead = async () => {
          if (tr.datasetId) setHead(ds.value.find((x) => x.id === tr.datasetId)?.sheets[0]?.head || []);
        };
        return [
          card(t('趋势分析'), [
            h('p', { class: 'gxp-sub' }, t('年度回顾、公用系统回顾、过程数据的趋势：均值 ± 3σ 控制限、连续 9 点同侧、连续 6 点升降、超出规格、Cpk。数据可来自「系统对接」拉来的 LIMS / MES / QMS / 数采数据集，没拉通时直接上传导出表即可。')),
            h('div', { class: 'gxp-row' }, [
              h('select', { class: 'gxp-in', style: 'max-width:360px', value: tr.datasetId, onChange: async (e) => { tr.datasetId = e.target.value; tr.ref = null; await pickHead(); } }, [h('option', { value: '' }, ds.value.length ? t('选择数据集') : t('暂无数据集')), ...ds.value.map((d) => h('option', { value: d.id }, `${d.system} · ${d.name}`))]),
              fileBtn(t('或上传数据表'), async (fs) => { const r = await run('tpv', 'stats.preview', { file: fs[0] }); if (r) { tr.ref = r.ref; tr.datasetId = ''; setHead(r.sheets[0].head); tr.name = r.ref.name; } }, { accept: '.xlsx,.csv' }),
              app.showDemo() && btn(t('用示例数据'), async () => { const r = await run('tpv', 'stats.preview', { file: await call('demo.file', { name: '批次数据（示例）.csv' }) }); if (r) { tr.ref = r.ref; tr.datasetId = ''; setHead(r.sheets[0].head); } }, { sm: true }),
            ]),
            tr.head.length ? h('div', null, [
              h('p', { class: 'gxp-note' }, t('规格限（可选，填了才判超标和算 Cpk）')),
              table([t('指标'), t('下限'), t('上限')], tr.head.filter((c) => tr.specs[c]).map((c) => [c, input(tr.specs[c], 'lsl', { type: 'number' }), input(tr.specs[c], 'usl', { type: 'number' })]), { maxH: 260 }),
            ]) : null,
            btn(t('分析'), async () => { const r = await run('trd', 'trend.run', { datasetId: tr.datasetId || undefined, ref: tr.ref || undefined, specs: tr.specs }); if (r) openRecord(r); }, { pri: true, busy: 'trd', disabled: !tr.datasetId && !tr.ref }),
          ]),
        ];
      };
      const formTab = () => [card(t('表单数据总结报告'), [h('p', { class: 'gxp-sub' }, t('程序先汇总表单数据（数值列最值 / 均值 / 合计、分类列计数），模型只据汇总写总结；总结里的每个数字都要能在汇总或原表中找到，否则标出。')), btn(t('去「文档智能体 → 表单数据总结报告」'), () => go('agents'), { pri: true })])];
      return () => h('div', null, [...head(t('数据分析'), t('统计量、排序、比对一律由程序计算；模型只负责把计算结果写成文字，并接受数字核对。')), tabs(s, 'tab', [['trend', t('趋势分析')], ['map', t('库房验证统计')], ['factor', t('异常因素分析')], ['form', t('表单总结')]]), ...({ trend: trendTab, map: mapTab, factor: factorTab, form: formTab }[s.tab]())]);
    },
  });
}

/** 审计动作的中文说明（详情里显示，未列出的显示原动作码） */
const ACTION_LABEL = {
  'record.create': '创建受控记录', 'record.submit': '提交审核', 'record.approve': '签署批准', 'record.reject': '退回', 'record.void': '作废', 'record.revise': '升版', 'record.supersede': '被新版本替代', 'record.export': '导出', 'record.update': '修改记录',
  'audit.verify': '审计完整性校验', 'audit.export': '导出审计追踪', 'settings.save': '修改设置', 'signer.revoke': '撤销签署口令',
  'meeting.create': '新建会议', 'meeting.setTranscript': '上传会议记录', 'meeting.assign': '指认发言人', 'meeting.confirm': '确认发言', 'meeting.generate': '生成纪要', 'meeting.editMinutes': '修改纪要', 'meeting.finalize': '主持人终审定稿', 'meeting.task': '行动项操作', 'meeting.archive': '闭环归档', 'meeting.export': '导出会议纪要 / 闭环报告',
  'translate.edit': '修改译文', 'translate.decide': '处理译文复核建议', 'translate.review': '译文复核', 'translate.toMemory': '写入翻译记忆',
  'kb.add': '知识库入库', 'kb.remove': '知识库移除', 'criteria.extract': '抽取可接受标准',
};

export function auditPage(app) {
  const { sdk, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, head, time } = ui;
  const pretty = (x) => (x == null ? '' : typeof x === 'string' ? x : JSON.stringify(x, null, 2));
  const isRecord = (e) => e.object?.id && (e.action.startsWith('record.') || /^rec[_-]/i.test(e.object.id));
  return defineComponent({
    setup() {
      const f = reactive({ q: '', action: '', user: '' });
      const list = ref([]);
      const v = ref(null);
      const host = ref(null);
      const cur = ref(-1); // 详情弹窗：list 里的下标
      const load = async () => { list.value = await call('audit.list', { ...f, limit: 1000 }); cur.value = -1; };
      /** 单条审计详情：全部字段、前后对照、详情 JSON、哈希链；可上下翻、可打开关联的记录 / 会议 / 文件 */
      function detail() {
        const e = list.value[cur.value];
        if (!e) return null;
        const close = () => { cur.value = -1; };
        const o = e.object || {};
        const goto = isRecord(e)
          ? btn(t('打开受控记录'), () => { close(); openRecord(o.id); })
          : o.type === 'meeting' && o.id
            ? btn(t('打开会议'), () => { close(); app.jump({ nav: 'minutes', tab: 'meetings', meetingId: o.id }); })
            : o.type === 'kb' && o.title
              ? btn(t('在知识库中查看'), () => { close(); app.jump({ nav: 'kb', tab: 'files', q: o.title }); })
              : null;
        const label = ACTION_LABEL[e.action];
        return ui.modal(t('审计详情 · 第 {p0} 条', { p0: e.seq }), [
          h('div', { class: 'gxp-kv' }, [
            [t('时间'), `${time(e.at)}（${e.at}）`],
            [t('操作人'), e.user],
            [t('系统账户'), e.sysUser || '—'],
            [t('动作'), h('span', null, [badge(e.action, 'gray'), label ? ` ${t(label)}` : ''])],
            [t('对象'), o.type || o.id || o.title ? `${o.title || '—'}${o.type ? `（${o.type}）` : ''}${o.id ? ` · ${o.id}` : ''}` : '—'],
            [t('原因'), e.reason || '—'],
          ].flatMap(([k, v]) => [h('b', null, k), h('div', null, v)])),
          e.before != null || e.after != null
            ? h('div', { class: 'gxp-grid' }, [h('div', null, [h('b', { class: 'gxp-note' }, t('变更前')), h('pre', { class: 'gxp-pre' }, pretty(e.before) || '—')]), h('div', null, [h('b', { class: 'gxp-note' }, t('变更后')), h('pre', { class: 'gxp-pre' }, pretty(e.after) || '—')])])
            : null,
          e.detail != null ? h('div', null, [h('b', { class: 'gxp-note' }, t('详情')), h('pre', { class: 'gxp-pre' }, pretty(e.detail))]) : null,
          h('div', { class: 'gxp-kv' }, [h('b', null, t('本条哈希')), h('code', { class: 'gxp-hash' }, e.hash), h('b', null, t('上一条哈希')), h('code', { class: 'gxp-hash' }, e.prev || '—')]),
          h('p', { class: 'gxp-note' }, t('每条记录的哈希由全部字段与上一条哈希计算：中间任何一条被改、删、插都会让「完整性校验」失败；只删掉末尾几条并同时改写校验头的，本机校验发现不了，要与 App 治理审计日志或已导出的审计 CSV 对照。')),
        ], [
          btn(t('← 较新'), () => { cur.value -= 1; }, { disabled: cur.value <= 0 }),
          btn(t('较早 →'), () => { cur.value += 1; }, { disabled: cur.value >= list.value.length - 1 }),
          goto,
          btn(t('关闭'), close, { pri: true }),
        ].filter(Boolean), close);
      }
      onMounted(async () => { await load(); v.value = await call('audit.verify'); });
      return () =>
        h('div', null, [
          ...head(t('审计追踪'), t('只追加的操作日志：操作人、系统账户、时间、动作、对象、前后状态、原因；每条带上一条的哈希，中间任何一条被改、删、插都能被校验出来（删掉末尾几条并同时改写校验头的，要与 App 治理审计日志对照才能发现）。同时同步写入 App 治理审计日志；受控记录的提交与批准同步进 App 合规复核队列。')),
          v.value ? h('div', { class: v.value.ok ? 'gxp-ok' : 'gxp-err' }, v.value.ok ? t('完整性校验通过：共 {p0} 条，链头 {p1}', { p0: v.value.count, p1: String(v.value.head).slice(0, 16) }) : t('完整性校验未通过：第 {p0} 条，{p1}', { p0: v.value.brokenAt, p1: v.value.reason })) : null,
          h('div', { class: 'gxp-row' }, [
            h('input', { class: 'gxp-in', style: 'max-width:220px', placeholder: t('搜索（对象、原因、详情）'), value: f.q, onInput: (e) => { f.q = e.target.value; }, onChange: load }),
            h('input', { class: 'gxp-in', style: 'max-width:160px', placeholder: t('动作前缀，如 record'), value: f.action, onInput: (e) => { f.action = e.target.value; }, onChange: load }),
            h('input', { class: 'gxp-in', style: 'max-width:140px', placeholder: t('操作人'), value: f.user, onInput: (e) => { f.user = e.target.value; }, onChange: load }),
            btn(t('查询'), load),
            btn(t('完整性校验'), async () => { v.value = await run('av', 'audit.verify'); }, { busy: 'av' }),
            btn(t('导出 CSV'), () => run('ae', 'audit.export', null, { ok: (x) => (x?.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }), { busy: 'ae' }),
            btn(t('App 合规审计'), async () => { host.value = await run('ah', 'audit.hostExport'); }, { busy: 'ah' }),
          ]),
          host.value ? card(t('App 合规审计（qiye_api）'), host.value.available ? h('div', { class: 'gxp-pre' }, String(host.value.jsonl || host.value.audit || JSON.stringify(host.value, null, 1)).slice(0, 20000)) : h('div', { class: 'gxp-warn' }, t('不可用：{p0}', { p0: host.value.reason }))) : null,
          card(null, table(['#', t('时间'), t('操作人'), t('动作'), t('对象'), t('前 → 后'), t('原因'), t('哈希')], list.value.map((e) => [e.seq, time(e.at), h('span', { title: e.sysUser }, e.user), badge(e.action, e.action.includes('approve') ? 'green' : e.action.includes('reject') || e.action.includes('remove') || e.action.includes('void') ? 'red' : 'gray'), e.object ? `${e.object.title || e.object.id}` : '', h('span', { class: 'gxp-note gxp-clip' }, ((s) => (s.length > 120 ? `${s.slice(0, 120)}…` : s))(`${e.before ? JSON.stringify(e.before) : ''}${e.after ? ` → ${JSON.stringify(e.after)}` : ''}${e.detail ? ` ${JSON.stringify(e.detail)}` : ''}`)), e.reason || '', h('code', { class: 'gxp-note', title: `prev ${e.prev}` }, e.hash.slice(0, 10))]), { maxH: 640, onRow: (i) => { cur.value = i; } }), { sub: t('单击任一行查看详情') }),
          detail(),
        ]);
    },
  });
}

export function platformPage(app) {
  const { sdk, store, ui, t, run, call } = app;
  const { defineComponent, h, reactive, ref, onMounted, computed } = sdk.vue;
  const { btn, card, table, badge, field, input, select, check, head } = ui;
  return defineComponent({
    setup() {
      const st = store.meta.settings;
      const f = reactive({ role: st.operator.role || 'user', adminPin: '', lockPin: '', citeMode: st.citeMode || 'strict', numberCheck: st.numberCheck !== false, onError: st.onError || 'retry', departments: (st.departments || []).join('、'), policyFile: st.policyFile || '', name: st.operator.name, dept: st.operator.dept, company: st.company, requireDifferentApprover: st.requireDifferentApprover, maskMode: st.maskMode || 'auto', syncCompliance: st.syncCompliance !== false, showDemo: !!st.showDemo, riskHigh: st.risk.high, riskMedium: st.risk.medium, ...st.bilingual, decimals: st.mapping.decimals, pin: '', oldPin: '', switchPin: '', vouchPin: '' });
      const comp = ref(null);
      const cost = reactive({ docs: 500, newDocsPerYear: 120, templates: 16, regs: 12, users: 20, rate: 600, kbHoursPerDoc: 0.2, tplHours: 4, regHours: 3, csvDays: 15, itDaysPerYear: 12, modelCostPerYear: 20000 });
      onMounted(async () => { comp.value = await call('compliance.status').catch((e) => ({ available: false, reason: e.message })); });
      const save = async () => {
        const r = await run('set', 'settings.save', { adminPin: f.adminPin || undefined, switchPin: f.switchPin || undefined, citeMode: f.citeMode, numberCheck: f.numberCheck, onError: f.onError, departments: String(f.departments).split(/[,，、\s]+/).filter(Boolean), policyFile: f.policyFile, operator: { name: f.name, dept: f.dept, role: f.role }, company: f.company, requireDifferentApprover: f.requireDifferentApprover, maskMode: f.maskMode, syncCompliance: f.syncCompliance, showDemo: f.showDemo, risk: { high: Number(f.riskHigh), medium: Number(f.riskMedium) }, bilingual: { zhColor: f.zhColor, enColor: f.enColor, titleEnInline: f.titleEnInline, bodyEnNewLine: f.bodyEnNewLine, bodyEnIndentChars: Number(f.bodyEnIndentChars), zhFont: f.zhFont, enFont: f.enFont }, mapping: { decimals: Number(f.decimals) } }, { ok: t('已保存') });
        if (r) { f.switchPin = ''; await app.refreshMeta(); }
      };
      /** 口令按姓名登记：随框里的姓名一起提交（改了姓名就按切换 / 改名的规则核对） */
      const savePin = async () => {
        if (await run('pin', 'settings.save', { operator: { name: f.name, dept: f.dept, role: f.role }, pin: f.pin, oldPin: f.oldPin, adminPin: f.adminPin || undefined, switchPin: f.switchPin || undefined, vouchPin: f.vouchPin || undefined }, { ok: t('签署口令已更新') })) { f.pin = ''; f.oldPin = ''; f.switchPin = ''; f.vouchPin = ''; await app.refreshMeta(); }
      };
      /** 给框里的姓名登记新的签署口令，且本机已有别人登记、身份不受控：须任一位已登记的签署人确认 */
      const needVouch = () => { const n = String(f.name || '').trim(); const sg = m.settings.signers || []; return !!f.pin && !m.settings.identityGuarded && sg.length > 0 && !sg.some((x) => x.name === n); };
      /** 框里的姓名是另一位已登记签署口令的人：切换须其本人输入口令 */
      const switchingToSigner = () => { const n = String(f.name || '').trim(); return n !== (m.settings.operator.name || '') && (m.settings.signers || []).some((x) => x.name === n); };
      /** 签署人管理（策略锁定后，管理员口令）：登记详情按需读取（含登记方式、担保人），撤销某人的签署口令 */
      const signerDetail = ref(null);
      const loadSigners = async () => { const r = await run('sgl', 'signer.list', { adminPin: f.adminPin }); if (r) signerDetail.value = r; };
      const revokeSigner = async (name) => {
        if (await run(`sgr:${name}`, 'signer.revoke', { name, adminPin: f.adminPin }, { ok: t('已撤销「{p0}」的签署口令', { p0: name }) })) { signerDetail.value = null; await app.refreshMeta(); }
      };
      const viaLabel = (g) => (!g ? '—' : g.via === 'first' ? t('首位登记') : g.via === 'adminPin' ? t('管理员登记') : String(g.via || '').startsWith('vouch:') ? t('由「{p0}」担保登记', { p0: g.vouchedBy || '?' }) : g.via === 'legacy' ? t('旧版口令') : '—');
      const signerRows = () => (m.settings.signers || []).map((g) => {
        const d = (signerDetail.value || []).find((x) => x.name === g.name);
        return [g.name, g.dept || '—', signerDetail.value ? viaLabel(d) : '—', btn(t('撤销'), () => revokeSigner(g.name), { sm: true, danger: true, busy: `sgr:${g.name}`, disabled: !f.adminPin })];
      });
      const est = computed(() => {
        const d = (x) => Math.round(x * cost.rate);
        const kb = d(cost.newDocsPerYear * cost.kbHoursPerDoc / 8) + d(cost.docs * cost.kbHoursPerDoc / 8 / 3);
        const tpl = d((cost.templates * cost.tplHours) / 8);
        const reg = d((cost.regs * cost.regHours) / 8);
        const csv = d(cost.csvDays);
        const it = d(cost.itDaysPerYear) + Number(cost.modelCostPerYear);
        return { kb, tpl, reg, csv, it, total: kb + tpl + reg + csv + it };
      });
      const m = store.meta;
      return () =>
        h('div', null, [
          ...head(t('平台与设置'), t('操作人与签署、部署与数据边界、合规口径配置、成本评估。')),
          card(t('操作人与签署'), [
            h('div', { class: 'gxp-grid' }, [field(t('操作人姓名'), input(f, 'name'), { req: true, hint: t('没填时默认取 TotalClaw 登录账号。写入审计追踪；签署批准时须再次输入一致的姓名。签署口令按姓名登记，改姓名不会带走原来的口令') }), switchingToSigner() ? field(t('「{p0}」的签署口令（切换操作人须本人输入）', { p0: String(f.name || '').trim() }), input(f, 'switchPin', { type: 'password' }), { req: true }) : null, field(t('部门'), (m.settings.departments || []).length ? select(f, 'dept', ['', ...m.settings.departments]) : input(f, 'dept'), { hint: t('决定能看到哪些部门的文件与记录') }), field(t('角色'), select(f, 'role', [{ value: 'user', label: t('普通用户') }, { value: 'admin', label: t('管理员（看全部、设可见范围）') }])), field(t('公司名称（文件页眉）'), input(f, 'company')), field(m.settings.hasPin ? t('新签署口令（留空不改）') : t('设置签署口令（可选，≥4 位）'), input(f, 'pin', { type: 'password' })), m.settings.hasPin ? field(t('原签署口令'), input(f, 'oldPin', { type: 'password' })) : null, m.settings.policyLocked ? field(t('管理员口令（改姓名 / 登记新的签署口令用）'), input(f, 'adminPin', { type: 'password' })) : null, needVouch() ? field(t('任一位已登记签署人的口令（确认登记新的签署人）'), input(f, 'vouchPin', { type: 'password' }), { req: true }) : null]),
            check(f, 'requireDifferentApprover', t('批准人不能与提交人相同（多人使用时建议开启）')),
            m.settings.identityGuarded ? h('p', { class: 'gxp-note' }, m.settings.policyLocked ? t('身份受控：改成未登记签署口令的姓名、登记新的签署口令须管理员口令；切换到已登记签署口令的人须其本人输入口令。批准人与提交人按签署人档案与姓名比对，改名换不掉身份。') : t('身份受控：已开启「批准人不能与提交人相同」，改成未登记签署口令的姓名、登记新的签署口令须管理员口令——请先在下方锁定策略（设置管理员口令）；切换到已登记签署口令的人须其本人输入口令。')) : null,
            h('div', { class: 'gxp-row' }, [btn(t('保存设置'), save, { pri: true, busy: 'set' }), f.pin ? btn(t('保存口令'), savePin, { busy: 'pin' }) : null]),
            h('p', { class: 'gxp-note' }, t('当前为系统内「签署确认 + 审计留痕」，是否按 21 CFR Part 11 / GMP 附录《计算机化系统》作为电子签名，需用户方 CSV 负责人确认后配置（如对接企业统一身份认证）。')),
          ]),
          card(t('幻觉管控与统一策略'), [
            h('p', { class: 'gxp-sub' }, t('大模型的幻觉不能保证百分之百消除，本平台的做法是让它「出不去」：每句话的出处原文由程序到资料里核对，数字须能在数据或资料中找到，资料没有的写「【待确认】」、问答找不到依据就回答不知道；严格模式下这些未核实项必须由人修改或逐条核对确认，否则不能提交审核。策略可由管理员锁定，或由 IT 用策略文件统一下发到所有电脑（系统级统一管控，各账号不能自行放松）。')),
            m.settings.policySource === 'file' ? h('div', { class: 'gxp-ok' }, t('策略由 IT 统一下发：{p0}（本机只读）', { p0: m.settings.policyPath })) : m.settings.policyLocked ? h('div', { class: 'gxp-warn' }, t('策略已被管理员锁定，修改须输入管理员口令')) : null,
            m.settings.policyError ? h('div', { class: 'gxp-err' }, m.settings.policyError) : null,
            h('div', { class: 'gxp-grid' }, [
              field(t('出处核对'), select(f, 'citeMode', [{ value: 'strict', label: t('严格：未核实项须处理才能提交') }, { value: 'warn', label: t('警示：只标出不拦截') }])),
              field(t('出错时'), select(f, 'onError', [{ value: 'retry', label: t('自动重试一次，仍失败则中断转人工') }, { value: 'stop', label: t('立即中断转人工') }]), { hint: t('任何情况下都不自动补写内容') }),
              field(t('部门清单（可见范围用，顿号分隔）'), input(f, 'departments', { ph: 'QA、QC、生产部、设动部' })),
              field(t('统一策略文件路径（共享盘，可选）'), input(f, 'policyFile', { ph: '\\\\server\\gxp\\gxp-policy.json' })),
              m.settings.policyLocked ? field(t('管理员口令（修改策略用）'), input(f, 'adminPin', { type: 'password' })) : null,
            ]),
            check(f, 'numberCheck', t('数字核对：生成内容中的数字须能在数据汇总或资料原文中找到')),
            h('div', { class: 'gxp-row' }, [
              btn(t('保存策略'), save, { pri: true, busy: 'set' }),
              h('input', { class: 'gxp-in', style: 'max-width:180px', type: 'password', placeholder: m.settings.policyLocked ? t('管理员口令（解锁）') : t('设置管理员口令（≥6 位）'), value: f.lockPin, onInput: (e) => { f.lockPin = e.target.value; } }),
              btn(m.settings.policyLocked ? t('解锁策略') : t('锁定策略'), async () => { if (await run('lock', 'policy.lock', { adminPin: f.lockPin }, { ok: (x) => (x.locked ? t('已锁定') : t('已解锁')) })) { f.lockPin = ''; await app.refreshMeta(); } }, { busy: 'lock' }),
              btn(t('导出策略文件（供 IT 下发）'), () => run('pex', 'policy.export', null, { ok: (x) => (x?.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }), { busy: 'pex' }),
            ]),
            m.settings.policyLocked && (m.settings.signers || []).length
              ? h('div', null, [
                  h('p', { class: 'gxp-sub' }, t('签署人管理：管理员可撤销离职、口令泄露或由他人担保登记的签署口令；撤销后此人须在管理员口令下重新登记才能签署。操作前先在上方填写管理员口令。')),
                  table([t('姓名'), t('部门'), t('登记方式'), t('操作')], signerRows()),
                  h('div', { class: 'gxp-row' }, [btn(t('显示登记方式'), loadSigners, { busy: 'sgl', disabled: !f.adminPin })]),
                ])
              : null,
          ]),
          card(t('演示与示例'), [
            check(f, 'showDemo', t('显示「演示模式」与各页的「用示例 / 加载示例数据」按钮（售前演示用；交付客户时请关闭）')),
            h('div', { class: 'gxp-row' }, [btn(t('保存'), save, { pri: true, busy: 'set' })]),
          ]),
          card(t('部署与数据边界（URS-F-31）'), [
            table([t('项目'), t('现状')], [
              [t('部署方式'), t('随 TotalClaw 企业助手安装在本机（Windows / macOS），可在内网运行；方案以动态方案包升级，不改动数据')],
              [t('数据存放'), h('code', null, m.dataDir)],
              [t('模型通道'), `${m.model || t('App 默认模型')}${m.hasModel ? '' : t('（不可用）')}`],
              [t('发模型前脱敏'), h('span', null, [select(f, 'maskMode', [{ value: 'auto', label: t('自动：App 脱敏服务可用就脱敏') }, { value: 'required', label: t('必须：不可用则不发模型') }, { value: 'off', label: t('关闭') }]), ' ', comp.value?.available ? badge(t('App 脱敏服务可用'), 'green') : badge(t('App 脱敏服务不可用'), 'amber')])],
              [t('App 底层服务（qiye_api）'), m.host?.qiye ? badge(t('已连接'), 'green') : h('span', null, [badge(t('未连接'), 'amber'), ' ', m.host?.reason || ''])],
              [t('同步 App 合规复核'), check(f, 'syncCompliance', t('提交 / 批准同步进 App 合规复核队列（tenant: gxp-agent）'))],
              [t('语音'), m.canAsr ? t('本机语音模型可用（wav 不出本机）；其他格式走 App 语音识别服务') : t('走 App 语音识别服务')],
              [t('扫描件'), t('PDF 无文字层时走 App OCR（/v1/doc/ocr）')],
            ]),
            h('p', { class: 'gxp-note' }, t('需要文件内容完全不出内网时：在 App 设置里把模型通道配置为本地 / 内网私有模型（自定义 LLM 通道），本平台无需改动。多人集中部署（统一知识库、审计库、权限分级）为二期选项，待用户方确认部署结论。')),
          ]),
          card(t('合规口径'), [
            h('div', { class: 'gxp-grid' }, [field(t('风险等级：高（RPN ≥）'), input(f, 'riskHigh', { type: 'number' })), field(t('风险等级：中（RPN ≥）'), input(f, 'riskMedium', { type: 'number' })), field(t('统计小数位'), input(f, 'decimals', { type: 'number' }))]),
            h('h4', null, t('双语排版规则（URS-F-04）')),
            h('div', { class: 'gxp-grid' }, [field(t('中文颜色'), input(f, 'zhColor')), field(t('英文颜色'), input(f, 'enColor')), field(t('中文字体'), input(f, 'zhFont')), field(t('英文字体'), input(f, 'enFont')), field(t('英文首行缩进（字符）'), input(f, 'bodyEnIndentChars', { type: 'number' }))]),
            check(f, 'titleEnInline', t('标题：英文接在中文后面')),
            check(f, 'bodyEnNewLine', t('正文：英文另起一行')),
            btn(t('保存设置'), save, { pri: true, busy: 'set' }),
          ]),
          card(t('成本评估（URS-F-33）'), [
            h('p', { class: 'gxp-sub' }, t('按贵司实际填写，估算年度投入（人天 × 日单价 + 模型费用）。口径与边界由用户方确认。')),
            h('div', { class: 'gxp-grid' }, [['docs', '存量受控文件数'], ['newDocsPerYear', '每年新增 / 修订文件数'], ['kbHoursPerDoc', '每份文件入库与元数据核对（小时）'], ['templates', '受控模板数'], ['tplHours', '每个模板维护（小时 / 年）'], ['regs', '法规数'], ['regHours', '每部法规更新核对（小时 / 年）'], ['csvDays', '合规审计适配 / 再验证（人天 / 年）'], ['itDaysPerYear', 'IT 运维（人天 / 年）'], ['rate', '日单价（元）'], ['modelCostPerYear', '模型费用（元 / 年）']].map(([k, l]) => field(t(l), input(cost, k, { type: 'number' })))),
            table([t('项目'), t('年度估算（元）')], [[t('知识库维护'), est.value.kb], [t('模板管理'), est.value.tpl], [t('法规库维护'), est.value.reg], [t('合规审计适配'), est.value.csv], [t('IT 运维与模型'), est.value.it], [h('b', null, t('合计')), h('b', null, String(est.value.total))]].map(([a, b]) => [a, typeof b === 'number' ? b.toLocaleString('zh-CN') : b])),
          ]),
          card(t('智能体与 Skills 的创建与使用（URS-F-32）'), h('ul', { class: 'gxp-note' }, [t('使用：选智能体 → 填写要点 / 上传资料 / 选知识库文件 → 生成草稿 → 逐段核对出处与【待确认】→ 提交审核 → 签署批准 → 导出 Word。'), t('创建：「文档智能体 → 自建智能体」定义输入项、章节与规则，无需编程；「模板」可上传公司现行模板识别章节并另存受控版本。'), t('Skills：「文档智能体 → App 技能」把智能体发布成 App 技能，在 App 对话里调用。'), t('上手：业务人员按页面提示操作即可；管理员负责模板、法规库与术语库的维护。')].map((x) => h('li', null, x)))),
        ]);
    },
  });
}

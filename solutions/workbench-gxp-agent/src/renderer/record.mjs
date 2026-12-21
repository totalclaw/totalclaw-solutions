/**
 * 受控记录页：状态与操作（提交审核 / 签署批准 / 退回 / 作废 / 升版 / 导出 / 历史），按记录类型展示与人工确认。
 * AI 输出一律以草稿进入；状态只能由人推进；已批准只读，修改须升版。
 */
export function recordView(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, modal, status, time, level, fileBtn, chips } = ui;

  const KIND = { trend: '趋势分析', doc: '智能体文件', gap: '法规差距分析', proof: '包材校稿', param: '关键参数联动校对', anomaly: '异常审核', stats: '库房验证统计', factor: '异常因素分析', translate: '翻译', minutes: '会议纪要', doccheck: '文件信息核对' };
  const PH = '【待确认】';

  /** 文字里的【待确认】高亮 */
  const phText = (s) => {
    const parts = String(s).split(PH);
    return parts.flatMap((p, i) => (i ? [h('span', { class: 'gxp-ph' }, PH), p] : [p]));
  };
  const citeLabel = (c) => (c.kind === 'reg' ? `${c.regName} ${c.no}` : c.kind === 'criteria' ? t('可接受标准') : `${c.name}${c.para != null ? ` §${c.para + 1}` : ''}${c.page ? ` p${c.page}` : ''}`);
  const cites = (list, bad) => [
    ...(list || []).map((c) => h('span', { class: 'gxp-cite', title: `${citeLabel(c)}\n${c.quote}` }, citeLabel(c))),
    ...(bad || []).map((c) => h('span', { class: 'gxp-cite bad', title: t('程序未在资料中找到这段原文：{p0}', { p0: c.quote }) }, `${c.s}?`)),
  ];

  return defineComponent({
    name: 'GxpRecord',
    setup() {
      const rec = ref(null);
      const hist = ref(null);
      const dlg = reactive({ kind: null, name: '', pin: '', reason: '', meaning: '批准', instruction: '', keys: [], files: [], tables: [], kbDocIds: [] });
      const edit = reactive({ key: null, index: -1, text: '', cells: [] });
      const dec = reactive({}); // 逐条确认的备注输入
      const extra = reactive({ acc: null, fmt: '', confirm: null });
      const load = async () => {
        rec.value = await call('record.get', { id: store.openId });
        hist.value = null;
      };
      onMounted(() => load().catch((e) => sdk.notify.error(e.message)));
      const set = (r) => {
        if (r) {
          rec.value = r;
          store.tick++;
          void app.refreshDash();
        }
        return r;
      };
      const act = async (key, action, payload, o) => set(await run(key, action, { id: rec.value.id, ...payload }, o));
      const draft = () => rec.value.status === 'draft';

      // ── 顶部：状态与操作 ──
      function topBar() {
        const r = rec.value;
        const acts = [];
        if (r.status === 'draft') {
          acts.push(btn(t('提交审核'), () => act('submit', 'record.submit', {}, { ok: t('已提交审核') }), { pri: true, busy: 'submit', disabled: r.pending > 0, title: r.pending > 0 ? t('还有 {p0} 项需人工确认', { p0: r.pending }) : '' }));
          acts.push(btn(t('作废'), () => Object.assign(dlg, { kind: 'void', reason: '' }), { danger: true }));
        }
        if (r.status === 'review') {
          acts.push(btn(t('签署批准'), () => Object.assign(dlg, { kind: 'approve', name: '', pin: '', reason: '', meaning: '批准' }), { pri: true }));
          acts.push(btn(t('退回'), () => Object.assign(dlg, { kind: 'reject', reason: '' }), { danger: true }));
        }
        if (r.status === 'approved') acts.push(btn(t('升版'), () => Object.assign(dlg, { kind: 'revise', reason: '' }), { pri: true }));
        if (r.status === 'approved') acts.push(btn(t('推送到对接系统'), async () => { const x = await run('push', 'connectors.pushRecord', { id: r.id }); if (x) { sdk.notify[x.every((y) => y.ok) ? 'success' : 'warn'](x.length ? x.map((y) => `${y.system}·${y.connector}：${y.ok ? t('成功') : y.error}`).join('；') : t('没有启用的推送连接器')); await load(); } }, { busy: 'push' }));
        const fmts = exportFormats(r);
        for (const [f, label] of fmts) acts.push(btn(label, () => run(`ex-${f}`, 'record.export', { id: r.id, format: f }, { ok: (x) => (x && x.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }), { busy: `ex-${f}` }));
        acts.push(btn(t('导出追溯报告'), () => run('ex-trace', 'record.export', { id: r.id, format: 'trace' }, { ok: (x) => (x && x.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }), { busy: 'ex-trace', title: t('输入文件哈希、知识库编号版本、模型、提示词摘要、出处与全部审计条目（URS 15.4-2）') }));
        acts.push(btn(t('审计历史'), async () => { hist.value = await call('record.history', { id: r.id }); }));
        return [
          h('div', { class: 'gxp-head' }, [btn(`← ${t('返回')}`, () => { store.openId = null; store.nav = store.back || 'records'; }, { sm: true }), h('h2', null, r.title), status(r), badge(`V${r.version}`, 'blue'), badge(t(KIND[r.kind] || r.kind), 'gray'), r.ai ? badge(t('AI 仅用于起草'), 'ai') : null]),
          h('p', { class: 'gxp-lead' }, [
            t('起草：{p0} · {p1}', { p0: r.createdBy, p1: time(r.createdAt) }),
            r.submittedBy ? ` · ${t('提交：{p0}', { p0: r.submittedBy })}` : '',
            ...(r.approvals || []).map((a) => ` · ${t('{p0}：{p1}（{p2}）', { p0: a.meaning, p1: a.name, p2: time(a.at) })}`),
            r.hostReview ? ` · ${t('App 合规复核：{p0}', { p0: r.hostReview.status })}` : '',
          ]),
          r.status === 'draft' ? h('div', { class: 'gxp-warn' }, r.pending > 0 ? t(r.ai ? '草稿 · AI 仅用于起草。还有 {p0} 项需要人工逐条确认，确认完才能提交审核。' : '草稿。还有 {p0} 项需要人工逐条确认，确认完才能提交审核。', { p0: r.pending }) : t(r.ai ? '草稿 · AI 仅用于起草，未经授权人员审核批准不得作为受控文件使用。' : '草稿，未经授权人员审核批准不得作为受控文件使用。')) : null,
          r.status === 'approved' ? h('div', { class: 'gxp-ok' }, r.ai ? t('已批准，只读。AI 仅用于起草，内容已经人工审核并签署批准。需要修改请「升版」生成新版本，本版本保留至新版本批准。') : t('已批准，只读。需要修改请「升版」生成新版本，本版本保留至新版本批准。')) : null,
          r.pushes?.length ? h('p', { class: 'gxp-note' }, t('推送：{p0}', { p0: r.pushes.map((x) => `${x.system}·${x.connector} ${x.ok ? `✓ ${(x.kinds || []).join('/')}` : `✗ ${x.error}`}`).join('；') })) : null,
          h('div', { class: 'gxp-row' }, acts),
          hist.value ? card(t('审计历史'), table([t('时间'), t('操作人'), t('动作'), t('前 → 后'), t('原因')], hist.value.map((e) => [time(e.at), e.user, e.action, `${e.before ? JSON.stringify(e.before) : ''}${e.after ? ` → ${JSON.stringify(e.after)}` : ''}`.slice(0, 160), e.reason || ''])), { extra: btn(t('收起'), () => { hist.value = null; }, { sm: true }) }) : null,
        ];
      }
      function exportFormats(r) {
        const f = { doc: [['docx', '导出 Word']], gap: [['docx', '导出报告']], proof: [['docx', '导出校稿报告']], param: [['docx', '导出报告']], anomaly: [['docx', '导出审核报告']], stats: [['docx', '导出报告'], ['csv', '导出测点 CSV']], factor: [['docx', '导出报告']], translate: [['bilingual', '导出双语 Word'], ['report', '导出核查报告']], minutes: [['docx', '导出纪要']], doccheck: [['docx', '导出核对结果']] }[r.kind] || [];
        const out = f.map(([a, b]) => [a, t(b)]);
        if (r.kind === 'doc' && r.content.mode === 'upgrade') out.push(['revised', t('导出修订痕迹版')]);
        if (r.kind === 'doc') out.push(['platform', t('导出（平台格式）')]);
        if (r.kind === 'trend') return [['docx', t('导出报告')]];
        return out;
      }

      // ── 弹窗 ──
      function dialogs() {
        const close = () => { dlg.kind = null; };
        if (dlg.kind === 'approve')
          return modal(t('签署批准'), [
            h('p', { class: 'gxp-note' }, t('请再次输入你的姓名（须与当前操作人一致）{p0}。签署记录写入审计追踪；本签署为系统内签署确认，是否等同法定电子签名待用户方确认。', { p0: store.meta.settings.hasPin ? t('和签署口令') : '' })),
            h('div', { class: 'gxp-grid' }, [field(t('姓名'), input(dlg, 'name'), { req: true }), store.meta.settings.hasPin ? field(t('签署口令'), input(dlg, 'pin', { type: 'password' }), { req: true }) : null, field(t('签署含义'), select(dlg, 'meaning', ['批准', '审核', '复核']))]),
            field(t('意见'), input(dlg, 'reason', { rows: 2 })),
          ], [btn(t('取消'), close), btn(t('确认签署'), async () => { if (await act('approve', 'record.approve', { sig: { name: dlg.name.trim(), pin: dlg.pin, meaning: dlg.meaning, reason: dlg.reason } }, { ok: t('已批准') })) close(); }, { pri: true, busy: 'approve' })], close);
        if (dlg.kind === 'reject' || dlg.kind === 'void' || dlg.kind === 'revise') {
          const cfg = { reject: [t('退回'), 'record.reject', t('退回理由（必填）')], void: [t('作废草稿'), 'record.void', t('作废理由（必填）')], revise: [t('升版'), 'record.revise', t('升版原因（如：年度回顾、法规更新）')] }[dlg.kind];
          return modal(cfg[0], [field(cfg[2], input(dlg, 'reason', { rows: 3 }), { req: dlg.kind !== 'revise' })], [btn(t('取消'), close), btn(t('确定'), async () => {
            const r = await run('dlg', cfg[1], { id: rec.value.id, reason: dlg.reason });
            if (!r) return;
            close();
            if (dlg.kind === 'revise' || cfg[1] === 'record.revise') { sdk.notify.success(t('已生成第 {p0} 版草稿', { p0: r.version })); openRecord(r); return; }
            set(r);
          }, { pri: true, busy: 'dlg' })], close);
        }
        if (dlg.kind === 'regen') {
          const r = rec.value;
          return modal(t('重写章节'), [
            h('p', { class: 'gxp-note' }, t('选中的章节由智能体按同样资料重写；可以写本次要求。')),
            ui.multi(dlg, 'keys', (r.content.sections || []).map((s) => ({ value: s.key, label: s.title }))),
            field(t('本次要求'), input(dlg, 'instruction', { rows: 3, ph: t('如：操作步骤再细化，补充异常处理') })),
          ], [btn(t('取消'), close), btn(t('重写'), async () => { if (await act('regen', 'doc.regenerate', { keys: dlg.keys, instruction: dlg.instruction }, { ok: t('已重写') })) close(); }, { pri: true, busy: 'regen' })], close);
        }
        if (dlg.kind === 'rebase')
          return modal(t('以上一版为基线重新生成'), [
            h('p', { class: 'gxp-note' }, t('周期性回顾：保留上一版结构与仍有效的表述，只更新数据与变化部分，程序给出逐章节变更对照。可补充本期的新数据表与资料。')),
            h('div', { class: 'gxp-row' }, [fileBtn(t('添加本期数据表'), (fs) => dlg.tables.push(...fs), { multiple: true, accept: '.xlsx,.csv' }), fileBtn(t('添加资料'), (fs) => dlg.files.push(...fs), { multiple: true }), btn(t('从知识库选择'), async () => { const ids = await app.pickKb({ multiple: true, title: t('从知识库选择本期资料'), selected: dlg.kbDocIds }); if (ids) dlg.kbDocIds = ids; })]),
            chips([...dlg.tables, ...dlg.files, ...dlg.kbDocIds.map((id) => ({ name: app.kbLabel(id) }))]),
          ], [btn(t('取消'), close), btn(t('重新生成'), async () => { if (await act('rebase', 'doc.generate', { intoId: rec.value.id, tables: dlg.tables, files: dlg.files, kbDocIds: dlg.kbDocIds }, { ok: t('已按上一版升版') })) { dlg.files = []; dlg.tables = []; dlg.kbDocIds = []; close(); } }, { pri: true, busy: 'rebase' })], close);
        return null;
      }

      // ── 各类型正文 ──
      function docBody(r) {
        const c = r.content;
        const out = [];
        // 页眉受控要素
        out.push(card(t('页眉受控要素'), [
          h('div', { class: 'gxp-grid' }, ['title', 'number', 'version', 'effectiveDate', 'company'].map((k) => field({ title: t('文件名称'), number: t('文件编号'), version: t('版本号'), effectiveDate: t('生效日期'), company: t('公司') }[k], draft() ? h('input', { class: 'gxp-in', value: c.header?.[k] || '', onChange: (e) => act('hdr', 'doc.setHeader', { header: { [k]: e.target.value } }) }) : h('div', null, c.header?.[k] || '—')))),
          h('p', { class: 'gxp-note' }, t('智能体：{p0} · 模板第 {p1} 版 · 模型：{p2}{p3}', { p0: c.agentName || '', p1: c.templateVersion || 1, p2: r.trace?.model || '—', p3: r.trace?.masked ? t(' · 已经 App 脱敏后发送') : '' })),
        ]));
        if (c.mode === 'upgrade') return [...out, h('div', { class: 'gxp-row' }, [btn(t('验收检查'), async () => { extra.acc = await run('acc', 'doc.acceptance', { id: r.id }); }, { sm: true, busy: 'acc' })]), acceptCard(r), upgradeBody(r), traceCard(r)];
        const st = c.stats || {};
        out.push(h('div', { class: 'gxp-row' }, [
          badge(t('已核实出处 {p0}', { p0: st.cites || 0 }), 'green'),
          st.unverified ? badge(t('未核实出处 {p0}', { p0: st.unverified }), 'red') : null,
          st.placeholders ? badge(t('待确认 {p0} 处', { p0: st.placeholders }), 'amber') : null,
          st.numberIssues ? badge(t('数字未在数据中找到 {p0}', { p0: st.numberIssues }), 'red') : null,
          draft() ? btn(t('重写章节…'), () => Object.assign(dlg, { kind: 'regen', keys: [], instruction: '' }), { sm: true }) : null,
          draft() && r.prevId ? btn(t('以上一版为基线重新生成…'), () => Object.assign(dlg, { kind: 'rebase', files: [], tables: [] }), { sm: true, pri: true }) : null,
          draft() ? btn(t('多智能体复核'), () => act('mr', 'doc.multiReview', {}, { ok: t('复核意见已附上') }), { sm: true, busy: 'mr', title: t('调用 App 多智能体工作流：法规 / 数据 / 格式三路并行复核') }) : null,
          btn(t('验收检查'), async () => { extra.acc = await run('acc', 'doc.acceptance', { id: r.id }); }, { sm: true, busy: 'acc' }),
          draft() ? btn(t('重复生成一致性测试'), () => act('cons', 'doc.consistency', { n: 3 }, { ok: t('一致性测试完成') }), { sm: true, busy: 'cons', title: t('同一输入再生成 3 次（不入库），比对章节、数字与出处是否稳定') }) : null,
        ]));
        out.push(acceptCard(r));
        out.push(formatCard(r));
        if (c.special === 'deviation') out.push(h('div', { class: 'gxp-warn' }, t('本文件为偏差原因分析的辅助建议，不作为偏差调查结论。')));
        for (const s of c.sections || []) out.push(sectionCard(r, s));
        if (c.extra?.riskBasis) out.push(h('p', { class: 'gxp-note' }, c.extra.riskBasis));
        if (c.extra?.recordTable) out.push(card(t('检验记录（程序据质量标准生成）'), table(c.extra.recordTable[0], c.extra.recordTable.slice(1))));
        if (c.openQuestions?.length) out.push(card(t('需要人补充确认'), h('ul', null, c.openQuestions.map((q) => h('li', null, q)))));
        if (c.changes?.length) out.push(card(t('变更对照（相对第 {p0} 版，程序比对）', { p0: r.version - 1 }), table([t('章节'), t('变更前'), t('变更后'), t('说明')], c.changes.map((x) => [x.title, h('div', { class: 'gxp-del', style: 'white-space:pre-wrap' }, x.before.slice(0, 600)), h('div', { class: 'gxp-ins', style: 'white-space:pre-wrap' }, x.after.slice(0, 600)), [x.what, x.why].filter(Boolean).join('；')]))));
        if (c.aiReview) out.push(card(t('多智能体复核意见（辅助）'), h('div', { class: 'gxp-pre' }, c.aiReview.text), { sub: t('来自 App 多智能体工作流 {p0} · {p1}', { p0: c.aiReview.runId || '', p1: c.aiReview.at }) }));
        out.push(traceCard(r));
        return out;
      }

      function acceptCard(r) {
        const a = extra.acc;
        const cs = r.content.consistency;
        return h('div', null, [
          a ? card(t('验收检查（{p0}）', { p0: a.pass ? t('通过') : t('未通过') }), [table([t('检查项'), t('结果'), t('口径')], a.items.map((x) => [x.name, h('span', null, [badge(x.ok ? t('通过') : t('未通过'), x.ok ? 'green' : 'red'), ' ', x.value]), h('span', { class: 'gxp-note' }, x.rule)])), h('p', { class: 'gxp-note' }, t('当前策略：{p0}{p1}。量化阈值为默认口径，待用户方定义。', { p0: a.policy.citeMode === 'strict' ? t('严格（未核实项须处理才能提交）') : t('警示'), p1: a.policy.numberCheck ? t('，数字核对开启') : '' }))], { extra: btn(t('收起'), () => { extra.acc = null; }, { sm: true }) }) : null,
          cs ? card(t('重复生成一致性（{p0} 次，{p1}）', { p0: cs.runs, p1: cs.at }), [h('div', { class: 'gxp-row' }, [badge(t('章节相似度 {p0}%', { p0: Math.round(cs.score * 100) }), cs.score >= 0.8 ? 'green' : 'amber'), badge(t('数字保持 {p0}%', { p0: Math.round(cs.numbersKept * 100) }), 'blue'), badge(t('出处来源保持 {p0}%', { p0: Math.round(cs.sourcesKept * 100) }), 'blue')]), table([t('章节'), t('相似度')], cs.sections.map((x) => [x.title, `${Math.round(x.similarity * 100)}%`])), h('p', { class: 'gxp-note' }, cs.note)]) : null,
        ]);
      }
      function formatCard(r) {
        const f = r.content.format || {};
        const keys = Object.keys(f);
        return card(t('格式'), [
          h('p', { class: 'gxp-note' }, r.trace?.templateVersion ? t('导出时以所用模板版本为准；模板里上传了公司 docx 的，页眉 LOGO、样式、编号、页边距原样保留。') : ''),
          keys.length ? h('div', { class: 'gxp-row' }, [...keys.map((k) => badge(`${{ bodySize: t('正文字号'), headingSize: t('标题字号'), lineSpacing: t('行距'), firstLineIndentChars: t('首行缩进'), zhFont: t('中文字体'), enFont: t('英文字体'), titleAlign: t('标题对齐') }[k] || k}：${f[k]}`, 'blue')), draft() ? btn(t('恢复模板格式'), () => act('fr', 'doc.formatReset', {}), { sm: true }) : null]) : null,
          draft() ? h('div', { class: 'gxp-row' }, [h('input', { class: 'gxp-in', style: 'flex:1', placeholder: t('用一句话说格式要求，如：正文小四、1.5 倍行距、首行缩进 2 字符、标题黑体三号'), value: extra.fmt, onInput: (e) => { extra.fmt = e.target.value; } }), btn(t('微调格式'), async () => { if (await act('fmt', 'doc.format', { instruction: extra.fmt }, { ok: t('已调整，导出时生效') })) extra.fmt = ''; }, { sm: true, pri: true, busy: 'fmt' })]) : null,
        ]);
      }
      /** 严格模式：有问题的段落 / 行可「确认无误」（写意见） */
      const needs = (x) => !x.confirmed && !x.edited && ((x.unverified || []).length || (x.numberIssues || []).length || String(x.text || (x.cells || []).join(' ')).includes(PH));
      /** 风险评估：RPN 没算出来（S/O/D 缺项）的行，等级未定，只能补齐数字，不能「确认」带过 */
      const riskOpen = (s, x) => rec.value?.content?.special === 'risk' && x.cells && s.columns.includes('RPN') && !/^\d+$/.test(String(x.cells[s.columns.indexOf('RPN')] ?? ''));
      const confirmBtn = (s, i, x) => {
        if (riskOpen(s, x)) return h('div', { class: 'gxp-para' }, h('span', { class: 'issue' }, t('严重性 / 可能性 / 可检测性须填 1–5 的数字，程序才能算出 RPN 与风险等级')));
        if (!draft()) return x.confirmed ? badge(t('已确认：{p0}', { p0: x.confirmed.by }), 'green') : null;
        if (x.confirmed) return badge(t('已确认：{p0}', { p0: x.confirmed.by }), 'green');
        if (!needs(x)) return null;
        const k = `${s.key}#${i}`;
        return extra.confirm === k
          ? h('span', { class: 'gxp-row', style: 'margin:2px 0' }, [h('input', { class: 'gxp-in', style: 'width:220px', placeholder: t('核对意见（如：已与原件核对一致）'), value: dec[k] || '', onInput: (e) => { dec[k] = e.target.value; } }), btn(t('确认'), async () => { if (await act('cf', 'doc.confirmItem', { key: s.key, index: i, note: dec[k] })) extra.confirm = null; }, { sm: true, pri: true })])
          : btn(t('核对后确认'), () => { extra.confirm = k; }, { sm: true, title: t('未核实出处 / 数字 / 待确认项：改写本段，或核对原件后确认') });
      };

      function sectionCard(r, s) {
        const isEdit = (i) => edit.key === s.key && edit.index === i;
        if (s.kind === 'table') {
          const rows = s.rows.map((row, i) =>
            isEdit(i)
              ? [...row.cells.map((_, j) => h('input', { class: 'gxp-in', value: edit.cells[j], onInput: (e) => { edit.cells[j] = e.target.value; } })), h('div', { class: 'gxp-row' }, [btn(t('保存'), async () => { await act('edit', 'doc.editRow', { key: s.key, index: i, cells: edit.cells }); edit.key = null; }, { sm: true, pri: true }), btn(t('取消'), () => { edit.key = null; }, { sm: true })])]
              : [...row.cells.map((x) => h('span', null, phText(x))), h('div', null, [confirmBtn(s, i, row), ...cites(row.cites, row.unverified), row.numberIssues ? h('div', { class: 'gxp-para' }, h('span', { class: 'issue' }, t('数字未在数据中找到：{p0}', { p0: row.numberIssues.join('、') }))) : null, draft() ? h('div', { class: 'gxp-row' }, [btn(t('改'), () => Object.assign(edit, { key: s.key, index: i, cells: [...row.cells] }), { sm: true }), btn(t('删'), () => act('edit', 'doc.editRow', { key: s.key, index: i, remove: true }), { sm: true })]) : null])],
          );
          return card(s.title, [table([...s.columns, t('出处')], rows), draft() ? btn(t('+ 加一行'), () => Object.assign(edit, { key: s.key, index: s.rows.length, cells: s.columns.map(() => '') }), { sm: true }) : null, edit.key === s.key && edit.index === s.rows.length ? h('div', { class: 'gxp-row' }, [...edit.cells.map((_, j) => h('input', { class: 'gxp-in', style: 'width:140px', placeholder: s.columns[j], value: edit.cells[j], onInput: (e) => { edit.cells[j] = e.target.value; } })), btn(t('添加'), async () => { await act('edit', 'doc.editRow', { key: s.key, index: s.rows.length, cells: edit.cells }); edit.key = null; }, { sm: true, pri: true })]) : null]);
        }
        const paras = s.paragraphs.map((p, i) =>
          isEdit(i)
            ? h('div', null, [h('textarea', { class: 'gxp-in', rows: 4, value: edit.text, onInput: (e) => { edit.text = e.target.value; } }), h('div', { class: 'gxp-row' }, [btn(t('保存'), async () => { await act('edit', 'doc.editParagraph', { key: s.key, index: i, text: edit.text }); edit.key = null; }, { sm: true, pri: true }), btn(t('取消'), () => { edit.key = null; }, { sm: true }), h('span', { class: 'gxp-note' }, t('清空后保存即删除本段'))])])
            : h('div', { class: 'gxp-para', onDblclick: () => draft() && Object.assign(edit, { key: s.key, index: i, text: p.text }) }, [h('span', null, phText(p.text)), ...cites(p.cites, p.unverified), p.edited ? badge(t('人工修改'), 'blue') : null, p.numberIssues ? h('div', { class: 'issue' }, t('数字未在数据或资料中找到：{p0}', { p0: p.numberIssues.join('、') })) : null, h('div', null, confirmBtn(s, i, p))]),
        );
        return card(s.title, [...paras, !s.paragraphs.length ? h('p', { class: 'gxp-note' }, t('（无内容）')) : null, draft() ? h('div', { class: 'gxp-row' }, [btn(t('+ 加一段'), () => Object.assign(edit, { key: s.key, index: s.paragraphs.length, text: '' }), { sm: true }), h('span', { class: 'gxp-note' }, t('双击段落可修改'))]) : null, edit.key === s.key && edit.index === s.paragraphs.length ? h('div', null, [h('textarea', { class: 'gxp-in', rows: 3, value: edit.text, onInput: (e) => { edit.text = e.target.value; } }), btn(t('添加'), async () => { await act('edit', 'doc.editParagraph', { key: s.key, index: s.paragraphs.length, text: edit.text }); edit.key = null; }, { sm: true, pri: true })]) : null]);
      }

      function upgradeBody(r) {
        const c = r.content;
        const OP = { replace: t('修改'), delete: t('删除'), insert_after: t('其后新增') };
        return card(t('升版修改（以《{p0}》{p1} 第 {p2} 版为基线）', { p0: c.baseDoc.title, p1: c.baseDoc.number || '', p2: c.baseDoc.version || '?' }), [
          c.summary ? h('p', null, c.summary) : null,
          r.trace?.droppedEdits ? h('div', { class: 'gxp-warn' }, t('有 {p0} 条修改指向不存在的段落或与原文相同，已丢弃。', { p0: r.trace.droppedEdits })) : null,
          c.metrics ? h('div', { class: c.metrics.untouchedIdentical ? 'gxp-ok' : 'gxp-err' }, t('改动占原文 {p0}%：修改 / 删除 {p1} 段，新增 {p2} 段；其余 {p3} 段{p4}。', { p0: c.metrics.ratio, p1: c.metrics.changedParas, p2: c.metrics.insertedParas, p3: c.metrics.untouchedParas, p4: c.metrics.untouchedIdentical ? t('经程序逐字核对与原文完全一致') : t('核对发现与原文不一致，请检查') })) : null,
          table([t('采纳'), t('段'), t('操作'), t('原文'), t('修改后'), t('理由与依据')], c.edits.map((e) => [
            h('input', { type: 'checkbox', checked: e.accepted, disabled: !draft(), onChange: (ev) => act('acc', 'doc.acceptEdit', { editId: e.id, accepted: ev.target.checked }) }),
            String(e.para + 1),
            OP[e.action],
            h('div', { class: 'gxp-del' }, e.oldText),
            e.action === 'delete' ? '—' : draft() ? h('textarea', { class: 'gxp-in', rows: 3, value: e.newText, onChange: (ev) => act('acc', 'doc.acceptEdit', { editId: e.id, accepted: e.accepted, newText: ev.target.value }) }) : h('div', { class: 'gxp-ins' }, e.newText),
            h('div', null, [e.reason, ...cites(e.cites, e.unverified), e.confirmed ? badge(t('已确认：{p0}', { p0: e.confirmed.by }), 'green') : draft() && e.accepted && (e.unverified || []).length && !e.edited ? btn(t('核对后确认'), () => act('cf', 'doc.confirmItem', { key: '__edits', index: e.id, note: t('已核对修改依据') }), { sm: true }) : null]),
          ])),
          h('p', { class: 'gxp-note' }, t('原文件不会被改动；导出「修订痕迹版」得到带 Word 修订痕迹的稿件，经变更控制批准后再更新受控文件。')),
        ]);
      }

      function traceCard(r) {
        const tr = r.trace || {};
        return card(t('追溯信息'), [
          table([t('项目'), t('内容')], [
            [t('输入文件'), (r.inputs || []).map((x) => `${x.name}${x.sha256 ? `（SHA-256 ${x.sha256.slice(0, 12)}…）` : ''}`).join('\n') || '—'],
            [t('模型'), `${tr.model || '—'}${tr.masked ? t('（经 App 脱敏服务）') : ''}`],
            [t('提示词摘要'), Array.isArray(tr.promptSha256) ? tr.promptSha256.map((x) => x.slice(0, 16)).join(', ') : (tr.promptSha256 || '—').slice(0, 32)],
            [t('模板版本'), tr.templateVersion ? `V${tr.templateVersion}` : '—'],
            [t('范例文件（历史生效文件）'), (tr.exemplars || []).map((x) => `${x.title} ${x.number || ''} V${x.version || '?'}`).join('；') || '—'],
            [t('引用法规'), (tr.regsUsed || []).map((x) => `${x.name}${x.version ? `（${x.version}）` : ''}${x.no ? ` ${x.no}` : ''}`).join('；') || '—'],
            [t('生成时间'), tr.generatedAt || '—'],
            [t('生成步骤'), (tr.steps || []).map((x, i) => `${i + 1}. ${x.step} ${x.ok ? '✓' : '✗'} ${x.ms} ms${x.info ? ` · ${x.info}` : ''}${x.error ? ` · ${x.error}` : ''}`).join('\n') || '—'],
            [t('内容摘要'), r.contentHash ? r.contentHash.slice(0, 32) : '—'],
          ].map(([a, b]) => [a, h('div', { style: 'white-space:pre-wrap' }, b)])),
        ]);
      }

      /** 逐条确认的通用行：决定按钮 + 备注 */
      const decideCell = (item, opts, onDecide) => {
        if (!draft()) return item.decision ? badge(opts.find((o) => o[0] === item.decision)?.[1] || item.decision, item.decision === opts[0][0] ? 'red' : 'green') : badge(t('待确认'), 'amber');
        const k = `${item.id}`;
        if (dec[k] === undefined) dec[k] = item.note || '';
        return h('div', null, [
          item.decision ? badge(`${opts.find((o) => o[0] === item.decision)?.[1]}${item.decidedBy ? ` · ${item.decidedBy}` : ''}`, item.decision === opts[0][0] ? 'red' : 'green') : null,
          h('input', { class: 'gxp-in', style: 'margin:4px 0', placeholder: t('意见 / 理由'), value: dec[k], onInput: (e) => { dec[k] = e.target.value; } }),
          h('div', { class: 'gxp-row', style: 'margin:0' }, opts.map(([v, label]) => btn(label, () => onDecide(v, dec[k]), { sm: true, pri: item.decision === v }))),
        ]);
      };

      function gapBody(r) {
        const c = r.content;
        return [
          card(t('结论'), [h('p', null, c.summary || '—'), h('p', { class: 'gxp-note' }, t('法规：{p0}。条款原文均由程序在法规库中核对，找不到原文的差距项已丢弃 {p1} 项。', { p0: c.regsUsed.map((x) => `${x.name}${x.version ? `（${x.version}）` : ''}`).join('、'), p1: r.trace?.droppedGaps || 0 })), c.covered?.length ? h('p', { class: 'gxp-note' }, t('已满足：{p0}', { p0: c.covered.join('、') })) : null]),
          card(t('差距与整改方案（逐条确认）'), table([t('级别'), t('法规条款与原文'), t('文件现状'), t('差距'), t('整改方案'), t('确认')], c.gaps.map((g) => [level(g.severity), h('div', null, [h('b', null, `${g.regName} ${g.no}`), h('div', { class: 'gxp-note', title: g.clauseText }, `“${g.clauseQuote}”`)]), g.sopQuote ? `§${g.sopPara + 1}：${g.sopQuote}` : t('文件未覆盖'), g.gap, g.remediation, decideCell(g, [['rejected', t('不采纳')], ['accepted', t('采纳')]], (v, note) => act(`gd-${g.id}`, 'gap.decide', { gid: g.id, decision: v, note }))]))),
          traceCard(r),
        ];
      }

      function proofBody(r) {
        const c = r.content;
        const hidden = c.hiddenDiffs != null ? c.hiddenDiffs : c.truncated ? 1 : 0;
        const opts = [['error', t('确认差错')], ['acceptable', t('可接受')]];
        return [
          card(t('关键字段核对'), table([t('字段'), t('批准稿'), t('样稿'), t('结论')], c.keyFields.map((k) => [k.field, k.approved, k.sample, k.ok ? badge(t('一致'), 'green') : decideCell(k, opts, (v, note) => act(`pd-${k.id}`, 'proof.decide', { did: k.id, decision: v, note }))]))),
          card(t('逐字比对差异 {p0} 处', { p0: c.totalDiffs ?? c.diffs.length }), [hidden ? h('div', { class: 'gxp-err' }, c.totalDiffs != null ? t('差异共 {p0} 处，超过 {p1} 处：只保存并列出前 {p1} 处，其余 {p2} 处没有人看过，计入待确认，本记录不能提交审核。请核对是否选错文件、样稿识别是否有误，或把文件分成几段分别比对。', { p0: c.totalDiffs, p1: c.diffs.length, p2: hidden }) : t('差异超过 {p0} 处：只列出了前 {p0} 处，其余没有人看过，计入待确认，本记录不能提交审核。请核对是否选错文件，或把文件分成几段重新比对。', { p0: c.diffs.length })) : null, c.sampleOcr ? h('div', { class: 'gxp-warn' }, t('样稿为扫描件，文字经 App OCR 识别，差异可能来自识别误差。')) : null, table([t('类型'), t('级别'), t('批准稿'), t('样稿'), t('样稿上下文'), t('校对结论')], c.diffs.map((d) => [`${d.kind}·${d.type}`, level(d.level), h('b', { class: 'gxp-del' }, d.approvedText || t('（无）')), h('b', { class: 'gxp-ins' }, d.sampleText || t('（无）')), h('span', { class: 'gxp-note' }, d.sampleContext), decideCell(d, opts, (v, note) => act(`pd-${d.id}`, 'proof.decide', { did: d.id, decision: v, note }))]), { maxH: 640 })], { sub: t('程序逐字比对（忽略空白与全半角），每处差异须校对人确认；判为「可接受」须写理由。') }),
        ];
      }

      function paramBody(r) {
        const c = r.content;
        const bl = dec;
        return [
          card(t('参与校对的文件'), [h('div', { class: 'gxp-row' }, [...c.docs.map((d) => badge(`${d.title} ${d.number || ''}`, 'blue')), ...c.docs.map((d) => btn(t('导出《{p0}》修订稿', { p0: d.title }), () => run(`rv-${d.id}`, 'record.export', { id: r.id, format: `revised:${d.id}` }, { ok: (x) => (x?.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }), { sm: true, busy: `rv-${d.id}` }))]), h('p', { class: 'gxp-note' }, t('参数由模型抽取、原文经程序核对（丢弃 {p0} 条）。修订稿只输出 Word 修订痕迹，不改动已生效文件。', { p0: c.dropped }))]),
          ...c.groups.map((g) =>
            card(g.name, [
              table([t('文件'), t('数值'), t('原文')], g.items.map((it) => [it.docTitle, h('b', null, `${it.value}${it.unit ? ` ${it.unit}` : ''}`), h('span', { class: 'gxp-note' }, `§${it.para + 1} ${it.quote}`)])),
              !g.consistent && draft()
                ? h('div', { class: 'gxp-row' }, [h('input', { class: 'gxp-in', style: 'width:160px', placeholder: t('基准值'), value: bl[`${g.id}v`] ?? g.baseline?.value ?? '', onInput: (e) => { bl[`${g.id}v`] = e.target.value; } }), h('input', { class: 'gxp-in', style: 'flex:1', placeholder: t('依据（如：以注册工艺为准）'), value: bl[`${g.id}n`] ?? g.baseline?.note ?? '', onInput: (e) => { bl[`${g.id}n`] = e.target.value; } }), btn(t('设为基准'), () => act(`pb-${g.id}`, 'param.setBaseline', { gid: g.id, value: bl[`${g.id}v`] ?? g.baseline?.value, note: bl[`${g.id}n`] ?? g.baseline?.note }), { sm: true, pri: true })])
                : g.baseline ? h('p', { class: 'gxp-note' }, t('基准：{p0}（{p1}，{p2}）', { p0: g.baseline.value, p1: g.baseline.note, p2: g.baseline.by })) : null,
            ], { extra: g.consistent ? badge(t('一致'), 'green') : badge(t('不一致'), 'red') }),
          ),
        ];
      }

      function anomalyBody(r) {
        const c = r.content;
        return [
          c.ocr ? h('div', { class: 'gxp-warn' }, t('文件为扫描件，文字经 App OCR 识别。')) : null,
          card(t('异常（{p0} 条，须审核人逐条确认）', { p0: c.findings.length }), table([t('来源'), t('级别'), t('类型'), t('说明'), t('原文位置'), t('审核人确认')], c.findings.map((f) => [badge(f.source === 'rule' ? t('程序规则') : t('AI 提示'), f.source === 'rule' ? 'blue' : 'gray'), level(f.severity), f.type, h('div', null, [f.desc, f.suggestion ? h('div', { class: 'gxp-note' }, f.suggestion) : null]), h('span', { class: 'gxp-note' }, `§${f.para + 1}${f.page ? ` p${f.page}` : ''}：${f.quote}`), decideCell(f, [['confirmed', t('属实')], ['dismissed', t('不属实')]], (v, note) => act(`ad-${f.id}`, 'anomaly.decide', { fid: f.id, decision: v, note }))]))),
          traceCard(r),
        ];
      }

      function statsBody(r) {
        const m = r.content.result;
        const o = m.overall;
        return [
          card(t('总体结果'), [
            h('div', { class: 'gxp-kpis' }, [[t('最大值'), o.max.value, `${o.max.probe} ${o.max.at}`], [t('最小值'), o.min.value, `${o.min.probe} ${o.min.at}`], [t('平均最大'), o.meanMax.value, o.meanMax.probe], [t('平均最小'), o.meanMin.value, o.meanMin.probe], [t('波动度'), `±${o.fluctuation.value}`, `${o.fluctuation.probe}（${o.fluctuation.basis}）`], [t('均匀度'), o.uniformity ?? '—', ''], [t('最大偏差'), o.deviation ? o.deviation.value : '—', o.deviation ? o.deviation.probe : t('未给设定值')], ['MKT', o.mkt ?? '—', ''], [t('超限点'), `${o.out.low} / ${o.out.high}`, t('低 / 高')]].map(([a, b, c]) => h('div', { class: 'gxp-kpi' }, [h('b', null, String(b)), h('span', null, a), c ? h('div', { class: 'gxp-note' }, c) : null]))),
            o.pass != null ? h('div', { class: o.pass ? 'gxp-ok' : 'gxp-err' }, o.pass ? t('全部测点在限度内') : t('存在超限，请按偏差处理')) : null,
            h('p', { class: 'gxp-note' }, t('{p0} 个测点 · {p1} 行 · {p2} 个数据点 · 计算 {p3} ms', { p0: o.probes, p1: o.rows, p2: o.points, p3: r.content.ms })),
          ]),
          card(t('各测点'), table([t('测点'), 'n', t('最大'), t('最小'), t('平均'), t('标准差'), t('波动度'), t('偏差'), t('超限'), 'MKT'], m.probes.map((p) => [p.name, p.n, p.max, p.min, p.mean, p.sd, `±${p.fluctuation}`, p.deviation ?? '—', p.low + p.high ? badge(String(p.low + p.high), 'red') : '0', p.mkt ?? '—']), { maxH: 420 })),
          card(t('统计口径（默认口径，待用户方确认）'), table([t('统计量'), t('定义')], m.definitions)),
        ];
      }

      function factorBody(r) {
        const c = r.content;
        return [
          h('div', { class: 'gxp-warn' }, t('辅助分析：关联不等于因果，结论须经调查确认。')),
          card(t('因素排序'), [table([t('排名'), t('因素'), t('类型'), t('关联强度'), t('表现')], c.result.ranking.slice(0, 30).map((x, i) => [i + 1, x.factor, x.type === 'number' ? t('数值') : t('分类'), h('b', null, String(x.strength)), x.direction])), h('p', { class: 'gxp-note' }, c.result.basis)], { sub: t('共 {p0} 批，异常 {p1} 批：{p2}', { p0: c.result.batches, p1: c.result.nAbnormal, p2: c.result.abnormal.join('、') }) }),
          c.narrative ? card(t('辅助分析'), [h('p', { style: 'white-space:pre-wrap' }, c.narrative), r.trace?.numberIssues?.length ? h('div', { class: 'gxp-err' }, t('以下数字未在计算结果中找到，请核实：{p0}', { p0: r.trace.numberIssues.join('、') })) : null]) : null,
        ];
      }

      function translateBody(r) {
        const c = r.content;
        const ed = dec;
        return [
          c.review?.length ? card(t('待采纳的修改建议（{p0} 条待处理）', { p0: c.review.filter((x) => !x.decision).length }), [
            h('p', { class: 'gxp-sub' }, t('程序查出的术语问题与模型复核建议都在这里。「术语」条目没有现成译文时，在框里按专用英文库改好整句再采纳；直接在下方中英对照里改对了，也会自动标为已修正。采纳时可把术语固化进专用英文库。')),
            table([t('段'), t('来源'), t('问题'), t('建议译文'), t('术语'), t('处理')], c.review.map((x) => {
              const pair = c.pairs.find((q) => q.i === x.i);
              const key = `rv-${x.id}`;
              const needEdit = !x.suggestion && !x.decision;
              return [
                x.i + 1,
                badge(x.source === 'term' ? t('术语库') : t('模型复核'), x.source === 'term' ? 'amber' : 'blue'),
                x.problem,
                needEdit && draft() ? h('textarea', { class: 'gxp-in', rows: 3, style: 'min-width:280px;width:100%', value: dec[key] ?? pair?.en ?? '', onInput: (e) => { dec[key] = e.target.value; } }) : x.edited || x.suggestion || '—',
                x.term ? `${x.term.zh} → ${x.term.en}` : '—',
                draft() && !x.decision
                  ? h('div', { class: 'gxp-row', style: 'margin:0' }, [
                      btn(needEdit ? t('改好后采纳') : t('采纳'), () => act(`td-${x.id}`, 'translate.decide', { rid: x.id, accept: true, toTerm: false, text: needEdit ? dec[key] ?? pair?.en ?? '' : undefined }), { sm: true, pri: needEdit }),
                      x.term && x.source !== 'term' ? btn(t('采纳并固化术语'), () => act(`td-${x.id}`, 'translate.decide', { rid: x.id, accept: true, toTerm: true }, { ok: t('已写入英文库') }), { sm: true, pri: true }) : null,
                      btn(t('不采纳'), () => act(`td-${x.id}`, 'translate.decide', { rid: x.id, accept: false }), { sm: true }),
                    ])
                  : badge({ accepted: t('已采纳'), rejected: t('不采纳'), fixed: t('已修正') }[x.decision] || t('待定'), x.decision === 'rejected' ? 'gray' : 'green'),
              ];
            })),
          ]) : null,
          c.inconsistencies?.length ? card(t('同句异译'), table([t('中文'), t('译法')], c.inconsistencies.map((x) => [x.zh, x.variants.map((v) => `${v.en}（§${v.paras.map((i) => i + 1).join('、')}）`).join('\n')]))) : null,
          card(t('中英对照（{p0} 段）', { p0: c.pairs.length }), [
            h('div', { class: 'gxp-row' }, [draft() && c.mode === 'check' ? btn(t('重新复核'), () => act('trv', 'translate.review', {}), { sm: true, busy: 'trv' }) : null, r.status === 'approved' ? btn(t('写入翻译记忆'), () => run('tm', 'translate.toMemory', { id: r.id }, { ok: (x) => t('已写入 {p0} 段', { p0: x.added }) }), { sm: true, busy: 'tm' }) : null]),
            table([t('段'), t('中文'), t('英文'), t('来源'), t('问题')], c.pairs.map((p) => [p.i + 1, h('div', { style: 'min-width:220px;white-space:pre-wrap' }, p.zh), draft() ? h('textarea', { class: 'gxp-in', rows: Math.min(10, Math.max(2, Math.ceil(String(ed[p.i] ?? p.en ?? '').length / 60))), style: 'min-width:320px;width:100%;resize:vertical', value: ed[p.i] ?? p.en, onInput: (e) => { ed[p.i] = e.target.value; }, onChange: (e) => act('tp', 'translate.editPair', { i: p.i, en: e.target.value }) }) : p.en, { tm: t('翻译记忆'), model: t('模型'), manual: t('人工'), review: t('复核'), source: t('原文件'), copy: t('原样'), missing: t('缺失') }[p.from] || p.from, (p.issues || []).map((x) => h('div', { class: 'gxp-note', style: 'color:var(--g-warn)' }, x.msg))]), { maxH: 600 }),
          ]),
        ];
      }

      function minutesBody(r) {
        const c = r.content;
        return [
          card(t('会议概要'), [h('p', null, c.summary), h('p', { class: 'gxp-note' }, `${c.meetingTitle} · ${c.date || ''} · ${c.attendees || ''} · ${t('来源：{p0}', { p0: c.engine })}`)]),
          card(t('议题与结论'), table([t('议题'), t('讨论'), t('结论'), t('原文核对')], c.items.map((x) => [x.topic, x.discussion, x.conclusion, x.verified ? badge(t('已核对'), 'green') : badge(t('未找到原文'), 'red')]))),
          card(t('行动项'), table([t('行动项'), t('负责人'), t('期限'), t('原文核对')], c.actions.map((x) => [x.task, x.owner, x.due, x.verified ? badge(t('已核对'), 'green') : badge(t('未找到原文'), 'red')]))),
          card(t('转写文字'), h('div', { class: 'gxp-pre' }, c.transcript.slice(0, 20000))),
        ];
      }

      function doccheckBody(r) {
        const c = r.content;
        return [
          c.list ? card(t('对照文件清单《{p0}》', { p0: c.listName }), table([t('编号'), t('清单名称'), t('清单版本'), t('知识库名称'), t('知识库版本'), t('结论')], c.list.items.map((x) => [x.number, x.title, x.version, x.docTitle || '—', x.docVersion || '—', x.ok ? badge(t('一致'), 'green') : h('div', null, x.issues.map((i) => h('div', { style: 'color:var(--g-bad)' }, i.msg)))]), { maxH: 500 }), { sub: c.list.extra.length ? t('清单外的文件：{p0}', { p0: c.list.extra.map((x) => `${x.number || t('无编号')} ${x.title}`).join('；') }) : '' }) : null,
          card(t('文件内引用核对'), table([t('文件'), t('位置'), t('引用'), t('问题')], c.refs.flatMap((d) => d.issues.map((x) => [`${d.number} ${d.title}`, `§${x.para + 1}`, h('span', { title: x.quote }, x.ref), x.msg])))),
          card(t('未识别编号或版本的文件'), table([t('文件'), t('编号'), t('版本')], c.missingMeta.map((x) => [x.title || x.fileName, x.number || '—', x.version || '—'])), { sub: t('可在知识库里修正元数据后重新核对。') }),
        ];
      }

      function trendBody(r) {
        const tr = r.content.result;
        const spark = (m) => {
          const pts = m.series || [];
          if (pts.length < 2) return null;
          const lo = Math.min(m.lcl, ...pts.map((p) => p.v), m.lsl ?? Infinity);
          const hi = Math.max(m.ucl, ...pts.map((p) => p.v), m.usl ?? -Infinity);
          const W = 520;
          const H = 90;
          const x = (i) => (i / (pts.length - 1)) * (W - 10) + 5;
          const y = (v) => H - 5 - ((v - lo) / (hi - lo || 1)) * (H - 10);
          const line = (v, color, dash) => h('line', { x1: 5, x2: W - 5, y1: y(v), y2: y(v), style: `stroke:${color}`, 'stroke-dasharray': dash, 'stroke-width': 1 });
          return h('svg', { width: W, height: H, style: 'max-width:100%;background:var(--g-input);border-radius:8px' }, [line(m.mean, 'var(--g-muted)', '4 3'), line(m.ucl, 'var(--g-warn)', '3 3'), line(m.lcl, 'var(--g-warn)', '3 3'), m.usl != null ? line(m.usl, 'var(--g-bad)') : null, m.lsl != null ? line(m.lsl, 'var(--g-bad)') : null, h('polyline', { fill: 'none', style: 'stroke:var(--g-brand)', 'stroke-width': 1.5, points: pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ') }), ...pts.map((p, i) => ((m.usl != null && p.v > m.usl) || (m.lsl != null && p.v < m.lsl) || p.v > m.ucl || p.v < m.lcl ? h('circle', { cx: x(i), cy: y(p.v), r: 3, style: 'fill:var(--g-bad)' }, [h('title', null, `${p.x}: ${p.v}`)]) : null))]);
        };
        return [
          card(t('趋势分析'), [h('p', { class: 'gxp-note' }, t('数据：{p0}（{p1}），横轴：{p2}。虚线：均值与 ±3σ 控制限；红线：规格限；红点：失控或超标。', { p0: r.content.fileName, p1: r.content.sheet, p2: tr.xName }))]),
          ...tr.metrics.map((m) => card(m.name, [spark(m), table([t('n'), t('均值'), t('标准差'), t('范围'), t('控制限'), 'Cpk', t('失控点'), t('连续同侧'), t('连续升降'), t('超标')], [[m.n, m.mean, m.sd, `${m.min}~${m.max}`, `${m.lcl}~${m.ucl}`, m.cpk ?? '—', m.outControl.join('、') || '0', m.run9.join('、') || '0', m.trend6.join('、') || '0', m.oos.join('、') || '0']])], { extra: m.signals ? badge(t('{p0} 个信号', { p0: m.signals }), 'red') : badge(t('无异常信号'), 'green') })),
          card(t('统计口径（默认，待用户方确认）'), table([t('项目'), t('定义')], tr.definitions)),
        ];
      }

      const BODY = { trend: trendBody, doc: docBody, gap: gapBody, proof: proofBody, param: paramBody, anomaly: anomalyBody, stats: statsBody, factor: factorBody, translate: translateBody, minutes: minutesBody, doccheck: doccheckBody };
      return () => {
        if (!rec.value) return h('p', { class: 'gxp-note' }, t('加载中…'));
        const r = rec.value;
        return h('div', null, [...topBar(), ...[].concat((BODY[r.kind] || (() => [h('pre', { class: 'gxp-pre' }, JSON.stringify(r.content, null, 1))]))(r)), dialogs()]);
      };
    },
  });
}

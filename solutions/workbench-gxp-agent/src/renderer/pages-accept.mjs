/**
 * 页面：验收与交付（URS V0.2 第 13–15 章与 2.1 中，34 条需求之外明确写出的要求）
 * - 通用验收前提（15.4）程序自检
 * - 可接受标准与判定：供应商建议 → 用户方、供应商双方确认 → 才能判定通过
 * - 供应商逐条响应（表 14-1）
 * - 验证支持资料：功能说明 / 配置说明 / 测试记录模板 / 需求追溯矩阵
 * - 对外发送检查：个人信息与原始收集表
 */
export function acceptPage(app) {
  const { sdk, store, ui, t, run, call } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, head, tabs, fileBtn, modal, time } = ui;
  const PRI = { M: ['M', 'red'], S: ['S', 'amber'], C: ['C', 'gray'] };
  const VERDICT = { pass: [t('通过'), 'green'], fail: [t('不通过'), 'red'], pending: [t('待测'), 'gray'] };
  const critState = (c) => (c.confirmed ? [t('双方已确认'), 'green'] : c.userConfirm ? [t('待供应商确认'), 'amber'] : c.supplierConfirm ? [t('待用户方确认'), 'amber'] : [c.seeded ? t('供应商建议') : t('建议值'), 'blue']);
  const DOCS = [
    ['funcspec', '功能说明', '控制原则 + 每条 URS 由哪个功能、怎么实现（DR）'],
    ['config', '配置说明', '按本机当前配置：模型与脱敏、合规策略、模板版本、法规库、知识库（CF）'],
    ['testtpl', '测试记录模板', '每条 URS 一张：验收准则（表 15-3）、可接受标准、测试步骤，实测 / 结论 / 签字栏留空'],
    ['rtm', '需求追溯矩阵（RTM）', '需求 → 功能 → 测试记录 → 判定'],
  ];

  return defineComponent({
    setup() {
      const s = reactive({ tab: 'premise', pri: '', dlg: null, resp: null, sup: '', pin: '', checks: null, checkFiles: [] });
      const jv = app.initView('accept');
      if (jv?.tab) s.tab = jv.tab;
      const data = ref(null);
      const load = async () => { data.value = await call('accept.get'); };
      onMounted(load);
      const item = (id) => data.value?.items.find((x) => x.id === id);
      const exp = (doc, outbound) => run(`ax-${doc}`, 'accept.export', { doc, outbound }, { ok: (x) => (x?.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }).then(load);

      // ── 通用验收前提 ──
      const premiseTab = () => {
        const d = data.value;
        return [
          h('p', { class: 'gxp-sub' }, t('URS 15.4：以下四条与逐条验收准则同时适用，任一条不满足，涉及受控文件的需求不得判定通过。下面是程序按当前数据逐项自检的结果。')),
          ...d.premises.map((p) => card(`${p.no}. ${p.text}`, [
            h('div', { class: 'gxp-row', style: 'margin-bottom:6px' }, [p.ok ? badge(t('满足'), 'green') : badge(t('未满足'), 'amber')]),
            h('ul', { class: 'gxp-checks' }, p.checks.map(([text, ok]) => h('li', { class: ok ? 'ok' : 'no' }, [h('i', { class: ok ? 'ri-checkbox-circle-line' : 'ri-error-warning-line' }), text]))),
            p.no === 3 ? h('div', { class: 'gxp-row' }, [btn(t('去生成验证支持资料'), () => { s.tab = 'docs'; }, { sm: true })]) : null,
            p.no === 4 ? h('div', { class: 'gxp-row' }, [btn(t('去确认可接受标准'), () => { s.tab = 'criteria'; }, { sm: true })]) : null,
          ])),
        ];
      };

      // ── 可接受标准与判定 ──
      const openCrit = (x) => {
        s.dlg = { id: x.id, metric: x.criteria.metric, target: x.criteria.target, sample: x.criteria.sample || '', side: 'user', verdict: x.result.verdict || 'pending', actual: x.result.actual || '', evidence: x.result.evidence || '' };
        s.sup = '';
        s.pin = '';
      };
      const critDialog = () => {
        const g = s.dlg;
        const x = item(g.id);
        if (!x) return null;
        const c = x.criteria;
        const changed = g.metric !== c.metric || g.target !== c.target || (g.sample || '') !== (c.sample || '');
        const after = async (r) => { if (r) await load(); };
        return modal(`${x.id} ${x.desc}`, [
          h('div', { class: 'gxp-kv' }, [h('b', null, t('验收准则（表 15-3）')), h('span', null, x.criteriaText)]),
          h('h4', null, t('量化可接受标准')),
          h('div', { class: 'gxp-grid' }, [field(t('指标'), input(g, 'metric'), { wide: true }), field(t('目标值'), input(g, 'target', { ph: '≥ 95%' })), field(t('样本'), input(g, 'sample'))]),
          x.autoValue != null ? h('p', { class: 'gxp-note' }, t('平台自动统计的当前值：{p0}', { p0: x.autoValue })) : null,
          h('div', { class: 'gxp-row' }, [
            select(g, 'side', [{ value: 'user', label: t('用户方提出') }, { value: 'supplier', label: t('供应商提出') }]),
            btn(t('保存为新的建议值'), async () => after(await run('acs', 'accept.criteria.save', { id: x.id, metric: g.metric, target: g.target, sample: g.sample, side: g.side }, { ok: t('已保存；须双方重新确认') })), { disabled: !changed, busy: 'acs' }),
          ]),
          h('div', { class: 'gxp-row', style: 'align-items:center' }, [
            badge(...critState(c)),
            c.userConfirm ? h('span', { class: 'gxp-note' }, t('用户方：{p0} · {p1}', { p0: c.userConfirm.by, p1: time(c.userConfirm.at) })) : h('span', { class: 'gxp-row', style: 'margin:0' }, [store.meta.settings.hasPin ? h('input', { class: 'gxp-in', type: 'password', style: 'max-width:130px', placeholder: t('签署口令'), value: s.pin, onInput: (e) => { s.pin = e.target.value; } }) : null, btn(t('用户方确认（管理员）'), async () => { const r = await run('acu', 'accept.criteria.confirm', { id: x.id, side: 'user', pin: s.pin }, { ok: t('用户方已确认') }); s.pin = ''; await after(r); }, { sm: true, disabled: changed, busy: 'acu' })]),
            c.supplierConfirm ? h('span', { class: 'gxp-note' }, t('供应商：{p0} · {p1}', { p0: c.supplierConfirm.by, p1: time(c.supplierConfirm.at) })) : h('span', { class: 'gxp-row', style: 'margin:0' }, [h('input', { class: 'gxp-in', style: 'max-width:160px', placeholder: t('供应商确认人'), value: s.sup, onInput: (e) => { s.sup = e.target.value; } }), btn(t('登记供应商确认'), async () => after(await run('acp', 'accept.criteria.confirm', { id: x.id, side: 'supplier', by: s.sup }, { ok: t('已登记供应商确认') })), { sm: true, disabled: changed || !s.sup.trim(), busy: 'acp' })]),
          ]),
          changed ? h('p', { class: 'gxp-note' }, t('标准有改动：先保存为新的建议值，再由双方确认。')) : null,
          h('h4', null, t('验收判定')),
          h('div', { class: 'gxp-grid' }, [
            field(t('判定'), select(g, 'verdict', [{ value: 'pending', label: t('待测') }, { value: 'pass', label: t('通过') }, { value: 'fail', label: t('不通过') }])),
            field(t('实测值'), input(g, 'actual', { ph: t('如：检出 30 / 30') })),
            field(t('判定依据（测试记录编号、证据）'), input(g, 'evidence', { ph: `TR-${x.id}` }), { wide: true }),
          ]),
          g.verdict === 'pass' && !c.confirmed ? h('div', { class: 'gxp-warn' }, t('可接受标准还没有经双方确认，不能判定通过（URS 15.4-4）。')) : null,
          x.result.by ? h('p', { class: 'gxp-note' }, t('当前判定：{p0} · {p1} · {p2}', { p0: VERDICT[x.result.verdict]?.[0] || '', p1: x.result.by, p2: time(x.result.at) })) : null,
        ], [
          btn(t('关闭'), () => { s.dlg = null; }),
          btn(t('保存判定'), async () => after(await run('acr', 'accept.result.save', { id: x.id, verdict: g.verdict, actual: g.actual, evidence: g.evidence }, { ok: t('判定已保存') })), { pri: true, busy: 'acr', disabled: g.verdict === 'pass' && !c.confirmed }),
        ], () => { s.dlg = null; });
      };
      const critTab = () => {
        const d = data.value;
        const list = d.items.filter((x) => !s.pri || x.priority === s.pri);
        return [
          card(t('可接受标准与验收判定'), [
            h('p', { class: 'gxp-sub' }, t('URS 第 13、15 章：量化可接受标准（准确率、漏检 / 误报范围、响应时限、数据规模、统计口径等）由用户方与供应商共同确认；标准未明确前，相关需求不能判定通过——这条由程序拦截。初始值是供应商建议，改动后须双方重新确认，按旧标准做的「通过」判定自动作废。')),
            h('div', { class: 'gxp-row' }, [
              badge(t('双方已确认 {p0} / {p1}', { p0: d.summary.confirmed, p1: d.summary.total }), d.summary.confirmed === d.summary.total ? 'green' : 'amber'),
              badge(t('通过 {p0}', { p0: d.summary.pass }), 'green'),
              badge(t('不通过 {p0}', { p0: d.summary.fail }), d.summary.fail ? 'red' : 'gray'),
              h('span', { style: 'flex:1' }),
              select(s, 'pri', [{ value: '', label: t('全部优先级') }, { value: 'M', label: t('M（必须）') }, { value: 'S', label: t('S（应当）') }, { value: 'C', label: t('C（可选）') }]),
              btn(t('导出（内部版）'), () => exp('criteria', false), { busy: 'ax-criteria' }),
            ]),
            table([t('编号'), t('优先级'), t('需求'), t('可接受标准'), t('确认'), t('判定')], list.map((x) => [
              x.id,
              badge(...PRI[x.priority]),
              x.desc,
              h('span', null, [x.criteria.metric ? `${x.criteria.metric}：${x.criteria.target}` : t('待定义'), x.autoValue != null ? h('small', { class: 'gxp-note' }, t('（当前 {p0}）', { p0: x.autoValue })) : null]),
              badge(...critState(x.criteria)),
              badge(...(VERDICT[x.result.verdict] || VERDICT.pending)),
            ]), { onRow: (i) => openCrit(list[i]) }),
            h('p', { class: 'gxp-note' }, t('点一行：修改 / 确认标准、登记判定。')),
          ]),
        ];
      };

      // ── 供应商逐条响应 ──
      const respDialog = () => {
        const g = s.resp;
        const x = item(g.id);
        return modal(`${x.id} ${x.desc}`, [
          h('div', { class: 'gxp-grid' }, [
            field(t('符合性结论'), select(g, 'conclusion', ['', ...data.value.conclusions, ...(g.conclusion && !data.value.conclusions.includes(g.conclusion) ? [g.conclusion] : [])].map((c) => ({ value: c, label: c || t('请选择') })))),
            field(t('响应说明 / 替代方案'), input(g, 'note', { rows: 4 }), { wide: true }),
            field(t('前提条件与依赖'), input(g, 'prereq', { rows: 2 }), { wide: true }),
          ]),
          h('p', { class: 'gxp-note' }, t('可接受标准建议值在「可接受标准与判定」里维护，导出时一并写进表 14-1。')),
        ], [btn(t('取消'), () => { s.resp = null; }), btn(t('保存'), async () => { if (await run('ars', 'accept.response.save', g, { ok: t('已保存') })) { s.resp = null; await load(); } }, { pri: true, busy: 'ars' })], () => { s.resp = null; });
      };
      const respTab = () => {
        const d = data.value;
        return [
          card(t('供应商逐条响应（表 14-1）'), [
            h('p', { class: 'gxp-sub' }, t('URS 第 14 章：对 URS-F-01 至 URS-F-34 逐条给出符合性结论（符合 / 部分符合 / 不符合 / 需澄清）、响应说明或替代方案、前提条件与依赖，并给出可接受标准建议值。初始内容按平台现有功能自评，可逐条修改；导出为对外版（不含个人信息）。')),
            h('div', { class: 'gxp-row' }, [badge(t('已人工确认 {p0} / {p1}', { p0: d.summary.responded, p1: d.summary.total }), 'blue'), h('span', { style: 'flex:1' }), btn(t('导出表 14-1（对外版）'), () => exp('response', true), { pri: true, busy: 'ax-response' })]),
            table([t('编号'), t('优先级'), t('符合性结论'), t('响应说明 / 替代方案'), t('前提条件与依赖'), t('可接受标准建议值')], d.items.map((x) => [
              x.id,
              badge(...PRI[x.priority]),
              h('span', null, [x.response.conclusion ? badge(x.response.conclusion, /^符合/.test(x.response.conclusion) ? 'green' : /部分|澄清/.test(x.response.conclusion) ? 'amber' : 'red') : badge(t('未填'), 'gray'), x.response.seeded ? h('small', { class: 'gxp-note' }, t(' 自评')) : null]),
              x.response.note,
              x.response.prereq,
              x.criteria.metric ? `${x.criteria.metric}：${x.criteria.target}` : t('待定义'),
            ]), { onRow: (i) => { const x = d.items[i]; s.resp = { id: x.id, conclusion: x.response.conclusion || '', note: x.response.note || '', prereq: x.response.prereq || '' }; } }),
          ]),
        ];
      };

      // ── 验证支持资料 ──
      const docsTab = () => [
        card(t('验证支持资料'), [
          h('p', { class: 'gxp-sub' }, t('URS 15.4-3：供应商须提供支持确认 / 验证的资料。以下按平台当前配置与数据即时生成 Word，默认对外版（去掉人名、手机号、邮箱与本机路径）。')),
          table([t('资料'), t('内容'), ''], DOCS.map(([k, label, desc]) => [h('b', null, t(label)), t(desc), h('div', { class: 'gxp-row', style: 'margin:0' }, [btn(t('导出对外版'), () => exp(k, true), { sm: true, pri: true, busy: `ax-${k}` }), btn(t('内部版'), () => exp(k, false), { sm: true })])])),
          h('p', { class: 'gxp-note' }, t('每条受控记录的「追溯与留痕报告」（输入文件哈希、知识库编号版本、模型、提示词摘要、出处、全部审计条目）在受控记录里导出。')),
        ]),
      ];

      // ── 对外发送检查 ──
      const outboundTab = () => [
        card(t('对外发送检查'), [
          h('p', { class: 'gxp-sub' }, t('URS 2.1：对外只发送 URS 与响应资料，不随附原始收集表；正文、附录与响应表不得含姓名、手机号、邮箱等个人信息。把准备发出去的文件放进来，程序逐段查手机号、电话、邮箱、身份证号，以及平台里出现过的人名（操作人、签署人、参会人），并识别原始收集表 / 人员信息表。检查完不保留文件副本，结果记入审计。')),
          h('div', { class: 'gxp-row' }, [fileBtn(t('选择要发出的文件'), async (fs) => { s.checkFiles = fs; const r = await run('obc', 'outbound.check', { files: fs }); if (r) s.checks = r; }, { multiple: true, pri: true }), store.busy.obc ? h('span', { class: 'gxp-note' }, t('检查中…')) : null]),
          s.checks ? table([t('文件'), t('结论'), t('发现'), t('说明')], s.checks.map((x) => [
            x.name,
            x.error ? badge(t('无法读取'), 'gray') : x.ok ? badge(t('可对外发送'), 'green') : badge(t('不可对外发送'), 'red'),
            x.error ? '' : Object.entries(x.byType || {}).map(([k, v]) => `${k} ${v}`).join('、') || '—',
            x.error || [...(x.reasons || []), ...(x.hits || []).slice(0, 6).map((y) => t('第 {p0} 段：{p1} {p2}', { p0: y.para, p1: y.type, p2: y.shown }))].join('；') || '—',
          ])) : null,
        ]),
      ];

      return () => {
        const d = data.value;
        return h('div', null, [
          ...head(t('验收与交付'), t('落实 URS 34 条之外写明的要求：AI 输出控制、可追溯与审计、验证支持资料、验收标准、供应商逐条响应、对外资料边界。')),
          tabs(s, 'tab', [['premise', t('通用验收前提')], ['criteria', t('可接受标准与判定')], ['response', t('供应商逐条响应')], ['docs', t('验证支持资料')], ['outbound', t('对外发送检查')]]),
          !d ? h('p', { class: 'gxp-note' }, t('加载中…')) : s.tab === 'premise' ? premiseTab() : s.tab === 'criteria' ? critTab() : s.tab === 'response' ? respTab() : s.tab === 'docs' ? docsTab() : outboundTab(),
          s.dlg && d ? critDialog() : null,
          s.resp && d ? respDialog() : null,
        ]);
      };
    },
  });
}

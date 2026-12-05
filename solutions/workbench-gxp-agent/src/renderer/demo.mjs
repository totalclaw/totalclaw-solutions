/**
 * 演示模式：自动按步骤操作各模块——切到对应页面 → 执行（与界面按钮同一套动作）→ 打开结果 → 做人工确认、提交与签署。
 * 顶部横幅显示进度，可暂停 / 继续 / 停止。数据全部来自 resources/demo（虚构）。
 * 「快速演示」只跑程序步骤，不调用大模型；完整演示会消耗模型额度。
 * 签署：操作人设置了签署口令时，演示不代填口令，跳过签署步骤并说明。
 * 地址里带 demo=1（如 #/workbenches/gxp-agent?demo=1）时自动开始。
 */
export function makeDemo(app) {
  const { sdk, store, t, call, openRecord, go } = app;
  const { h, reactive } = sdk.vue;
  const d = reactive({ open: false, running: false, paused: false, idx: -1, steps: [], msg: '', useModel: true, speed: 'normal', done: false });
  store.demo = d;
  class Stop extends Error {}
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const pace = () => (d.speed === 'fast' ? 400 : 1300);
  async function gate() {
    while (d.paused && d.running) await sleep(200);
    if (!d.running) throw new Stop();
  }
  async function say(msg, wait = true) {
    await gate();
    d.msg = msg;
    if (wait) await sleep(pace());
    await gate();
  }
  const show = async (nav, view = null) => {
    store.demoView = view ? { nav, ...view } : null;
    store.openId = null;
    store.nav = nav;
    store.navSeq = (store.navSeq || 0) + 1;
    await sleep(300);
  };
  const open = async (r) => {
    if (r) openRecord(r);
    await sleep(pace());
  };
  const file = (name) => call('demo.file', { name });
  const kbBy = (docs, no) => docs.find((x) => x.number === no);
  // 演示不代填口令：当前操作人有口令、或本机已有人登记口令（没口令的签不了）都跳过签署
  const canSign = () => !store.meta.settings.hasPin && !(store.meta.settings.signers || []).length && !!store.meta.settings.operator.name;
  const sig = () => ({ name: store.meta.settings.operator.name, meaning: '批准', reason: '演示：审核通过' });

  /** 草稿 → 逐条确认 → 提交 → 签署 */
  async function closeOut(rec, { confirmNote = '演示：已与原件核对', approve = true } = {}) {
    let r = await call('record.get', { id: rec.id });
    if (r.kind === 'doc' && r.pending) {
      await say(t('严格模式：{p0} 项未核实内容须人工处理，逐条核对确认…', { p0: r.pending }));
      for (const s of r.content.sections || []) {
        const items = s.kind === 'table' ? s.rows : s.paragraphs;
        for (let i = 0; i < items.length; i++) {
          const x = items[i];
          const txt = x.text || (x.cells || []).join(' ');
          if (x.confirmed || x.edited || !((x.unverified || []).length || (x.numberIssues || []).length || txt.includes('【待确认】'))) continue;
          r = await call('doc.confirmItem', { id: r.id, key: s.key, index: i, note: confirmNote });
          store.tick++;
        }
      }
      for (const e of r.content.edits || []) if (e.accepted && (e.unverified || []).length && !e.confirmed) r = await call('doc.confirmItem', { id: r.id, key: '__edits', index: e.id, note: confirmNote });
      await sleep(pace());
    }
    await say(t('提交审核'));
    r = await call('record.submit', { id: r.id });
    store.tick++;
    if (approve && canSign()) {
      await say(t('审核人签署批准（姓名 = 当前操作人）'));
      r = await call('record.approve', { id: r.id, sig: sig() });
      store.tick++;
    } else if (approve) await say(t('已设签署口令：演示不代填口令，批准请你在记录页手动签署'));
    return r;
  }

  function buildSteps() {
    const M = d.useModel;
    const S = [];
    const add = (title, nav, fn, needsModel = false) => { if (!needsModel || M) S.push({ title, nav, fn, status: 'todo', info: '' }); };
    let docs = [];
    add('准备：操作人与示例数据', 'overview', async () => {
      await show('overview');
      if (!store.meta.settings.operator.name) {
        await say(t('设置演示操作人（演示员 · QA · 管理员）'));
        await call('settings.save', { operator: { name: '演示员', dept: 'QA', role: 'admin' }, company: '示例制药有限公司（虚构）' });
        await app.refreshMeta();
      }
      await say(t('导入虚构示例：SOP、批记录、工艺规程、说明书、演示法规条款'));
      const r = await call('demo.load');
      await Promise.all([app.refreshKb(), app.refreshRegs(), app.refreshDash()]);
      docs = store.kbDocs;
      return t('知识库 {p0} 份，法规 {p1} 部', { p0: docs.length, p1: store.regs.length + (r.regs.length ? 0 : 0) });
    });
    add('知识库 · 溯源问答', 'kb', async () => {
      await show('kb', { tab: 'ask' });
      const q = '纯化水回水电导率的要求是多少？储罐温度控制在多少？';
      await say(t('提问：{p0}', { p0: q }));
      const r = await call('kb.ask', { q });
      await show('kb', { tab: 'ask', payload: r });
      await sleep(pace() * 1.5);
      return r.found ? t('回答 {p0} 句，出处均经程序核对', { p0: r.answer.length }) : t('知识库里没有依据');
    }, true);
    add('知识库 · 文件编号 / 版本核对', 'kb', async () => {
      await show('kb', { tab: 'check' });
      await say(t('对照文件清单核对编号、名称、版本，并检查文件内引用'));
      const r = await call('kb.checkList', { list: await file('文件清单（示例）.csv') });
      await open(r);
      return t('不一致 {p0} 条', { p0: r.content.list.bad });
    });
    add('文档智能体 · 起草 SOP 并走完审批', 'agents', async () => {
      await show('agents');
      const sop = kbBy(store.kbDocs, 'SOP-QA-001');
      await say(t('选「操作规程（SOP）起草」，填写要点，引用知识库现行 SOP，生成草稿…'));
      const r = await call('doc.generate', { agentId: 'sop', form: { subject: '纯化水系统清洁消毒操作规程', points: '每月对纯化水储罐及分配管路进行一次巴氏消毒，温度不低于80℃，保持1小时；消毒后检测电导率与微生物；记录在纯化水系统运行记录中。' }, kbDocIds: sop ? [sop.id] : [], header: { title: '纯化水系统清洁消毒操作规程', number: 'SOP-EQ-015' } });
      await open(r);
      await say(t('看出处：绿色为已核实出处，红色删除线为程序没找到原文的引用'));
      const acc = await call('doc.acceptance', { id: r.id });
      await say(t('验收检查：{p0}', { p0: acc.items.map((x) => `${x.name} ${x.value}`).join('；') }));
      const out = await closeOut(r);
      await open(out);
      return t('状态：{p0}', { p0: out.status === 'approved' ? t('已批准') : t('待审核') });
    }, true);
    add('审核校对 · 一键审核工作流（按内部现行标准）', 'check', async () => {
      await show('check', { tab: 'flow' });
      const bpr = kbBy(store.kbDocs, 'BPR-PD-021');
      const mpi = kbBy(store.kbDocs, 'MPI-PD-021');
      await say(t('待审核：批生产记录 BPR-PD-021；依据：现行工艺规程 MPI-PD-021'));
      const r = await call('flow.reviewDoc', { docId: bpr.id, stdDocIds: [mpi.id], useAi: M });
      await show('check', { tab: 'flow', payload: r });
      await sleep(pace() * 1.5);
      const an = r.steps.find((x) => x.name === '异常审核' && x.ok);
      if (an) {
        let rec = await call('record.get', { id: an.recordId });
        await open(rec);
        await say(t('审核人逐条确认 {p0} 条异常…', { p0: rec.content.findings.length }));
        for (const f of rec.content.findings) {
          rec = await call('anomaly.decide', { id: rec.id, fid: f.id, decision: 'confirmed', note: '演示：已核实，转偏差处理' });
          store.tick++;
          await sleep(pace() / 3);
        }
        await closeOut(rec, { approve: false });
      }
      return r.steps.map((x) => `${x.name}${x.ok ? '✓' : '✗'}`).join(' → ');
    }, true);
    add('审核校对 · 包材校稿', 'check', async () => {
      await show('check', { tab: 'proof' });
      await say(t('说明书批准稿 vs 印刷样稿，逐字比对'));
      let r = await call('proof.run', { approved: { file: await file('说明书-批准稿（示例）.txt') }, sample: { file: await file('说明书-印刷样稿（示例，含差错）.txt') }, title: '维生素C片说明书' });
      await open(r);
      await say(t('校对人逐处确认：数字 / 规格类判为差错，其余写明理由'));
      for (const x of [...r.content.keyFields.filter((k) => !k.ok), ...r.content.diffs]) {
        r = await call('proof.decide', { id: r.id, did: x.id, decision: x.level === '低' ? 'acceptable' : 'error', note: x.level === '低' ? '标点差异，不影响内容' : '' });
        store.tick++;
        await sleep(pace() / 3);
      }
      await closeOut(r, { approve: false });
      return t('差异 {p0} 处', { p0: r.content.diffs.length });
    });
    add('审核校对 · 关键参数联动校对', 'check', async () => {
      await show('check', { tab: 'param' });
      await say(t('同一产品的工艺规程与批记录：抽取关键参数并对齐'));
      const r = await call('param.run', { docIds: [kbBy(store.kbDocs, 'MPI-PD-021').id, kbBy(store.kbDocs, 'BPR-PD-021').id], product: '维生素C片' });
      await open(r);
      return t('不一致参数 {p0} 组', { p0: r.content.groups.filter((g) => !g.consistent).length });
    }, true);
    add('法规与标准 · 差距分析', 'regs', async () => {
      await show('regs', { tab: 'gap' });
      await say(t('SOP-QA-001 对照演示法规条款（虚构，非法规原文）'));
      const r = await call('gap.run', { docId: kbBy(store.kbDocs, 'SOP-QA-001').id, regIds: store.regs.map((x) => x.id) });
      await open(r);
      return t('差距 {p0} 项', { p0: r.content.gaps.length });
    }, true);
    add('数据分析 · 库房验证统计（4.3 万个数据点）', 'data', async () => {
      await show('data');
      await say(t('阴凉库 15 个测点 × 10 天温度数据，程序计算统计量'));
      const pv = await call('stats.preview', { file: await file('阴凉库温度分布数据（示例）.csv') });
      const r = await call('stats.mapping', { ref: pv.ref, title: '阴凉库温度分布验证统计', options: { lower: 10, upper: 20 } });
      await open(r);
      return t('计算 {p0} ms', { p0: r.content.ms });
    });
    add('数据分析 · 趋势分析', 'data', async () => {
      await show('data');
      await say(t('30 批检验数据：控制限、连续同侧 / 升降、Cpk'));
      const pv = await call('stats.preview', { file: await file('批次数据（示例）.csv') });
      const r = await call('trend.run', { ref: pv.ref, title: '维生素C片批次趋势分析', specs: { 溶出度: { lsl: 85 }, 颗粒水分: { lsl: 2, usl: 3.5 } } });
      await open(r);
      return t('{p0} 个指标', { p0: r.content.result.metrics.length });
    });
    add('数据分析 · 异常因素分析', 'data', async () => {
      await show('data');
      await say(t('溶出度 < 90% 判为异常批，逐因素比较'));
      const r = await call('factor.run', { files: [await file('批次数据（示例）.csv')], target: { col: '溶出度', rule: 'lt', value: 90 }, title: '溶出度偏低异常因素分析', explain: M });
      await open(r);
      return t('最相关：{p0}', { p0: r.content.result.ranking[0]?.factor || '—' });
    });
    add('翻译与英文库 · 译文核查', 'translate', async () => {
      await show('translate');
      await say(t('核查已有双语文件：术语、同句异译、不精准译文'));
      let r = await call('translate.check', { file: await file('双语文件（示例）.txt') });
      await open(r);
      const x = r.content.review.find((y) => y.term) || r.content.review[0];
      if (x) {
        await say(t('采纳建议并固化进专用英文库'));
        r = await call('translate.decide', { id: r.id, rid: x.id, accept: true, toTerm: !!x.term });
        store.tick++;
      }
      return t('建议 {p0} 条', { p0: r.content.review.length });
    }, true);
    add('质量会议 · 偏差调查会闭环', 'minutes', async () => {
      const me = store.meta.settings.operator.name;
      await show('minutes');
      await say(t('新建偏差调查会，主持人：{p0}', { p0: me }));
      let m = await call('meeting.create', { title: 'DEV-2026-018 颗粒水分超标偏差调查会', type: '偏差调查会', host: me, attendees: '王主任/QA\n李工/生产部\n赵质检/QC', linkedNo: 'DEV-2026-018', agenda: '水分超标原因、返工处理、纠正预防措施' });
      store.demoMeeting = m.id;
      await show('minutes');
      const f = await file('偏差调查会-会议记录（示例）.txt');
      const text = new TextDecoder().decode(Uint8Array.from(atob(f.base64), (c) => c.charCodeAt(0)));
      await say(t('载入会议记录，按「姓名：内容」识别发言人'));
      m = await call('meeting.setTranscript', { id: m.id, text, engine: '文字稿（示例）' });
      store.tick++;
      await sleep(pace());
      for (const sp of [...new Set(m.segments.map((s) => s.speaker))]) {
        if (m.confirmations[sp]) continue;
        await say(t('发言确认：{p0}', { p0: sp }));
        m = await call('meeting.confirm', { id: m.id, speaker: sp, note: sp === me ? '' : '演示：本人已口头确认' });
        store.tick++;
      }
      if (!M) return t('快速演示到此（生成纪要需要大模型）');
      await say(t('AI 生成纪要草稿：结论与行动项须给出记录原文'));
      m = await call('meeting.generate', { id: m.id });
      store.tick++;
      await sleep(pace());
      for (const a of m.minutes.actions) {
        if (!a.owner || !a.due) {
          m = await call('meeting.editMinutes', { id: m.id, action: { id: a.id, owner: a.owner || '李工', due: a.due || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10) } });
        }
      }
      if (!canSign()) return t('已设签署口令：定稿请主持人手动签署');
      await say(t('主持人签署定稿 → 生成受控纪要并派发行动项'));
      m = await call('meeting.finalize', { id: m.id, sig: { name: me, reason: '演示：纪要定稿' } });
      store.tick++;
      await sleep(pace());
      for (const tk of m.tasks) {
        await say(t('行动项：{p0}（{p1}）接收 → 完成', { p0: tk.task, p1: tk.owner }));
        await call('meeting.task', { id: m.id, taskId: tk.id, op: 'accept' });
        m = await call('meeting.task', { id: m.id, taskId: tk.id, op: 'complete', note: '演示：已完成，附证据编号' });
        if (m.tasks.find((x) => x.id === tk.id).status === '待有效性确认') m = await call('meeting.task', { id: m.id, taskId: tk.id, op: 'verify', result: '有效', note: '演示：后续批次复核合格' });
        store.tick++;
      }
      if (m.status === 'finalized') m = await call('meeting.archive', { id: m.id });
      store.tick++;
      return t('{p0} 个行动项已闭环，会议已归档', { p0: m.tasks.length });
    });
    add('审计追踪 · 完整性校验', 'audit', async () => {
      await show('audit');
      await say(t('以上每一步都写进了审计哈希链，现在校验完整性'));
      const v = await call('audit.verify');
      store.navSeq++;
      await sleep(pace());
      return v.ok ? t('通过：{p0} 条', { p0: v.count }) : t('未通过：{p0}', { p0: v.reason });
    });
    add('试用与反馈 · 指标自动统计', 'trial', async () => {
      await call('trial.savePlan', { plan: { name: '演示试用', depts: 'QA、QC、生产部', criteria: [{ metric: 'citeRate', target: '≥ 80' }, { metric: 'docs', target: '≥ 1' }, { metric: 'decisions', target: '≥ 5' }] } });
      await show('trial');
      await say(t('试用指标由系统按记录与审计自动统计，逐项与目标比对'));
      return t('完成');
    });
    return S;
  }

  async function start() {
    d.open = false;
    d.steps = buildSteps();
    d.running = true;
    d.paused = false;
    d.done = false;
    d.idx = -1;
    try {
      for (let i = 0; i < d.steps.length; i++) {
        const st = d.steps[i];
        d.idx = i;
        st.status = 'cur';
        try {
          st.info = (await st.fn()) || '';
          st.status = 'done';
        } catch (e) {
          if (e instanceof Stop) throw e;
          st.status = 'fail';
          st.info = e.message || String(e);
          d.msg = t('这一步出错，跳到下一步：{p0}', { p0: st.info });
          await sleep(1500);
        }
        void app.refreshDash();
      }
      d.msg = t('演示完成。可以在「受控记录」「质量会议」「审计追踪」里查看刚才生成的全部内容。');
      d.done = true;
    } catch (e) {
      if (!(e instanceof Stop)) throw e;
      d.msg = t('演示已停止');
    } finally {
      d.running = false;
      d.paused = false;
      store.demoView = null;
      store.demoMeeting = null;
    }
  }

  function banner() {
    const { btn, modal, field, select } = app.ui;
    const out = [];
    if (d.open)
      out.push(
        modal(t('演示模式'), [
          h('p', { class: 'gxp-note' }, t('自动按步骤操作各模块：知识库问答、起草 SOP 并审批、一键审核工作流、包材校稿、参数联动、差距分析、库房验证统计、趋势、异常因素、译文核查、质量会议闭环、审计校验、试用指标。全部使用虚构示例数据，过程中随时可以暂停或停止。')),
          h('div', { class: 'gxp-grid' }, [
            field(t('演示范围'), select(d, 'useModel', [{ value: true, label: t('完整演示（调用大模型，约 3–6 分钟）') }, { value: false, label: t('快速演示（只跑程序步骤，不消耗模型额度）') }], { onChange: (v) => { d.useModel = v === 'true' || v === true; } })),
            field(t('节奏'), select(d, 'speed', [{ value: 'normal', label: t('正常（适合讲解）') }, { value: 'fast', label: t('快速') }])),
          ]),
          store.meta.settings.hasPin ? h('div', { class: 'gxp-warn' }, t('你设置了签署口令：演示不代填口令，签署批准的步骤会跳过，需要时请手动签署。')) : null,
          !store.meta.hasModel ? h('div', { class: 'gxp-warn' }, t('本机模型不可用，只能做快速演示。')) : null,
        ], [btn(t('取消'), () => { d.open = false; }), btn(t('开始演示'), () => { if (!store.meta.hasModel) d.useModel = false; void start(); }, { pri: true })], () => { d.open = false; }),
      );
    if (d.running || d.done || d.steps.length) {
      if (!d.running && !d.done && d.msg === t('演示已停止') && !d.steps.length) return out;
      const n = d.steps.filter((x) => x.status === 'done' || x.status === 'fail').length;
      out.push(
        h('div', { class: 'gxp-demo' }, [
          h('div', { class: 'bar' }, [
            h('span', { class: 'tag' }, d.running ? t('演示中 {p0}/{p1}', { p0: Math.min(d.idx + 1, d.steps.length), p1: d.steps.length }) : t('演示')),
            h('span', { class: 'msg' }, [d.running && !d.paused ? h('span', { class: 'gxp-spin', style: 'margin-right:6px' }) : null, d.steps[d.idx] && d.running ? h('b', null, `${t(d.steps[d.idx].title)}：`) : null, d.msg]),
            d.running ? btn(d.paused ? t('继续') : t('暂停'), () => { d.paused = !d.paused; }, { sm: true }) : null,
            d.running ? btn(t('停止'), () => { d.running = false; }, { sm: true, danger: true }) : btn(t('关闭'), () => { d.steps = []; d.done = false; d.msg = ''; }, { sm: true }),
          ]),
          h('div', { class: 'prog' }, h('i', { style: `width:${d.steps.length ? Math.round((n / d.steps.length) * 100) : 0}%` })),
          h('div', { class: 'gxp-demo-steps' }, d.steps.map((x, i) => h('span', { class: x.status === 'done' ? 'done' : x.status === 'fail' ? 'fail' : i === d.idx && d.running ? 'cur' : '', title: x.info }, `${x.status === 'done' ? '✓' : x.status === 'fail' ? '✗' : i === d.idx && d.running ? '▶' : '·'} ${t(x.title)}${x.info && x.status !== 'cur' ? ` — ${x.info}` : ''}`))),
        ]),
      );
    }
    return out;
  }

  return {
    open: () => { d.open = true; },
    start,
    stop: () => { d.running = false; },
    banner: () => h('div', null, banner()),
  };
}

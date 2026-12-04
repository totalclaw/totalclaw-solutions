/**
 * 页面：系统对接（DMS / TMS / QMS / LIMS / MES / 数采）· 试用与反馈
 */
export function connectPage(app) {
  const { sdk, ui, t, run, call } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, check, head, tabs, time, fileBtn } = ui;
  const ROLE = {
    DMS: '文件管理系统：拉取受控文件进知识库；批准后的文件与元数据推送回 DMS',
    TMS: '培训管理系统：SOP / SMP 批准后推送培训任务（编号、名称、版本、生效日期、部门）',
    QMS: '质量管理系统：拉取偏差、变更、CAPA、投诉台账作为数据集，用于年度回顾与趋势',
    LIMS: '实验室信息系统：拉取检验结果作为数据集，用于年度回顾、趋势分析、异常因素分析',
    MES: '制造执行系统：拉取批次生产参数作为数据集，与检验数据按批号拉通做异常因素分析',
    数采: '数据采集系统（温湿度记录仪等）：拉取导出数据，用于库房验证统计与趋势',
    ERP: '物料与供应商主数据：用于供应商回顾、变更风险评估',
    其他: '',
  };
  /** 各系统的对接预设：拉取到哪里、推送什么 */
  const PRESET = {
    DMS: { icon: 'ri-folder-shield-2-line', pull: { target: 'kb', name: 'DMS 受控文件导出' }, push: { pushKinds: ['document'], name: 'DMS 批准文件回写' } },
    TMS: { icon: 'ri-graduation-cap-line', push: { pushKinds: ['training'], name: 'TMS 培训任务' } },
    QMS: { icon: 'ri-error-warning-line', pull: { target: 'data', name: 'QMS 偏差 / 变更 / CAPA 台账' } },
    LIMS: { icon: 'ri-flask-line', pull: { target: 'data', name: 'LIMS 检验结果' } },
    MES: { icon: 'ri-settings-6-line', pull: { target: 'data', name: 'MES 批次生产参数' } },
    数采: { icon: 'ri-temp-hot-line', pull: { target: 'data', name: '数采 温湿度数据' } },
    ERP: { icon: 'ri-database-2-line', pull: { target: 'data', name: 'ERP 物料与供应商主数据' } },
  };
  const blank = () => ({ name: '', system: 'LIMS', direction: 'pull', mode: 'dir', target: 'data', dir: '', url: '', jsonPath: '', headersText: '', pushKinds: ['document'], enabled: true });
  return defineComponent({
    setup() {
      const s = reactive({ tab: 'conn', item: null, sysUp: 'LIMS' });
      const jv = app.initView('connect');
      if (jv?.tab) s.tab = jv.tab;
      const list = ref({ systems: [], items: [] });
      const ds = ref([]);
      const load = async () => {
        list.value = await call('connectors.list');
        ds.value = await call('datasets.list');
      };
      onMounted(load);
      const edit = (c, preset = null) => {
        s.item = c ? { ...c, headersText: Object.entries(c.headers || {}).map(([k, v]) => `${k}: ${v}`).join('\n'), pushKinds: [...(c.pushKinds || [])] } : { ...blank(), ...(preset || {}) };
        setTimeout(() => document.querySelector('.gxp-conn-form')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
      };
      const pull = async (c) => { if (await run(`pl${c.id}`, 'connectors.pull', { id: c.id }, { ok: (x) => t('新增 {p0}，未变 {p1}', { p0: x.added, p1: x.unchanged ?? 0 }) })) await load(); };
      const openWeb = async (c) => {
        const r = await run(`ow${c.id}`, 'connectors.openWeb', { id: c.id });
        if (!r) return;
        const why = { filled: t('已在内置浏览器打开并填好账号密码；验证码 / 点登录请你完成'), 'no-credential': t('已打开；没有保存账号或密码，请手动登录'), 'no-form': t('已打开；页面上没找到登录框（可能已登录）'), 'off-site': t('已打开；页面跳到了其他域名，没有填写密码'), 'no-user': t('已打开；没找到账号输入框，请手动填写') }[r.reason] || t('已打开');
        sdk.notify[r.filled ? 'success' : 'info'](why);
        await load();
      };
      const capture = async (c, as) => {
        const r = await run(`cp${c.id}${as}`, 'connectors.webCapture', { id: c.id, as });
        if (r) sdk.notify.success(as === 'data' ? t('已存为数据集（{p0} 行）', { p0: r.rows }) : r.duplicate ? t('知识库里已有同样内容') : t('已存入知识库（状态：参考）'));
        if (r) await load();
      };
      const webBtns = (c) => [btn(t('打开并登录'), () => openWeb(c), { sm: true, pri: true, busy: `ow${c.id}` }), btn(t('当前页存入知识库'), () => capture(c, 'kb'), { sm: true, busy: `cp${c.id}kb` }), btn(t('页面表格存为数据集'), () => capture(c, 'data'), { sm: true, busy: `cp${c.id}data` })];
      const test = async (c) => { const r = await run(`ts${c.id}`, 'connectors.test', { id: c.id }); if (r) sdk.notify[r.ok ? 'success' : 'warn'](r.msg); };
      /** 系统卡片：每个系统直接对接 */
      const systemCards = () =>
        h('div', { class: 'gxp-sys' }, Object.entries(PRESET).map(([sys, pr]) => {
          const cs = list.value.items.filter((c) => c.system === sys);
          const ok = cs.some((c) => c.enabled && c.lastRun?.ok);
          const bad = cs.some((c) => c.lastRun && !c.lastRun.ok);
          return h('div', { class: ['gxp-sys__card', cs.length && 'on'] }, [
            h('div', { class: 'gxp-sys__head' }, [h('span', { class: ['gxp-ico', ok ? 'ok' : bad ? 'bad' : ''] }, h('i', { class: pr.icon })), h('b', null, sys), cs.length ? badge(bad ? t('有失败') : ok ? t('已接通') : t('已配置 {p0}', { p0: cs.length }), bad ? 'red' : ok ? 'green' : 'blue') : badge(t('未对接'), 'gray')]),
            h('p', { class: 'gxp-note' }, ROLE[sys]),
            ...cs.map((c) => h('div', { class: 'gxp-sys__conn' }, [
              h('span', { style: 'flex:1;min-width:0' }, [h('b', null, c.name), h('small', { class: 'gxp-note', style: 'display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap' }, `${c.mode === 'web' ? t('网页') : c.direction === 'pull' ? t('拉取') : t('推送')} · ${c.mode === 'dir' ? c.dir : c.url}${c.mode === 'web' ? ` · ${c.username || t('未存账号')}${c.hasPassword ? ' · ******' : ''}` : ''}${c.lastRun ? ` · ${time(c.lastRun.at)}` : ''}`)]),
              c.direction === 'pull' ? btn(t('拉取'), () => pull(c), { sm: true, pri: true, busy: `pl${c.id}` }) : null,
              c.mode === 'web' ? null : btn(t('测试'), () => test(c), { sm: true, busy: `ts${c.id}` }),
              btn(t('设置'), () => edit(c), { sm: true }),
            ])),
            ...cs.filter((c) => c.mode === 'web').map((c) => h('div', { class: 'gxp-row', style: 'margin:0' }, webBtns(c))),
            h('div', { class: 'gxp-row', style: 'margin-bottom:0' }, [
              pr.pull ? btn(t('+ 接入拉取'), () => edit(null, { system: sys, direction: 'pull', mode: 'dir', ...pr.pull }), { sm: true }) : null,
              pr.push ? btn(t('+ 接入推送'), () => edit(null, { system: sys, direction: 'push', mode: 'dir', ...pr.push }), { sm: true }) : null,
              btn(t('+ 接入网页'), () => edit(null, { system: sys, direction: 'web', mode: 'web', name: t('{p0} 网页系统', { p0: sys }), url: '', username: '', password: '' }), { sm: true, title: t('系统是网页版：保存网址、账号、密码，在内置浏览器打开并自动登录') }),
            ]),
          ]);
        }));
      const saveItem = async () => {
        const it = s.item;
        const headers = Object.fromEntries(String(it.headersText || '').split('\n').map((l) => l.split(/:(.*)/s)).filter((x) => x[0] && x[0].trim()).map(([k, v]) => [k.trim(), String(v || '').trim()]));
        const r = await run('cs', 'connectors.save', { item: { ...it, headers } });
        if (r) sdk.notify[r.warn ? 'warn' : 'success'](r.warn || t('已保存'));
        if (r) {
          s.item = null;
          await load();
        }
      };
      const connTab = () => {
        const it = s.item;
        return [
          card(t('对接系统'), [
            h('p', { class: 'gxp-sub' }, t('一期按「目录」或「HTTP 接口」对接，不要求对方系统改造：对方能导出文件到共享目录、或提供一个返回 CSV / JSON 的查询接口即可。拉取的数据记来源与哈希，推送在受控记录批准后自动执行；所有动作写审计。数据库直连、厂商专用接口待确定具体系统与接口清单后接入。')),
            systemCards(),
          ], { extra: btn(t('自定义连接器'), () => edit(null), { sm: true }) }),
          card(t('全部连接器（{p0}）', { p0: list.value.items.length }), [
            table([t('系统'), t('名称'), t('方向'), t('方式'), t('目标 / 推送内容'), t('上次运行'), ''], list.value.items.map((c) => [
              badge(c.system, 'blue'),
              c.name,
              c.mode === 'web' ? t('网页') : c.direction === 'pull' ? t('拉取') : t('推送'),
              c.mode === 'dir' ? `${t('目录')} ${c.dir}` : c.mode === 'web' ? `${t('网页')} ${c.url}` : `HTTP ${c.url}`,
              c.mode === 'web' ? `${c.username || '—'}${c.hasPassword ? ' / ******' : ''}` : c.direction === 'pull' ? (c.target === 'kb' ? t('知识库') : t('数据集')) : (c.pushKinds || []).map((k) => ({ document: t('批准文件'), training: t('培训任务') }[k])).join('、'),
              c.lastRun ? h('span', null, [badge(c.lastRun.ok ? t('成功') : t('失败'), c.lastRun.ok ? 'green' : 'red'), ` ${time(c.lastRun.at)} ${c.lastRun.ok ? t('新增 {p0}', { p0: c.lastRun.added ?? 0 }) : c.lastRun.error || ''}`]) : '—',
              h('div', { class: 'gxp-row', style: 'margin:0' }, [
                c.direction === 'pull' ? btn(t('立即拉取'), async () => { if (await run(`pl${c.id}`, 'connectors.pull', { id: c.id }, { ok: (x) => t('新增 {p0}，未变 {p1}', { p0: x.added, p1: x.unchanged ?? 0 }) })) await load(); }, { sm: true, pri: true, busy: `pl${c.id}` }) : null,
                ...(c.mode === 'web' ? webBtns(c) : []),
                c.mode === 'web' ? null : btn(t('测试'), async () => { const r = await run(`ts${c.id}`, 'connectors.test', { id: c.id }); if (r) sdk.notify[r.ok ? 'success' : 'warn'](r.msg); }, { sm: true, busy: `ts${c.id}` }),
                btn(t('编辑'), () => edit(c), { sm: true }),
                btn(t('删除'), async () => { if (await run('cr', 'connectors.remove', { id: c.id })) await load(); }, { sm: true, danger: true }),
              ]),
            ]), { empty: t('还没有连接器') }),
          ]),
          it
            ? h('div', { class: 'gxp-conn-form' }, card(it.id ? t('编辑连接器') : t('接入 {p0}', { p0: it.system }), [
                h('div', { class: 'gxp-grid' }, [
                  field(t('系统类型'), select(it, 'system', list.value.systems)),
                  field(t('名称'), input(it, 'name', { ph: t('如：LIMS 检验结果导出') }), { req: true }),
                  field(t('方式'), select(it, 'mode', [{ value: 'web', label: t('网页系统（内置浏览器打开并登录）') }, { value: 'dir', label: t('目录（导出目录 / 共享盘）') }, { value: 'http', label: t('HTTP 接口') }], { onChange: (v) => { if (v === 'web') it.direction = 'web'; else if (it.direction === 'web') it.direction = 'pull'; } })),
                  it.mode !== 'web' ? field(t('方向'), select(it, 'direction', [{ value: 'pull', label: t('拉取（从对方系统取）') }, { value: 'push', label: t('推送（批准后交给对方系统）') }])) : null,
                  it.direction === 'pull' && it.mode !== 'web' ? field(t('拉到哪里'), select(it, 'target', [{ value: 'data', label: t('数据集（表格数据）') }, { value: 'kb', label: t('知识库（文件）') }])) : null,
                ]),
                h('p', { class: 'gxp-note' }, ROLE[it.system] || ''),
                it.mode === 'web'
                  ? h('div', null, [
                      h('div', { class: 'gxp-grid' }, [
                        field(t('系统网址（登录页）'), input(it, 'url', { ph: 'https://qms.example.local/login' }), { req: true, wide: true }),
                        field(t('账号'), input(it, 'username')),
                        field(t('密码'), input(it, 'password', { type: 'password', ph: it.hasPassword ? t('已加密保存，留空不改') : '' }), { hint: t('只存系统钥匙串加密后的密文；只在上面这个网址的域名上自动填写') }),
                      ]),
                      it.hasPassword ? ui.check(it, 'clearPassword', t('删除已保存的密码')) : null,
                      h('p', { class: 'gxp-note' }, t('保存后点「打开并登录」：在 App 内置浏览器打开该系统并自动填好账号密码，验证码与点登录由你完成；之后可以把当前页面存入知识库，或把页面上的表格存为数据集。')),
                    ])
                  : it.mode === 'dir' ? field(t('目录路径'), input(it, 'dir', { ph: '\\\\fileserver\\LIMS\\export 或 /Volumes/share/lims' })) : field(t('接口地址'), input(it, 'url', { ph: 'https://lims.example.local/api/results?from=2026-01-01' })),
                it.mode === 'http' ? h('div', { class: 'gxp-grid' }, [field(t('请求头（每行「名称: 值」，如 Authorization: Bearer xxx）'), input(it, 'headersText', { rows: 3 }), { wide: true }), it.direction === 'pull' ? field(t('JSON 数组路径（如 data.items，返回 CSV 时留空）'), input(it, 'jsonPath')) : null]) : null,
                it.direction === 'push' ? h('div', { class: 'gxp-row' }, [h('span', { class: 'gxp-note' }, t('推送内容')), ...[['document', t('批准后的文件（Word + 元数据 JSON）')], ['training', t('培训任务（SOP / SMP 批准后）')]].map(([k, l]) => h('label', { class: 'gxp-row', style: 'margin:0;font-size:13px' }, [h('input', { type: 'checkbox', checked: it.pushKinds.includes(k), onChange: (e) => { it.pushKinds = e.target.checked ? [...it.pushKinds, k] : it.pushKinds.filter((x) => x !== k); } }), l]))]) : null,
                check(it, 'enabled', t('启用')),
                h('div', { class: 'gxp-row' }, [btn(t('保存'), saveItem, { pri: true, busy: 'cs' }), btn(t('取消'), () => { s.item = null; })]),
                h('p', { class: 'gxp-note' }, t('凭据只保存在本机账号数据目录，界面只显示掩码。')),
              ]))
            : null,
        ];
      };
      const dsTab = () => [
        card(t('数据集（{p0}）', { p0: ds.value.length }), [
          h('p', { class: 'gxp-sub' }, t('连接器拉来的或手工上传的表格数据，可在文档智能体（年度回顾等）、趋势分析、异常因素分析里直接选用。生产过程数据没拉通时，先按系统导出表上传，同样可用。')),
          h('div', { class: 'gxp-row' }, [select(s, 'sysUp', ['LIMS', 'MES', 'QMS', '数采', 'ERP', '其他']), fileBtn(t('上传数据表'), async (fs) => { if (await run('du', 'datasets.upload', { files: fs, system: s.sysUp }, { ok: t('已加入数据集') })) await load(); }, { multiple: true, accept: '.xlsx,.csv' })]),
          table([t('来源系统'), t('名称'), t('表 / 行数'), t('列'), t('获取时间'), ''], ds.value.map((d) => [badge(d.system, 'blue'), d.name, d.sheets.map((x) => `${x.name}：${x.rows}`).join('；'), h('span', { class: 'gxp-note' }, (d.sheets[0]?.head || []).slice(0, 12).join('、')), time(d.pulledAt), btn(t('删除'), async () => { if (await run('dr', 'datasets.remove', { id: d.id, reason: t('不再使用') })) await load(); }, { sm: true, danger: true })]), { maxH: 520 }),
        ]),
      ];
      return () => h('div', null, [...head(t('系统对接'), t('与现有 DMS / TMS / QMS / LIMS / MES / 数采系统衔接：拉取文件与数据，批准后推送文件与培训任务。')), tabs(s, 'tab', [['conn', t('连接器')], ['ds', t('数据集')]]), ...(s.tab === 'conn' ? connTab() : dsTab())]);
    },
  });
}

export function trialPage(app) {
  const { sdk, store, ui, t, run, call } = app;
  const { defineComponent, h, reactive, ref, onMounted } = sdk.vue;
  const { btn, card, table, badge, field, input, select, head, tabs, time } = ui;
  return defineComponent({
    setup() {
      const s = reactive({ tab: 'plan', plan: { name: '', start: '', end: '', depts: '', goals: '', criteria: [] }, fb: null, filter: '' });
      const jv = app.initView('trial');
      if (jv?.tab) s.tab = jv.tab;
      const data = ref(null);
      const load = async () => {
        data.value = await call('trial.get');
        const p = data.value.plan;
        if (p) s.plan = { name: p.name, start: p.start, end: p.end, depts: p.depts.join('、'), goals: p.goals, criteria: p.criteria.map((c) => ({ ...c })) };
      };
      onMounted(load);
      const metricOpts = () => Object.entries(data.value?.metricsDef || {}).map(([k, v]) => ({ value: k, label: `${v.label}（${v.unit}）` }));
      const planTab = () => {
        const d = data.value;
        if (!d) return [h('p', { class: 'gxp-note' }, t('加载中…'))];
        return [
          card(t('试用计划与验收指标'), [
            h('p', { class: 'gxp-sub' }, t('怎么开始：① 平台与设置里填操作人与部门 ② 总览「加载示例数据」或导入本部门 3–5 份真实文件 ③ 各岗位按 URS 用例试用（总览的需求追溯表列了每条的操作入口）④ 遇到问题在「反馈」登记。怎么算行：下面的指标由系统按记录与审计自动统计，与目标值逐项比对。')),
            h('div', { class: 'gxp-grid' }, [field(t('试用名称'), input(s.plan, 'name')), field(t('开始日期'), input(s.plan, 'start', { ph: 'YYYY-MM-DD' })), field(t('结束日期'), input(s.plan, 'end', { ph: 'YYYY-MM-DD' })), field(t('参与部门'), input(s.plan, 'depts', { ph: 'QA、QC、生产部、设动部、验证管理室' })), field(t('试用目标'), input(s.plan, 'goals', { rows: 2 }), { wide: true })]),
            table([t('验收指标'), t('目标（如 ≥ 90）'), ''], s.plan.criteria.map((c, i) => [select(c, 'metric', metricOpts()), input(c, 'target'), btn('×', () => s.plan.criteria.splice(i, 1), { sm: true })])),
            h('div', { class: 'gxp-row' }, [btn(t('+ 指标'), () => s.plan.criteria.push({ metric: 'citeRate', target: '≥ 90' }), { sm: true }), btn(t('保存计划'), async () => { if (await run('tp', 'trial.savePlan', { plan: s.plan }, { ok: t('已保存') })) await load(); }, { pri: true, busy: 'tp' })]),
          ]),
          card(t('试用结论：{p0}', { p0: d.verdict }), [
            d.criteria.length ? table([t('指标'), t('目标'), t('实际'), t('结论')], d.criteria.map((c) => [c.label, c.target, c.value == null ? t('暂无数据') : `${c.value}${c.unit}`, c.pass == null ? badge(t('数据不足'), 'gray') : badge(c.pass ? t('达标') : t('未达标'), c.pass ? 'green' : 'red')])) : h('p', { class: 'gxp-note' }, t('还没设验收指标')),
            h('h4', null, t('全部统计（试用周期内）')),
            table([t('指标'), t('数值')], Object.entries(d.metricsDef).map(([k, v]) => [v.label, d.metrics.values[k] == null ? '—' : `${d.metrics.values[k]}${v.unit}`])),
            h('p', { class: 'gxp-note' }, t('记录 {p0} 条（{p1}）；提交审核 {p2} 次、退回 {p3} 次；问答 {p4} 次，发现冲突 {p5} 处。', { p0: d.metrics.counts.records, p1: Object.entries(d.metrics.byKind).map(([k, v]) => `${k} ${v}`).join('、') || '—', p2: d.metrics.counts.submits, p3: d.metrics.counts.rejects, p4: d.metrics.counts.qa, p5: d.metrics.counts.conflicts })),
          ]),
        ];
      };
      const fbTab = () => {
        const d = data.value;
        if (!d) return [];
        const f = s.fb;
        const list = d.feedback.filter((x) => !s.filter || x.dept === s.filter || x.status === s.filter);
        const sum = (g) => table([t('分组'), t('问题数'), t('未关闭'), t('高严重度')], Object.entries(g).map(([k, v]) => [k, v.total, v.open, v.high]));
        return [
          card(t('各部门试用反馈'), [
            h('div', { class: 'gxp-row' }, [btn(t('登记问题'), () => { s.fb = { dept: store.meta.settings.operator.dept || '', role: '', module: '', urs: '', scenario: '', issue: '', expect: '', severity: '中', status: '待处理', reply: '' }; }, { pri: true }), h('select', { class: 'gxp-in', style: 'max-width:200px', value: s.filter, onChange: (e) => { s.filter = e.target.value; } }, [h('option', { value: '' }, t('全部')), ...[...new Set(d.feedback.map((x) => x.dept).filter(Boolean))].map((x) => h('option', { value: x }, x)), ...['待处理', '处理中', '已解决', '不采纳'].map((x) => h('option', { value: x }, x))]), btn(t('导出汇总 CSV'), () => run('tex', 'trial.export', null, { ok: (x) => (x?.path ? t('已保存：{p0}', { p0: x.path }) : t('已取消')) }), { busy: 'tex' })]),
            f
              ? h('div', { class: 'gxp-card' }, [
                  h('div', { class: 'gxp-grid' }, [field(t('部门'), input(f, 'dept')), field(t('岗位'), input(f, 'role')), field(t('模块'), select(f, 'module', ['', '知识库', '文档智能体', '翻译与英文库', '法规与标准', '审核校对', '数据分析', '会议纪要', '系统对接', '审计追踪', '平台与设置'])), field(t('关联 URS'), select(f, 'urs', ['', ...store.meta.urs.map((u) => u.id)])), field(t('严重度'), select(f, 'severity', ['高', '中', '低'])), field(t('状态'), select(f, 'status', ['待处理', '处理中', '已解决', '不采纳'])), field(t('使用场景'), input(f, 'scenario'), { wide: true }), field(t('问题描述'), input(f, 'issue', { rows: 3 }), { req: true, wide: true }), field(t('期望'), input(f, 'expect', { rows: 2 }), { wide: true }), field(t('答复 / 处理'), input(f, 'reply', { rows: 2 }), { wide: true })]),
                  h('div', { class: 'gxp-row' }, [btn(t('保存'), async () => { if (await run('fb', 'trial.feedback', { item: f }, { ok: t('已登记') })) { s.fb = null; await load(); } }, { pri: true, busy: 'fb' }), btn(t('取消'), () => { s.fb = null; })]),
                ])
              : null,
            table([t('部门'), t('模块 / URS'), t('问题'), t('严重度'), t('状态'), t('登记'), ''], list.map((x) => [x.dept, `${x.module} ${x.urs}`, h('div', null, [x.issue, x.reply ? h('div', { class: 'gxp-note' }, `↳ ${x.reply}`) : null]), ui.level(x.severity), badge(x.status, x.status === '已解决' ? 'green' : x.status === '不采纳' ? 'gray' : 'amber'), `${x.by} ${time(x.at)}`, btn(t('处理'), () => { s.fb = { ...x }; }, { sm: true })]), { maxH: 520, empty: t('还没有反馈') }),
          ]),
          h('div', { class: 'gxp-grid' }, [card(t('按部门'), sum(d.byDept)), card(t('按 URS'), sum(d.byUrs)), card(t('按模块'), sum(d.byModule))]),
        ];
      };
      return () => h('div', null, [...head(t('试用与反馈'), t('试用怎么开始、效果怎么算「行」、各部门的问题怎么汇总。')), tabs(s, 'tab', [['plan', t('试用计划与指标')], ['fb', t('反馈汇总')]]), ...(s.tab === 'plan' ? planTab() : fbTab())]);
    },
  });
}

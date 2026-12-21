/**
 * 页面：质量会议（功能设计参考「泰途会议智能管理」：会议 → 纪要 → 行动项 → 跟进 → 归档闭环）
 */
export function meetingPage(app) {
  const { sdk, store, ui, t, run, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted, watch } = sdk.vue;
  const { btn, card, table, badge, field, input, select, fileBtn, head, tabs, time, modal } = ui;
  const ST_TONE = { pending_upload: 'gray', pending_assign: 'amber', pending_confirm: 'amber', pending_minutes: 'blue', pending_review: 'amber', finalized: 'blue', closed: 'green' };
  const TK_TONE = { 待接收: 'amber', 进行中: 'blue', 异议处理中: 'red', 待有效性确认: 'amber', 已完成: 'green', 已取消: 'gray' };
  const TODO_ICON = { 上传记录: 'ri-upload-2-line', 指认发言人: 'ri-user-voice-line', 发言确认: 'ri-chat-check-line', 生成纪要: 'ri-robot-2-line', 纪要终审: 'ri-quill-pen-line', 接收行动项: 'ri-inbox-archive-line', 逾期: 'ri-alarm-warning-line', 异议裁决: 'ri-scales-3-line', 有效性确认: 'ri-shield-check-line', 归档: 'ri-archive-line' };

  return defineComponent({
    setup() {
      const s = reactive({ tab: 'todo', open: null, form: null, text: '', assignTo: '', sel: [], edits: {}, confirmFor: '', note: '', dlg: null, filter: '' });
      const jv = app.initView('minutes');
      if (jv?.tab) s.tab = jv.tab;
      const meta = ref(null);
      const list = ref([]);
      const todos = ref([]);
      const fu = ref(null);
      const m = ref(null);
      const load = async () => {
        meta.value = meta.value || (await call('meeting.meta'));
        [list.value, todos.value, fu.value] = await Promise.all([call('meeting.list'), call('meeting.todos'), call('meeting.tasks')]);
        if (s.open) m.value = await call('meeting.get', { id: s.open });
      };
      onMounted(async () => {
        if (store.demoMeeting) { s.tab = 'meetings'; s.open = store.demoMeeting; }
        await load();
      });
      watch(() => store.tick, () => load().catch(() => {}));
      const act = async (key, action, payload, o) => {
        const r = await run(key, action, { id: m.value?.id, ...payload }, o);
        if (r) {
          if (r.id && r.segments) m.value = r;
          store.tick++;
        }
        return r;
      };
      const openMeeting = async (id) => {
        s.open = id;
        s.tab = 'meetings';
        s.sel = [];
        s.edits = {};
        m.value = await call('meeting.get', { id });
      };
      if (jv?.meetingId) onMounted(() => openMeeting(jv.meetingId).catch((e) => sdk.notify.error(e.message)));
      const me = () => store.meta.settings.operator.name;

      // ── 待我处理 ──
      function todoTab() {
        const f = fu.value?.counts || {};
        const by = (type) => todos.value.filter((x) => x.type === type).length;
        const tile = (label, n, tone) => h('div', { class: ['gxp-count', n ? tone : 'zero'] }, [h('strong', null, String(n || 0)), h('small', null, label)]);
        return [
          h('div', { class: 'gxp-hello', style: 'margin-top:12px' }, [
            h('div', null, [h('h2', null, t('{p0}，{p1}', { p0: new Date().getHours() < 12 ? t('上午好') : new Date().getHours() < 18 ? t('下午好') : t('晚上好'), p1: me() || t('未设置操作人') })), h('p', null, [t('质量会议有 '), h('b', { class: todos.value.length ? 'warn' : '' }, String(todos.value.length)), t(' 件待你处理'), f.overdue ? [t('，其中 '), h('b', { class: 'bad' }, t('{p0} 项行动逾期', { p0: f.overdue }))] : '', '。'])]),
            h('div', { class: 'gxp-counts' }, [tile(t('待确认 / 终审'), by('发言确认') + by('纪要终审') + by('指认发言人'), 'brand'), tile(t('进行中行动项'), f.open, 'brand'), tile(t('逾期'), f.overdue, 'bad'), tile(t('待裁决 / 有效性'), (f.objection || 0) + (f.verify || 0), 'warn')]),
          ]),
          card(t('待我处理'), todos.value.length ? todos.value.map((x) => h('div', { class: 'gxp-para', style: 'display:flex;align-items:center;gap:10px;cursor:pointer', onClick: () => openMeeting(x.meetingId) }, [h('span', { class: ['gxp-ico', x.bad ? 'bad' : x.type === '纪要终审' || x.type === '异议裁决' ? 'warn' : ''] }, h('i', { class: TODO_ICON[x.type] || 'ri-checkbox-circle-line' })), badge(x.type, x.bad ? 'red' : 'gray'), h('span', { style: 'flex:1' }, x.text), h('small', { class: 'gxp-note' }, x.meeting)])) : h('p', { class: 'gxp-empty' }, [h('i', { class: 'ri-cup-line' }), t('没有待处理事项')])),
        ];
      }

      // ── 会议列表 / 新建 ──
      function listTab() {
        if (s.open && m.value) return detail();
        const f = s.form;
        return [
          h('div', { class: 'gxp-row' }, [btn(t('新建会议'), () => { s.form = { title: '', type: '偏差调查会', date: new Date().toISOString().slice(0, 10), host: me(), attendees: '', agenda: '', linkedNo: '' }; }, { pri: true })]),
          f ? card(t('新建会议'), [
            h('div', { class: 'gxp-grid' }, [field(t('会议主题'), input(f, 'title', { ph: t('如：DEV-2026-018 偏差调查会') }), { req: true }), field(t('会议类型'), select(f, 'type', meta.value?.types || [])), field(t('日期'), input(f, 'date')), field(t('主持人'), input(f, 'host')), field(t('关联偏差 / 变更 / 文件编号'), input(f, 'linkedNo'))]),
            field(t('参会人（每行「姓名/部门」）'), input(f, 'attendees', { rows: 4, ph: '李工/生产部\n赵质检/QC' }), { req: true }),
            field(t('议程'), input(f, 'agenda', { rows: 2 })),
            h('div', { class: 'gxp-row' }, [btn(t('创建'), async () => { const r = await run('mc', 'meeting.create', f, { ok: t('会议已创建') }); if (r) { s.form = null; await openMeeting(r.id); } }, { pri: true, busy: 'mc' }), btn(t('取消'), () => { s.form = null; })]),
          ]) : null,
          card(t('会议（{p0}）', { p0: list.value.length }), table([t('会议'), t('类型'), t('日期'), t('主持'), t('状态'), t('行动项'), t('更新')], list.value.map((x) => [h('span', null, [x.title, x.linkedNo ? h('small', { class: 'gxp-note' }, ` ${x.linkedNo}`) : null]), x.type, x.date, x.host, badge(x.statusLabel, ST_TONE[x.status]), x.tasks ? h('span', null, [`${x.tasks - x.openTasks}/${x.tasks}`, x.overdue ? badge(t('逾期 {p0}', { p0: x.overdue }), 'red') : null]) : '—', time(x.updatedAt)]), { onRow: (i) => openMeeting(list.value[i].id), empty: t('还没有会议，点「新建会议」开始') })),
        ];
      }

      // ── 会议详情 ──
      function stepsBar(v) {
        return h('div', { class: 'gxp-steps' }, v.steps.map((label, i) => h('div', { class: ['st', i < v.step && 'done', i === v.step && 'cur'] }, [h('span', { class: 'dot' }, i < v.step ? '✓' : String(i + 1)), h('span', null, t(label))])));
      }
      function detail() {
        const v = m.value;
        const host = v.host === me() || store.meta.settings.operator.role === 'admin';
        return [
          h('div', { class: 'gxp-head' }, [btn(`← ${t('会议列表')}`, () => { s.open = null; m.value = null; }, { sm: true }), h('h2', null, v.title), badge(v.statusLabel, ST_TONE[v.status]), badge(v.type, 'gray'), v.linkedNo ? badge(v.linkedNo, 'blue') : null, h('span', { class: 'gxp-grow', style: 'flex:1' }), btn(store.busy.mex ? t('正在整理纪要…') : (v.tasks || []).length ? t('导出闭环报告') : t('导出会议纪要'), async () => { const x = await run('mex', 'meeting.export', { id: v.id }, { ok: (y) => (y?.path ? (y.generated === 'draft' ? t('已保存（发言未全部确认，纪要为 AI 草稿）：{p0}', { p0: y.path }) : t('已保存：{p0}', { p0: y.path })) : t('已取消')) }); if (x?.meeting) m.value = x.meeting; }, { sm: true, busy: 'mex', disabled: !(v.segments || []).length, title: (v.segments || []).length ? (v.minutes ? '' : t('还没有纪要：导出时先由 AI 按每个人的发言整理纪要')) : t('先上传会议记录') })]),
          h('p', { class: 'gxp-lead' }, t('{p0} · 主持 {p1} · 参会 {p2}', { p0: v.date, p1: v.host, p2: v.attendees.map((a) => `${a.name}${a.dept ? `（${a.dept}）` : ''}`).join('、') })),
          stepsBar(v),
          v.status === 'pending_upload' || v.status === 'pending_assign' || v.status === 'pending_confirm' ? uploadCard(v) : null,
          v.segments?.length ? segmentsCard(v, host) : null,
          v.status === 'pending_minutes' ? card(t('生成纪要'), [h('p', { class: 'gxp-sub' }, t('发言已全部确认。模型只依据会议记录整理议题、结论与行动项，每条都要给出记录原文（程序核对），负责人只能是参会人。')), btn(t('生成纪要草稿'), () => act('mg', 'meeting.generate', {}, { ok: t('纪要草稿已生成，请主持人终审') }), { pri: true, busy: 'mg', disabled: !store.meta.hasModel })]) : null,
          v.minutes ? minutesCard(v, host) : null,
          v.tasks?.length ? tasksCard(v, host) : null,
          dialog(v),
        ];
      }

      function uploadCard(v) {
        return card(v.segments?.length ? t('更换会议记录') : t('上传会议记录'), [
          h('p', { class: 'gxp-sub' }, t('录音交 App 语音识别服务转写（wav 可用本机语音模型，不出本机），也可以粘贴文字稿。「姓名：内容」格式会自动识别发言人；识别不了的段落由主持人指认。')),
          h('div', { class: 'gxp-row' }, [
            fileBtn(t('选择录音'), async (fs) => { const r = await run('asr', 'minutes.transcribe', { file: fs[0] }, { ok: (x) => t('转写完成（{p0}）', { p0: x.engine }) }); if (r) await act('mt', 'meeting.setTranscript', { text: r.text, engine: r.engine, sha256: r.sha256, audioName: r.name }); }, { pri: true, accept: '.mp3,.wav,.m4a,.aac,.ogg,.flac,.webm,.amr' }),
            store.busy.asr ? h('span', { class: 'gxp-note' }, [h('span', { class: 'gxp-spin' }), ' ', t('正在转写，长录音需要几分钟…')]) : null,
            app.showDemo() && btn(t('用示例记录'), async () => { const f = await call('demo.file', { name: '偏差调查会-会议记录（示例）.txt' }); s.text = decodeURIComponent(escape(atob(f.base64))); }, { sm: true }),
          ]),
          input(s, 'text', { rows: 6, ph: t('或粘贴文字稿：每行「姓名：发言内容」') }),
          btn(t('载入文字稿'), async () => { if (await act('mt', 'meeting.setTranscript', { text: s.text, engine: t('文字稿') })) s.text = ''; }, { busy: 'mt', disabled: !s.text.trim() }),
        ]);
      }

      function segmentsCard(v, host) {
        const speakers = [...new Set(v.segments.map((x) => x.speaker).filter(Boolean))];
        const assigning = v.status === 'pending_assign' || v.status === 'pending_confirm';
        const confirming = v.status === 'pending_confirm';
        return card(t('会议记录（{p0} 段，来源：{p1}）', { p0: v.segments.length, p1: v.transcript?.engine || '' }), [
          confirming || assigning ? h('div', { class: 'gxp-row' }, [
            ...speakers.map((sp) => (v.confirmations[sp] ? badge(t('{p0} 已确认{p1}', { p0: sp, p1: v.confirmations[sp].self ? '' : t('（代）') }), 'green') : confirming ? btn(t('确认 {p0} 的发言', { p0: sp }), () => { s.dlg = { kind: 'confirm', speaker: sp, note: '' }; }, { sm: true, pri: sp === me() }) : badge(sp, 'gray'))),
          ]) : null,
          assigning && host ? h('div', { class: 'gxp-row' }, [h('span', { class: 'gxp-note' }, t('选中段落后指认发言人：')), h('select', { class: 'gxp-in', style: 'max-width:200px', value: s.assignTo, onChange: (e) => { s.assignTo = e.target.value; } }, [h('option', { value: '' }, t('选择参会人')), ...v.attendees.map((a) => h('option', { value: a.name }, a.name))]), btn(t('指认（{p0} 段）', { p0: s.sel.length }), async () => { if (await act('ma', 'meeting.assign', { segIds: s.sel, speaker: s.assignTo })) s.sel = []; }, { sm: true, pri: true, disabled: !s.sel.length || !s.assignTo }), btn(t('选中全部未指认'), () => { s.sel = v.segments.filter((x) => !x.speaker).map((x) => x.id); }, { sm: true })]) : null,
          table(['', t('段'), t('发言人'), t('内容')], v.segments.map((x) => [
            assigning && host ? h('input', { type: 'checkbox', checked: s.sel.includes(x.id), onChange: (e) => { s.sel = e.target.checked ? [...s.sel, x.id] : s.sel.filter((y) => y !== x.id); } }) : '',
            x.id,
            x.speaker ? badge(x.speaker, v.confirmations?.[x.speaker] ? 'green' : 'blue') : badge(x.label || t('待指认'), 'amber'),
            h('span', null, [x.text, x.editedBy ? h('small', { class: 'gxp-note' }, t('（{p0} 修改过）', { p0: x.editedBy })) : null]),
          ]), { maxH: 420 }),
        ]);
      }

      function minutesCard(v, host) {
        const mi = v.minutes;
        const review = v.status === 'pending_review' && host;
        return card(t('会议纪要'), [
          h('div', { class: 'gxp-row' }, [mi.unverified ? badge(t('{p0} 条未找到记录原文', { p0: mi.unverified }), 'red') : badge(t('结论与行动项均已核对记录原文'), 'green'), mi.masked ? badge(t('经 App 脱敏'), 'blue') : null, v.minutesRecordId ? btn(t('打开受控纪要记录'), () => openRecord({ id: v.minutesRecordId }), { sm: true }) : null]),
          review ? h('textarea', { class: 'gxp-in', rows: 3, value: mi.summary, onChange: (e) => act('me', 'meeting.editMinutes', { summary: e.target.value }) }) : h('p', null, mi.summary),
          mi.speakers?.length ? h('h4', null, t('各发言人发言要点')) : null,
          mi.speakers?.length ? table([t('发言人'), t('发言要点'), t('依据')], mi.speakers.map((x) => [x.name, x.points.length ? h('ol', { style: 'margin:0;padding-left:18px' }, x.points.map((y) => h('li', null, y))) : badge(t('模型未总结，请重新生成'), 'amber'), h('span', { class: 'gxp-note' }, (x.segIds || []).join('、'))])) : null,
          h('h4', null, t('议题与结论')),
          table([t('议题'), t('讨论要点'), t('结论'), t('记录原文')], mi.items.map((x) => [x.topic, x.discussion, review ? h('textarea', { class: 'gxp-in', rows: 2, value: x.conclusion, onChange: (e) => act('me', 'meeting.editMinutes', { item: { id: x.id, conclusion: e.target.value } }) }) : x.conclusion, x.segId ? h('span', { class: 'gxp-cite', title: x.quote }, x.segId) : badge(t('未找到原文'), 'red')])),
          h('h4', null, t('行动项')),
          table([t('行动项'), t('类型'), t('负责人'), t('期限'), t('记录原文'), ''], mi.actions.map((x) => review ? [
            h('input', { class: 'gxp-in', value: x.task, onChange: (e) => act('me', 'meeting.editMinutes', { action: { id: x.id, task: e.target.value } }) }),
            h('select', { class: 'gxp-in', value: x.type, onChange: (e) => act('me', 'meeting.editMinutes', { action: { id: x.id, type: e.target.value } }) }, (meta.value?.taskTypes || []).map((y) => h('option', { value: y }, y))),
            h('select', { class: 'gxp-in', value: x.owner, onChange: (e) => act('me', 'meeting.editMinutes', { action: { id: x.id, owner: e.target.value } }) }, [h('option', { value: '' }, t('未指定')), ...v.attendees.map((a) => h('option', { value: a.name }, a.name))]),
            h('input', { class: 'gxp-in', type: 'date', value: x.due, onChange: (e) => act('me', 'meeting.editMinutes', { action: { id: x.id, due: e.target.value } }) }),
            x.segId ? h('span', { class: 'gxp-cite', title: x.quote }, x.segId) : badge(x.added ? t('人工新增') : t('未找到原文'), x.added ? 'blue' : 'red'),
            btn('×', () => act('me', 'meeting.editMinutes', { action: { id: x.id, remove: true } }), { sm: true }),
          ] : [x.task, x.type, x.owner, x.due, x.segId ? h('span', { class: 'gxp-cite', title: x.quote }, x.segId) : '—', ''])),
          review ? h('div', { class: 'gxp-row' }, [btn(t('+ 行动项'), () => act('me', 'meeting.editMinutes', { action: { id: '', task: t('新行动项'), type: '跟进事项' } }), { sm: true }), btn(t('重新生成'), () => act('mg', 'meeting.generate', {}), { sm: true, busy: 'mg' }), h('span', { style: 'flex:1' }), btn(t('主持人签署定稿'), () => { s.dlg = { kind: 'finalize', name: '', pin: '', reason: '' }; }, { pri: true })]) : null,
          mi.risks?.length ? h('div', { class: 'gxp-warn' }, t('未决事项：{p0}', { p0: mi.risks.join('；') })) : null,
        ]);
      }

      function tasksCard(v, host) {
        return card(t('行动项跟进'), [
          table([t('行动项'), t('类型'), t('负责人'), t('期限'), t('状态'), t('进度 / 情况'), t('操作')], v.tasks.map((x) => {
            const mine = x.owner === me();
            const can = mine || host;
            const last = x.progress[x.progress.length - 1];
            const overdue = !['已完成', '已取消'].includes(x.status) && x.due && x.due < v.today;
            const ops = [];
            if (v.status === 'finalized' && can) {
              if (x.status === '待接收') ops.push(btn(t('接收'), () => act(`tk${x.id}`, 'meeting.task', { taskId: x.id, op: 'accept' }), { sm: true, pri: true }));
              if (x.status === '进行中') ops.push(btn(t('更新进度'), () => { s.dlg = { kind: 'progress', taskId: x.id, pct: last ? last.pct : 30, note: '' }; }, { sm: true }), btn(t('完成'), () => { s.dlg = { kind: 'complete', taskId: x.id, note: '' }; }, { sm: true, pri: true }));
              if (['待接收', '进行中'].includes(x.status)) ops.push(btn(t('提异议'), () => { s.dlg = { kind: 'object', taskId: x.id, target: '期限', note: '' }; }, { sm: true, danger: true }));
              if (x.status === '异议处理中' && host) ops.push(btn(t('裁决'), () => { s.dlg = { kind: 'rule', taskId: x.id, decision: '维持', note: '', due: x.due, owner: x.owner }; }, { sm: true, pri: true }));
              if (x.status === '待有效性确认' && host) ops.push(btn(t('有效性确认'), () => { s.dlg = { kind: 'verify', taskId: x.id, result: '有效', note: '' }; }, { sm: true, pri: true }));
            }
            return [
              x.task,
              x.type,
              `${x.owner}${x.dept ? `（${x.dept}）` : ''}`,
              h('span', null, [x.due, overdue ? badge(t('逾期'), 'red') : null]),
              badge(x.status, TK_TONE[x.status]),
              h('div', { class: 'gxp-note' }, [last ? `${last.pct}% · ${last.note}` : '', x.completion ? h('div', null, t('完成：{p0}', { p0: x.completion.note })) : null, x.objection ? h('div', null, t('异议（{p0}）：{p1}{p2}', { p0: x.objection.target, p1: x.objection.reason, p2: x.objection.ruling ? ` → ${x.objection.ruling.decision}：${x.objection.ruling.note}` : '' })) : null, x.effectiveness ? h('div', null, t('有效性：{p0}（{p1}）', { p0: x.effectiveness.result, p1: x.effectiveness.note })) : null]),
              h('div', { class: 'gxp-row', style: 'margin:0' }, ops),
            ];
          })),
          v.status === 'finalized' && host ? h('div', { class: 'gxp-row' }, [btn(t('归档（行动项须全部关闭）'), () => act('mar', 'meeting.archive', {}, { ok: t('已闭环归档') }), { busy: 'mar', disabled: v.tasks.some((x) => !['已完成', '已取消'].includes(x.status)) })]) : null,
          h('p', { class: 'gxp-note' }, t('纠正 / 预防措施完成后须由主持人（或 QA）确认有效性才能关闭；负责人不在场时主持人可代为操作，审计里记为代办。')),
        ]);
      }

      function dialog(v) {
        const d = s.dlg;
        if (!d) return null;
        const close = () => { s.dlg = null; };
        const go = async (action, payload, ok) => { if (await act('dlg', action, payload, { ok })) close(); };
        if (d.kind === 'confirm') {
          const segs = v.segments.filter((x) => x.speaker === d.speaker);
          const self = d.speaker === me();
          return modal(t('确认 {p0} 的发言', { p0: d.speaker }), [
            h('p', { class: 'gxp-note' }, self ? t('请核对你的发言，有误可直接修改（改动留痕）。') : t('你是主持人，正在代 {p0} 确认，须写明理由。', { p0: d.speaker })),
            h('div', { style: 'max-height:300px;overflow:auto' }, segs.map((x) => h('textarea', { class: 'gxp-in', rows: 2, style: 'margin:4px 0', value: s.edits[x.id] ?? x.text, onInput: (e) => { s.edits[x.id] = e.target.value; } }))),
            self ? null : field(t('代为确认理由'), input(d, 'note', { ph: t('如：本人已口头确认') }), { req: true }),
          ], [btn(t('取消'), close), btn(t('确认'), () => go('meeting.confirm', { speaker: d.speaker, note: d.note, edits: segs.map((x) => ({ segId: x.id, text: s.edits[x.id] ?? x.text })) }, t('已确认')), { pri: true, busy: 'dlg' })], close);
        }
        if (d.kind === 'finalize')
          return modal(t('主持人签署定稿'), [
            h('p', { class: 'gxp-note' }, t('定稿后生成「会议纪要」受控记录（已批准），行动项派发给负责人。请再次输入姓名{p0}。', { p0: store.meta.settings.hasPin ? t('与签署口令') : '' })),
            h('div', { class: 'gxp-grid' }, [field(t('姓名'), input(d, 'name'), { req: true }), store.meta.settings.hasPin ? field(t('签署口令'), input(d, 'pin', { type: 'password' }), { req: true }) : null]),
            field(t('意见'), input(d, 'reason')),
          ], [btn(t('取消'), close), btn(t('签署定稿'), () => go('meeting.finalize', { sig: { name: d.name.trim(), pin: d.pin, reason: d.reason } }, t('已定稿，行动项已派发')), { pri: true, busy: 'dlg' })], close);
        const T = {
          progress: [t('更新进度'), [field(t('完成百分比'), input(d, 'pct', { type: 'number' })), field(t('进度说明'), input(d, 'note', { rows: 2 }), { req: true })], () => ({ op: 'progress', pct: d.pct, note: d.note })],
          complete: [t('完成行动项'), [field(t('完成情况与证据'), input(d, 'note', { rows: 3, ph: t('如：MPI-PD-021 已修订为第 05 版并培训') }), { req: true })], () => ({ op: 'complete', note: d.note })],
          object: [t('提出异议'), [field(t('针对'), select(d, 'target', ['内容', '期限', '负责人'])), field(t('理由'), input(d, 'note', { rows: 3 }), { req: true })], () => ({ op: 'object', target: d.target, note: d.note })],
          rule: [t('主持人裁决'), [field(t('裁决'), select(d, 'decision', ['维持', '调整', '取消'])), d.decision === '调整' ? h('div', { class: 'gxp-grid' }, [field(t('新期限'), h('input', { class: 'gxp-in', type: 'date', value: d.due, onInput: (e) => { d.due = e.target.value; } })), field(t('负责人'), select(d, 'owner', v.attendees.map((a) => a.name)))]) : null, field(t('理由'), input(d, 'note', { rows: 2 }), { req: true })], () => ({ op: 'rule', decision: d.decision, note: d.note, due: d.due, owner: d.owner })],
          verify: [t('有效性确认'), [field(t('结论'), select(d, 'result', ['有效', '无效'])), field(t('依据'), input(d, 'note', { rows: 2, ph: t('如：后续 3 批颗粒水分均合格') }), { req: true })], () => ({ op: 'verify', result: d.result, note: d.note })],
        }[d.kind];
        return modal(T[0], T[1], [btn(t('取消'), close), btn(t('提交'), () => go('meeting.task', { taskId: d.taskId, ...T[2]() }, t('已更新')), { pri: true, busy: 'dlg' })], close);
      }

      // ── 行动项总览 ──
      function tasksTab() {
        const d = fu.value;
        if (!d) return [];
        const rows = d.rows.filter((x) => !s.filter || x.status === s.filter || (s.filter === '逾期' && x.overdue) || (s.filter === '7 天内到期' && x.dueSoon));
        return [
          h('div', { class: 'gxp-counts', style: 'margin-top:12px;max-width:720px' }, [['未关闭', d.counts.open, 'brand'], ['逾期', d.counts.overdue, 'bad'], ['7 天内到期', d.counts.dueSoon, 'warn'], ['已完成', d.counts.done, 'ok']].map(([l, n, tone]) => h('div', { class: ['gxp-count', n ? tone : 'zero'], onClick: () => { s.filter = l === '未关闭' || l === '已完成' ? (l === '已完成' ? '已完成' : '') : l; } }, [h('strong', null, String(n)), h('small', null, t(l))]))),
          card(t('行动项跟进汇总（{p0}）', { p0: d.today }), [
            h('div', { class: 'gxp-row' }, [select(s, 'filter', ['', '逾期', '7 天内到期', ...(meta.value?.taskStatus || [])].map((x) => ({ value: x, label: x || t('全部') })))]),
            table([t('会议'), t('行动项'), t('类型'), t('负责人'), t('期限'), t('状态'), t('进度')], rows.map((x) => [x.meeting, x.task, x.type, x.owner, h('span', null, [x.due, x.overdue ? badge(t('逾期'), 'red') : x.dueSoon ? badge(t('将到期'), 'amber') : null]), badge(x.status, TK_TONE[x.status]), `${x.lastPct}%`]), { onRow: (i) => openMeeting(rows[i].meetingId), empty: t('暂无行动项') }),
          ]),
        ];
      }

      return () =>
        h('div', null, [
          ...head(t('质量会议'), t('偏差调查、变更评审、质量回顾、管理评审等会议：会议 → 记录转写 → 发言确认 → 纪要终审 → 行动项跟进 → 闭环归档，全程留痕。')),
          tabs(s, 'tab', [['todo', t('待我处理{p0}', { p0: todos.value.length ? ` · ${todos.value.length}` : '' })], ['meetings', t('会议')], ['tasks', t('行动项')]]),
          ...(s.tab === 'todo' ? todoTab() : s.tab === 'meetings' ? listTab() : tasksTab()),
        ]);
    },
  });
}

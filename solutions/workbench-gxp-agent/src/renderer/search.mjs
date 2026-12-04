/**
 * 工作台顶部的「搜索 / 说需求」框：打字搜功能、受控记录、知识库文件、智能体，或直接写需求（如「把说明书和印刷样稿对一下」），
 * 回车直达对应页面与页签。纯本地关键词匹配，不调模型、不发数据；都对不上时给「去知识库提问」。
 * 跳转走 app.jump({ nav, tab, ... })，各页面 setup 时用 app.initView(nav) 取一次。
 */
export function searchBox(app) {
  const { sdk, store, t, call, openRecord } = app;
  const { defineComponent, h, reactive, ref, onMounted, onUnmounted, nextTick } = sdk.vue;

  // [页面, 页签, 名称（页面 › 页签）, 说明, 关键词]
  const DEST = [
    ['overview', null, '总览与需求追溯', '待办、各模块数据、URS 需求追溯', '总览 首页 仪表盘 需求追溯 URS 追溯 待办'],
    ['records', null, '受控记录', '查看、提交审核、签署批准、退回、升版、导出', '受控记录 记录 审批 批准 签署 签字 待审核 退回 作废 升版 草稿 导出 word 历史版本'],
    ['kb', 'files', '知识库 › 文件', '上传、维护公司受控文件与参考资料', '知识库 上传 入库 文件管理 资料 受控文件 历史文件 sop 规程'],
    ['kb', 'ask', '知识库 › 溯源问答', '按公司文件回答问题，答案带出处', '问答 提问 问一下 查询 查找 检索 出处 依据 怎么规定 是多少 哪个文件 规定'],
    ['kb', 'sync', '知识库 › 对接与同步', '从 DMS / 文件夹同步文件', '同步 导入 文件夹 dms 对接知识库'],
    ['kb', 'check', '知识库 › 文件信息核对', '文件编号、版本号、名称是否一致', '文件信息核对 文件编号 版本号 编号 版本 不一致 文件清单 台账'],
    ['agents', 'draft', '文档智能体 › 起草', '选智能体，按资料生成文件草稿', '起草 写 编写 撰写 生成 草拟 新建文件 做一份 写一份 sop 方案 报告 规程 智能体'],
    ['agents', 'template', '文档智能体 › 模板', '上传公司现行模板，受控版本管理', '模板 公司模板 word模板 docx 格式 页眉 logo'],
    ['agents', 'custom', '文档智能体 › 自建智能体', '不写代码定义自己的智能体', '自建 自定义 新建智能体 创建智能体 自己的智能体'],
    ['agents', 'skill', '文档智能体 › App 技能', '把智能体发布成 App 技能', '技能 skill skills 发布 app技能'],
    ['translate', 'translate', '翻译与英文库 › 翻译', '中译英，套用专用英文库，导出双语 Word', '翻译 译成英文 中译英 英文版 英文 双语 translate'],
    ['translate', 'check', '翻译与英文库 › 译文核查', '已有双语文件的术语与一致性检查', '译文核查 核查译文 检查英文 英文校对 双语核查 译文 校对翻译'],
    ['translate', 'terms', '翻译与英文库 › 专用英文库', '术语库与翻译记忆', '术语 术语库 英文库 词汇 词库 专有名词 职务 译法'],
    ['regs', 'lib', '法规与标准 › 法规库', '法规原文与条款', '法规 法规库 条款 gmp nmpa fda ema ich 药典 指南 附录 原文'],
    ['regs', 'gap', '法规与标准 › 条款审核 / 差距分析', '对照法规或内部标准找差距、出整改方案', '差距分析 差距 条款审核 合规 符合性 对照法规 整改 缺什么 是否符合'],
    ['regs', 'crit', '法规与标准 › 可接受标准合集', '确认 / 验证项目的可接受标准', '可接受标准 标准合集 接受标准 确认项目 验证项目 iq oq pq'],
    ['check', 'flow', '审核校对 › 一键审核工作流', '按法规与内部标准一键审核文件', '一键审核 审核文件 审文件 审核工作流 文件审核 帮我审'],
    ['check', 'proof', '审核校对 › 包材校稿', '批准稿与印刷样稿逐字比对', '包材 校稿 说明书 标签 印刷 样稿 打样 对比 比对 包装 文字差异'],
    ['check', 'param', '审核校对 › 参数联动校对', '工艺规程与批记录等关键参数是否一致', '参数 关键参数 工艺参数 联动 参数一致 工艺规程 质量标准 参数校对'],
    ['check', 'anomaly', '审核校对 › 异常审核', '批生产记录的计算、逻辑、漏填', '异常审核 批记录 批生产记录 bpr 审核记录 计算错误 漏填 物料平衡 记录审核'],
    ['data', 'trend', '数据分析 › 趋势分析', '控制限、Nelson 规则、Cpk', '趋势 趋势分析 控制图 控制限 cpk 年度回顾 apr pqr 质量回顾 nelson'],
    ['data', 'map', '数据分析 › 库房验证统计', '温度分布测点统计', '库房验证 温度分布 温湿度 测点 冷库 阴凉库 验证统计 mapping 冷链'],
    ['data', 'factor', '数据分析 › 异常因素分析', '哪些因素与异常最相关', '异常因素 根因 原因分析 相关性 影响因素 偏差原因 为什么 溶出度'],
    ['data', 'form', '数据分析 › 表单总结', '表格数据汇总成文字', '表单总结 表格总结 汇总 统计表 表单'],
    ['minutes', 'todo', '质量会议 › 待我处理', '需要我确认的发言与行动项', '待我处理 我的待办 待确认 我的任务'],
    ['minutes', 'meetings', '质量会议 › 会议', '转写、发言确认、生成纪要、签署定稿', '会议 纪要 会议纪要 开会 录音 转写 发言 偏差调查会 质量会议'],
    ['minutes', 'tasks', '质量会议 › 行动项', '行动项跟进、CAPA 有效性确认', '行动项 capa 纠正措施 预防措施 跟进 逾期 整改项'],
    ['connect', 'conn', '系统对接 › 连接器', 'DMS / TMS / QMS / LIMS / MES / 数采', '系统对接 对接 连接器 接口 lims mes qms dms tms 数采 推送 拉取 网页系统'],
    ['connect', 'ds', '系统对接 › 数据集', '保存的数据表', '数据集 数据表 dataset'],
    ['audit', null, '审计追踪', '谁在何时做了什么，哈希链完整性校验', '审计 审计追踪 日志 操作记录 留痕 哈希 完整性 谁改的 audit trail'],
    ['trial', 'plan', '试用与反馈 › 试用计划与指标', '试用计划与效果指标', '试用 试用计划 指标 效果 验收'],
    ['trial', 'fb', '试用与反馈 › 反馈汇总', '各部门反馈', '反馈 意见 建议 问题汇总'],
    ['platform', null, '平台与设置', '操作人、签署口令、部门、幻觉管控、模型', '设置 平台 操作人 姓名 口令 签署口令 密码 部门 权限 管理员 幻觉 严格模式 模型 脱敏 公司名称'],
  ].map(([nav, tab, label, desc, kw]) => ({ type: 'page', nav, tab, label, desc, kws: kw.toLowerCase().split(/\s+/).filter(Boolean) }));

  const norm = (s) => String(s || '').toLowerCase().replace(/\s+/g, '');

  /** 功能：需求里出现关键词（长词分高），或正在打的字是名称 / 关键词的开头部分 */
  function scorePage(d, q) {
    let sc = 0;
    for (const k of d.kws) {
      const kk = norm(k);
      if (q.includes(kk)) sc += 2 + kk.length * 2;
      else if (q.length >= 1 && kk.includes(q)) sc += 1 + q.length;
    }
    if (norm(d.label).includes(q)) sc += 4 + q.length * 2;
    return sc;
  }

  return defineComponent({
    name: 'GxpSearch',
    setup() {
      const s = reactive({ q: '', open: false, cur: 0, records: [], recTick: -1 });
      const inp = ref(null);
      const loadRecords = async () => {
        if (s.recTick === store.tick) return;
        s.recTick = store.tick;
        s.records = ((await call('records.list', {}).catch(() => [])) || []).map((r) => ({ id: r.id, title: r.title, status: r.statusLabel || r.status, version: r.version }));
      };

      function results() {
        const q = norm(s.q);
        if (!q) return DEST.filter((d) => ['agents', 'check', 'translate', 'kb'].includes(d.nav) && ['draft', 'proof', 'translate', 'ask', 'anomaly'].includes(d.tab)).map((d) => ({ ...d, sc: 0 }));
        const out = [];
        for (const d of DEST) {
          const sc = scorePage(d, q);
          if (sc > 0) out.push({ ...d, sc });
        }
        for (const a of store.agents || []) {
          const n = norm(a.name);
          if (!n) continue;
          const hit = n.includes(q) ? 10 + q.length * 2 : q.includes(n) ? 12 + n.length * 2 : 0;
          if (hit) out.push({ type: 'agent', nav: 'agents', tab: 'draft', agentId: a.id, label: t('起草：{p0}', { p0: a.name }), desc: a.group || t('文档智能体'), sc: hit });
        }
        if (q.length >= 2) {
          for (const r of s.records) if (norm(r.title).includes(q)) out.push({ type: 'record', id: r.id, label: r.title, desc: t('受控记录 · V{p0} · {p1}', { p0: r.version, p1: r.status }), sc: 6 + q.length });
          for (const d of store.kbDocs || []) {
            const title = d.title || d.fileName || '';
            if (norm(title).includes(q) || (d.number && norm(d.number).includes(q))) out.push({ type: 'doc', nav: 'kb', tab: 'files', q: d.number || title, label: title, desc: t('知识库文件{p0}', { p0: d.number ? ` · ${d.number}` : '' }), sc: 5 + q.length });
          }
        }
        out.sort((a, b) => b.sc - a.sc);
        const top = out.slice(0, 8);
        // 写的是问题 / 需求而不是功能名：总给一条「去知识库提问」兜底
        if (q.length >= 2) top.push({ type: 'ask', nav: 'kb', tab: 'ask', ask: s.q.trim(), label: t('在知识库里提问：「{p0}」', { p0: s.q.trim().slice(0, 40) }), desc: t('按公司文件回答，答案带出处'), sc: 0 });
        return top;
      }

      function go(item) {
        if (!item) return;
        s.open = false;
        s.q = '';
        inp.value?.blur();
        if (item.type === 'record') return openRecord(item.id);
        app.jump({ nav: item.nav, tab: item.tab || undefined, agentId: item.agentId, ask: item.ask, q: item.q });
      }

      const onKey = (e) => {
        const list = results();
        if (e.key === 'ArrowDown') { s.open = true; s.cur = Math.min(list.length - 1, s.cur + 1); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { s.cur = Math.max(0, s.cur - 1); e.preventDefault(); }
        else if (e.key === 'Enter' && !e.isComposing) { go(list[s.cur] || list[0]); e.preventDefault(); }
        else if (e.key === 'Escape') { s.open = false; inp.value?.blur(); }
      };
      // ⌘K / Ctrl+K 聚焦
      const hot = (e) => {
        if ((e.metaKey || e.ctrlKey) && !e.shiftKey && !e.altKey && e.key.toLowerCase() === 'k' && document.querySelector('.gxp-root')) {
          e.preventDefault();
          inp.value?.focus();
        }
      };
      onMounted(() => window.addEventListener('keydown', hot));
      onUnmounted(() => window.removeEventListener('keydown', hot));

      const ICON = { page: 'ri-arrow-right-up-line', agent: 'ri-robot-2-line', record: 'ri-file-shield-2-line', doc: 'ri-book-2-line', ask: 'ri-question-answer-line' };
      const TAG = { page: '功能', agent: '智能体', record: '记录', doc: '文件', ask: '提问' };
      return () => {
        const list = s.open ? results() : [];
        if (s.cur >= list.length) s.cur = 0;
        return h('div', { class: 'gxp-cmd' }, [
          h('div', { class: 'gxp-cmd-box' }, [
            h('i', { class: 'ri-search-line' }),
            h('input', {
              ref: inp,
              value: s.q,
              placeholder: t('搜索功能、记录、文件，或直接写需求（如：把说明书和印刷样稿对一下），回车直达'),
              onInput: (e) => { s.q = e.target.value; s.open = true; s.cur = 0; },
              onFocus: () => { s.open = true; void loadRecords(); },
              onBlur: () => setTimeout(() => { s.open = false; }, 150),
              onKeydown: onKey,
            }),
            h('kbd', null, /Mac/i.test(navigator.platform || '') ? '⌘K' : 'Ctrl K'),
          ]),
          list.length
            ? h('div', { class: 'gxp-cmd-list', role: 'listbox' }, [
                s.q.trim() ? null : h('div', { class: 'gxp-cmd-hint' }, t('常用')),
                ...list.map((x, i) =>
                  h('div', { class: ['gxp-cmd-item', i === s.cur && 'cur'], role: 'option', onMousedown: (e) => { e.preventDefault(); go(x); }, onMouseenter: () => { s.cur = i; } }, [
                    h('i', { class: ICON[x.type] }),
                    h('div', { class: 'tx' }, [h('b', null, x.type === 'page' ? t(x.label) : x.label), x.desc ? h('span', null, x.type === 'page' ? t(x.desc) : x.desc) : null]),
                    h('em', null, t(TAG[x.type])),
                  ]),
                ),
              ])
            : null,
        ]);
      };
    },
  });
}

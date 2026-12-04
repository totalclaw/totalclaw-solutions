/**
 * 接入 qiye-app 底层能力（宿主模块 + qiye_api 本机服务）。
 * host: 模块只在 index.cjs 里 require，再把拿到的模块传进来（与其它 hostApi 2 方案一致）。
 *
 * qiye_api（经宿主 workbenchClient 可信桥，Renderer 不接触端口与 bearer）：
 *   /v1/data_masking/mask|restore        发给模型前脱敏、回来后还原（URS-F-31 保密）
 *   /v1/compliance/review/submit|decide|list、/v1/compliance/audit/export
 *                                        受控记录的提交 / 批准同步进 App 合规复核队列与合规审计（F-30）
 *   /v1/doc/ocr、/v1/doc/tables          扫描件批记录 / 包材 OCR 与表格抽取（F-10、F-23）
 *   /v1/cap/transcription/transcribe     会议录音转写（F-34）
 *   /v1/workflows/dynamic/run            多智能体并行复核草稿（法规 / 数据 / 格式三路 + 汇总）
 *   /v1/skills/index/user、/v1/workbuddy/skill-custom
 *                                        列出 App 技能；把 GxP 智能体发布为 App 技能，在对话里 /skill 调用（F-32）
 * 宿主模块：
 *   knowledgeBase/service                从 App 知识库导入文件（F-27）
 *   audit                                关键动作同步写一份到 App 治理审计日志（F-30）
 *   localAsr                             本机 Whisper 转写（不出本机，F-34 / F-31）
 * 任何一项不可用都不影响本方案的本地功能：返回 { available:false, reason }，界面如实提示。
 */
const TENANT = 'gxp-agent';

function createHostApi({ deps, workbenchApi, knowledge, hostAudit, log }) {
  const status = { qiye: null, reason: '' };

  /** 拿 qiye_api 客户端；没登录 / 子进程没就绪时返回 null 并记原因 */
  function client(capability = 'GxP 智能体平台') {
    if (!deps || !workbenchApi) {
      status.reason = '宿主未提供 qiye_api 可信桥';
      return null;
    }
    try {
      const c = workbenchApi.workbenchClient(deps, capability);
      status.qiye = true;
      status.reason = '';
      return c;
    } catch (e) {
      status.qiye = false;
      status.reason = e.message || String(e);
      return null;
    }
  }
  const need = (cap) => {
    const c = client(cap);
    if (!c) throw new Error(`App 底层服务不可用：${status.reason}`);
    return c;
  };

  // ── 脱敏 ──
  async function mask(text) {
    const c = client('GxP 数据脱敏');
    if (!c) return null;
    const r = await c.post('/v1/data_masking/mask', { text }, 30_000);
    if (!r || r.ok === false || typeof r.masked_text !== 'string' && typeof r.maskedText !== 'string') return null;
    return { sessionId: r.session_id || r.sessionId, text: r.masked_text ?? r.maskedText, stats: r.stats || null };
  }
  async function restore(sessionId, text) {
    const c = need('GxP 数据脱敏');
    const r = await c.post('/v1/data_masking/restore', { session_id: sessionId, text }, 30_000);
    return r.restored_text ?? r.restoredText ?? text;
  }

  // ── 合规复核与审计 ──
  async function reviewSubmit({ recordId, title, kind, version, maker, summary, contentHash }) {
    const c = client('GxP 合规复核');
    if (!c) return null;
    const r = await c.post('/v1/compliance/review/submit', { tenant_id: TENANT, action_type: `gxp.${kind}.approve`, maker, amount: 0, summary: `${title} V${version}：${summary || '提交审核'}`.slice(0, 500), payload: { recordId, kind, version, contentHash } }, 20_000);
    return r?.item || null;
  }
  async function reviewDecide({ itemId, checker, approve, reason }) {
    const c = client('GxP 合规复核');
    if (!c || !itemId) return null;
    const r = await c.post('/v1/compliance/review/decide', { tenant_id: TENANT, item_id: itemId, checker, approve, reason: reason || '' }, 20_000);
    return r?.item || null;
  }
  async function reviewList(statusFilter) {
    const c = need('GxP 合规复核');
    const q = new URLSearchParams({ tenant_id: TENANT });
    if (statusFilter) q.set('status', statusFilter);
    return c.get(`/v1/compliance/review/list?${q.toString()}`);
  }
  async function complianceStatus() {
    const c = client('GxP 合规');
    if (!c) return { available: false, reason: status.reason };
    const [comp, maskSt] = await Promise.all([c.get('/v1/compliance/status').catch((e) => ({ error: e.message })), c.get('/v1/data_masking/status').catch((e) => ({ error: e.message }))]);
    return { available: true, compliance: comp, masking: maskSt };
  }
  async function complianceAuditExport() {
    const c = need('GxP 合规审计');
    return c.get(`/v1/compliance/audit/export?tenant_id=${TENANT}`);
  }

  /** 同步写 App 治理审计（logs/audit.jsonl）；失败不影响业务 */
  function mirrorAudit(e) {
    if (!hostAudit || typeof hostAudit.audit !== 'function') return;
    try {
      hostAudit.audit({ actor: e.user || 'unknown', action: `gxp.${e.action}`, result: 'ok', subject: e.object ? `${e.object.type}:${e.object.id} ${e.object.title || ''}`.slice(0, 500) : undefined, reason: e.reason || undefined, source: 'workbench-gxp-agent' });
    } catch (err) {
      log && log(`App 审计同步失败：${err.message}`);
    }
  }

  // ── 文档 OCR / 表格 ──
  async function ocrPdf(filePath) {
    const c = need('GxP 扫描件识别');
    const r = await c.post('/v1/doc/ocr', { file_path: filePath, lang: ['chi_sim', 'eng'] }, 600_000);
    if (!r || r.ok === false) throw new Error(r?.error?.message || r?.error || 'OCR 失败');
    return (r.pages || []).filter((p) => p.ok !== false).map((p) => ({ page: p.page, text: p.text || '' }));
  }
  async function pdfTables(filePath) {
    const c = need('GxP 表格识别');
    return c.post('/v1/doc/tables', { file_path: filePath, allow_ocr: true }, 600_000);
  }

  // ── 语音转写 ──
  async function transcribe(filePath) {
    const c = need('GxP 会议转写');
    const r = await c.post('/v1/cap/transcription/transcribe', { file_path: filePath }, 1_800_000);
    if (!r || !r.ok) throw new Error(r?.error || '转写失败（请在 App 设置里配置语音识别服务）');
    return String(r.transcript || r.text || '');
  }

  // ── 多智能体复核（动态工作流） ──
  async function multiAgentReview({ title, text, regsText, signal }) {
    const c = need('GxP 多智能体复核');
    const doc = JSON.stringify(text.slice(0, 40000));
    const regs = JSON.stringify((regsText || '').slice(0, 12000));
    const ast = {
      type: 'program',
      body: [
        { type: 'phase', name: '三路并行复核' },
        {
          type: 'parallel',
          bind: 'reviews',
          branches: [
            { type: 'agent', goal: `你是 GMP 法规符合性审核员。只依据以下法规条款（可能为空）审核文件草稿《${title}》，列出不符合或遗漏之处，每条注明条款编号；没有依据不要下结论。法规：${regs}\n草稿：${doc}` },
            { type: 'agent', goal: `你是数据与一致性审核员。审核文件草稿《${title}》中的参数、限度、数字、编号、日期是否前后一致、是否有“【待确认】”未处理、是否有计算错误。只依据草稿内容。草稿：${doc}` },
            { type: 'agent', goal: `你是文件管理员。审核文件草稿《${title}》的结构、术语、可操作性与 GMP 书面语规范，指出含糊表述（如“适量”“及时”）并给出改写建议。草稿：${doc}` },
          ],
        },
        { type: 'phase', name: '汇总' },
        { type: 'reduce', from: 'reviews', kind: 'synthesize', bind: 'merged' },
        { type: 'agent', bind: 'final', goal: '你是 QA 负责人。把 {{merged}} 整理成 Markdown 审核意见：按“必须修改 / 建议修改 / 待确认”三类列出，每条一行，注明依据。明确这只是辅助审核意见，批准须由授权人员作出。' },
      ],
    };
    return c.post('/v1/workflows/dynamic/run', { ast, input: { title }, options: { guardrails: { maxAgents: 5, maxConcurrency: 3, tokenCeiling: 120_000 } } }, 1_800_000, undefined, signal);
  }

  // ── 技能 ──
  async function listSkills() {
    const c = need('GxP 技能');
    return c.get('/v1/skills/index/user');
  }
  async function publishSkill({ name, content }) {
    const c = need('GxP 技能');
    return c.post('/v1/workbuddy/skill-custom', { name, content, category: 'GxP' }, 60_000);
  }

  // ── App 知识库 ──
  function appKnowledgeDocs() {
    if (!knowledge || typeof knowledge.knowledgeOverview !== 'function') return { available: false, reason: '宿主未提供知识库模块', documents: [] };
    try {
      const o = knowledge.knowledgeOverview();
      return { available: true, documents: (o.documents || []).filter((d) => !d.missing).map((d) => ({ id: d.id, name: d.name, path: d.path, ext: d.ext, size: d.size, addedAt: d.addedAt })) };
    } catch (e) {
      return { available: false, reason: e.message, documents: [] };
    }
  }

  function info() {
    client();
    return { qiye: status.qiye === true, reason: status.reason, appKnowledge: !!(knowledge && knowledge.knowledgeOverview), appAudit: !!(hostAudit && hostAudit.audit) };
  }

  return { client, mask, restore, reviewSubmit, reviewDecide, reviewList, complianceStatus, complianceAuditExport, mirrorAudit, ocrPdf, pdfTables, transcribe, multiAgentReview, listSkills, publishSkill, appKnowledgeDocs, info, TENANT };
}

/** 把一个 GxP 智能体写成 App 技能（SKILL.md 正文），在 App 对话里按同样章节与规则起草 */
function agentToSkill(agent) {
  const inputs = agent.inputs.map((i) => `- ${i.label}${i.required ? '（必填）' : ''}${i.hint ? `：${i.hint}` : ''}`).join('\n');
  const secs = (agent.sections || []).map((s) => `- ${s.title}${s.kind === 'table' ? `（表格：${(s.columns || []).join(' / ')}）` : ''}${s.guide ? `：${s.guide}` : ''}`).join('\n');
  return `---
name: gxp-${agent.id}
description: ${agent.name}（GxP AI 智能体平台）。${agent.description}
---

# ${agent.name}

用于制药企业 GMP 文件起草。产出一律为**草稿**，须经授权人员审核批准后才能作为受控文件使用。

## 需要用户提供
${inputs}

## 章节
${secs || '- 以用户提供的现行文件为基线，逐段给出修改建议与理由'}

## 规则
- 只写用户资料能支持的内容；参数、限度、日期、编号缺失时写“【待确认】”，不得编造。
- 引用法规时注明法规名称、版本与条款号，并摘抄原文。
${(agent.rules || []).map((r) => `- ${r}`).join('\n')}
- 正式起草、出处核对、审核批准与审计追踪请在「GxP AI 智能体平台」工作台完成。
`;
}

module.exports = { createHostApi, agentToSkill, TENANT };

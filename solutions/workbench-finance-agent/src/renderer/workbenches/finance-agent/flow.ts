/**
 * 「开始」页的本月流程：看账套里已有的数据，算出每一步做到哪了、下一步该做什么（纯函数，不依赖界面）。
 */
export type FlowKey = 'voucher' | 'tax' | 'filing' | 'statements' | 'risk';
/** todo 没开始；doing 做了一部分；attention 有问题要处理；done 完成；later 还没到时候 */
export type FlowState = 'todo' | 'doing' | 'attention' | 'done' | 'later';
export interface FlowStep { key: FlowKey; state: FlowState; code: string; n: number; total: number; period: string }

interface FlowData {
  docs: Array<{ claimId?: string; date?: string; status: string; voucherId?: string }>;
  vouchers: Array<{ period: string; status: string }>;
  taxRuns: Array<{ id: string; period: string; findings: Array<{ level: string }> }>;
  filings: Array<{ period: string; items: Array<{ status: string }> }>;
  statements: Array<{ period: string; checks: Array<{ level: string }> }>;
  risks: Array<{ createdAt: string; findings: Array<{ level: string }> }>;
}

export function quarterOf(month: string): string {
  return `${month.slice(0, 4)}-Q${Math.ceil(Number(month.slice(5, 7)) / 3)}`;
}
/** 小规模按季申报：这个月所在的季度；一般纳税人按月 */
export function taxPeriodOf(month: string, small: boolean): string {
  return small ? quarterOf(month) : month;
}
function localMonth(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthFlow(d: FlowData, month: string, small: boolean): FlowStep[] {
  const taxPeriod = taxPeriodOf(month, small);
  const step = (key: FlowKey, state: FlowState, code: string, n = 0, total = 0, period = month): FlowStep => ({ key, state, code, n, total, period });

  const docs = d.docs.filter((x) => !x.claimId && (!x.date || x.date.startsWith(month)));
  const vouchers = d.vouchers.filter((v) => v.period === month);
  const flagged = docs.filter((x) => x.status === 'flagged' && !x.voucherId).length;
  const pending = docs.filter((x) => x.status !== 'flagged' && !x.voucherId).length;
  const drafts = vouchers.filter((v) => v.status === 'draft').length;
  const voucher = !docs.length && !vouchers.length ? step('voucher', 'todo', 'empty')
    : flagged ? step('voucher', 'attention', 'flagged', flagged)
      : pending ? step('voucher', 'doing', 'pending', pending)
        : drafts ? step('voucher', 'doing', 'drafts', drafts)
          : step('voucher', 'done', 'reviewed', vouchers.length);

  // 小规模按季报：季度没结束的月份先不用算税
  const quarterEnd = Number(month.slice(5, 7)) % 3 === 0;
  const run = d.taxRuns.find((r) => r.period === taxPeriod) || d.taxRuns.find((r) => r.period === month);
  const highs = run ? run.findings.filter((f) => f.level === 'high').length : 0;
  const tax = run ? (highs ? step('tax', 'attention', 'findings', highs, 0, run.period) : step('tax', 'done', 'computed', 0, 0, run.period))
    : small && !quarterEnd ? step('tax', 'later', 'quarterly', 0, 0, taxPeriod) : step('tax', 'todo', 'empty', 0, 0, taxPeriod);

  const filing = d.filings.find((f) => f.period === taxPeriod) || d.filings.find((f) => f.period === month);
  const filed = filing ? filing.items.filter((i) => i.status === 'filed' || i.status === 'paid').length : 0;
  const filingStep = filing ? step('filing', filed === filing.items.length ? 'done' : 'doing', 'progress', filed, filing.items.length, filing.period)
    : tax.state === 'later' ? step('filing', 'later', 'quarterly', 0, 0, taxPeriod) : step('filing', 'todo', 'empty', 0, 0, taxPeriod);

  const stmts = d.statements.filter((s) => s.period === month);
  const good = stmts.some((s) => !s.checks.some((c) => c.level === 'error'));
  const statements = !stmts.length ? step('statements', 'todo', 'empty') : good ? step('statements', 'done', 'built') : step('statements', 'attention', 'unbalanced');

  const scan = d.risks.find((r) => localMonth(r.createdAt) >= month);
  const high = scan ? scan.findings.filter((f) => f.level === 'high').length : 0;
  const risk = !scan ? step('risk', 'todo', 'empty') : high ? step('risk', 'attention', 'high', high) : step('risk', 'done', 'scanned', scan.findings.length);

  return [voucher, tax, filingStep, statements, risk];
}

/** 下一步：先处理有问题的和没做完的，按流程顺序 */
export function nextStep(steps: FlowStep[]): FlowStep | null {
  return steps.find((s) => s.state !== 'done' && s.state !== 'later') || null;
}

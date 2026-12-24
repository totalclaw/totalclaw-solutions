/**
 * 账套口径（纯函数，不依赖宿主模块，可以直接用 node --test 跑）：
 *   - 序时账与本工作台凭证合并时不重复计数；
 *   - 按凭证出报表时把明细科目汇总到一级科目；
 *   - 数电票 XML 直接按标签读，不经过版式规则和模型；
 *   - 「开始」页的本月流程状态。
 */

export interface JournalLike { date: string; accountCode: string; accountName: string; debit: number; credit: number }
export interface BalanceLike {
  code: string; name: string; openingDebit: number; openingCredit: number; debit: number; credit: number; closingDebit: number; closingCredit: number;
}

const cents = (n: number): number => Math.round((Number(n) || 0) * 100);
const monthOf = (date: string | undefined): string => (/^\d{4}-\d{2}/.test(date || '') ? String(date).slice(0, 7) : '');

/** 导入的序时账覆盖了哪些月份 */
export function coveredMonths(imported: Array<{ date: string }>): Set<string> {
  return new Set(imported.map((r) => monthOf(r.date)).filter(Boolean));
}

/**
 * 合并口径：某个月已经导入了序时账，就以序时账为准，这个月的工作台凭证不再计入。
 * 正常流程是「凭证导出 → 导入正式账套 → 从账套导出序时账」，两边都算会把收入、费用翻倍。
 */
export function mergeJournal<T extends { date: string }>(imported: T[], fromVouchers: T[]): T[] {
  const months = coveredMonths(imported);
  return [...imported, ...fromVouchers.filter((r) => !months.has(monthOf(r.date)))];
}

const firstName = (name: string): string => String(name || '').split(/[-_/\\—]/)[0].trim();

/**
 * 序时账发生额 → 一级科目余额。分录可能同时落在 222101 和 22210102 上，
 * 只按明细列会被当成「上级 + 下级」丢掉一部分，报表就不平，所以先汇总到一级。
 * @param chartNameOf 科目编码 → 科目全名（标准科目表），用来认出「222101 应交增值税」属于应交税费
 */
export function rollupBalances(rows: JournalLike[], chartNameOf: (code: string) => string | undefined = () => undefined): BalanceLike[] {
  const groups = new Map<string, { code: string; names: string[]; ownName: string; debit: number; credit: number }>();
  for (const r of rows) {
    const coded = /^\d{4,}$/.test(r.accountCode || '');
    const code = coded ? r.accountCode.slice(0, 4) : '';
    const key = code || firstName(r.accountName);
    const g = groups.get(key) || { code, names: [], ownName: '', debit: 0, credit: 0 };
    if (coded && r.accountCode === code) g.ownName ||= firstName(r.accountName);
    // 「应交增值税」这种只写末级名字的：标准科目表里同编码的全名以它结尾，就用全名的一级
    const chart = coded ? chartNameOf(r.accountCode) : undefined;
    const isTail = !!chart && chart !== r.accountName && chart.endsWith(`-${r.accountName}`);
    g.names.push(isTail ? firstName(chart) : firstName(r.accountName));
    g.debit += cents(r.debit);
    g.credit += cents(r.credit);
    groups.set(key, g);
  }
  return [...groups.values()].map((g) => {
    const net = g.debit - g.credit;
    return {
      code: g.code, name: g.ownName || g.names[0], openingDebit: 0, openingCredit: 0, debit: g.debit / 100, credit: g.credit / 100,
      closingDebit: net > 0 ? net / 100 : 0, closingCredit: net < 0 ? -net / 100 : 0,
    };
  }).sort((a, b) => a.code.localeCompare(b.code));
}

// ─── 数电票 XML ──────────────────────────────────────────────────────────

const unescapeXml = (s: string): string => s
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').trim();
/** 取某个标签第一次出现的内容（允许命名空间前缀和属性） */
function tag(xml: string, name: string): string {
  const m = xml.match(new RegExp(`<(?:[\\w.-]+:)?${name}(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w.-]+:)?${name}>`));
  return m ? m[1] : '';
}
const textOf = (xml: string, name: string): string => {
  const v = tag(xml, name);
  return /</.test(v) ? '' : unescapeXml(v);
};
const numOf = (s: string): number | undefined => {
  const n = Number(String(s).replace(/[,¥￥\s]/g, ''));
  return s !== '' && Number.isFinite(n) ? n : undefined;
};
function rateOf(s: string): number | undefined {
  if (!s) return undefined;
  if (/免税|不征税/.test(s)) return 0;
  const n = numOf(s.replace('%', ''));
  if (n === undefined) return undefined;
  return /%/.test(s) || n >= 1 ? n / 100 : n;
}

export interface XmlInvoice {
  kind: 'vat_special' | 'vat_normal';
  invoiceNo?: string; date?: string;
  sellerName?: string; sellerTaxId?: string; buyerName?: string; buyerTaxId?: string;
  amount?: number; tax?: number; total?: number; taxRate?: number;
  items: Array<{ name: string; amount: number; taxRate: number; tax: number }>;
}

/** 数电票 XML（EInvoice）→ 字段；不是这个格式返回 null，走原来的识别流程 */
export function parseInvoiceXml(raw: string): XmlInvoice | null {
  const xml = String(raw || '');
  if (!/<(?:[\w.-]+:)?EInvoice[\s>]/.test(xml)) return null;
  const amount = numOf(textOf(xml, 'TotalAmWithoutTax'));
  const tax = numOf(textOf(xml, 'TotalTaxAm'));
  const total = numOf(textOf(xml, 'TotalTax-includedAmount'));
  const items = [...xml.matchAll(/<(?:[\w.-]+:)?IssuItemInformation(?:\s[^>]*)?>([\s\S]*?)<\/(?:[\w.-]+:)?IssuItemInformation>/g)].map((m) => ({
    name: textOf(m[1], 'ItemName').slice(0, 60), amount: numOf(textOf(m[1], 'Amount')) ?? 0,
    taxRate: rateOf(textOf(m[1], 'TaxRate')) ?? 0, tax: numOf(textOf(m[1], 'ComTaxAm')) ?? 0,
  }));
  const rates = [...new Set(items.map((i) => i.taxRate))];
  const date = (textOf(xml, 'IssueTime') || textOf(xml, 'RequestTime')).match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/);
  const out: XmlInvoice = {
    kind: /专用/.test(tag(xml, 'GeneralOrSpecialVAT')) ? 'vat_special' : 'vat_normal',
    invoiceNo: textOf(xml, 'InvoiceNumber') || textOf(xml, 'EIid') || undefined,
    date: date ? `${date[1]}-${date[2].padStart(2, '0')}-${date[3].padStart(2, '0')}` : undefined,
    sellerName: textOf(xml, 'SellerName') || undefined, sellerTaxId: textOf(xml, 'SellerIdNum') || undefined,
    buyerName: textOf(xml, 'BuyerName') || undefined, buyerTaxId: textOf(xml, 'BuyerIdNum') || undefined,
    amount, tax, total: total ?? (amount != null && tax != null ? Math.round((amount + tax) * 100) / 100 : undefined),
    taxRate: rates.length === 1 ? rates[0] : undefined, items,
  };
  return out.invoiceNo || out.total != null ? out : null;
}

// ─── 票据修改 ────────────────────────────────────────────────────────────

/** 只留下真的改了的字段：没动过的不能标成「手工」，否则看不出哪些是识别出来的 */
export function changedFields(before: Record<string, any>, patch: Record<string, any>, allowed: string[]): string[] {
  const norm = (v: any) => (v == null ? '' : String(v).trim());
  return Object.keys(patch || {}).filter((k) => allowed.includes(k)
    && (['amount', 'tax', 'total'].includes(k) ? cents(before[k]) !== cents(patch[k]) : norm(before[k]) !== norm(patch[k])));
}

// ─── 付款回单冲销 ─────────────────────────────────────────────────────────

/** 付款回单该冲哪个往来科目：之前收到这家的发票挂在哪（应付账款 / 其他应付款），就冲哪；没有返回空 */
export function payableCodeFor(vouchers: Array<{ lines: Array<{ accountCode: string; credit: number; aux?: string }> }>, payee: string | undefined): string {
  if (!payee) return '';
  const hits = vouchers.flatMap((v) => v.lines).filter((l) => l.credit > 0 && l.aux === payee && ['2202', '2241'].includes(l.accountCode));
  return hits.length ? hits[hits.length - 1].accountCode : '';
}

// ─── 申报记录跟着草稿走 ──────────────────────────────────────────────────

export interface FilingItemLike { tax: string; amount: number; status: string }

/**
 * 重算税额后更新待报事项：还没报的按新数字，已申报 / 已缴款的保持当时登记的数字不动。
 */
export function mergeFilingItems<T extends FilingItemLike>(current: T[], fresh: T[]): T[] {
  const settled = (i: T) => i.status === 'filed' || i.status === 'paid';
  const out = fresh.map((f) => {
    const old = current.find((c) => c.tax === f.tax);
    if (!old) return f;
    return settled(old) ? old : { ...old, amount: f.amount };
  });
  return [...out, ...current.filter((c) => settled(c) && !fresh.some((f) => f.tax === c.tax))];
}

/** 工资表没有累计数、却按第 N 个月扣除：每月 5000 会被重复扣 N 次，个税明显算少 */
export function missingYtdRows<T extends { name: string; monthIndex: number; ytdSalary: number; salary: number }>(rows: T[]): T[] {
  return rows.filter((r) => r.monthIndex > 1 && !r.ytdSalary && r.salary > 0);
}

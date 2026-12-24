// 财务智能体的账套口径与本月流程（纯函数，Node 22 直接去类型运行 .ts）
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';

const root = new URL('../solutions/workbench-finance-agent/src/', import.meta.url);
const skip = typeof stripTypeScriptTypes === 'function' ? false : '需要 Node 22.13+ 才能直接运行 TypeScript';
const load = async (rel) => import(`data:text/javascript;base64,${Buffer.from(stripTypeScriptTypes(readFileSync(new URL(rel, root), 'utf8'))).toString('base64')}`);
const L = skip ? {} : await load('main/services/financeAgent/ledgerLogic.ts');
const F = skip ? {} : await load('renderer/workbenches/finance-agent/flow.ts');

test('同一个月已有序时账：工作台凭证不重复计入，其它月份照常', { skip }, () => {
  const out = L.mergeJournal([{ date: '2026-11-03', k: 'j' }], [{ date: '2026-11-20', k: 'v' }, { date: '2026-12-01', k: 'v' }]);
  assert.deepEqual(out.map((r) => r.date), ['2026-11-03', '2026-12-01']);
});

test('上级和下级科目都有发生额：汇总到一级后借贷仍然相等', { skip }, () => {
  const rows = [
    { date: '2026-11-01', accountCode: '1122', accountName: '应收账款', debit: 53000, credit: 0 },
    { date: '2026-11-01', accountCode: '5001', accountName: '主营业务收入', debit: 0, credit: 50000 },
    { date: '2026-11-01', accountCode: '222101', accountName: '应交增值税', debit: 0, credit: 3000 },
    { date: '2026-11-02', accountCode: '22210101', accountName: '应交税费-应交增值税-进项税额', debit: 130, credit: 0 },
    { date: '2026-11-02', accountCode: '1002', accountName: '银行存款', debit: 0, credit: 130 },
  ];
  const out = L.rollupBalances(rows, (c) => ({ 222101: '应交税费-应交增值税' })[c]);
  const sum = (k) => out.reduce((s, r) => s + r[k], 0);
  assert.equal(sum('closingDebit'), sum('closingCredit'));
  const tax = out.find((r) => r.code === '2221');
  assert.equal(tax.name, '应交税费');
  assert.equal(tax.closingCredit, 2870);
});

test('数电票 XML 按标签读出号码、金额、双方', { skip }, () => {
  const xml = `<?xml version="1.0"?><EInvoice><Header><EIid>26442000000012345678</EIid><InherentLabel><GeneralOrSpecialVAT><LabelName>增值税专用发票</LabelName></GeneralOrSpecialVAT></InherentLabel></Header>
  <EInvoiceData><SellerInformation><SellerIdNum>91440300MA5TE5T01T</SellerIdNum><SellerName>甲 &amp; 乙公司</SellerName></SellerInformation><BuyerInformation><BuyerIdNum>91440300MA5TE5T02X</BuyerIdNum><BuyerName>丙公司</BuyerName></BuyerInformation>
  <BasicInformation><TotalAmWithoutTax>1000.00</TotalAmWithoutTax><TotalTaxAm>130.00</TotalTaxAm><TotalTax-includedAmount>1130.00</TotalTax-includedAmount></BasicInformation>
  <IssuItemInformation><ItemName>*办公用品*打印纸</ItemName><Amount>1000.00</Amount><TaxRate>0.13</TaxRate><ComTaxAm>130.00</ComTaxAm></IssuItemInformation></EInvoiceData>
  <TaxSupervisionInfo><InvoiceNumber>26442000000012345678</InvoiceNumber><IssueTime>2026-11-08 10:00:00</IssueTime></TaxSupervisionInfo></EInvoice>`;
  const r = L.parseInvoiceXml(xml);
  assert.equal(r.kind, 'vat_special');
  assert.deepEqual([r.invoiceNo, r.date, r.amount, r.tax, r.total, r.taxRate], ['26442000000012345678', '2026-11-08', 1000, 130, 1130, 0.13]);
  assert.equal(r.sellerName, '甲 & 乙公司');
  assert.equal(L.parseInvoiceXml('<Other><a>1</a></Other>'), null);
});

test('只有真的改过的字段才算手工修改', { skip }, () => {
  assert.deepEqual(L.changedFields({ amount: 10, date: '2026-01-01', payer: undefined }, { amount: 10.0, date: '2026-01-02', payer: '', status: 'confirmed' }, ['amount', 'date', 'payer']), ['date']);
});

test('重算税额：没报的更新，已报的不动', { skip }, () => {
  const out = L.mergeFilingItems([{ tax: 'vat', amount: 1, status: 'filed' }, { tax: 'iit', amount: 1, status: 'pending' }], [{ tax: 'vat', amount: 9, status: 'pending' }, { tax: 'iit', amount: 9, status: 'pending' }, { tax: 'cit', amount: 5, status: 'pending' }]);
  assert.deepEqual(out.map((i) => i.amount), [1, 9, 5]);
});

test('付款回单冲销发票当时挂的往来科目', { skip }, () => {
  const v = [{ lines: [{ accountCode: '5602', credit: 0 }, { accountCode: '2241', credit: 1130, aux: '甲公司' }] }];
  assert.equal(L.payableCodeFor(v, '甲公司'), '2241');
  assert.equal(L.payableCodeFor(v, '乙公司'), '');
});

const empty = () => ({ docs: [], vouchers: [], taxRuns: [], filings: [], statements: [], risks: [] });
test('本月流程：从空账套到全部做完', { skip }, () => {
  const d = empty();
  assert.equal(F.nextStep(F.monthFlow(d, '2026-11', false)).key, 'voucher');
  d.docs.push({ date: '2026-11-02', status: 'confirmed', voucherId: 'v1' });
  d.vouchers.push({ period: '2026-11', status: 'reviewed' });
  assert.equal(F.nextStep(F.monthFlow(d, '2026-11', false)).key, 'tax');
  d.taxRuns.push({ id: 't', period: '2026-11', findings: [] });
  d.filings.push({ period: '2026-11', items: [{ status: 'paid' }, { status: 'pending' }] });
  assert.deepEqual(F.monthFlow(d, '2026-11', false)[2], { key: 'filing', state: 'doing', code: 'progress', n: 1, total: 2, period: '2026-11' });
});

test('小规模按季申报：季度没结束时不催算税', { skip }, () => {
  const s = F.monthFlow(empty(), '2026-11', true);
  assert.deepEqual([s[1].state, s[2].state, s[1].period], ['later', 'later', '2026-Q4']);
  assert.equal(F.monthFlow(empty(), '2026-12', true)[1].state, 'todo');
});

import { describe, expect, it } from 'vitest';
import { transplantGlossaryTerms, transplantTerms } from './glossaryTransplant';

// 物流质控的术语表（与 2026-12-04 用户录音实测同一类）
const GL = ['漏扫率', '错分率', '签收率', '达成率', '各仓', 'B仓', 'C仓', 'D仓', '早班', '中班', '晚班'];

describe('术语移植（主转写 + 带热词的 SeACo 转写）', () => {
  it('术语表：去空格，以 率 / 量 结尾的加去掉尾字的说法，长的在前，单字不要', () => {
    expect(transplantTerms(['漏扫率', ' 中 班 ', '仓', '库存量'])).toEqual(['漏扫率', '库存量', '漏扫', '中班', '库存']);
  });

  it('实测里的四处：轻松→签收、漏水率→漏扫率、中斑→中班、个仓→各仓；其它字一个不动', () => {
    const cases: Array<[string, string, string]> = [
      ['三个百分点在它的流畅有所改善之后呢它的轻松的随之也会也跟着上升了', '三个百分点在它的油仓有所改善之后呢它的签收呢随之也会也跟着上升了', '三个百分点在它的流畅有所改善之后呢它的签收的随之也会也跟着上升了'],
      ['这是看一下那个操作的一个情况整体的漏水率是在百分之八点九八以上是真的', '这是看一下那个操作的一个情况整体的漏扫率是在千分之八点九八比上升的', '这是看一下那个操作的一个情况整体的漏扫率是在百分之八点九八以上是真的'],
      ['看一下那个身上的中斑啊这个是上次比较严重的', '这边看一下那个线上的中班啊这个是上次比较严重的', '看一下那个身上的中班啊这个是上次比较严重的'],
      ['我个仓的话嗯除了 C仓是下降', '那么各仓的话嗯除了c仓是下降', '我各仓的话嗯除了 C仓是下降'],
    ];
    for (const [main, hw, want] of cases) {
      const r = transplantGlossaryTerms(main, hw, GL);
      expect(r.text).toBe(want);
      expect(r.changes).toHaveLength(1);
    }
  });

  it('带标点的主转写照样按位置换，标点原样保留；英文字母不分大小写，换进去的是术语表的写法', () => {
    const r = transplantGlossaryTerms('那么，低仓的中斑，晚班都是上升。', '那么d仓的中班晚班都是上升', GL);
    expect(r.text).toBe('那么，D仓的中班，晚班都是上升。');
    expect(r.changes.map((c) => c.to)).toEqual(['D仓', '中班']);
  });

  it('不误移植：字数不同（对齐错位）、含数字、主转写那一截已经有这个术语、跨了标点、热词转写里没有术语', () => {
    // 「四十七岁」：热词转写把「七」那里认成了「签收」—— 字数不同，不换
    expect(transplantGlossaryTerms('都是四十七岁你看昨天', '都是四十签收岁你看昨天', GL).text).toBe('都是四十七岁你看昨天');
    // 「没签收的」已经有「签收」：不能变成「没签收」
    expect(transplantGlossaryTerms('表就是没签收的啊', '表就是没签收啊', GL).text).toBe('表就是没签收的啊');
    // 含数字的一截不动
    expect(transplantGlossaryTerms('从万分之十七下降', '从万分之中班下降', GL).text).toBe('从万分之十七下降');
    // 跨标点的一截不动
    expect(transplantGlossaryTerms('他们中，斑马线', '他们中班马线', GL).text).toBe('他们中，斑马线');
    // 无关会议：热词转写里没有术语，什么都不换
    const plain = '今天主要讨论下个月的招聘计划和预算安排';
    expect(transplantGlossaryTerms(plain, '今天主要讨论下个月的招聘计划和预算安排', GL)).toEqual({ text: plain, changes: [] });
    // 没有热词转写 / 没有术语表
    expect(transplantGlossaryTerms(plain, '', GL).text).toBe(plain);
    expect(transplantGlossaryTerms('它的轻松的随之', '它的签收的随之', []).text).toBe('它的轻松的随之');
  });
});

/**
 * 多平台内容运营工作台 · 读取诊断（主进程与渲染层共用的纯数据，不 import electron / i18n）。
 *
 * 每一次读页面（检测登录、读资料、读作品、读评论、监控）都记下「走到了哪一步、为什么停」：
 *   渲染层把打开 / 等待 / 滚动 / 补读 shadow DOM 与同源框架 / 页面自己的数据接口这些事实放进 PageCapture.meta；
 *   主进程按风控 → 登录 → 本账号页面 → 列表 → 模型 → 原文核对的顺序判断，生成一句给人看的话（ReadDiag.message），
 *   存进本机 read-diag.json、写进操作记录，并挂到这次的任务记录上。
 * 给人看的话由主进程按当时的界面语言生成，这里只放结构。
 */
import type { CreatorPlatformId } from './platforms';

export type ReadKind = 'login' | 'profile' | 'works' | 'comments' | 'monitor';
export const READ_KINDS: readonly ReadKind[] = ['login', 'profile', 'works', 'comments', 'monitor'];

/**
 * 读取停在哪一步（按先后）：
 *   capture 打开 / 读页面本身失败；page 页面空白；risk 平台拦截；login 停在登录页；own 不是本账号的页面；
 *   list 列表没加载出来 / 是空的；model 模型没认出来或调用失败；verify 原文核对没通过；done 读完。
 */
export type ReadStage = 'capture' | 'page' | 'risk' | 'login' | 'own' | 'list' | 'model' | 'verify' | 'done';

/** 页面自己的数据接口（同源 JSON，用你本人的登录会话在页面里读）一次读取的结果 */
export interface ApiCapture {
  /** 接口键（readers 认这个键解析，见 main/services/creatorHub/readers.ts） */
  key: string;
  url: string;
  status: number;
  /** 原文（最多 400KB） */
  body: string;
  error?: string;
}

/** 渲染层读页面时的过程事实（只有数字与标记，没有页面内容） */
export interface CaptureMeta {
  /** 读之前等了多久（毫秒） */
  waitedMs?: number;
  /** 页面文字稳定下来没有（连续两次长度不变） */
  stable?: boolean;
  /** 列表就绪：found = 出现了列表字样；empty = 页面写着没有作品 / 评论；missing = 等到超时也没出现；'' = 没定义 */
  ready?: 'found' | 'empty' | 'missing' | '';
  /** 命中的那个字样（列表字样或空列表字样） */
  readyMark?: string;
  /** 向下滚了几次 */
  scrolls?: number;
  /** 正文（document.body.innerText）字数 */
  bodyChars?: number;
  /** 从 shadow DOM 里补读到的字数（微前端页面，正文读不到） */
  shadowChars?: number;
  /** 从同源 iframe 里补读到的字数 */
  frameChars?: number;
  /** 跨域 iframe 个数（里面的内容读不到） */
  blockedFrames?: number;
  /** 数字分组的无障碍说明（X 的完整互动数）补读了多少字 */
  ariaChars?: number;
  /** dom = 内置浏览器；foreground = 外部 Chrome 全文；foreground-short = 外部 Chrome 只能读开头 2400 字 */
  source?: 'dom' | 'foreground' | 'foreground-short';
  /** 页面自己的数据接口：每个接口的状态（正文在 PageCapture.api 里） */
  api?: Array<{ key: string; status: number; ok: boolean; bytes: number; error?: string }>;
}

export interface ReadDiag {
  platform: CreatorPlatformId;
  kind: ReadKind;
  at: number;
  ok: boolean;
  stage: ReadStage;
  /** 机器可读的原因码（OK / LOGIN_PAGE / CHALLENGE / LIST_NOT_READY / LIST_EMPTY / VERIFY_TITLES / …） */
  code: string;
  /** 给人看的一句话（记录时按当时界面语言生成；不含作品标题、评论原文、昵称） */
  message: string;
  /** 页面地址（去掉查询串与锚点） */
  url?: string;
  /** 关键数字（字数、等待秒数、模型条数、核对通过条数…），诊断包 / 复制摘要用 */
  facts?: Record<string, string | number | boolean>;
  /** 读取自检（只看不存） */
  selftest?: boolean;
}

/** 页面地址去掉查询串与锚点（诊断里不留查询串） */
export function bareUrl(raw: string): string {
  try {
    const u = new URL(String(raw || ''));
    return `${u.origin}${u.pathname}`;
  } catch {
    return String(raw || '').split(/[?#]/)[0].slice(0, 200);
  }
}

/**
 * 汇总预览库 / 链接下载 · 主进程与界面之间的数据结构（纯类型；界面用 import type 引用，不带运行时代码）。
 */
import type { CreatorPlatformId } from '../../../../shared/creatorHub/platforms';
import type { LibraryItem } from '../../../../shared/creatorHub/types';

export type LinkDlState = 'running' | 'done' | 'partial' | 'failed';

export interface LinkDlFile {
  /** 第几项（轮播 / 图集按页面顺序，从 1 开始；视频为 1） */
  index: number;
  kind: 'video' | 'image';
  /** 目标文件（完成后就是实际保存位置；没下完时旁边有 .part） */
  path: string;
  bytes: number;
  total?: number;
  done: boolean;
  error?: string;
}

/** 一条链接下载记录（creator-hub/link-downloads.json） */
export interface LinkDlRecord {
  id: string;
  at: number;
  updatedAt: number;
  platform: CreatorPlatformId;
  /** 规整后的作品页地址 */
  url: string;
  workId: string;
  title: string;
  kind: 'video' | 'images';
  state: LinkDlState;
  files: LinkDlFile[];
  /** 图集 / 轮播的文件夹 */
  dir?: string;
  /** 封面：视频旁的 .cover.jpg（K13），或本机封面缓存 */
  cover?: string;
  bytes: number;
  error?: string;
  /** 本人作品的认定依据 */
  proof?: 'works' | 'profile' | 'nickname';
  attempts: number;
  /** 补充说明（如「轮播第 3 项是分段视频流，没有保存」） */
  notes?: string[];
}

/** 下载历史里的一行（链接下载 + 「本账号作品」列表里点的下载） */
export interface DlRow {
  /** link:<id> / works:<id> */
  id: string;
  source: 'link' | 'works';
  at: number;
  platform: CreatorPlatformId;
  title: string;
  url?: string;
  kind: 'video' | 'images';
  state: LinkDlState;
  /** 已保存好的文件（存在的） */
  files: string[];
  /** 记录里写的文件、但本机已经找不到了 */
  missing: number;
  bytes: number;
  cover?: string;
  error?: string;
  notes?: string[];
  /** 能不能「重试」（链接下载没完成 / 本账号作品下载失败且知道作品页） */
  retryable: boolean;
}

export interface LibraryListResult {
  items: LibraryItem[];
  /** 已提过文案的条目 id（文案提取功能区没接入时为空，且 transcriptsReady=false） */
  transcribed: string[];
  transcriptsReady: boolean;
  /** 关键词采集来源是否已接入 */
  collectReady: boolean;
}

export interface ParsedShare {
  /** 认出来的作品页地址（短链接已跟过跳转；跟不了就是短链接本身，打开页面后再核对） */
  url: string;
  original: string;
  platform: CreatorPlatformId | '';
  /** 能不能在这里保存 */
  supported: boolean;
  /** 不能保存 / 认不出时的原因（给人看） */
  reason?: string;
  workId?: string;
  kind?: 'video' | 'note' | 'post';
  /** 是短链接、还没跟到作品页（打开页面后核对） */
  unresolved?: boolean;
  /** 文字里还有别的地址（只处理第一个可用的） */
  others: number;
  /** 这条作品已经保存过（记录 id） */
  existing?: string;
}

export interface DlPermit {
  platform: CreatorPlatformId;
  url: string;
  contextId: string;
  browser: 'embedded';
  /** 预计是视频（等播放器出来再读） */
  expectVideo: boolean;
}

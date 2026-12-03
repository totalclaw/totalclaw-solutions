var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// apps/desktop-shell/node_modules/.cache/solutions-build/workbench-creator-hub/entry.main.ts
var entry_main_exports = {};
__export(entry_main_exports, {
  activate: () => activate,
  deactivate: () => deactivate,
  hostApi: () => hostApi,
  registerFunction: () => registerFunction
});
module.exports = __toCommonJS(entry_main_exports);

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/ipc/creatorHub.ipc.ts
var import_electron = require("electron");
var import_node_fs2 = require("node:fs");
var import_node_path3 = require("node:path");
var import_i18n3 = require("npm:@totalclaw/i18n");
var import_workbenchLlm = require("host:apps/desktop-shell/src/main/services/workbenchLlm.ts");
var import_accountScope = require("host:apps/desktop-shell/src/main/services/accountScope.ts");

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/platforms.ts
var CREATOR_PLATFORMS = [
  {
    id: "douyin",
    region: "cn",
    mark: "D",
    color: "#111827",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["douyin.com", "iesdouyin.com"],
    urls: {
      login: "https://creator.douyin.com/",
      works: "https://creator.douyin.com/creator-micro/content/manage",
      comments: "https://creator.douyin.com/creator-micro/interactive/comment",
      upload: "https://creator.douyin.com/creator-micro/content/upload",
      search: "https://www.douyin.com/search/{q}?type=video"
    },
    consolePrefix: "https://creator.douyin.com/",
    worksOnProfile: false,
    publish: "publishRun",
    monitor: { keyword: true, profile: true },
    download: "direct"
  },
  {
    id: "xiaohongshu",
    region: "cn",
    mark: "R",
    color: "#ff2442",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["xiaohongshu.com", "xhslink.com"],
    urls: {
      login: "https://creator.xiaohongshu.com/",
      works: "https://creator.xiaohongshu.com/new/note-manager",
      comments: "https://www.xiaohongshu.com/notification",
      upload: "https://creator.xiaohongshu.com/publish/publish",
      search: "https://www.xiaohongshu.com/search_result?keyword={q}"
    },
    consolePrefix: "https://creator.xiaohongshu.com/",
    worksOnProfile: false,
    publish: "publishRun",
    monitor: { keyword: true, profile: true },
    download: "direct"
  },
  {
    id: "rednote",
    region: "global",
    mark: "RN",
    color: "#e11d48",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["rednote.com"],
    urls: {
      login: "https://www.rednote.com/",
      works: "https://www.rednote.com/",
      comments: "https://www.rednote.com/notification",
      upload: "https://www.rednote.com/",
      search: "https://www.rednote.com/search_result?keyword={q}"
    },
    consolePrefix: "",
    worksOnProfile: true,
    publish: "manual",
    monitor: { keyword: true, profile: true },
    download: "direct"
  },
  {
    id: "kuaishou",
    region: "cn",
    mark: "K",
    color: "#ff5000",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["kuaishou.com", "chenzhongtech.com"],
    urls: {
      login: "https://cp.kuaishou.com/",
      works: "https://cp.kuaishou.com/article/manage/video",
      comments: "https://cp.kuaishou.com/interaction/comment",
      upload: "https://cp.kuaishou.com/article/publish/video",
      search: "https://www.kuaishou.com/search/video?searchKey={q}"
    },
    consolePrefix: "https://cp.kuaishou.com/",
    worksOnProfile: false,
    publish: "publishRun",
    monitor: { keyword: true, profile: true },
    download: "direct"
  },
  {
    id: "wxchannels",
    region: "cn",
    mark: "W",
    color: "#07c160",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["channels.weixin.qq.com"],
    urls: {
      login: "https://channels.weixin.qq.com/platform",
      works: "https://channels.weixin.qq.com/platform/post/list",
      comments: "https://channels.weixin.qq.com/platform/comment",
      upload: "https://channels.weixin.qq.com/platform/post/create",
      // 视频号没有网页版公开搜索 / 主页（只在微信里能看），第一期不做监控
      search: ""
    },
    consolePrefix: "https://channels.weixin.qq.com/platform",
    worksOnProfile: false,
    publish: "publishRun",
    monitor: { keyword: false, profile: false },
    download: "platform"
  },
  {
    id: "tiktok",
    region: "global",
    mark: "T",
    color: "#000000",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["tiktok.com"],
    urls: {
      login: "https://www.tiktok.com/tiktokstudio",
      works: "https://www.tiktok.com/tiktokstudio/content",
      comments: "https://www.tiktok.com/tiktokstudio/comment",
      upload: "https://www.tiktok.com/tiktokstudio/upload",
      search: "https://www.tiktok.com/search?q={q}"
    },
    consolePrefix: "https://www.tiktok.com/tiktokstudio",
    worksOnProfile: false,
    publish: "manual",
    monitor: { keyword: true, profile: true },
    download: "direct"
  },
  {
    id: "bilibili",
    region: "cn",
    mark: "B",
    color: "#00a1d6",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["bilibili.com", "b23.tv"],
    urls: {
      login: "https://member.bilibili.com/platform/home",
      works: "https://member.bilibili.com/platform/upload-manager/article",
      comments: "https://member.bilibili.com/platform/comment/article",
      upload: "https://member.bilibili.com/platform/upload/video/frame",
      search: "https://search.bilibili.com/all?keyword={q}"
    },
    consolePrefix: "https://member.bilibili.com/",
    worksOnProfile: false,
    publish: "manual",
    monitor: { keyword: true, profile: true },
    download: "platform"
  },
  {
    id: "instagram",
    region: "global",
    mark: "IG",
    color: "#d62976",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["instagram.com"],
    urls: {
      login: "https://www.instagram.com/",
      works: "https://www.instagram.com/",
      comments: "https://business.facebook.com/latest/inbox/all",
      upload: "https://business.facebook.com/latest/reels_composer",
      search: "https://www.instagram.com/explore/tags/{q}/"
    },
    consolePrefix: "",
    worksOnProfile: true,
    publish: "meta",
    monitor: { keyword: true, profile: true },
    download: "direct"
  },
  {
    id: "twitter",
    region: "global",
    mark: "X",
    color: "#0f1419",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["x.com", "twitter.com"],
    urls: {
      login: "https://x.com/home",
      works: "https://x.com/home",
      comments: "https://x.com/notifications/mentions",
      upload: "https://x.com/compose/post",
      search: "https://x.com/search?q={q}&f=live"
    },
    consolePrefix: "",
    worksOnProfile: true,
    publish: "manual",
    monitor: { keyword: true, profile: true },
    download: "platform"
  },
  {
    id: "facebook",
    region: "global",
    mark: "F",
    color: "#1877f2",
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: ["facebook.com", "fb.com"],
    urls: {
      login: "https://business.facebook.com/latest/home",
      works: "https://business.facebook.com/latest/posts/published_posts",
      comments: "https://business.facebook.com/latest/inbox/all",
      upload: "https://business.facebook.com/latest/composer",
      search: "https://www.facebook.com/search/posts?q={q}"
    },
    consolePrefix: "https://business.facebook.com/",
    worksOnProfile: false,
    publish: "meta",
    monitor: { keyword: true, profile: true },
    download: "platform"
  },
  {
    id: "youtube",
    region: "global",
    mark: "Y",
    color: "#ff0000",
    browser: "external",
    monitorBrowser: "embedded",
    domains: ["youtube.com", "youtu.be"],
    urls: {
      login: "https://studio.youtube.com/",
      works: "https://studio.youtube.com/",
      comments: "https://studio.youtube.com/",
      upload: "https://www.youtube.com/upload",
      search: "https://www.youtube.com/results?search_query={q}"
    },
    consolePrefix: "https://studio.youtube.com/",
    worksOnProfile: false,
    publish: "youtube",
    monitor: { keyword: true, profile: true },
    download: "platform"
  }
];
var CREATOR_PLATFORM_IDS = CREATOR_PLATFORMS.map((p) => p.id);
function isCreatorPlatformId(v) {
  return typeof v === "string" && CREATOR_PLATFORM_IDS.includes(v);
}
function urlBelongsToPlatform(def, raw) {
  let host = "";
  try {
    const u = new URL(String(raw || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    host = u.hostname.toLowerCase();
  } catch {
    return false;
  }
  return def.domains.some((d) => host === d || host.endsWith(`.${d}`));
}
function urlHasPrefix(raw, prefix) {
  if (!prefix) return false;
  try {
    const u = new URL(String(raw || "").trim());
    const p = new URL(prefix);
    if (u.origin.toLowerCase() !== p.origin.toLowerCase()) return false;
    const path = u.pathname.toLowerCase().replace(/\/+$/, "");
    const want = p.pathname.toLowerCase().replace(/\/+$/, "");
    return !want || path === want || path.startsWith(`${want}/`) || !p.pathname.endsWith("/") && path.startsWith(want);
  } catch {
    return false;
  }
}
function samePage(a, b) {
  try {
    const x = new URL(String(a || "").trim());
    const y = new URL(String(b || "").trim());
    return x.origin.toLowerCase() === y.origin.toLowerCase() && x.pathname.replace(/\/+$/, "").toLowerCase() === y.pathname.replace(/\/+$/, "").toLowerCase();
  } catch {
    return false;
  }
}
function commentsPrefix(def) {
  try {
    const u = new URL(def.urls.comments);
    return `${u.origin}${u.pathname}`;
  } catch {
    return "";
  }
}
function searchUrl(def, keyword) {
  const q = String(keyword || "").trim();
  if (!def.urls.search || !q) return "";
  return def.urls.search.replace("{q}", encodeURIComponent(q));
}
function withLocalBase(defs, base) {
  const b = String(base || "").replace(/\/+$/, "");
  return defs.map((d) => ({
    ...d,
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: [...d.domains, "127.0.0.1", "localhost"],
    consolePrefix: d.worksOnProfile ? "" : `${b}/${d.id}/works`,
    urls: {
      login: `${b}/${d.id}/home`,
      works: `${b}/${d.id}/works`,
      comments: `${b}/${d.id}/comments`,
      upload: `${b}/${d.id}/upload`,
      search: d.urls.search ? `${b}/${d.id}/search?q={q}` : ""
    }
  }));
}

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/service.ts
var import_i18n = require("npm:@totalclaw/i18n");
var import_node_path = require("node:path");

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/extract.ts
var import_node_crypto = require("node:crypto");

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/types.ts
var METRIC_KEYS = ["plays", "likes", "comments", "shares", "collects"];

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/extract.ts
var PROMPT_TEXT_LIMIT = 14e3;
var PROMPT_LINK_LIMIT = 120;
function stableId(...parts) {
  return (0, import_node_crypto.createHash)("sha1").update(parts.join("")).digest("hex").slice(0, 12);
}
function normalizeText(s) {
  return String(s || "").normalize("NFKC").replace(/[​-‏⁠﻿]/g, "").replace(/\s+/g, " ").trim();
}
function tidyText(s) {
  return String(s || "").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function compactText(s) {
  return normalizeText(s).toLowerCase().replace(/[\s·•|,，.。:：;；!！?？"'“”‘’()（）[\]【】<>《》\-—_/\\#@~`^*+=…]/g, "");
}
function appearsIn(pageCompact, snippet) {
  const c = compactText(snippet);
  if (c.length < 2) return false;
  if (c.length <= 400) return pageCompact.includes(c);
  const head = pageCompact.indexOf(c.slice(0, 80));
  if (head < 0) return false;
  const mid = c.slice(Math.floor(c.length / 2) - 40, Math.floor(c.length / 2) + 40);
  const midAt = pageCompact.indexOf(mid, head);
  if (midAt < 0) return false;
  const tailAt = pageCompact.indexOf(c.slice(-80), midAt);
  return tailAt >= 0 && tailAt - head <= c.length + 200;
}
var NUM_TOKEN = /(?<![\d.])(\d+(?:\.\d+)?)(?![\d.])\s*(万|w|亿|千|k|m)?(?![a-z])/i;
function numberToken(raw) {
  const s = normalizeText(String(raw ?? "")).replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
  const m = NUM_TOKEN.exec(s);
  return m ? { num: m[1], unit: m[2] || "" } : null;
}
function parseCount(raw) {
  if (typeof raw === "number") return Number.isFinite(raw) && raw >= 0 ? Math.round(raw) : null;
  const t = numberToken(raw);
  if (!t) return null;
  const n = Number(t.num);
  if (!Number.isFinite(n)) return null;
  const unit = t.unit.toLowerCase();
  const mul = unit === "\u4E07" || unit === "w" ? 1e4 : unit === "\u4EBF" ? 1e8 : unit === "\u5343" || unit === "k" ? 1e3 : unit === "m" ? 1e6 : 1;
  return Math.round(n * mul);
}
function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function numberAppearsIn(pageNormalized, raw) {
  const t = numberToken(raw);
  if (!t) return false;
  const latin = /^[a-z]$/i.test(t.unit);
  const unit = t.unit ? `\\s?${escapeRe(t.unit)}${latin ? "(?![a-z])" : ""}` : "(?!\\s?(?:\u4E07|\u4EBF|\u5343|[wkm](?![a-z])))";
  const re = new RegExp(`(?<![\\d.,\\-/:])(?<!\\d\\s)${escapeRe(t.num)}(?![\\d.,\\-/:])(?!\\s\\d)${unit}(?!\\s?${TIME_UNIT})`, "i");
  return re.test(pageNormalized);
}
var TIME_UNIT = "(?:\u79D2|\u5206\u949F|\u5C0F\u65F6|\u5929|\u5468|\u4E2A\u6708|\u6708|\u5E74|\u65E5|h\\b|d\\b|mins?\\b|hours?\\b|days?\\b|weeks?\\b|months?\\b|years?\\b)";
function rowWindow(pageNormalized, title) {
  const t = normalizeText(title);
  const probe = t.slice(0, Math.min(t.length, 16));
  if (probe.length < 2) return "";
  const at = pageNormalized.indexOf(probe);
  if (at < 0) return "";
  return pageNormalized.slice(Math.max(0, at - 120), at + t.length + 400);
}
function pageForms(page) {
  const normalized = normalizeText(page.text).replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
  const links = /* @__PURE__ */ new Map();
  for (const [text, href] of page.links || []) {
    const key = stripHash(href);
    if (key && !links.has(key)) links.set(key, text);
  }
  return { normalized, compact: compactText(page.text), links };
}
function stripHash(href) {
  try {
    const u = new URL(String(href || ""));
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    u.hash = "";
    return u.toString();
  } catch {
    return "";
  }
}
function parseJsonLoose(text) {
  const s = String(text || "").replace(/```(?:json)?/gi, "");
  const a = s.indexOf("{");
  const b = s.lastIndexOf("}");
  if (a < 0 || b <= a) throw new Error("NO_JSON");
  return JSON.parse(s.slice(a, b + 1));
}
var RISK_TEXT = /(安全验证|拖动滑块|滑块验证|完成验证后|人机验证|访问过于频繁|操作过于频繁|请求过于频繁|访问频繁|环境异常|账号存在风险|captcha|unusual traffic|verify (?:that )?you(?:'| a)re (?:a )?human|are you a robot|too many requests|rate limit exceeded|suspicious activity|security check)/i;
var RISK_URL = /(captcha|\/challenge|checkpoint|sec_?verify|verifycenter|\/sorry\/|antispam)/i;
var RISK_STRONG = /(请完成安全验证|拖动下方滑块|向右拖动滑块|完成拼图|unusual traffic from your|verify you are human|confirm you(?:'| a)re not a robot|we need to confirm that you)/i;
function detectRisk(page) {
  const url = String(page.url || "");
  if (RISK_URL.test(url)) return "url";
  const text = normalizeText(page.text);
  const strong = RISK_STRONG.exec(text);
  if (strong) return strong[1];
  if (text.length < 3e3) {
    const m = RISK_TEXT.exec(text);
    if (m) return m[1];
  }
  return "";
}
var LOGIN_URL = /(passport\.|\/passport\/|\/login|signin|sign_in|sign-in|accounts\.google\.com|\/i\/flow\/login|\/sso\b|\/oauth)/i;
var LOGIN_STRONG = /(扫码登录|密码登录|验证码登录|手机号登录|短信登录|登录\/注册|立即登录|请先登录|log in to|sign in to|create new account|forgot password)/i;
var LOGGED_IN_HINT = /(退出登录|发布作品|作品管理|内容管理|数据中心|创作者服务|数据概览|我的作品|评论管理|上传视频|发布视频|发布笔记|创作中心|稿件管理|内容创作|log out|sign out|dashboard|channel content|analytics|your posts|insights|upload)/i;
function detectLogin(page) {
  const url = String(page.url || "");
  const text = normalizeText(page.text);
  if (!url || url === "about:blank") return { status: "unknown", reason: "blank" };
  if (LOGIN_URL.test(url)) return { status: "logged_out", reason: "login_url" };
  if (compactText(text).length < 6) return { status: "unknown", reason: "empty" };
  const strong = LOGIN_STRONG.test(text);
  const inHint = LOGGED_IN_HINT.test(text);
  if (inHint && !strong) return { status: "logged_in", reason: "console" };
  if (strong && !inHint) return { status: "logged_out", reason: "login_prompt" };
  return { status: "unknown", reason: strong ? "mixed" : "no_hint" };
}
function pagePromptBlock(page) {
  const text = normalizeText(page.text).slice(0, PROMPT_TEXT_LIMIT);
  const links = (page.links || []).filter(([t, h]) => /^https?:/i.test(h) && String(t || "").trim()).slice(0, PROMPT_LINK_LIMIT).map(([t, h], i) => `${i + 1}. ${normalizeText(t).slice(0, 80)} | ${h}`).join("\n");
  return `\u9875\u9762\u5730\u5740\uFF1A${page.url}
\u9875\u9762\u6807\u9898\uFF1A${normalizeText(page.title)}

\u9875\u9762\u6587\u5B57\uFF08\u539F\u6837\uFF09\uFF1A
<<<
${text}
>>>

\u9875\u9762\u94FE\u63A5\u6E05\u5355\uFF08\u6587\u5B57 | \u5730\u5740\uFF09\uFF1A
${links || "\uFF08\u65E0\uFF09"}`;
}
function worksPrompt(platformName, page) {
  return [
    `\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u6574\u7406\u300C\u4ED6\u81EA\u5DF1\u8D26\u53F7\u300D\u5728${platformName}\u540E\u53F0\u9875\u9762\u4E0A\u80FD\u770B\u5230\u7684\u4F5C\u54C1\u6570\u636E\u3002`,
    "\u53EA\u4F9D\u636E\u4E0B\u9762\u7684\u9875\u9762\u6587\u5B57\uFF0C\u4E0D\u8981\u7F16\u9020\u3001\u4E0D\u8981\u4F30\u7B97\u3001\u4E0D\u8981\u6362\u7B97\u5355\u4F4D\u3002\u9875\u9762\u4E0A\u6CA1\u6709\u7684\u5B57\u6BB5\u7559\u7A7A\u5B57\u7B26\u4E32\u3002",
    '\u8F93\u51FA JSON\uFF1A{"items":[{"title":"\u4F5C\u54C1\u6807\u9898\u6216\u63CF\u8FF0\u5F00\u5934\uFF08\u9875\u9762\u539F\u6587\uFF09","publishedAt":"\u53D1\u5E03\u65F6\u95F4\u539F\u6587","plays":"\u64AD\u653E / \u89C2\u770B\u91CF\u539F\u6587\uFF0C\u5982 1.2\u4E07","likes":"\u70B9\u8D5E\u539F\u6587","comments":"\u8BC4\u8BBA\u6570\u539F\u6587","shares":"\u5206\u4EAB / \u8F6C\u53D1\u539F\u6587","collects":"\u6536\u85CF\u539F\u6587","url":"\u4F5C\u54C1\u94FE\u63A5\uFF0C\u53EA\u80FD\u4ECE\u94FE\u63A5\u6E05\u5355\u91CC\u539F\u6837\u9009\uFF0C\u6CA1\u6709\u5C31\u7A7A"}]}',
    "\u6700\u591A 50 \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    pagePromptBlock(page)
  ].join("\n");
}
function commentsPrompt(platformName, page) {
  return [
    `\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u6574\u7406\u300C\u4ED6\u81EA\u5DF1\u4F5C\u54C1\u300D\u5728${platformName}\u6536\u5230\u7684\u8BC4\u8BBA\u3002\u4E0B\u9762\u662F\u8BC4\u8BBA\u7BA1\u7406 / \u901A\u77E5\u9875\u9762\u4E0A\u80FD\u770B\u5230\u7684\u6587\u5B57\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u8BC4\u8BBA\u5185\u5BB9\u5FC5\u987B\u9010\u5B57\u7167\u6284\u539F\u6587\uFF08\u4E0D\u8981\u6539\u5199\u3001\u4E0D\u8981\u7FFB\u8BD1\u3001\u4E0D\u8981\u5408\u5E76\uFF09\uFF0C\u770B\u4E0D\u51FA\u662F\u8BC4\u8BBA\u7684\u5185\u5BB9\u4E0D\u8981\u6536\u3002",
    '\u8F93\u51FA JSON\uFF1A{"items":[{"author":"\u8BC4\u8BBA\u4EBA\u6635\u79F0\u539F\u6587","text":"\u8BC4\u8BBA\u539F\u6587","time":"\u65F6\u95F4\u539F\u6587","workTitle":"\u8BC4\u8BBA\u6240\u5728\u4F5C\u54C1\u7684\u6807\u9898\u539F\u6587\uFF0C\u770B\u4E0D\u51FA\u5C31\u7A7A"}]}',
    "\u6700\u591A 60 \u6761\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    pagePromptBlock(page)
  ].join("\n");
}
function monitorPrompt(platformName, kind, query, page) {
  const what = kind === "keyword" ? `\u5173\u952E\u8BCD\u300C${query}\u300D\u7684\u516C\u5F00\u641C\u7D22\u7ED3\u679C\u9875` : `\u516C\u5F00\u4E3B\u9875 ${query}`;
  return [
    `\u4E0B\u9762\u662F${platformName}${what}\u4E0A\u6B63\u5E38\u53EF\u89C1\u7684\u6587\u5B57\u3002\u8BF7\u628A\u9875\u9762\u4E0A\u7684\u5185\u5BB9\u6761\u76EE\uFF08\u89C6\u9891 / \u7B14\u8BB0 / \u5E16\u5B50\uFF09\u5217\u51FA\u6765\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u6807\u9898\u7167\u6284\u539F\u6587\uFF0C\u4E0D\u8981\u7F16\u9020\u3002",
    '\u8F93\u51FA JSON\uFF1A{"items":[{"title":"\u6807\u9898\u6216\u63CF\u8FF0\u5F00\u5934\uFF08\u539F\u6587\uFF09","author":"\u4F5C\u8005\u6635\u79F0\u539F\u6587","metric":"\u9875\u9762\u4E0A\u663E\u793A\u7684\u70B9\u8D5E / \u64AD\u653E\u7B49\u6570\u5B57\u539F\u6587\uFF0C\u6CA1\u6709\u5C31\u7A7A","url":"\u6761\u76EE\u94FE\u63A5\uFF0C\u53EA\u80FD\u4ECE\u94FE\u63A5\u6E05\u5355\u91CC\u539F\u6837\u9009\uFF0C\u6CA1\u6709\u5C31\u7A7A"}]}',
    "\u6700\u591A 30 \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    pagePromptBlock(page)
  ].join("\n");
}
function replyPrompt(platformName, persona, items) {
  return [
    `\u4F60\u662F${platformName}\u8D26\u53F7\u7684\u8FD0\u8425\uFF0C\u66FF\u8D26\u53F7\u672C\u4EBA\u8D77\u8349\u5BF9\u8BC4\u8BBA\u7684\u56DE\u590D\u3002\u56DE\u590D\u4EBA\u8BBE\u4E0E\u8BED\u6C14\uFF1A${persona || "\u771F\u8BDA\u3001\u7B80\u77ED\u3001\u793C\u8C8C"}\u3002`,
    "\u89C4\u5219\uFF1A\u6BCF\u6761\u56DE\u590D\u4E0D\u8D85\u8FC7 60 \u5B57\uFF1B\u53EA\u56DE\u5E94\u8BC4\u8BBA\u672C\u8EAB\uFF1B\u4E0D\u627F\u8BFA\u4EF7\u683C / \u4F18\u60E0 / \u6548\u679C\uFF1B\u4E0D\u5F15\u5BFC\u52A0\u5FAE\u4FE1\u6216\u5230\u7AD9\u5916\u4EA4\u6613\uFF1B\u4E0D\u4F7F\u7528\u300C\u6C42\u5173\u6CE8\u300D\u300C\u70B9\u8D5E\u62BD\u5956\u300D\u4E4B\u7C7B\u8BF1\u5BFC\u4E92\u52A8\u8BDD\u672F\uFF1B",
    "\u9047\u5230\u6295\u8BC9\u8981\u5148\u81F4\u6B49\u5E76\u8BF7\u5BF9\u65B9\u79C1\u4FE1\u8BF4\u660E\u5177\u4F53\u60C5\u51B5\uFF1B\u9047\u5230\u8FB1\u9A82\u6216\u65E0\u5173\u5E7F\u544A\uFF0Creply \u5199\u7A7A\u5B57\u7B26\u4E32\uFF08\u4EA4\u7ED9\u4EBA\u51B3\u5B9A\u662F\u5426\u56DE\u590D\uFF09\u3002\u56DE\u590D\u8BED\u8A00\u4E0E\u8BC4\u8BBA\u8BED\u8A00\u4E00\u81F4\u3002",
    '\u8F93\u51FA JSON\uFF1A{"replies":[{"id":"\u539F\u6837\u5E26\u56DE","reply":"\u56DE\u590D\u5185\u5BB9"}]}\u3002\u53EA\u8F93\u51FA JSON\u3002',
    "",
    "\u8BC4\u8BBA\uFF1A",
    ...items.map((c) => `- id=${c.id} | \u4F5C\u8005\uFF1A${c.author || "\uFF08\u672A\u77E5\uFF09"} | \u4F5C\u54C1\uFF1A${c.workTitle || "\uFF08\u672A\u77E5\uFF09"} | \u8BC4\u8BBA\uFF1A${c.text}`)
  ].join("\n");
}
function captionPrompt(title, brief, platforms) {
  return [
    "\u4F60\u5728\u5E2E\u521B\u4F5C\u8005\u628A\u540C\u4E00\u6761\u5185\u5BB9\u7684\u53D1\u5E03\u6587\u6848\u6309\u5E73\u53F0\u4E60\u60EF\u6539\u5199\u3002\u53EA\u4F9D\u636E\u4E0B\u9762\u7ED9\u7684\u6807\u9898\u4E0E\u8BF4\u660E\uFF0C\u4E0D\u8981\u7F16\u9020\u4E8B\u5B9E\u3001\u6570\u636E\u3001\u4EF7\u683C\u6216\u6D3B\u52A8\u3002",
    "\u5404\u5E73\u53F0\u8981\u6C42\uFF1A\u6296\u97F3 / \u5FEB\u624B / \u89C6\u9891\u53F7 \u2014\u2014 \u4E00\u53E5\u5F3A\u94A9\u5B50 + 2~4 \u4E2A\u8BDD\u9898\u6807\u7B7E\uFF0C80 \u5B57\u5185\uFF1B\u5C0F\u7EA2\u4E66 / \u6D77\u5916\u5C0F\u7EA2\u4E66 \u2014\u2014 \u6807\u9898\u611F\u5F00\u5934 + \u5206\u6BB5\u79CD\u8349\u6B63\u6587 + 3~5 \u4E2A\u8BDD\u9898\uFF0C300 \u5B57\u5185\uFF1B",
    "B \u7AD9 \u2014\u2014 \u7B80\u4ECB\u5F0F\u8BF4\u660E\uFF0C150 \u5B57\u5185\uFF1BTikTok / Instagram \u2014\u2014 \u7B80\u77ED\u82F1\u6587\u6216\u539F\u8BED\u8A00 + 3~5 \u4E2A hashtag\uFF1BX \u2014\u2014 260 \u5B57\u7B26\u5185\uFF1BFacebook \u2014\u2014 2~3 \u53E5\u5B8C\u6574\u8BF4\u660E\uFF1BYouTube \u2014\u2014 \u7B2C\u4E00\u884C\u6982\u62EC + \u4E24\u4E09\u53E5\u8865\u5145\u3002",
    "\u8BED\u8A00\u8DDF\u968F\u539F\u6587\uFF1B\u6CA1\u6709\u7ED9\u7684\u4FE1\u606F\u4E0D\u8981\u8865\u3002",
    `\u8F93\u51FA JSON\uFF1A{"captions":{${platforms.map((p) => `"${p.id}":"\u2026"`).join(",")}}}\u3002\u53EA\u8F93\u51FA JSON\u3002`,
    "",
    `\u6807\u9898\uFF1A${title}`,
    `\u8BF4\u660E\uFF1A${brief || "\uFF08\u65E0\uFF09"}`,
    `\u5E73\u53F0\uFF1A${platforms.map((p) => `${p.id}=${p.name}`).join("\uFF0C")}`
  ].join("\n");
}
function verifyWorks(def, rawItems, page, now) {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 50) : [];
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const title = tidyText(String(row.title || "")).slice(0, 200);
    if (!title || !appearsIn(forms.compact, title)) {
      dropped += 1;
      continue;
    }
    const url = verifiedLink(forms.links, row.url);
    const id = stableId(def.id, url || compactText(title).slice(0, 40), normalizeText(String(row.publishedAt || "")));
    if (seen.has(id)) continue;
    seen.add(id);
    const metrics = {};
    const raw = {};
    const unverified = [];
    const around = rowWindow(forms.normalized, title);
    for (const key of METRIC_KEYS) {
      const v = tidyText(String(row[key] ?? ""));
      if (!v) continue;
      if (around && numberAppearsIn(around, v)) {
        metrics[key] = parseCount(v);
        raw[key] = v;
      } else {
        metrics[key] = null;
        unverified.push(key);
      }
    }
    const publishedAt = tidyText(String(row.publishedAt || "")).slice(0, 40);
    items.push({
      id,
      platform: def.id,
      title,
      ...publishedAt && appearsIn(forms.compact, publishedAt) ? { publishedAt } : {},
      ...url ? { url } : {},
      metrics,
      raw,
      unverified,
      fetchedAt: now
    });
  }
  return { items, dropped };
}
function verifiedLink(links, raw) {
  const key = stripHash(String(raw || "").trim());
  return key && links.has(key) ? key : "";
}
function verifyComments(rawItems, page) {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 60) : [];
  const out = [];
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const text = tidyText(String(row.text || "")).slice(0, 1e3);
    if (!text || !appearsIn(forms.compact, text)) {
      dropped += 1;
      continue;
    }
    const author = tidyText(String(row.author || "")).slice(0, 80);
    const time = tidyText(String(row.time || "")).slice(0, 40);
    const workTitle = tidyText(String(row.workTitle || "")).slice(0, 120);
    out.push({
      author: author && appearsIn(forms.compact, author) ? author : "",
      text,
      ...time && appearsIn(forms.compact, time) ? { time } : {},
      ...workTitle && appearsIn(forms.compact, workTitle) ? { workTitle } : {}
    });
  }
  return { items: out, dropped };
}
function verifyMonitorItems(rawItems, page) {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 30) : [];
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const title = tidyText(String(row.title || "")).slice(0, 200);
    if (!title || !appearsIn(forms.compact, title)) {
      dropped += 1;
      continue;
    }
    const url = verifiedLink(forms.links, row.url);
    const titleKey = `t:${compactText(title).slice(0, 60)}`;
    const key = url || titleKey;
    if (seen.has(key) || seen.has(titleKey)) continue;
    seen.add(key);
    seen.add(titleKey);
    const author = tidyText(String(row.author || "")).slice(0, 80);
    const metric = tidyText(String(row.metric || "")).slice(0, 30);
    items.push({
      key,
      title,
      ...author && appearsIn(forms.compact, author) ? { author } : {},
      ...metric && numberAppearsIn(rowWindow(forms.normalized, title), metric) ? { metric } : {},
      ...url ? { url } : {}
    });
  }
  return { items, dropped };
}
function localDate(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function csvCell(v) {
  const s = v == null ? "" : String(v);
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/service.ts
var DATA_DIR = "creator-hub";
var F = {
  state: `${DATA_DIR}/state.json`,
  works: `${DATA_DIR}/works.json`,
  comments: `${DATA_DIR}/comments.json`,
  monitors: `${DATA_DIR}/monitors.json`,
  activity: `${DATA_DIR}/activity.json`
};
var READ_GAP_SEC = 60;
var MONITOR_MANUAL_GAP_MIN = 30;
var MONITOR_HOURLY_CAP = 6;
var MAX_MONITORS = 20;
var MONITOR_INTERVALS = [0, 6, 12, 24];
var MONITOR_LOCK_MS = 3 * 6e4;
var MAX_COMMENTS = 600;
var MAX_AUDIT = 300;
var MAX_RUNS_PER_MONITOR = 20;
var MAX_SNAPSHOT_DAYS = 120;
var CreatorHubError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
function platformLabel(id) {
  switch (id) {
    case "douyin":
      return (0, import_i18n.t)("\u6296\u97F3");
    case "xiaohongshu":
      return (0, import_i18n.t)("\u5C0F\u7EA2\u4E66");
    case "rednote":
      return (0, import_i18n.t)("\u6D77\u5916\u5C0F\u7EA2\u4E66");
    case "kuaishou":
      return (0, import_i18n.t)("\u5FEB\u624B");
    case "wxchannels":
      return (0, import_i18n.t)("\u89C6\u9891\u53F7");
    case "tiktok":
      return "TikTok";
    case "bilibili":
      return (0, import_i18n.t)("\u54D4\u54E9\u54D4\u54E9");
    case "instagram":
      return "Instagram";
    case "twitter":
      return "X";
    case "facebook":
      return "Facebook";
    case "youtube":
      return "YouTube";
    default:
      return String(id);
  }
}
function safeFileName(s) {
  return String(s || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "work";
}
var CreatorHubService = class {
  constructor(deps) {
    this.deps = deps;
  }
  monitorLock = null;
  now() {
    return this.deps.now ? this.deps.now() : Date.now();
  }
  platforms() {
    return this.deps.platforms ? this.deps.platforms() : CREATOR_PLATFORMS.map((p) => ({ ...p }));
  }
  def(platform) {
    if (!isCreatorPlatformId(platform)) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(platform) }));
    const d = this.platforms().find((p) => p.id === platform);
    if (!d) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(platform) }));
    return d;
  }
  // ── 存储 ──────────────────────────────────────────────
  state() {
    const s = this.deps.io.read(F.state, {});
    return {
      accounts: s.accounts && typeof s.accounts === "object" ? s.accounts : {},
      settings: s.settings && typeof s.settings === "object" ? s.settings : {},
      audit: Array.isArray(s.audit) ? s.audit : [],
      guards: s.guards && typeof s.guards === "object" ? s.guards : {},
      monitorLog: Array.isArray(s.monitorLog) ? s.monitorLog : []
    };
  }
  saveState(s) {
    s.audit = s.audit.slice(-MAX_AUDIT);
    this.deps.io.write(F.state, s);
  }
  works() {
    const w = this.deps.io.read(F.works, {});
    return { byPlatform: w.byPlatform && typeof w.byPlatform === "object" ? w.byPlatform : {}, snapshots: Array.isArray(w.snapshots) ? w.snapshots : [] };
  }
  comments() {
    const c = this.deps.io.read(F.comments, {});
    return { items: Array.isArray(c.items) ? c.items : [] };
  }
  monitors() {
    const m = this.deps.io.read(F.monitors, {});
    return { items: Array.isArray(m.items) ? m.items : [] };
  }
  activity() {
    const a = this.deps.io.read(F.activity, {});
    return { publishes: Array.isArray(a.publishes) ? a.publishes : [], downloads: Array.isArray(a.downloads) ? a.downloads : [] };
  }
  audit(kind, detail, platform) {
    const s = this.state();
    s.audit.push({ at: this.now(), kind, detail, ...platform ? { platform } : {} });
    this.saveState(s);
  }
  defaultDownloadDir() {
    return this.deps.io.dataPath(`${DATA_DIR}/downloads`);
  }
  downloadDir() {
    return this.state().settings.downloadDir || this.defaultDownloadDir();
  }
  boot() {
    const s = this.state();
    const w = this.works();
    const a = this.activity();
    return {
      platforms: this.platforms(),
      accounts: s.accounts,
      works: w.byPlatform,
      snapshots: w.snapshots,
      comments: this.comments().items,
      monitors: this.monitors().items,
      publishes: a.publishes,
      downloads: a.downloads,
      audit: s.audit.slice(-120).reverse(),
      settings: s.settings,
      downloadDir: this.downloadDir(),
      limits: { readGapSec: READ_GAP_SEC, monitorManualGapMin: MONITOR_MANUAL_GAP_MIN, monitorHourlyCap: MONITOR_HOURLY_CAP, maxMonitors: MAX_MONITORS }
    };
  }
  setSettings(patch) {
    const s = this.state();
    if (patch.replyPersona !== void 0) s.settings.replyPersona = tidyText(String(patch.replyPersona)).slice(0, 200);
    if (patch.downloadDir !== void 0) s.settings.downloadDir = String(patch.downloadDir || "").trim() || void 0;
    this.saveState(s);
    return s.settings;
  }
  // ── 账号矩阵 ──────────────────────────────────────────
  /** 按页面判定登录态（页面来自用户本人登录的浏览器标签） */
  checkLogin(platform, page) {
    const def = this.def(platform);
    const risk = detectRisk(page);
    const foreign = !urlBelongsToPlatform(def, page.url);
    const verdict = risk || foreign ? { status: "unknown", reason: risk ? "risk" : "foreign" } : detectLogin(page);
    const note = foreign ? (0, import_i18n.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F {p0} \u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 80) }) : risk ? (0, import_i18n.t)("\u9875\u9762\u51FA\u73B0\u5E73\u53F0\u9A8C\u8BC1 / \u9650\u9891\u63D0\u793A\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u7531\u4F60\u672C\u4EBA\u5904\u7406\u540E\u518D\u68C0\u6D4B") : verdict.reason === "empty" ? (0, import_i18n.t)("\u9875\u9762\u662F\u7A7A\u767D\u7684\uFF0C\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u6765\uFF1A\u8BF7\u68C0\u67E5\u7F51\u7EDC\uFF1B\u5F00\u7740\u7CFB\u7EDF\u4EE3\u7406 / VPN \u7684\uFF0C\u628A {p0} \u7684\u7F51\u5740\u8BBE\u4E3A\u76F4\u8FDE\uFF0C\u518D\u70B9\u300C\u68C0\u6D4B\u767B\u5F55\u6001\u300D", { p0: platformLabel(def.id) }) : verdict.status === "logged_in" ? (0, import_i18n.t)("\u5DF2\u5728\u521B\u4F5C\u8005\u540E\u53F0\u9875\u9762\u770B\u5230\u767B\u5F55\u540E\u7684\u5185\u5BB9") : verdict.status === "logged_out" ? (0, import_i18n.t)("\u9875\u9762\u505C\u5728\u767B\u5F55\u9875\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7") : (0, import_i18n.t)("\u65E0\u6CD5\u4ECE\u9875\u9762\u5224\u65AD\u662F\u5426\u5DF2\u767B\u5F55\uFF1A\u8BF7\u770B\u4E00\u773C\u6D4F\u89C8\u5668\u91CC\u7684\u9875\u9762\uFF0C\u5DF2\u767B\u5F55\u5C31\u70B9\u300C\u6211\u5DF2\u767B\u5F55\u300D");
    const s = this.state();
    const account = { platform: def.id, status: verdict.status, confirmedBy: "page", checkedAt: this.now(), note, ...s.accounts[def.id]?.profileUrl ? { profileUrl: s.accounts[def.id].profileUrl } : {} };
    const prev = s.accounts[def.id];
    if (!(verdict.status === "unknown" && prev?.status === "logged_in" && prev.confirmedBy === "user")) s.accounts[def.id] = account;
    s.audit.push({ at: this.now(), kind: "login.check", platform: def.id, detail: `${verdict.status}${risk ? ` \xB7 risk:${risk}` : ""}` });
    this.saveState(s);
    return { account: s.accounts[def.id], risk };
  }
  /** 用户看过页面后自己确认（页面判断不了时的兜底） */
  confirmLogin(platform, status) {
    const def = this.def(platform);
    const st = status === "logged_out" ? "logged_out" : "logged_in";
    const s = this.state();
    s.accounts[def.id] = {
      platform: def.id,
      status: st,
      confirmedBy: "user",
      checkedAt: this.now(),
      note: st === "logged_in" ? (0, import_i18n.t)("\u4F60\u5DF2\u786E\u8BA4\u5728\u6D4F\u89C8\u5668\u91CC\u767B\u5F55") : (0, import_i18n.t)("\u4F60\u5DF2\u6807\u8BB0\u4E3A\u672A\u767B\u5F55"),
      ...s.accounts[def.id]?.profileUrl ? { profileUrl: s.accounts[def.id].profileUrl } : {}
    };
    s.audit.push({ at: this.now(), kind: "login.confirm", platform: def.id, detail: st });
    this.saveState(s);
    return s.accounts[def.id];
  }
  /** 作品在本人主页上的平台：记下用户自己的主页链接（读本账号作品只认它） */
  setProfile(platform, url) {
    const def = this.def(platform);
    if (!def.worksOnProfile) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n.t)("{p0} \u7684\u4F5C\u54C1\u5728\u521B\u4F5C\u8005\u540E\u53F0\u8BFB\u53D6\uFF0C\u4E0D\u9700\u8981\u586B\u4E3B\u9875", { p0: platformLabel(def.id) }));
    const u = tidyText(String(url || "")).slice(0, 500);
    if (!urlBelongsToPlatform(def, u)) throw new CreatorHubError("BAD_URL", (0, import_i18n.t)("\u8FD9\u4E0D\u662F {p0} \u7684\u4E3B\u9875\u5730\u5740", { p0: platformLabel(def.id) }));
    const s = this.state();
    s.accounts[def.id] = { ...s.accounts[def.id] || { platform: def.id, status: "unknown" }, profileUrl: u };
    s.audit.push({ at: this.now(), kind: "login.profile", platform: def.id, detail: u });
    this.saveState(s);
    return s.accounts[def.id];
  }
  /**
   * 「本账号」的页面：创作者后台（只有登录者本人进得去）或用户自己填的本人主页；评论另认平台的评论 / 通知页。
   * 公开站点的视频页、搜索页、首页信息流、别人的主页都不算 —— 读到了也不收成「本账号作品」。
   */
  isOwnPage(def, url, kind, profileUrl) {
    if (def.worksOnProfile ? urlHasPrefix(url, profileUrl || "") : urlHasPrefix(url, def.consolePrefix)) return true;
    return kind === "comments" && (urlHasPrefix(url, def.consolePrefix) || urlHasPrefix(url, commentsPrefix(def)));
  }
  // ── 读页面许可（频率闸门） ────────────────────────────
  beginRead(platform, kind) {
    const def = this.def(platform);
    const k = kind === "comments" ? "comments" : "works";
    const s = this.state();
    if (s.accounts[def.id]?.status !== "logged_in") {
      throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n.t)("{p0} \u8FD8\u6CA1\u6709\u786E\u8BA4\u767B\u5F55\uFF1A\u8BF7\u5148\u5728\u7B2C 1 \u6B65\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7\u5E76\u68C0\u6D4B\u767B\u5F55\u6001", { p0: platformLabel(def.id) }));
    }
    const profileUrl = s.accounts[def.id]?.profileUrl || "";
    if (k === "works" && def.worksOnProfile && !profileUrl) {
      throw new CreatorHubError("NO_PROFILE", (0, import_i18n.t)("{p0} \u7684\u4F5C\u54C1\u5728\u4F60\u672C\u4EBA\u4E3B\u9875\u4E0A\uFF1A\u8BF7\u5148\u5728\u7B2C 1 \u6B65\u586B\u5199\u4F60\u81EA\u5DF1\u7684\u4E3B\u9875\u94FE\u63A5", { p0: platformLabel(def.id) }));
    }
    const key = `${k}:${def.id}`;
    const last = s.guards[key] || 0;
    const wait = Math.ceil((last + READ_GAP_SEC * 1e3 - this.now()) / 1e3);
    if (wait > 0) throw new CreatorHubError("TOO_SOON", (0, import_i18n.t)("\u4E3A\u907F\u514D\u9891\u7E41\u8BBF\u95EE\u5E73\u53F0\uFF0C\u540C\u4E00\u9875\u9762 {p0} \u79D2\u5185\u53EA\u8BFB\u4E00\u6B21\uFF0C\u8BF7 {p1} \u79D2\u540E\u518D\u8BD5", { p0: READ_GAP_SEC, p1: wait }));
    s.guards[key] = this.now();
    this.saveState(s);
    return { url: k === "comments" ? def.urls.comments : def.worksOnProfile ? profileUrl : def.urls.works, browser: def.browser, worksOnProfile: def.worksOnProfile };
  }
  assertNoRisk(def, page) {
    const risk = detectRisk(page);
    if (!risk) return;
    this.audit("risk.stop", `${def.id} \xB7 ${risk}`, def.id);
    throw new CreatorHubError("PLATFORM_CHALLENGE", (0, import_i18n.t)("{p0} \u9875\u9762\u51FA\u73B0\u4E86\u9A8C\u8BC1 / \u8BBF\u95EE\u9891\u7E41\u63D0\u793A\uFF0C\u5DF2\u505C\u6B62\u8BFB\u53D6\u3002\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u7531\u4F60\u672C\u4EBA\u5904\u7406\uFF08\u5982\u5B8C\u6210\u9A8C\u8BC1\uFF09\uFF0C\u9694\u4E00\u6BB5\u65F6\u95F4\u518D\u8BD5\uFF1B\u5DE5\u4F5C\u53F0\u4E0D\u4F1A\u81EA\u52A8\u91CD\u8BD5\u6216\u7ED5\u8FC7\u3002", { p0: platformLabel(def.id) }));
  }
  assertOwnPage(def, page, kind) {
    const profileUrl = this.state().accounts[def.id]?.profileUrl;
    if (!this.isOwnPage(def, page.url, kind, profileUrl)) {
      throw new CreatorHubError("NOT_OWN_PAGE", (0, import_i18n.t)("\u8FD9\u4E0D\u662F\u4F60\u672C\u8D26\u53F7\u7684\u9875\u9762\uFF08{p0}\uFF09\uFF1A\u672C\u8D26\u53F7\u4F5C\u54C1\u4E0E\u8BC4\u8BBA\u53EA\u4ECE\u521B\u4F5C\u8005\u540E\u53F0\u3001\u8BC4\u8BBA\u9875\u6216\u4F60\u5728\u7B2C 1 \u6B65\u586B\u5199\u7684\u672C\u4EBA\u4E3B\u9875\u8BFB\u53D6\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: String(page.url || "").slice(0, 80) }));
    }
    if (compactText(page.text).length < 20) throw new CreatorHubError("EMPTY_PAGE", (0, import_i18n.t)("\u9875\u9762\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u5185\u5BB9\uFF0C\u8BF7\u7B49\u9875\u9762\u663E\u793A\u51FA\u5217\u8868\u540E\u518D\u8BFB"));
  }
  async llmJson(module2, prompt) {
    let text = "";
    try {
      text = await this.deps.llm(module2, prompt, 18e4);
    } catch (e) {
      throw new CreatorHubError("LLM_ERROR", (0, import_i18n.t)("\u8C03\u7528\u6A21\u578B\u5931\u8D25\uFF1A{p0}", { p0: e?.message || String(e) }));
    }
    try {
      return parseJsonLoose(text);
    } catch {
      throw new CreatorHubError("LLM_FORMAT", (0, import_i18n.t)("\u6A21\u578B\u6CA1\u6709\u6309\u8981\u6C42\u8FD4\u56DE\u7ED3\u6784\u5316\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5"));
    }
  }
  // ── 作品与数据 ────────────────────────────────────────
  async ingestWorks(platform, page) {
    const def = this.def(platform);
    this.assertNoRisk(def, page);
    this.assertOwnPage(def, page, "works");
    const json = await this.llmJson("works", worksPrompt(platformLabel(def.id), page));
    const now = this.now();
    const { items, dropped } = verifyWorks(def, json?.items, page, now);
    const w = this.works();
    const prevIds = new Set((w.byPlatform[def.id]?.items || []).map((x) => x.id));
    const works = { platform: def.id, fetchedAt: now, sourceUrl: String(page.url || ""), items, dropped };
    w.byPlatform[def.id] = works;
    const sum = (k) => items.reduce((acc, it) => acc + (typeof it.metrics[k] === "number" ? it.metrics[k] : 0), 0);
    const snapshot = { platform: def.id, date: localDate(now), count: items.length, plays: sum("plays"), likes: sum("likes"), comments: sum("comments"), shares: sum("shares") };
    w.snapshots = [...w.snapshots.filter((x) => !(x.platform === def.id && x.date === snapshot.date)), snapshot].sort((a, b) => a.date.localeCompare(b.date)).slice(-MAX_SNAPSHOT_DAYS * 11);
    this.deps.io.write(F.works, w);
    const unverified = items.reduce((acc, it) => acc + it.unverified.length, 0);
    this.audit("works.read", (0, import_i18n.t)("\u8BFB\u53D6 {p0} \u6761\u4F5C\u54C1\uFF08\u4E22\u5F03 {p1} \u6761\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF0C{p2} \u4E2A\u6570\u5B57\u672A\u6838\u5B9E\uFF09", { p0: items.length, p1: dropped, p2: unverified }), def.id);
    return { works, added: items.filter((x) => !prevIds.has(x.id)).length, unverified, snapshot };
  }
  exportWorks(platform) {
    const w = this.works();
    const ids = platform ? [this.def(platform).id] : Object.keys(w.byPlatform);
    const rows = [[(0, import_i18n.t)("\u5E73\u53F0"), (0, import_i18n.t)("\u6807\u9898"), (0, import_i18n.t)("\u53D1\u5E03\u65F6\u95F4"), (0, import_i18n.t)("\u64AD\u653E"), (0, import_i18n.t)("\u70B9\u8D5E"), (0, import_i18n.t)("\u8BC4\u8BBA"), (0, import_i18n.t)("\u5206\u4EAB"), (0, import_i18n.t)("\u6536\u85CF"), (0, import_i18n.t)("\u94FE\u63A5"), (0, import_i18n.t)("\u672A\u6838\u5B9E"), (0, import_i18n.t)("\u8BFB\u53D6\u65F6\u95F4")].map(csvCell).join(",")];
    for (const id of ids) {
      for (const it of w.byPlatform[id]?.items || []) {
        rows.push([
          platformLabel(it.platform),
          it.title,
          it.publishedAt || "",
          it.metrics.plays ?? "",
          it.metrics.likes ?? "",
          it.metrics.comments ?? "",
          it.metrics.shares ?? "",
          it.metrics.collects ?? "",
          it.url || "",
          it.unverified.join(" "),
          new Date(it.fetchedAt).toISOString()
        ].map(csvCell).join(","));
      }
    }
    if (rows.length === 1) throw new CreatorHubError("NO_DATA", (0, import_i18n.t)("\u8FD8\u6CA1\u6709\u8BFB\u53D6\u8FC7\u4F5C\u54C1\u6570\u636E"));
    const file = (0, import_node_path.join)(this.downloadDir(), `${(0, import_i18n.t)("\u4F5C\u54C1\u6570\u636E")}-${localDate(this.now())}-${this.now() % 1e5}.csv`);
    if (!this.deps.writeText) throw new CreatorHubError("NO_WRITER", "writer unavailable");
    this.deps.writeText(file, `\uFEFF${rows.join("\r\n")}\r
`);
    this.audit("works.export", file);
    return file;
  }
  // ── 评论查看与回复 ────────────────────────────────────
  async ingestComments(platform, page) {
    const def = this.def(platform);
    this.assertNoRisk(def, page);
    this.assertOwnPage(def, page, "comments");
    const json = await this.llmJson("comments", commentsPrompt(platformLabel(def.id), page));
    const { items, dropped } = verifyComments(json?.items, page);
    const c = this.comments();
    const known = new Set(c.items.map((x) => x.id));
    const now = this.now();
    let added = 0;
    for (const it of items) {
      const id = stableId(def.id, compactText(it.author), compactText(it.text));
      if (known.has(id)) continue;
      known.add(id);
      added += 1;
      c.items.push({ id, platform: def.id, author: it.author, text: it.text, ...it.time ? { time: it.time } : {}, ...it.workTitle ? { workTitle: it.workTitle } : {}, fetchedAt: now, status: "new" });
    }
    c.items = trimComments(c.items);
    this.deps.io.write(F.comments, c);
    this.audit("comments.read", (0, import_i18n.t)("\u65B0\u589E {p0} \u6761\u8BC4\u8BBA\uFF08\u4E22\u5F03 {p1} \u6761\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF09", { p0: added, p1: dropped }), def.id);
    return { added, dropped, total: c.items.filter((x) => x.platform === def.id).length };
  }
  async draftReplies(ids, persona) {
    const want = new Set((Array.isArray(ids) ? ids : []).map(String).slice(0, 20));
    if (!want.size) throw new CreatorHubError("NO_SELECTION", (0, import_i18n.t)("\u5148\u52FE\u9009\u8981\u8D77\u8349\u56DE\u590D\u7684\u8BC4\u8BBA\uFF08\u4E00\u6B21\u6700\u591A 20 \u6761\uFF09"));
    const c = this.comments();
    const picked = c.items.filter((x) => want.has(x.id) && x.status !== "sent");
    if (!picked.length) throw new CreatorHubError("NO_SELECTION", (0, import_i18n.t)("\u52FE\u9009\u7684\u8BC4\u8BBA\u90FD\u5DF2\u5904\u7406\u8FC7"));
    const s = this.state();
    const p = persona !== void 0 ? tidyText(String(persona)).slice(0, 200) : s.settings.replyPersona || "";
    if (persona !== void 0) {
      s.settings.replyPersona = p;
      this.saveState(s);
    }
    const byPlatform = /* @__PURE__ */ new Map();
    for (const it of picked) byPlatform.set(it.platform, [...byPlatform.get(it.platform) || [], it]);
    const replies = /* @__PURE__ */ new Map();
    for (const [pid, list] of byPlatform) {
      const json = await this.llmJson("reply", replyPrompt(platformLabel(pid), p, list.map((x) => ({ id: x.id, author: x.author, text: x.text, workTitle: x.workTitle }))));
      const ok = new Set(list.map((x) => x.id));
      for (const r of Array.isArray(json?.replies) ? json.replies : []) {
        if (r && typeof r.id === "string" && ok.has(r.id)) replies.set(r.id, tidyText(String(r.reply ?? "")).slice(0, 300));
      }
    }
    const fresh = this.comments();
    const now = this.now();
    let applied = 0;
    for (const it of fresh.items) {
      if (!replies.has(it.id) || it.status !== "new" && it.status !== "drafted") continue;
      it.draft = replies.get(it.id) || "";
      it.draftedAt = now;
      it.status = "drafted";
      applied += 1;
    }
    this.deps.io.write(F.comments, fresh);
    this.audit("comments.draft", (0, import_i18n.t)("AI \u8D77\u8349 {p0} \u6761\u56DE\u590D\uFF08\u672A\u53D1\u9001\uFF09", { p0: applied }));
    return fresh.items.filter((x) => want.has(x.id));
  }
  /**
   * 人工确认流：new/drafted →（人确认文字）approved →（人在平台页面上发出后点「我已发出」）sent；任何时候可 skipped。
   * 没经过 approved 不许直接标 sent —— 「发出」必须是人看过定稿的那段文字。
   */
  updateComment(id, patch) {
    const c = this.comments();
    const it = c.items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u8BC4\u8BBA"));
    const next = String(patch.status || "");
    const editable = it.status === "new" || it.status === "drafted";
    if (it.status === "sent") throw new CreatorHubError("ALREADY_SENT", (0, import_i18n.t)("\u8FD9\u6761\u56DE\u590D\u5DF2\u7ECF\u53D1\u51FA\uFF0C\u4E0D\u80FD\u518D\u4FEE\u6539"));
    if (next === "sent") {
      const incoming = patch.final === void 0 ? it.final : tidyText(String(patch.final)).slice(0, 500);
      if (it.status !== "approved" || !it.final || incoming !== it.final) throw new CreatorHubError("NOT_APPROVED", (0, import_i18n.t)("\u5148\u786E\u8BA4\u56DE\u590D\u6587\u5B57\uFF0C\u518D\u5230\u5E73\u53F0\u9875\u9762\u53D1\u51FA"));
      it.status = "sent";
      it.sentAt = this.now();
    } else if (next === "approved") {
      if (!editable && it.status !== "approved") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n.t)("\u8FD9\u6761\u8BC4\u8BBA\u5DF2\u8DF3\u8FC7\uFF0C\u5148\u6539\u56DE\u5F85\u5904\u7406\u518D\u786E\u8BA4"));
      const text = patch.final === void 0 ? it.final || "" : tidyText(String(patch.final)).slice(0, 500);
      if (!text) throw new CreatorHubError("EMPTY_REPLY", (0, import_i18n.t)("\u56DE\u590D\u5185\u5BB9\u662F\u7A7A\u7684\uFF0C\u5199\u597D\u518D\u786E\u8BA4"));
      it.final = text;
      it.status = "approved";
    } else if (next === "skipped") {
      it.status = "skipped";
    } else if (next === "new") {
      it.status = it.draft !== void 0 ? "drafted" : "new";
    } else if (patch.final !== void 0) {
      if (!editable) throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n.t)("\u786E\u8BA4\u8FC7\u7684\u56DE\u590D\u8981\u5148\u70B9\u300C\u6539\u56DE\u590D\u300D\u518D\u4FEE\u6539"));
      it.final = tidyText(String(patch.final)).slice(0, 500);
    }
    this.deps.io.write(F.comments, c);
    if (next === "approved" || next === "sent" || next === "skipped") this.audit(`comment.${next}`, `${it.author}: ${it.text.slice(0, 40)}${it.final && next !== "skipped" ? ` \u2192 ${it.final.slice(0, 60)}` : ""}`, it.platform);
    return it;
  }
  // ── 关键词 / 指定主页监控 ────────────────────────────
  saveMonitor(input) {
    const def = this.def(input.platform);
    const kind = input.kind === "profile" ? "profile" : "keyword";
    const query = tidyText(String(input.query || "")).slice(0, kind === "profile" ? 500 : 60);
    if (!query) throw new CreatorHubError("EMPTY", kind === "profile" ? (0, import_i18n.t)("\u8BF7\u586B\u5199\u516C\u5F00\u4E3B\u9875\u5730\u5740") : (0, import_i18n.t)("\u8BF7\u586B\u5199\u5173\u952E\u8BCD"));
    if (kind === "keyword" && (!def.monitor.keyword || !def.urls.search)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n.t)("{p0} \u6CA1\u6709\u7F51\u9875\u7248\u516C\u5F00\u641C\u7D22\uFF0C\u6682\u4E0D\u652F\u6301\u5173\u952E\u8BCD\u76D1\u63A7", { p0: platformLabel(def.id) }));
    if (kind === "profile") {
      if (!def.monitor.profile) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n.t)("{p0} \u6682\u4E0D\u652F\u6301\u4E3B\u9875\u76D1\u63A7", { p0: platformLabel(def.id) }));
      if (!urlBelongsToPlatform(def, query)) throw new CreatorHubError("BAD_URL", (0, import_i18n.t)("\u8FD9\u4E0D\u662F {p0} \u7684\u4E3B\u9875\u5730\u5740", { p0: platformLabel(def.id) }));
    }
    const intervalHours = MONITOR_INTERVALS.includes(Number(input.intervalHours)) ? Number(input.intervalHours) : 0;
    const m = this.monitors();
    const id = input.id ? String(input.id) : "";
    const existing = id ? m.items.find((x) => x.id === id) : void 0;
    if (existing) {
      Object.assign(existing, { platform: def.id, kind, query, intervalHours });
    } else {
      if (m.items.length >= MAX_MONITORS) throw new CreatorHubError("TOO_MANY", (0, import_i18n.t)("\u6700\u591A {p0} \u6761\u76D1\u63A7\uFF0C\u5148\u5220\u6389\u4E0D\u7528\u7684", { p0: MAX_MONITORS }));
      if (m.items.some((x) => x.platform === def.id && x.kind === kind && x.query === query)) throw new CreatorHubError("DUPLICATE", (0, import_i18n.t)("\u5DF2\u7ECF\u6709\u4E00\u6837\u7684\u76D1\u63A7\u4E86"));
      m.items.push({ id: stableId(def.id, kind, query, String(this.now())), platform: def.id, kind, query, intervalHours, createdAt: this.now(), runs: [] });
    }
    this.deps.io.write(F.monitors, m);
    const saved = existing || m.items[m.items.length - 1];
    this.audit("monitor.save", `${kind}: ${query} \xB7 ${intervalHours}h`, def.id);
    return saved;
  }
  removeMonitor(id) {
    const m = this.monitors();
    const before = m.items.length;
    m.items = m.items.filter((x) => x.id !== String(id));
    this.releaseMonitorLock(String(id));
    if (m.items.length !== before) {
      this.deps.io.write(F.monitors, m);
      this.audit("monitor.remove", String(id));
    }
  }
  monitorUrl(def, t) {
    return t.kind === "keyword" ? searchUrl(def, t.query) : t.query;
  }
  /** 到点该自动查的监控（只在工作台打开时由界面按顺序一条条跑） */
  dueMonitors() {
    const now = this.now();
    return this.monitors().items.filter((t) => !t.pausedReason && t.intervalHours > 0 && (!t.lastRunAt || now - t.lastRunAt >= t.intervalHours * 36e5)).sort((a, b) => (a.lastRunAt || 0) - (b.lastRunAt || 0)).map((t) => t.id);
  }
  beginMonitor(id, trigger) {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    const def = this.def(t.platform);
    const now = this.now();
    if (t.pausedReason) throw new CreatorHubError("PAUSED", (0, import_i18n.t)("\u8FD9\u6761\u76D1\u63A7\u5DF2\u6682\u505C\uFF1A{p0}\u3002\u786E\u8BA4\u95EE\u9898\u5DF2\u5904\u7406\u540E\u70B9\u300C\u6062\u590D\u300D", { p0: t.pausedReason }));
    if (this.monitorLock && this.monitorLock.until > now && this.monitorLock.id !== t.id) throw new CreatorHubError("BUSY", (0, import_i18n.t)("\u4E0A\u4E00\u6761\u76D1\u63A7\u8FD8\u5728\u8BFB\u53D6\uFF0C\u7B49\u5B83\u7ED3\u675F\u518D\u8BD5"));
    if (trigger === "schedule") {
      if (!(t.intervalHours > 0) || t.lastRunAt && now - t.lastRunAt < t.intervalHours * 36e5) throw new CreatorHubError("NOT_DUE", (0, import_i18n.t)("\u8FD8\u6CA1\u5230\u8FD9\u6761\u76D1\u63A7\u7684\u68C0\u67E5\u65F6\u95F4"));
    } else if (t.lastRunAt && now - t.lastRunAt < MONITOR_MANUAL_GAP_MIN * 6e4) {
      const wait = Math.ceil((t.lastRunAt + MONITOR_MANUAL_GAP_MIN * 6e4 - now) / 6e4);
      throw new CreatorHubError("TOO_SOON", (0, import_i18n.t)("\u540C\u4E00\u6761\u76D1\u63A7 {p0} \u5206\u949F\u5185\u53EA\u67E5\u4E00\u6B21\uFF0C\u8FD8\u8981\u7B49 {p1} \u5206\u949F", { p0: MONITOR_MANUAL_GAP_MIN, p1: wait }));
    }
    const s = this.state();
    s.monitorLog = s.monitorLog.filter((x) => now - x < 36e5);
    if (s.monitorLog.length >= MONITOR_HOURLY_CAP) throw new CreatorHubError("HOURLY_CAP", (0, import_i18n.t)("\u5168\u90E8\u76D1\u63A7\u6BCF\u5C0F\u65F6\u6700\u591A\u67E5 {p0} \u6B21\uFF0C\u8FD9\u4E2A\u5C0F\u65F6\u5DF2\u7ECF\u7528\u5B8C\uFF0C\u7A0D\u540E\u518D\u8BD5", { p0: MONITOR_HOURLY_CAP }));
    s.monitorLog.push(now);
    this.saveState(s);
    const url = this.monitorUrl(def, t);
    if (!url) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n.t)("{p0} \u6682\u4E0D\u652F\u6301\u8FD9\u79CD\u76D1\u63A7", { p0: platformLabel(def.id) }));
    t.lastRunAt = now;
    this.deps.io.write(F.monitors, m);
    this.monitorLock = { id: t.id, until: now + MONITOR_LOCK_MS };
    return { url, browser: def.monitorBrowser };
  }
  releaseMonitorLock(id) {
    if (this.monitorLock?.id === id) this.monitorLock = null;
  }
  async ingestMonitor(id, page) {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) {
      this.releaseMonitorLock(String(id));
      throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    }
    const def = this.def(t.platform);
    try {
      const risk = detectRisk(page);
      if (risk) {
        const reason = (0, import_i18n.t)("{p0} \u9875\u9762\u51FA\u73B0\u9A8C\u8BC1 / \u8BBF\u95EE\u9891\u7E41\u63D0\u793A\uFF08{p1}\uFF09\uFF0C\u5DF2\u6682\u505C\u8BE5\u5E73\u53F0\u5168\u90E8\u76D1\u63A7", { p0: platformLabel(def.id), p1: risk });
        for (const x of m.items) if (x.platform === def.id && !x.pausedReason) x.pausedReason = reason;
        this.deps.io.write(F.monitors, m);
        this.audit("monitor.pause", reason, def.id);
        return { target: t, paused: reason };
      }
      if (!urlBelongsToPlatform(def, page.url)) throw new CreatorHubError("WRONG_PAGE", (0, import_i18n.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F {p0} \u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 80) }));
      const json = await this.llmJson("monitor", monitorPrompt(platformLabel(def.id), t.kind, t.query, page));
      const { items } = verifyMonitorItems(json?.items, page);
      const titleKey = (title) => `t:${compactText(title).slice(0, 60)}`;
      const seen = new Set(t.runs.flatMap((r) => r.items.flatMap((x) => [x.key, titleKey(x.title)])));
      const first = t.runs.length === 0;
      for (const it of items) it.isNew = !first && !seen.has(it.key) && !seen.has(titleKey(it.title));
      const fresh = this.monitors();
      const target = fresh.items.find((x) => x.id === t.id);
      if (!target) return { target: t };
      target.runs = [...target.runs, { at: this.now(), url: String(page.url || ""), count: items.length, newCount: items.filter((x) => x.isNew).length, items }].slice(-MAX_RUNS_PER_MONITOR);
      this.deps.io.write(F.monitors, fresh);
      this.audit("monitor.run", `${t.query} \xB7 ${items.length} / ${items.filter((x) => x.isNew).length}`, def.id);
      return { target };
    } catch (e) {
      if (e instanceof CreatorHubError && (e.code === "LLM_FORMAT" || e.code === "LLM_ERROR")) throw e;
      return { target: this.failMonitor(t.id, e?.message || String(e)), paused: this.monitors().items.find((x) => x.id === t.id)?.pausedReason };
    } finally {
      this.releaseMonitorLock(t.id);
    }
  }
  /** 读页面出错：这一条暂停（出错就停，不自动重试） */
  failMonitor(id, error) {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) {
      this.releaseMonitorLock(String(id));
      throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    }
    t.pausedReason = (0, import_i18n.t)("\u8BFB\u53D6\u51FA\u9519\uFF1A{p0}", { p0: tidyText(String(error || "")).slice(0, 160) || (0, import_i18n.t)("\u672A\u77E5\u9519\u8BEF") });
    this.deps.io.write(F.monitors, m);
    this.releaseMonitorLock(t.id);
    this.audit("monitor.pause", t.pausedReason, t.platform);
    return t;
  }
  resumeMonitor(id) {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    delete t.pausedReason;
    this.deps.io.write(F.monitors, m);
    this.audit("monitor.resume", t.query, t.platform);
    return t;
  }
  // ── 多平台发布（只留记录；真正的上传 / 提交走宿主现成发布链路，最后一步由人点） ──
  async suggestCaptions(title, brief, platforms) {
    const t = tidyText(String(title || "")).slice(0, 120);
    if (!t) throw new CreatorHubError("EMPTY", (0, import_i18n.t)("\u5148\u586B\u6807\u9898"));
    const ids = (Array.isArray(platforms) ? platforms : []).filter(isCreatorPlatformId);
    if (!ids.length) throw new CreatorHubError("EMPTY", (0, import_i18n.t)("\u5148\u52FE\u9009\u8981\u53D1\u5E03\u7684\u5E73\u53F0"));
    const json = await this.llmJson("captions", captionPrompt(t, tidyText(String(brief || "")).slice(0, 1e3), ids.map((id) => ({ id, name: platformLabel(id) }))));
    const out = {};
    for (const id of ids) {
      const v = json?.captions?.[id];
      if (typeof v === "string" && v.trim()) out[id] = v.trim().slice(0, 2e3);
    }
    return out;
  }
  recordPublish(input) {
    const list = (Array.isArray(input.platforms) ? input.platforms : []).filter((p) => p && isCreatorPlatformId(p.id)).map((p) => ({ id: p.id, route: this.def(p.id).publish, state: "prepared", ...p.note ? { note: String(p.note).slice(0, 300) } : {} }));
    if (!list.length) throw new CreatorHubError("EMPTY", (0, import_i18n.t)("\u5148\u52FE\u9009\u8981\u53D1\u5E03\u7684\u5E73\u53F0"));
    const rec = {
      id: stableId("publish", String(this.now()), String(input.mediaPath || "")),
      at: this.now(),
      title: tidyText(String(input.title || "")).slice(0, 120),
      caption: String(input.caption || "").slice(0, 2e3),
      mediaPath: String(input.mediaPath || ""),
      platforms: list
    };
    const a = this.activity();
    a.publishes = [rec, ...a.publishes].slice(0, 100);
    this.deps.io.write(F.activity, a);
    this.audit("publish.start", `${rec.title} \u2192 ${list.map((x) => x.id).join(",")}`);
    return rec;
  }
  updatePublish(id, platform, state, note) {
    const a = this.activity();
    const rec = a.publishes.find((x) => x.id === String(id));
    if (!rec) throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u53D1\u5E03\u8BB0\u5F55"));
    const row = rec.platforms.find((x) => x.id === platform);
    if (!row) throw new CreatorHubError("NOT_FOUND", (0, import_i18n.t)("\u8FD9\u6761\u53D1\u5E03\u8BB0\u5F55\u91CC\u6CA1\u6709\u8BE5\u5E73\u53F0"));
    const allowed = ["prepared", "handback", "submitted", "failed", "manual"];
    if (allowed.includes(state)) row.state = state;
    if (note !== void 0) row.note = String(note || "").slice(0, 300);
    this.deps.io.write(F.activity, a);
    this.audit("publish.update", `${row.id}: ${row.state}${row.note ? ` \xB7 ${row.note.slice(0, 80)}` : ""}`, row.id);
    return rec;
  }
  // ── 本账号作品下载 ────────────────────────────────────
  async downloadWork(platform, workId, page) {
    const def = this.def(platform);
    const work = this.works().byPlatform[def.id]?.items.find((x) => x.id === String(workId));
    if (!work) throw new CreatorHubError("NOT_OWN_WORK", (0, import_i18n.t)("\u53EA\u80FD\u4E0B\u8F7D\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u5217\u8868\u91CC\u7684\u4F5C\u54C1\uFF0C\u8BF7\u5148\u5728\u7B2C 2 \u6B65\u8BFB\u53D6\u4F5C\u54C1\u5217\u8868"));
    if (def.download !== "direct") throw new CreatorHubError("UNSUPPORTED", (0, import_i18n.t)("{p0} \u7684\u64AD\u653E\u5668\u662F\u5206\u6BB5 / \u52A0\u5BC6\u89C6\u9891\u6D41\uFF0C\u5DE5\u4F5C\u53F0\u4E0D\u4FDD\u5B58\uFF1B\u8BF7\u7528\u5E73\u53F0\u540E\u53F0\u81EA\u5E26\u7684\u4E0B\u8F7D\u529F\u80FD", { p0: platformLabel(def.id) }));
    if (!work.url || !samePage(page.url, work.url)) {
      throw new CreatorHubError("WRONG_PAGE", (0, import_i18n.t)("\u4F5C\u54C1\u9875\u5DF2\u7ECF\u8DF3\u5230\u522B\u7684\u9875\u9762\uFF08{p0}\uFF09\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: String(page.url || "").slice(0, 80) }));
    }
    const media = (page.media || []).map(String).find((u) => /^https?:\/\//i.test(u));
    const record = { id: stableId("dl", work.id, String(this.now())), at: this.now(), platform: def.id, workId: work.id, title: work.title, state: "failed" };
    try {
      if (!media) {
        throw new CreatorHubError("NO_MEDIA", (page.media || []).some((u) => /^blob:/i.test(String(u))) ? (0, import_i18n.t)("\u8FD9\u4E2A\u4F5C\u54C1\u9875\u7528\u7684\u662F\u5206\u6BB5\u89C6\u9891\u6D41\uFF08blob\uFF09\uFF0C\u6CA1\u6709\u53EF\u76F4\u63A5\u4FDD\u5B58\u7684\u6587\u4EF6\uFF1B\u8BF7\u7528\u5E73\u53F0\u540E\u53F0\u81EA\u5E26\u7684\u4E0B\u8F7D\u529F\u80FD") : (0, import_i18n.t)("\u4F5C\u54C1\u9875\u91CC\u6CA1\u6709\u627E\u5230\u89C6\u9891\u5730\u5740\uFF08\u53EF\u80FD\u662F\u56FE\u6587\u4F5C\u54C1\u6216\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u64AD\u653E\u5668\uFF09"));
      }
      if (!this.deps.download) throw new CreatorHubError("NO_DOWNLOADER", "downloader unavailable");
      const destBase = (0, import_node_path.join)(this.downloadDir(), platformLabel(def.id), `${safeFileName(work.title)}-${work.id}`);
      const r = await this.deps.download({ url: media, destBase, referer: String(page.url || "") });
      record.state = "done";
      record.path = r.path;
      record.bytes = r.bytes;
    } catch (e) {
      record.error = e?.message || String(e);
    }
    const a = this.activity();
    a.downloads = [record, ...a.downloads].slice(0, 200);
    this.deps.io.write(F.activity, a);
    this.audit("download", record.state === "done" ? `${work.title} \u2192 ${record.path}` : `${work.title} \xB7 ${record.error}`, def.id);
    return record;
  }
};
function trimComments(items) {
  if (items.length <= MAX_COMMENTS) return items;
  const done = items.filter((x) => x.status === "sent" || x.status === "skipped").sort((a, b) => a.fetchedAt - b.fetchedAt);
  const drop = new Set(done.slice(0, items.length - MAX_COMMENTS).map((x) => x.id));
  const kept = items.filter((x) => !drop.has(x.id));
  return kept.length <= MAX_COMMENTS ? kept : kept.slice(kept.length - MAX_COMMENTS);
}

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/download.ts
var import_node_fs = require("node:fs");
var import_node_path2 = require("node:path");
var import_node_stream = require("node:stream");
var import_promises = require("node:stream/promises");
var import_i18n2 = require("npm:@totalclaw/i18n");
var MAX_DOWNLOAD_BYTES = 2 * 1024 ** 3;
var TYPE_EXT = [
  [/video\/mp4/i, ".mp4"],
  [/video\/quicktime/i, ".mov"],
  [/video\/webm/i, ".webm"],
  [/image\/jpe?g/i, ".jpg"],
  [/image\/png/i, ".png"],
  [/image\/webp/i, ".webp"]
];
function extFor(contentType, url) {
  for (const [re, ext] of TYPE_EXT) if (re.test(contentType)) return ext;
  try {
    const e = (0, import_node_path2.extname)(new URL(url).pathname).toLowerCase();
    if (/^\.(mp4|mov|webm|m4v|jpg|jpeg|png|webp)$/.test(e)) return e;
  } catch {
  }
  return ".mp4";
}
function uniquePath(path) {
  if (!(0, import_node_fs.existsSync)(path)) return path;
  const ext = (0, import_node_path2.extname)(path);
  const stem = path.slice(0, path.length - ext.length);
  for (let i = 2; i < 1e3; i += 1) {
    const p = `${stem} (${i})${ext}`;
    if (!(0, import_node_fs.existsSync)(p)) return p;
  }
  return `${stem}-${Date.now()}${ext}`;
}
async function downloadMedia(fetchFn, req, opts = {}) {
  if (!/^https?:\/\//i.test(req.url)) throw new Error((0, import_i18n2.t)("\u4E0D\u662F\u53EF\u4FDD\u5B58\u7684\u7F51\u7EDC\u5730\u5740"));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 10 * 6e4);
  const max = opts.maxBytes ?? MAX_DOWNLOAD_BYTES;
  let part = "";
  try {
    const res = await fetchFn(req.url, { signal: ctrl.signal, ...req.referer ? { referrer: req.referer } : {} });
    if (!res.ok || !res.body) throw new Error((0, import_i18n2.t)("\u5E73\u53F0\u8FD4\u56DE {p0}\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: res.status }));
    const type = res.headers.get("content-type") || "";
    if (/text\/html|application\/json|text\/plain|application\/xml/i.test(type)) throw new Error((0, import_i18n2.t)("\u5730\u5740\u8FD4\u56DE\u7684\u4E0D\u662F\u89C6\u9891 / \u56FE\u7247\u6587\u4EF6\uFF0C\u6CA1\u6709\u4FDD\u5B58"));
    const declared = Number(res.headers.get("content-length") || 0);
    if (declared > max) throw new Error((0, import_i18n2.t)("\u6587\u4EF6\u8D85\u8FC7 {p0} GB\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: Math.round(max / 1024 ** 3) }));
    const path = uniquePath(`${req.destBase}${extFor(type, req.url)}`);
    (0, import_node_fs.mkdirSync)((0, import_node_path2.dirname)(path), { recursive: true });
    part = `${path}.part`;
    let bytes = 0;
    const counter = new import_node_stream.Transform({
      transform(chunk, _enc, cb) {
        bytes += chunk.length;
        if (bytes > max) cb(new Error((0, import_i18n2.t)("\u6587\u4EF6\u8D85\u8FC7 {p0} GB\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: Math.round(max / 1024 ** 3) })));
        else cb(null, chunk);
      }
    });
    await (0, import_promises.pipeline)(import_node_stream.Readable.fromWeb(res.body), counter, (0, import_node_fs.createWriteStream)(part));
    if (bytes === 0) throw new Error((0, import_i18n2.t)("\u4E0B\u8F7D\u5230\u7684\u6587\u4EF6\u662F\u7A7A\u7684"));
    (0, import_node_fs.renameSync)(part, path);
    part = "";
    return { path, bytes };
  } finally {
    clearTimeout(timer);
    if (part) (0, import_node_fs.rmSync)(part, { force: true });
  }
}

// ../totalclaw-solutions/solutions/workbench-creator-hub/src/main/ipc/creatorHub.ipc.ts
function safeKey(raw) {
  return (raw || "guest").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64) || "guest";
}
function embeddedBrowserPartition(accountKey) {
  return `persist:totalclaw-browser-${safeKey(accountKey || "guest")}`;
}
var TEXT_LIMIT = 6e4;
function sanitizePage(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || "").slice(0, 2e3),
    title: String(p.title || "").slice(0, 300),
    text: String(p.text || "").slice(0, TEXT_LIMIT),
    links: links.filter((l) => Array.isArray(l) && l.length >= 2).slice(0, 200).map(([t, h]) => [String(t || "").slice(0, 200), String(h || "").slice(0, 2e3)]),
    media: (Array.isArray(p.media) ? p.media : []).slice(0, 10).map((u) => String(u || "").slice(0, 4e3))
  };
}
function platformsForRun() {
  const base = process.env.TOTALCLAW_E2E === "1" ? String(process.env.TOTALCLAW_E2E_CREATOR_HUB_BASE || "") : "";
  return /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(base) ? withLocalBase(CREATOR_PLATFORMS, base) : CREATOR_PLATFORMS.map((p) => ({ ...p }));
}
function registerCreatorHubHandlers(deps, ctx) {
  if (!ctx || typeof ctx.handle !== "function") {
    throw new Error((0, import_i18n3.t)("\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0\u9700\u8981\u5BBF\u4E3B\u4F20\u5165\u65B9\u6848\u4E0A\u4E0B\u6587\uFF08ctx\uFF09\uFF0C\u8BF7\u7528\u652F\u6301\u7684\u6784\u5EFA\u811A\u672C\u91CD\u5EFA\u65B9\u6848\u5305"));
  }
  const wl = (0, import_workbenchLlm.createWorkbenchLlm)(deps, { logTag: "creator-hub", moduleModel: () => "" });
  const service = new CreatorHubService({
    io: {
      read: (rel, fallback) => ctx.readJson(rel, fallback),
      write: (rel, value) => ctx.writeJson(rel, value),
      dataPath: (rel) => ctx.dataPath(rel)
    },
    llm: async (module2, prompt, timeoutMs) => (await wl.llm(module2, prompt, timeoutMs)).text,
    platforms: platformsForRun,
    download: (req) => downloadMedia(
      (url, init) => import_electron.session.fromPartition(embeddedBrowserPartition((0, import_accountScope.getActiveAccountKey)())).fetch(url, init),
      req
    ),
    writeText: (path, text) => {
      (0, import_node_fs2.mkdirSync)((0, import_node_path3.dirname)(path), { recursive: true });
      (0, import_node_fs2.writeFileSync)(path, text, "utf8");
    }
  });
  const win = () => {
    const w = deps.getMainWindow?.();
    return w && !w.isDestroyed?.() ? w : void 0;
  };
  const h = (action, fn) => ctx.handle(action, (payload) => fn(payload && typeof payload === "object" ? payload : {}));
  h("boot", () => service.boot());
  h("settings.save", (p) => service.setSettings({ replyPersona: p.replyPersona, downloadDir: p.downloadDir }));
  h("account.check", (p) => service.checkLogin(p.platform, sanitizePage(p.page)));
  h("account.confirm", (p) => service.confirmLogin(p.platform, p.status));
  h("account.profile", (p) => service.setProfile(p.platform, p.url));
  h("read.begin", (p) => service.beginRead(p.platform, p.kind));
  h("works.ingest", (p) => service.ingestWorks(p.platform, sanitizePage(p.page)));
  h("works.export", (p) => ({ path: service.exportWorks(p.platform || void 0) }));
  h("comments.ingest", (p) => service.ingestComments(p.platform, sanitizePage(p.page)));
  h("comments.draft", (p) => service.draftReplies(p.ids, p.persona));
  h("comments.update", (p) => service.updateComment(p.id, { status: p.status, final: p.final }));
  h("monitor.save", (p) => service.saveMonitor(p));
  h("monitor.remove", (p) => {
    service.removeMonitor(p.id);
    return { ok: true };
  });
  h("monitor.due", () => service.dueMonitors());
  h("monitor.begin", (p) => service.beginMonitor(p.id, p.trigger));
  h("monitor.ingest", (p) => service.ingestMonitor(p.id, sanitizePage(p.page)));
  h("monitor.fail", (p) => service.failMonitor(p.id, p.error));
  h("monitor.resume", (p) => service.resumeMonitor(p.id));
  h("publish.captions", (p) => service.suggestCaptions(p.title, p.brief, p.platforms));
  h("publish.record", (p) => service.recordPublish(p));
  h("publish.update", (p) => service.updatePublish(p.id, p.platform, p.state, p.note));
  h("media.pick", async () => {
    const opts = {
      title: (0, import_i18n3.t)("\u9009\u62E9\u8981\u53D1\u5E03\u7684\u89C6\u9891"),
      properties: ["openFile"],
      filters: [{ name: (0, import_i18n3.t)("\u89C6\u9891"), extensions: ["mp4", "mov", "m4v", "webm"] }]
    };
    const w = win();
    const r = w ? await import_electron.dialog.showOpenDialog(w, opts) : await import_electron.dialog.showOpenDialog(opts);
    return { path: r.canceled ? "" : r.filePaths[0] || "" };
  });
  h("download.work", (p) => service.downloadWork(p.platform, p.workId, sanitizePage(p.page)));
  h("download.ensureDir", () => {
    const dir = service.downloadDir();
    (0, import_node_fs2.mkdirSync)(dir, { recursive: true });
    return { dir };
  });
  h("download.pickDir", async () => {
    const opts = { title: (0, import_i18n3.t)("\u9009\u62E9\u4F5C\u54C1\u4FDD\u5B58\u4F4D\u7F6E"), properties: ["openDirectory", "createDirectory"] };
    const w = win();
    const r = w ? await import_electron.dialog.showOpenDialog(w, opts) : await import_electron.dialog.showOpenDialog(opts);
    if (r.canceled || !r.filePaths[0]) return { dir: service.downloadDir(), changed: false };
    service.setSettings({ downloadDir: r.filePaths[0] });
    return { dir: service.downloadDir(), changed: true };
  });
  deps.logger?.info?.("creator-hub", "registered", { dataDir: DATA_DIR });
  return () => {
  };
}

// apps/desktop-shell/node_modules/.cache/solutions-build/workbench-creator-hub/entry.main.ts
var hostApi = 2;
var registerFunction = "registerCreatorHubHandlers";
var cleanup;
function activate(ctx) {
  cleanup = registerCreatorHubHandlers(ctx.host.deps, ctx);
}
async function deactivate() {
  const c = cleanup;
  cleanup = void 0;
  if (typeof c === "function") await c();
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  activate,
  deactivate,
  hostApi,
  registerFunction
});

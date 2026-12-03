var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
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
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/.cache/solutions-build/workbench-creator-hub/entry.main.ts
var entry_main_exports = {};
__export(entry_main_exports, {
  activate: () => activate,
  deactivate: () => deactivate,
  hostApi: () => hostApi,
  registerFunction: () => registerFunction
});
module.exports = __toCommonJS(entry_main_exports);

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/ipc/creatorHub.ipc.ts
var import_electron3 = require("electron");
var import_node_fs26 = require("node:fs");
var import_node_path27 = require("node:path");
var import_i18n41 = require("npm:@totalclaw/i18n");
var import_workbenchLlm3 = require("host:apps/desktop-shell/src/main/services/workbenchLlm.ts");
var import_accountScope = require("host:apps/desktop-shell/src/main/services/accountScope.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/platforms.ts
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
      search: "https://www.xiaohongshu.com/search_result?keyword={q}",
      main: "https://www.xiaohongshu.com/explore",
      insights: { notes: "https://creator.xiaohongshu.com/new/note-manager" }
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
      search: "https://www.rednote.com/search_result?keyword={q}",
      main: "https://www.rednote.com/explore"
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
      search: "https://search.bilibili.com/all?keyword={q}",
      insights: { video: "https://member.bilibili.com/platform/upload-manager/article" }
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
      search: "https://www.facebook.com/search/posts?q={q}",
      insights: { pages: "https://www.facebook.com/pages/?category=your_pages", groups: "https://www.facebook.com/groups/joins/?nav_source=tab&ordering=viewer_added" }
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
      search: "https://www.youtube.com/results?search_query={q}",
      insights: { analytics: "https://studio.youtube.com/" }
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
function samePage(a, b2) {
  try {
    const x = new URL(String(a || "").trim());
    const y = new URL(String(b2 || "").trim());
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
  const b2 = String(base || "").replace(/\/+$/, "");
  return defs.map((d) => ({
    ...d,
    browser: "embedded",
    monitorBrowser: "embedded",
    domains: [...d.domains, "127.0.0.1", "localhost"],
    consolePrefix: d.worksOnProfile ? "" : `${b2}/${d.id}/works`,
    urls: {
      login: `${b2}/${d.id}/home`,
      works: `${b2}/${d.id}/works`,
      comments: `${b2}/${d.id}/comments`,
      upload: `${b2}/${d.id}/upload`,
      search: d.urls.search ? `${b2}/${d.id}/search?q={q}` : "",
      ...d.urls.main ? { main: `${b2}/${d.id}/main` } : {},
      profile: `${b2}/${d.id}/home`,
      ...d.urls.insights ? { insights: Object.fromEntries(Object.keys(d.urls.insights).map((k) => [k, `${b2}/${d.id}/insights/${k}`])) } : {}
    }
  }));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/service.ts
var import_i18n2 = require("npm:@totalclaw/i18n");
var import_node_path = require("node:path");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/types.ts
var PROFILE_METRIC_KEYS = ["followers", "following", "likesTotal", "worksCount"];
var METRIC_KEYS = ["plays", "likes", "comments", "shares", "collects"];
var NOTIFY_EVENTS = ["login_invalid", "monitor_new", "comment_new", "dm_new", "work_health", "risk", "task_failed", "publish_ready"];
function normalizeDownloadOptions(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  return {
    byPlatform: o.byPlatform !== false,
    naming: o.naming === "title" ? "title" : "date-title",
    saveCover: o.saveCover !== false,
    onExists: o.onExists === "skip" ? "skip" : "rename"
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/risk.ts
var SCENARIOS = {
  manual: { readGapSec: 60, monitorHourlyCap: 6, minIntervalHours: 6, ladderMin: [], forceQuiet: false },
  light: { readGapSec: 60, monitorHourlyCap: 10, minIntervalHours: 1, ladderMin: [15, 60, 180, 720], forceQuiet: false },
  steady: { readGapSec: 60, monitorHourlyCap: 6, minIntervalHours: 3, ladderMin: [30, 120, 360, 1440], forceQuiet: false },
  strict: { readGapSec: 180, monitorHourlyCap: 3, minIntervalHours: 6, ladderMin: [120, 360, 1440, 4320], forceQuiet: true }
};
var DEFAULT_SCENARIO = "steady";
var SCENARIO_IDS = ["manual", "light", "steady", "strict"];
var DEFAULT_QUIET = { enabled: false, start: "23:00", end: "07:00" };
var DAY = 24 * 36e5;
var MAX_EVENTS = 40;
function scenarioOf(v) {
  return SCENARIO_IDS.includes(String(v)) ? v : DEFAULT_SCENARIO;
}
function emptyRisk(platform) {
  return { platform, level: 0, events: [] };
}
function pushEvent(r, ev) {
  r.events = [...r.events, ev].slice(-MAX_EVENTS);
}
function recentChallenges(r, now) {
  return r.events.filter((e) => e.kind === "challenge" && now - e.at < DAY).length;
}
function tripRisk(prev, scenario, reason, now) {
  const r = { ...prev, events: [...prev.events] };
  const ladder = SCENARIOS[scenario].ladderMin;
  const n = recentChallenges(r, now) + 1;
  pushEvent(r, { at: now, kind: "challenge", detail: reason });
  r.reason = reason;
  r.since = r.level > 0 && r.since ? r.since : now;
  if (!ladder.length) {
    r.level = Math.max(1, Math.min(4, n));
    r.needsManual = true;
    delete r.cooldownUntil;
    return r;
  }
  r.level = Math.min(ladder.length, n);
  r.needsManual = false;
  r.cooldownUntil = now + ladder[r.level - 1] * 6e4;
  return r;
}
function riskGate(r, now) {
  if (!r || r.level <= 0) return { ok: true, probe: false };
  if (r.needsManual) return { ok: false, reason: "manual", waitMs: 0 };
  const until = r.cooldownUntil || 0;
  if (until > now) return { ok: false, reason: "cooling", waitMs: until - now };
  return { ok: true, probe: true };
}
function riskProbeOk(prev, now) {
  if (prev.level <= 0) return prev;
  const r = { ...prev, events: [...prev.events], level: 0 };
  delete r.cooldownUntil;
  delete r.needsManual;
  delete r.reason;
  delete r.since;
  pushEvent(r, { at: now, kind: "probe_ok", detail: "" });
  return r;
}
function riskManualProbe(prev, now, by) {
  if (prev.level <= 0) return prev;
  const r = { ...prev, events: [...prev.events], cooldownUntil: now, needsManual: false };
  pushEvent(r, { at: now, kind: "manual_probe", detail: by });
  return r;
}
function riskManualClear(prev, now, by) {
  const r = { ...prev, events: [...prev.events], level: 0 };
  delete r.cooldownUntil;
  delete r.needsManual;
  delete r.reason;
  delete r.since;
  pushEvent(r, { at: now, kind: "manual_clear", detail: by });
  return r;
}
function minutesOf(hhmm) {
  const m = /^(\d{1,2}):(\d{2})$/.exec(String(hhmm || "").trim());
  if (!m) return null;
  const h = Number(m[1]);
  const mi = Number(m[2]);
  if (h > 23 || mi > 59) return null;
  return h * 60 + mi;
}
function normalizeQuiet(raw) {
  const q = raw && typeof raw === "object" ? raw : {};
  const start = minutesOf(String(q.start || "")) === null ? DEFAULT_QUIET.start : String(q.start).trim().padStart(5, "0");
  const end = minutesOf(String(q.end || "")) === null ? DEFAULT_QUIET.end : String(q.end).trim().padStart(5, "0");
  return { enabled: !!q.enabled, start, end };
}
function inQuietHours(q, at) {
  if (!q?.enabled) return false;
  const s2 = minutesOf(q.start);
  const e = minutesOf(q.end);
  if (s2 === null || e === null || s2 === e) return false;
  const m = at.getHours() * 60 + at.getMinutes();
  return s2 < e ? m >= s2 && m < e : m >= s2 || m < e;
}
function quietEndsAt(q, at) {
  if (!inQuietHours(q, at)) return 0;
  const e = minutesOf(q.end);
  const d = new Date(at.getTime());
  d.setSeconds(0, 0);
  d.setHours(Math.floor(e / 60), e % 60);
  if (d.getTime() <= at.getTime()) d.setDate(d.getDate() + 1);
  return d.getTime();
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/stats.ts
var DAY2 = 24 * 36e5;
function localDay(ts5) {
  const d = new Date(ts5);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function lastDays(n, now) {
  const out = [];
  const base = new Date(now);
  base.setHours(12, 0, 0, 0);
  for (let i = n - 1; i >= 0; i -= 1) out.push(localDay(base.getTime() - i * DAY2));
  return out;
}
function dailySeries(b2, days, now, platform) {
  const keys = lastDays(days, now);
  const map = new Map(keys.map((d) => [d, { date: d, captured: 0, comments: 0, published: 0, downloads: 0 }]));
  const pick3 = (p) => !platform || platform === "all" || p === platform;
  for (const m of b2.monitors) {
    if (!pick3(m.platform)) continue;
    for (const r of m.runs) {
      const pt = map.get(localDay(r.at));
      if (pt) pt.captured += r.newCount;
    }
  }
  for (const c of b2.comments) {
    if (!pick3(c.platform)) continue;
    const pt = map.get(localDay(c.fetchedAt));
    if (pt) pt.comments += 1;
  }
  for (const p of b2.publishes) {
    const n = p.platforms.filter((x) => pick3(x.id)).length;
    const pt = map.get(localDay(p.at));
    if (pt) pt.published += n;
  }
  for (const d of b2.downloads) {
    if (!pick3(d.platform) || d.state !== "done") continue;
    const pt = map.get(localDay(d.at));
    if (pt) pt.downloads += 1;
  }
  return keys.map((k) => map.get(k));
}
function followerSeries(snaps, platform, days, now) {
  const by = new Map(snaps.filter((s2) => s2.platform === platform).map((s2) => [s2.date, s2.followers]));
  return lastDays(days, now).map((date) => ({ date, followers: by.has(date) ? by.get(date) ?? null : null }));
}
function followerDelta(snaps, platform, days, now) {
  const pts = followerSeries(snaps, platform, days, now).filter((p) => typeof p.followers === "number");
  if (pts.length < 2) return null;
  return pts[pts.length - 1].followers - pts[0].followers;
}
function parsePublishedAt(raw, fetchedAt) {
  const s2 = String(raw || "").trim();
  if (!s2) return null;
  const rel = /(\d+)\s*(分钟|分|小时|时|天|周|minutes?|mins?|hours?|hrs?|h|days?|d|weeks?|w)\s*(前|ago)/i.exec(s2);
  if (rel) {
    const n = Number(rel[1]);
    const u = rel[2].toLowerCase();
    const ms = /^(分钟|分|minutes?|mins?)$/.test(u) ? 6e4 : /^(小时|时|hours?|hrs?|h)$/.test(u) ? 36e5 : /^(周|weeks?|w)$/.test(u) ? 7 * DAY2 : DAY2;
    return fetchedAt - n * ms;
  }
  if (/刚刚|just now/i.test(s2)) return fetchedAt;
  if (/昨天|yesterday/i.test(s2)) return fetchedAt - DAY2;
  const full = /(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?/.exec(s2);
  if (full) {
    const d = new Date(Number(full[1]), Number(full[2]) - 1, Number(full[3]), Number(full[4] || 0), Number(full[5] || 0));
    return Number.isNaN(d.getTime()) ? null : d.getTime();
  }
  const md = /(?:^|\D)(\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?(?!\d)/.exec(s2);
  if (md) {
    const ref = new Date(fetchedAt);
    const d = new Date(ref.getFullYear(), Number(md[1]) - 1, Number(md[2]), Number(md[3] || 0), Number(md[4] || 0));
    if (d.getTime() > fetchedAt + DAY2) d.setFullYear(d.getFullYear() - 1);
    return Number.isNaN(d.getTime()) ? null : d.getTime();
  }
  return null;
}
var BAD_STATUS = /违规|下架|不通过|未通过|审核失败|已删除|被删除|屏蔽|限流|仅自己可见|私密|removed|rejected|violat|restricted|taken down|blocked|private|only me/i;
function healthIssues(works, zeroPlayHours, now) {
  const out = [];
  for (const w of Object.values(works)) {
    for (const it of w.items) {
      if (it.status && BAD_STATUS.test(it.status)) {
        out.push({ platform: it.platform, workId: it.id, title: it.title, kind: "status", detail: it.status, ...it.url ? { url: it.url } : {} });
        continue;
      }
      if (it.metrics.plays !== 0) continue;
      const at = parsePublishedAt(it.publishedAt, it.fetchedAt);
      if (at !== null && now - at >= zeroPlayHours * 36e5) {
        out.push({ platform: it.platform, workId: it.id, title: it.title, kind: "zero_play", detail: it.publishedAt || "", ...it.url ? { url: it.url } : {} });
      }
    }
  }
  return out;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/core.ts
var import_i18n = require("npm:@totalclaw/i18n");
var DATA_DIR = "creator-hub";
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

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/notify.ts
var import_node_crypto = require("node:crypto");
var OFFICIAL_HOSTS = {
  dingtalk: /^oapi\.dingtalk\.com$/i,
  wecom: /^qyapi\.weixin\.qq\.com$/i,
  feishu: /^open\.(feishu\.cn|larksuite\.com)$/i
};
var DEDUPE_MS = 30 * 6e4;
var MAX_LOG = 60;
function isLoopback(host) {
  return host === "127.0.0.1" || host === "localhost";
}
function validateChannel(ch, allowLoopback = false) {
  if (ch.kind === "desktop") return "";
  if (ch.kind === "telegram") {
    if (!/^\d{5,}:[A-Za-z0-9_-]{20,}$/.test(String(ch.token || ""))) return "bad_token";
    if (!/^-?\d{3,}$|^@[A-Za-z0-9_]{4,}$/.test(String(ch.chatId || ""))) return "bad_chat";
    return "";
  }
  let u;
  try {
    u = new URL(String(ch.url || "").trim());
  } catch {
    return "bad_url";
  }
  if (allowLoopback && u.protocol === "http:" && isLoopback(u.hostname)) return "";
  if (u.protocol !== "https:") return "not_https";
  const want = OFFICIAL_HOSTS[ch.kind];
  if (want && !want.test(u.hostname)) return "not_official";
  return "";
}
function maskChannel(ch) {
  const mask = (s2) => s2 ? `${s2.slice(0, 4)}\u2026${s2.slice(-4)}` : void 0;
  let url = ch.url;
  if (url) {
    try {
      const u = new URL(url);
      url = `${u.protocol}//${u.host}${u.pathname.length > 12 ? `${u.pathname.slice(0, 8)}\u2026` : u.pathname}${u.search ? "?\u2026" : ""}`;
    } catch {
      url = mask(url);
    }
  }
  return { ...ch, ...url ? { url } : {}, ...ch.secret ? { secret: "\u2022\u2022\u2022\u2022" } : {}, ...ch.token ? { token: mask(ch.token) } : {} };
}
function dingtalkSigned(url, secret, now) {
  if (!secret) return url;
  const sign2 = (0, import_node_crypto.createHmac)("sha256", secret).update(`${now}
${secret}`).digest("base64");
  return `${url}${url.includes("?") ? "&" : "?"}timestamp=${now}&sign=${encodeURIComponent(sign2)}`;
}
function feishuSign(secret, tsSec) {
  return (0, import_node_crypto.createHmac)("sha256", `${tsSec}
${secret}`).update("").digest("base64");
}
function buildRequest(ch, msg, now) {
  const text = `${msg.title}
${msg.body}`.trim();
  const json = (url, body) => ({ url, init: { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } });
  switch (ch.kind) {
    case "dingtalk":
      return json(dingtalkSigned(String(ch.url), ch.secret, now), { msgtype: "markdown", markdown: { title: msg.title.slice(0, 60), text: `### ${msg.title}

${msg.body}` } });
    case "wecom":
      return json(String(ch.url), { msgtype: "markdown", markdown: { content: `**${msg.title}**
${msg.body}` } });
    case "feishu": {
      const ts5 = Math.floor(now / 1e3);
      return json(String(ch.url), { ...ch.secret ? { timestamp: String(ts5), sign: feishuSign(ch.secret, ts5) } : {}, msg_type: "text", content: { text } });
    }
    case "bark":
      return json(String(ch.url).replace(/\/+$/, ""), { title: msg.title, body: msg.body, group: "TotalClaw" });
    case "telegram":
      return json(`https://api.telegram.org/bot${ch.token}/sendMessage`, { chat_id: ch.chatId, text, disable_web_page_preview: true });
    default:
      return null;
  }
}
function responseError(kind, status, body) {
  if (status < 200 || status >= 300) return `HTTP ${status}`;
  try {
    const j = JSON.parse(body || "{}");
    if ((kind === "dingtalk" || kind === "wecom") && j.errcode && j.errcode !== 0) return String(j.errmsg || j.errcode);
    if (kind === "feishu" && j.code && j.code !== 0) return String(j.msg || j.code);
    if (kind === "telegram" && j.ok === false) return String(j.description || "telegram error");
    if (kind === "bark" && j.code && j.code !== 200) return String(j.message || j.code);
  } catch {
  }
  return "";
}
async function sendAll(channels, msg, deps) {
  const results = [];
  for (const ch of channels.filter((c) => c.enabled)) {
    if (ch.kind === "desktop") {
      try {
        deps.desktop?.(msg.title, msg.body);
        results.push({ channel: ch.id, ok: true });
      } catch (e) {
        results.push({ channel: ch.id, ok: false, error: e?.message || String(e) });
      }
      continue;
    }
    const bad = validateChannel(ch, deps.allowLoopback);
    if (bad) {
      results.push({ channel: ch.id, ok: false, error: bad });
      continue;
    }
    const req = buildRequest(ch, msg, deps.now());
    if (!req) {
      results.push({ channel: ch.id, ok: false, error: "unsupported" });
      continue;
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 1e4);
    try {
      const res = await deps.fetch(req.url, { ...req.init, signal: ctrl.signal });
      const err = responseError(ch.kind, res.status, await res.text().catch(() => ""));
      results.push({ channel: ch.id, ok: !err, ...err ? { error: err } : {} });
    } catch (e) {
      results.push({ channel: ch.id, ok: false, error: e?.name === "AbortError" ? "timeout" : e?.message || String(e) });
    } finally {
      clearTimeout(timer);
    }
  }
  return { at: deps.now(), event: msg.event, title: msg.title, results };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/extract.ts
var import_node_crypto2 = require("node:crypto");
var PROMPT_TEXT_LIMIT = 14e3;
var PROMPT_LINK_LIMIT = 120;
function stableId(...parts) {
  return (0, import_node_crypto2.createHash)("sha1").update(parts.join("")).digest("hex").slice(0, 12);
}
function normalizeText(s2) {
  return String(s2 || "").normalize("NFKC").replace(/[​-‏⁠﻿]/g, "").replace(/\s+/g, " ").trim();
}
function tidyText(s2) {
  return String(s2 || "").replace(/[\u200b-\u200f\u2060\ufeff]/g, "").replace(/\s+/g, " ").trim();
}
function compactText(s2) {
  return normalizeText(s2).toLowerCase().replace(/[\s·•|,，.。:：;；!！?？"'“”‘’()（）[\]【】<>《》\-—_/\\#@~`^*+=…]/g, "");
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
  const s2 = normalizeText(String(raw ?? "")).replace(/(\d),(?=\d{3}(?!\d))/g, "$1");
  const m = NUM_TOKEN.exec(s2);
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
function escapeRe(s2) {
  return s2.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
  const probe2 = t.slice(0, Math.min(t.length, 16));
  if (probe2.length < 2) return "";
  const at = pageNormalized.indexOf(probe2);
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
  const s2 = String(text || "").replace(/```(?:json)?/gi, "");
  const a = s2.indexOf("{");
  const b2 = s2.lastIndexOf("}");
  if (a < 0 || b2 <= a) throw new Error("NO_JSON");
  return JSON.parse(s2.slice(a, b2 + 1));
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
    '\u8F93\u51FA JSON\uFF1A{"items":[{"title":"\u4F5C\u54C1\u6807\u9898\u6216\u63CF\u8FF0\u5F00\u5934\uFF08\u9875\u9762\u539F\u6587\uFF09","publishedAt":"\u53D1\u5E03\u65F6\u95F4\u539F\u6587","plays":"\u64AD\u653E / \u89C2\u770B\u91CF\u539F\u6587\uFF0C\u5982 1.2\u4E07","likes":"\u70B9\u8D5E\u539F\u6587","comments":"\u8BC4\u8BBA\u6570\u539F\u6587","shares":"\u5206\u4EAB / \u8F6C\u53D1\u539F\u6587","collects":"\u6536\u85CF\u539F\u6587","status":"\u9875\u9762\u4E0A\u5199\u7740\u7684\u4F5C\u54C1\u72B6\u6001\u539F\u6587\uFF08\u5982 \u5BA1\u6838\u4E2D / \u5DF2\u53D1\u5E03 / \u5DF2\u4E0B\u67B6 / \u8FDD\u89C4 / \u4EC5\u81EA\u5DF1\u53EF\u89C1\uFF09\uFF0C\u6CA1\u6709\u5C31\u7A7A","url":"\u4F5C\u54C1\u94FE\u63A5\uFF0C\u53EA\u80FD\u4ECE\u94FE\u63A5\u6E05\u5355\u91CC\u539F\u6837\u9009\uFF0C\u6CA1\u6709\u5C31\u7A7A"}]}',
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
function profilePrompt(platformName, page) {
  return [
    `\u4E0B\u9762\u662F\u4E00\u4F4D\u521B\u4F5C\u8005\u5728${platformName}\u300C\u4ED6\u81EA\u5DF1\u8D26\u53F7\u300D\u7684\u540E\u53F0\u9996\u9875 / \u672C\u4EBA\u4E3B\u9875\u4E0A\u80FD\u770B\u5230\u7684\u6587\u5B57\u3002\u8BF7\u627E\u51FA\u8D26\u53F7\u8D44\u6599\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u6570\u5B57\u7167\u6284\u539F\u6587\uFF08\u5982 1.2\u4E07\u30013,456\uFF09\uFF0C\u4E0D\u8981\u6362\u7B97\u3001\u4E0D\u8981\u4F30\u7B97\uFF1B\u9875\u9762\u4E0A\u6CA1\u6709\u7684\u7559\u7A7A\u5B57\u7B26\u4E32\u3002",
    '\u8F93\u51FA JSON\uFF1A{"nickname":"\u8D26\u53F7\u6635\u79F0\u539F\u6587","followers":"\u7C89\u4E1D / \u5173\u6CE8\u8005 / \u8BA2\u9605\u8005\u6570\u539F\u6587","following":"\u5173\u6CE8\u6570\u539F\u6587","likesTotal":"\u83B7\u8D5E / \u603B\u70B9\u8D5E\u539F\u6587","worksCount":"\u4F5C\u54C1 / \u5E16\u5B50\u6570\u539F\u6587"}',
    "\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    pagePromptBlock(page)
  ].join("\n");
}
var PROFILE_LABELS = {
  followers: /粉丝|关注者|订阅者|订阅|followers?|subscribers?|fans/i,
  following: /关注|following/i,
  likesTotal: /获赞|赞|点赞|likes?/i,
  worksCount: /作品|帖子|笔记|视频|posts?|videos?|notes?/i
};
function verifyProfile(platform, raw, page, now) {
  const forms = pageForms(page);
  const metrics = {};
  const rawOut = {};
  const unverified = [];
  for (const key of PROFILE_METRIC_KEYS) {
    const v = tidyText(String(raw?.[key] ?? "")).slice(0, 30);
    if (!v) continue;
    let ok = false;
    if (numberToken(v)) {
      const text = forms.normalized;
      const re = new RegExp(PROFILE_LABELS[key].source, "gi");
      let m;
      while (!ok && (m = re.exec(text))) {
        const win = text.slice(Math.max(0, m.index - 30), m.index + m[0].length + 30);
        if (numberAppearsIn(win, v)) ok = true;
        if (m[0].length === 0) re.lastIndex += 1;
      }
    }
    if (ok) {
      metrics[key] = parseCount(v);
      rawOut[key] = v;
    } else {
      metrics[key] = null;
      unverified.push(key);
    }
  }
  const nick = tidyText(String(raw?.nickname || "")).slice(0, 60);
  return {
    platform,
    ...nick && appearsIn(forms.compact, nick) ? { nickname: nick } : {},
    metrics,
    raw: rawOut,
    unverified,
    fetchedAt: now,
    sourceUrl: String(page.url || "")
  };
}
function verifyWorks(def, rawItems, page, now) {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, 50) : [];
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  const droppedKeys = /* @__PURE__ */ new Set();
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const title = tidyText(String(row.title || "")).slice(0, 200);
    const url = verifiedLink(forms.links, row.url);
    const id = stableId(def.id, url || compactText(title).slice(0, 40), normalizeText(String(row.publishedAt || "")));
    if (!title || !appearsIn(forms.compact, title)) {
      droppedKeys.add(id);
      continue;
    }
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
    const status = tidyText(String(row.status || "")).slice(0, 30);
    items.push({
      id,
      platform: def.id,
      title,
      ...publishedAt && appearsIn(forms.compact, publishedAt) ? { publishedAt } : {},
      ...status && around && appearsIn(compactText(around), status) ? { status } : {},
      ...url ? { url } : {},
      metrics,
      raw,
      unverified,
      fetchedAt: now
    });
  }
  return { items, dropped: droppedKeys.size, droppedKeys: [...droppedKeys] };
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
function localDate(ts5) {
  const d = new Date(ts5);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function csvCell(v) {
  const s2 = v == null ? "" : String(v);
  return /[",\n\r]/.test(s2) ? `"${s2.replace(/"/g, '""')}"` : s2;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/service.ts
var F = {
  state: `${DATA_DIR}/state.json`,
  tasks: `${DATA_DIR}/tasks.json`,
  works: `${DATA_DIR}/works.json`,
  comments: `${DATA_DIR}/comments.json`,
  monitors: `${DATA_DIR}/monitors.json`,
  activity: `${DATA_DIR}/activity.json`
};
var MONITOR_MANUAL_GAP_MIN = 30;
var MAX_MONITORS = 20;
var MONITOR_INTERVALS = [0, 1, 3, 6, 12, 24];
var MONITOR_LOCK_MS = 3 * 6e4;
var MAX_COMMENTS = 600;
var MAX_AUDIT = 300;
var MAX_RUNS_PER_MONITOR = 20;
var MAX_SNAPSHOT_DAYS = 180;
var MAX_TASKS = 300;
var MAX_WORKS = 300;
var MAX_GROUPS = 30;
var MAX_TAGS = 8;
var DESKTOP_CHANNEL = { id: "desktop", kind: "desktop", name: "", enabled: true };
var SEALED = /^sealed:/;
function safeFileName(s2) {
  return String(s2 || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || "work";
}
var CreatorHubService = class {
  constructor(deps) {
    this.deps = deps;
    this.io = deps.io;
    this.writeText = deps.writeText;
    this.download = deps.download;
  }
  monitorLock = null;
  io;
  writeText;
  download;
  now() {
    return this.deps.now ? this.deps.now() : Date.now();
  }
  platforms() {
    return this.deps.platforms ? this.deps.platforms() : CREATOR_PLATFORMS.map((p) => ({ ...p }));
  }
  def(platform) {
    if (!isCreatorPlatformId(platform)) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n2.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(platform) }));
    const d = this.platforms().find((p) => p.id === platform);
    if (!d) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n2.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(platform) }));
    return d;
  }
  // ── 存储 ──────────────────────────────────────────────
  state() {
    const s2 = this.deps.io.read(F.state, {});
    return {
      accounts: s2.accounts && typeof s2.accounts === "object" ? s2.accounts : {},
      settings: s2.settings && typeof s2.settings === "object" ? s2.settings : {},
      audit: Array.isArray(s2.audit) ? s2.audit : [],
      guards: s2.guards && typeof s2.guards === "object" ? s2.guards : {},
      monitorLog: Array.isArray(s2.monitorLog) ? s2.monitorLog : [],
      meta: s2.meta && typeof s2.meta === "object" ? s2.meta : {},
      groups: Array.isArray(s2.groups) ? s2.groups : [],
      profiles: s2.profiles && typeof s2.profiles === "object" ? s2.profiles : {},
      followerSnapshots: Array.isArray(s2.followerSnapshots) ? s2.followerSnapshots : [],
      risk: s2.risk && typeof s2.risk === "object" ? s2.risk : {},
      notifyChannels: Array.isArray(s2.notifyChannels) && s2.notifyChannels.length ? s2.notifyChannels : [{ ...DESKTOP_CHANNEL }],
      notifyLog: Array.isArray(s2.notifyLog) ? s2.notifyLog : [],
      notifyLast: s2.notifyLast && typeof s2.notifyLast === "object" ? s2.notifyLast : {}
    };
  }
  saveState(s2) {
    s2.audit = s2.audit.slice(-MAX_AUDIT);
    this.deps.io.write(F.state, s2);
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
    const s2 = this.state();
    s2.audit.push({ at: this.now(), kind, detail, ...platform ? { platform } : {} });
    this.saveState(s2);
  }
  /** 操作审计全量（最多 300 条，新的在前） */
  auditList() {
    return [...this.state().audit].reverse();
  }
  /** 诊断面板「清理」：删掉 N 天前的操作记录与已结束的任务（进行中 / 等待 / 待核对的不动） */
  pruneHistory(days) {
    const d = Math.min(365, Math.max(0, Math.round(Number(days) || 0)));
    const cut2 = this.now() - d * 24 * 36e5;
    const s2 = this.state();
    const a0 = s2.audit.length;
    s2.audit = s2.audit.filter((x) => x.at >= cut2);
    const removedAudit = a0 - s2.audit.length;
    s2.audit.push({ at: this.now(), kind: "diag.clear", detail: (0, import_i18n2.t)("\u6E05\u7406 {n} \u5929\u524D\u7684\u8BB0\u5F55\uFF1A\u64CD\u4F5C {a} \u6761", { n: d, a: removedAudit }) });
    this.saveState(s2);
    const t = this.tasks();
    const t0 = t.items.length;
    t.items = t.items.filter((x) => !["done", "failed", "cancelled", "skipped"].includes(x.state) || (x.finishedAt || x.createdAt) >= cut2);
    this.deps.io.write(F.tasks, t);
    return { audit: removedAudit, tasks: t0 - t.items.length };
  }
  defaultDownloadDir() {
    return this.deps.io.dataPath(`${DATA_DIR}/downloads`);
  }
  downloadDir() {
    return this.state().settings.downloadDir || this.defaultDownloadDir();
  }
  boot() {
    const s2 = this.state();
    const w = this.works();
    const a = this.activity();
    const sc = SCENARIOS[scenarioOf(s2.settings.scenario)];
    return {
      platforms: this.platforms(),
      accounts: s2.accounts,
      accountMeta: s2.meta,
      groups: s2.groups,
      profiles: s2.profiles,
      followerSnapshots: s2.followerSnapshots,
      risk: s2.risk,
      tasks: this.tasks().items.slice(-200),
      notify: { channels: s2.notifyChannels.map((c) => maskChannel(this.openChannel(c))), log: s2.notifyLog.slice(-30).reverse() },
      works: w.byPlatform,
      snapshots: w.snapshots,
      comments: this.comments().items,
      monitors: this.monitors().items,
      publishes: a.publishes,
      downloads: a.downloads,
      audit: s2.audit.slice(-120).reverse(),
      settings: this.settings(),
      downloadDir: this.downloadDir(),
      limits: {
        readGapSec: sc.readGapSec,
        monitorManualGapMin: MONITOR_MANUAL_GAP_MIN,
        monitorHourlyCap: sc.monitorHourlyCap,
        maxMonitors: MAX_MONITORS,
        minIntervalHours: sc.minIntervalHours,
        cooldownLadderMin: sc.ladderMin
      },
      quietNow: inQuietHours(this.quiet(), new Date(this.now())),
      ...this.deps.appVersion ? { appVersion: this.deps.appVersion } : {}
    };
  }
  /** 设置（补齐默认值后返回） */
  settings() {
    const st = this.state().settings;
    return {
      ...st,
      scenario: scenarioOf(st.scenario),
      quietHours: normalizeQuiet(st.quietHours ?? DEFAULT_QUIET),
      patrolHours: [0, 6, 12, 24].includes(Number(st.patrolHours)) ? st.patrolHours : 12,
      zeroPlayHours: Math.min(168, Math.max(1, Number(st.zeroPlayHours) || 24)),
      worksScreens: Math.min(8, Math.max(1, Number(st.worksScreens) || 3)),
      notifyEvents: Object.fromEntries(NOTIFY_EVENTS.map((e) => [e, st.notifyEvents?.[e] !== false])),
      downloadOptions: normalizeDownloadOptions(st.downloadOptions),
      closeTabsAfterRead: !!st.closeTabsAfterRead
    };
  }
  quiet() {
    const st = this.state().settings;
    const q = normalizeQuiet(st.quietHours ?? DEFAULT_QUIET);
    return SCENARIOS[scenarioOf(st.scenario)].forceQuiet ? { ...q, enabled: true } : q;
  }
  account(platform) {
    return this.state().accounts[platform];
  }
  setSettings(patch) {
    const s2 = this.state();
    if (patch.replyPersona !== void 0) s2.settings.replyPersona = tidyText(String(patch.replyPersona)).slice(0, 200);
    if (patch.downloadDir !== void 0) s2.settings.downloadDir = String(patch.downloadDir || "").trim() || void 0;
    if (patch.scenario !== void 0) {
      const next = scenarioOf(patch.scenario);
      if (next !== scenarioOf(s2.settings.scenario)) s2.audit.push({ at: this.now(), kind: "risk.scenario", detail: next });
      s2.settings.scenario = next;
    }
    if (patch.quietHours !== void 0) s2.settings.quietHours = normalizeQuiet(patch.quietHours);
    if (patch.patrolHours !== void 0) s2.settings.patrolHours = [0, 6, 12, 24].includes(Number(patch.patrolHours)) ? Number(patch.patrolHours) : 12;
    if (patch.zeroPlayHours !== void 0) s2.settings.zeroPlayHours = Math.min(168, Math.max(1, Math.round(Number(patch.zeroPlayHours) || 24)));
    if (patch.worksScreens !== void 0) s2.settings.worksScreens = Math.min(8, Math.max(1, Math.round(Number(patch.worksScreens) || 3)));
    if (patch.background !== void 0) s2.settings.background = !!patch.background;
    if (patch.downloadOptions !== void 0) s2.settings.downloadOptions = normalizeDownloadOptions({ ...normalizeDownloadOptions(s2.settings.downloadOptions), ...patch.downloadOptions });
    if (patch.closeTabsAfterRead !== void 0) s2.settings.closeTabsAfterRead = !!patch.closeTabsAfterRead;
    if (patch.notifyEvents && typeof patch.notifyEvents === "object") {
      s2.settings.notifyEvents = Object.fromEntries(NOTIFY_EVENTS.map((e) => [e, patch.notifyEvents[e] !== false]));
    }
    this.saveState(s2);
    const min = SCENARIOS[scenarioOf(s2.settings.scenario)].minIntervalHours;
    const m = this.monitors();
    let changed = false;
    for (const t of m.items) {
      if (t.intervalHours > 0 && t.intervalHours < min) {
        t.intervalHours = nextInterval(min);
        changed = true;
      }
    }
    if (changed) this.deps.io.write(F.monitors, m);
    return this.settings();
  }
  // ── 账号矩阵 ──────────────────────────────────────────
  /** 按页面判定登录态（页面来自用户本人登录的浏览器标签） */
  checkLogin(platform, page) {
    const def = this.def(platform);
    const risk = detectRisk(page);
    const foreign = !urlBelongsToPlatform(def, page.url);
    const verdict = risk || foreign ? { status: "unknown", reason: risk ? "risk" : "foreign" } : detectLogin(page);
    const note = foreign ? (0, import_i18n2.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F {p0} \u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 80) }) : risk ? (0, import_i18n2.t)("\u9875\u9762\u51FA\u73B0\u5E73\u53F0\u9A8C\u8BC1 / \u9650\u9891\u63D0\u793A\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u7531\u4F60\u672C\u4EBA\u5904\u7406\u540E\u518D\u68C0\u6D4B") : verdict.reason === "empty" ? (0, import_i18n2.t)("\u9875\u9762\u662F\u7A7A\u767D\u7684\uFF0C\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u6765\uFF1A\u8BF7\u68C0\u67E5\u7F51\u7EDC\uFF1B\u5F00\u7740\u7CFB\u7EDF\u4EE3\u7406 / VPN \u7684\uFF0C\u628A {p0} \u7684\u7F51\u5740\u8BBE\u4E3A\u76F4\u8FDE\uFF0C\u518D\u70B9\u300C\u68C0\u6D4B\u767B\u5F55\u6001\u300D", { p0: platformLabel(def.id) }) : verdict.status === "logged_in" ? (0, import_i18n2.t)("\u5DF2\u5728\u521B\u4F5C\u8005\u540E\u53F0\u9875\u9762\u770B\u5230\u767B\u5F55\u540E\u7684\u5185\u5BB9") : verdict.status === "logged_out" ? (0, import_i18n2.t)("\u9875\u9762\u505C\u5728\u767B\u5F55\u9875\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7") : (0, import_i18n2.t)("\u65E0\u6CD5\u4ECE\u9875\u9762\u5224\u65AD\u662F\u5426\u5DF2\u767B\u5F55\uFF1A\u8BF7\u770B\u4E00\u773C\u6D4F\u89C8\u5668\u91CC\u7684\u9875\u9762\uFF0C\u5DF2\u767B\u5F55\u5C31\u70B9\u300C\u6211\u5DF2\u767B\u5F55\u300D");
    if (risk) this.trip(def.id, risk);
    const s2 = this.state();
    const prev = s2.accounts[def.id];
    const account = { ...prev || {}, platform: def.id, status: verdict.status, confirmedBy: "page", checkedAt: this.now(), note };
    if (!(verdict.status === "unknown" && prev?.status === "logged_in" && prev.confirmedBy === "user")) s2.accounts[def.id] = account;
    s2.audit.push({ at: this.now(), kind: "login.check", platform: def.id, detail: `${verdict.status}${risk ? ` \xB7 risk:${risk}` : ""}` });
    this.saveState(s2);
    if (!risk && !foreign) this.readOk(def.id);
    if (prev?.status === "logged_in" && s2.accounts[def.id].status === "logged_out") {
      this.notify("login_invalid", (0, import_i18n2.t)("{p0} \u767B\u5F55\u5DF2\u5931\u6548", { p0: platformLabel(def.id) }), (0, import_i18n2.t)("\u8BF7\u5728\u5DE5\u4F5C\u53F0\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u91CC\u91CD\u65B0\u767B\u5F55\u4F60\u7684\u8D26\u53F7"), def.id);
    }
    return { account: s2.accounts[def.id], risk };
  }
  /** 用户看过页面后自己确认（页面判断不了时的兜底） */
  confirmLogin(platform, status) {
    const def = this.def(platform);
    const st = status === "logged_out" ? "logged_out" : "logged_in";
    const s2 = this.state();
    s2.accounts[def.id] = {
      ...s2.accounts[def.id] || {},
      platform: def.id,
      status: st,
      confirmedBy: "user",
      checkedAt: this.now(),
      note: st === "logged_in" ? (0, import_i18n2.t)("\u4F60\u5DF2\u786E\u8BA4\u5728\u6D4F\u89C8\u5668\u91CC\u767B\u5F55") : (0, import_i18n2.t)("\u4F60\u5DF2\u6807\u8BB0\u4E3A\u672A\u767B\u5F55")
    };
    s2.audit.push({ at: this.now(), kind: "login.confirm", platform: def.id, detail: st });
    this.saveState(s2);
    return s2.accounts[def.id];
  }
  /** 作品在本人主页上的平台：记下用户自己的主页链接（读本账号作品只认它） */
  setProfile(platform, url) {
    const def = this.def(platform);
    if (!def.worksOnProfile) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n2.t)("{p0} \u7684\u4F5C\u54C1\u5728\u521B\u4F5C\u8005\u540E\u53F0\u8BFB\u53D6\uFF0C\u4E0D\u9700\u8981\u586B\u4E3B\u9875", { p0: platformLabel(def.id) }));
    const u = tidyText(String(url || "")).slice(0, 500);
    if (!urlBelongsToPlatform(def, u)) throw new CreatorHubError("BAD_URL", (0, import_i18n2.t)("\u8FD9\u4E0D\u662F {p0} \u7684\u4E3B\u9875\u5730\u5740", { p0: platformLabel(def.id) }));
    const s2 = this.state();
    s2.accounts[def.id] = { ...s2.accounts[def.id] || { platform: def.id, status: "unknown" }, profileUrl: u };
    s2.audit.push({ at: this.now(), kind: "login.profile", platform: def.id, detail: u });
    this.saveState(s2);
    return s2.accounts[def.id];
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
  beginRead(platform, kind, trigger) {
    const def = this.def(platform);
    const k = kind === "comments" ? "comments" : "works";
    const s2 = this.state();
    if (s2.accounts[def.id]?.status !== "logged_in") {
      throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n2.t)("{p0} \u8FD8\u6CA1\u6709\u786E\u8BA4\u767B\u5F55\uFF1A\u8BF7\u5148\u5728\u7B2C 1 \u6B65\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7\u5E76\u68C0\u6D4B\u767B\u5F55\u6001", { p0: platformLabel(def.id) }));
    }
    const profileUrl = s2.accounts[def.id]?.profileUrl || "";
    if (k === "works" && def.worksOnProfile && !profileUrl) {
      throw new CreatorHubError("NO_PROFILE", (0, import_i18n2.t)("{p0} \u7684\u4F5C\u54C1\u5728\u4F60\u672C\u4EBA\u4E3B\u9875\u4E0A\uFF1A\u8BF7\u5148\u5728\u7B2C 1 \u6B65\u586B\u5199\u4F60\u81EA\u5DF1\u7684\u4E3B\u9875\u94FE\u63A5", { p0: platformLabel(def.id) }));
    }
    this.gate(def.id, trigger === "auto" ? "auto" : "manual");
    const gap = SCENARIOS[scenarioOf(s2.settings.scenario)].readGapSec;
    const key = `${k}:${def.id}`;
    const last = s2.guards[key] || 0;
    const wait = Math.ceil((last + gap * 1e3 - this.now()) / 1e3);
    if (wait > 0) throw new CreatorHubError("TOO_SOON", (0, import_i18n2.t)("\u4E3A\u907F\u514D\u9891\u7E41\u8BBF\u95EE\u5E73\u53F0\uFF0C\u540C\u4E00\u9875\u9762 {p0} \u79D2\u5185\u53EA\u8BFB\u4E00\u6B21\uFF0C\u8BF7 {p1} \u79D2\u540E\u518D\u8BD5", { p0: gap, p1: wait }));
    const fresh = this.state();
    fresh.guards[key] = this.now();
    this.saveState(fresh);
    return { url: k === "comments" ? def.urls.comments : def.worksOnProfile ? profileUrl : def.urls.works, browser: def.browser, worksOnProfile: def.worksOnProfile };
  }
  assertNoRisk(def, page) {
    const risk = detectRisk(page);
    if (!risk) return;
    const why = this.trip(def.id, risk);
    throw new CreatorHubError("PLATFORM_CHALLENGE", why);
  }
  assertOwnPage(def, page, kind) {
    const profileUrl = this.state().accounts[def.id]?.profileUrl;
    if (!this.isOwnPage(def, page.url, kind, profileUrl)) {
      throw new CreatorHubError("NOT_OWN_PAGE", (0, import_i18n2.t)("\u8FD9\u4E0D\u662F\u4F60\u672C\u8D26\u53F7\u7684\u9875\u9762\uFF08{p0}\uFF09\uFF1A\u672C\u8D26\u53F7\u4F5C\u54C1\u4E0E\u8BC4\u8BBA\u53EA\u4ECE\u521B\u4F5C\u8005\u540E\u53F0\u3001\u8BC4\u8BBA\u9875\u6216\u4F60\u5728\u7B2C 1 \u6B65\u586B\u5199\u7684\u672C\u4EBA\u4E3B\u9875\u8BFB\u53D6\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: String(page.url || "").slice(0, 80) }));
    }
    if (compactText(page.text).length < 20) throw new CreatorHubError("EMPTY_PAGE", (0, import_i18n2.t)("\u9875\u9762\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u5185\u5BB9\uFF0C\u8BF7\u7B49\u9875\u9762\u663E\u793A\u51FA\u5217\u8868\u540E\u518D\u8BFB"));
  }
  async llmText(module2, prompt, timeoutMs = 18e4) {
    try {
      return await this.deps.llm(module2, prompt, timeoutMs);
    } catch (e) {
      throw new CreatorHubError("LLM_ERROR", (0, import_i18n2.t)("\u8C03\u7528\u6A21\u578B\u5931\u8D25\uFF1A{p0}", { p0: e?.message || String(e) }));
    }
  }
  async llmJson(module2, prompt, timeoutMs = 18e4) {
    let text = "";
    try {
      text = await this.deps.llm(module2, prompt, timeoutMs);
    } catch (e) {
      throw new CreatorHubError("LLM_ERROR", (0, import_i18n2.t)("\u8C03\u7528\u6A21\u578B\u5931\u8D25\uFF1A{p0}", { p0: e?.message || String(e) }));
    }
    try {
      return parseJsonLoose(text);
    } catch {
      throw new CreatorHubError("LLM_FORMAT", (0, import_i18n2.t)("\u6A21\u578B\u6CA1\u6709\u6309\u8981\u6C42\u8FD4\u56DE\u7ED3\u6784\u5316\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5"));
    }
  }
  // ── 作品与数据 ────────────────────────────────────────
  /**
   * 收一屏作品。batch 相同的几屏合并成一份（多屏读取：第 1 屏替换旧列表，后面几屏按 id 追加）；
   * 返回 newInBatch = 这一屏新认出几条（0 说明列表到底了或没加载出新内容，渲染层就停）。
   */
  async ingestWorks(platform, page, batch) {
    const def = this.def(platform);
    this.assertNoRisk(def, page);
    this.assertOwnPage(def, page, "works");
    const json = await this.llmJson("works", worksPrompt(platformLabel(def.id), page));
    const now = this.now();
    const verified = verifyWorks(def, json?.items, page, now);
    const w = this.works();
    const prev = w.byPlatform[def.id];
    const prevIds = new Set((prev?.items || []).map((x) => x.id));
    const batchId = batch ? String(batch).slice(0, 60) : "";
    const sameBatch = !!batchId && prev?.batch === batchId;
    let items = verified.items;
    let newInBatch = items.length;
    if (sameBatch) {
      const have = new Set(prev.items.map((x) => x.id));
      const fresh = items.filter((x) => !have.has(x.id));
      newInBatch = fresh.length;
      items = [...prev.items.map((x) => items.find((y) => y.id === x.id) || x), ...fresh].slice(0, MAX_WORKS);
    }
    const keptIds = new Set(items.map((x) => x.id));
    const prevKeys = sameBatch ? prev.droppedKeys : [];
    const droppedKeys = [.../* @__PURE__ */ new Set([...prevKeys || [], ...verified.droppedKeys])].filter((k) => !keptIds.has(k)).slice(-MAX_WORKS);
    const dropped = sameBatch && !prevKeys ? prev.dropped + verified.dropped : droppedKeys.length;
    const works = { platform: def.id, fetchedAt: now, sourceUrl: String(page.url || ""), items, dropped, droppedKeys, ...batchId ? { batch: batchId, screens: (sameBatch ? prev.screens || 1 : 0) + 1 } : {} };
    const beforeIssues = new Set(healthIssues(w.byPlatform, this.settings().zeroPlayHours || 24, now).map((i) => `${i.workId}:${i.kind}`));
    w.byPlatform[def.id] = works;
    const sum2 = (k) => items.reduce((acc, it) => acc + (typeof it.metrics[k] === "number" ? it.metrics[k] : 0), 0);
    const snapshot = { platform: def.id, date: localDate(now), count: items.length, plays: sum2("plays"), likes: sum2("likes"), comments: sum2("comments"), shares: sum2("shares") };
    w.snapshots = [...w.snapshots.filter((x) => !(x.platform === def.id && x.date === snapshot.date)), snapshot].sort((a, b2) => a.date.localeCompare(b2.date)).slice(-MAX_SNAPSHOT_DAYS * 11);
    this.deps.io.write(F.works, w);
    const unverified = items.reduce((acc, it) => acc + it.unverified.length, 0);
    this.audit("works.read", (0, import_i18n2.t)("\u8BFB\u53D6 {p0} \u6761\u4F5C\u54C1\uFF08\u4E22\u5F03 {p1} \u6761\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF0C{p2} \u4E2A\u6570\u5B57\u672A\u6838\u5B9E\uFF09", { p0: items.length, p1: dropped, p2: unverified }), def.id);
    this.readOk(def.id);
    const issues = healthIssues({ [def.id]: works }, this.settings().zeroPlayHours || 24, now).filter((i) => !beforeIssues.has(`${i.workId}:${i.kind}`));
    if (issues.length) {
      this.notify(
        "work_health",
        (0, import_i18n2.t)("{p0} \u6709 {p1} \u6761\u4F5C\u54C1\u9700\u8981\u5173\u6CE8", { p0: platformLabel(def.id), p1: issues.length }),
        issues.slice(0, 3).map((i) => `\xB7 ${i.title.slice(0, 30)}\uFF08${i.kind === "zero_play" ? (0, import_i18n2.t)("\u53D1\u5E03\u540E\u4ECD 0 \u64AD\u653E") : i.detail}\uFF09`).join("\n"),
        `${def.id}:${issues.map((i) => i.workId).join(",").slice(0, 80)}`
      );
    }
    return { works, added: items.filter((x) => !prevIds.has(x.id)).length, unverified, snapshot, newInBatch };
  }
  exportWorks(platform) {
    const w = this.works();
    const ids3 = platform ? [this.def(platform).id] : Object.keys(w.byPlatform);
    const rows = [[(0, import_i18n2.t)("\u5E73\u53F0"), (0, import_i18n2.t)("\u6807\u9898"), (0, import_i18n2.t)("\u53D1\u5E03\u65F6\u95F4"), (0, import_i18n2.t)("\u64AD\u653E"), (0, import_i18n2.t)("\u70B9\u8D5E"), (0, import_i18n2.t)("\u8BC4\u8BBA"), (0, import_i18n2.t)("\u5206\u4EAB"), (0, import_i18n2.t)("\u6536\u85CF"), (0, import_i18n2.t)("\u94FE\u63A5"), (0, import_i18n2.t)("\u672A\u6838\u5B9E"), (0, import_i18n2.t)("\u8BFB\u53D6\u65F6\u95F4")].map(csvCell).join(",")];
    for (const id of ids3) {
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
    if (rows.length === 1) throw new CreatorHubError("NO_DATA", (0, import_i18n2.t)("\u8FD8\u6CA1\u6709\u8BFB\u53D6\u8FC7\u4F5C\u54C1\u6570\u636E"));
    const file = (0, import_node_path.join)(this.downloadDir(), `${(0, import_i18n2.t)("\u4F5C\u54C1\u6570\u636E")}-${localDate(this.now())}-${this.now() % 1e5}.csv`);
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
    this.audit("comments.read", (0, import_i18n2.t)("\u65B0\u589E {p0} \u6761\u8BC4\u8BBA\uFF08\u4E22\u5F03 {p1} \u6761\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF09", { p0: added, p1: dropped }), def.id);
    this.readOk(def.id);
    if (added > 0) this.notify("comment_new", (0, import_i18n2.t)("{p0} \u65B0\u589E {p1} \u6761\u8BC4\u8BBA", { p0: platformLabel(def.id), p1: added }), (0, import_i18n2.t)("\u5728\u5DE5\u4F5C\u53F0\u300C\u8BC4\u8BBA\u76D1\u63A7\u300D\u91CC\u8D77\u8349\u56DE\u590D\uFF0C\u786E\u8BA4\u540E\u7531\u4F60\u5728\u5E73\u53F0\u4E0A\u53D1\u51FA"), `${def.id}:${now}`);
    return { added, dropped, total: c.items.filter((x) => x.platform === def.id).length };
  }
  async draftReplies(ids3, persona) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String).slice(0, 20));
    if (!want.size) throw new CreatorHubError("NO_SELECTION", (0, import_i18n2.t)("\u5148\u52FE\u9009\u8981\u8D77\u8349\u56DE\u590D\u7684\u8BC4\u8BBA\uFF08\u4E00\u6B21\u6700\u591A 20 \u6761\uFF09"));
    const c = this.comments();
    const picked = c.items.filter((x) => want.has(x.id) && x.status !== "sent");
    if (!picked.length) throw new CreatorHubError("NO_SELECTION", (0, import_i18n2.t)("\u52FE\u9009\u7684\u8BC4\u8BBA\u90FD\u5DF2\u5904\u7406\u8FC7"));
    const s2 = this.state();
    const p = persona !== void 0 ? tidyText(String(persona)).slice(0, 200) : s2.settings.replyPersona || "";
    if (persona !== void 0) {
      s2.settings.replyPersona = p;
      this.saveState(s2);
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
    this.audit("comments.draft", (0, import_i18n2.t)("AI \u8D77\u8349 {p0} \u6761\u56DE\u590D\uFF08\u672A\u53D1\u9001\uFF09", { p0: applied }));
    return fresh.items.filter((x) => want.has(x.id));
  }
  /**
   * 人工确认流：new/drafted →（人确认文字）approved →（人在平台页面上发出后点「我已发出」）sent；任何时候可 skipped。
   * 没经过 approved 不许直接标 sent —— 「发出」必须是人看过定稿的那段文字。
   */
  updateComment(id, patch) {
    const c = this.comments();
    const it = c.items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u8BC4\u8BBA"));
    const next = String(patch.status || "");
    const editable = it.status === "new" || it.status === "drafted";
    if (it.status === "sent") throw new CreatorHubError("ALREADY_SENT", (0, import_i18n2.t)("\u8FD9\u6761\u56DE\u590D\u5DF2\u7ECF\u53D1\u51FA\uFF0C\u4E0D\u80FD\u518D\u4FEE\u6539"));
    if (next === "sent") {
      const incoming = patch.final === void 0 ? it.final : tidyText(String(patch.final)).slice(0, 500);
      if (it.status !== "approved" || !it.final || incoming !== it.final) throw new CreatorHubError("NOT_APPROVED", (0, import_i18n2.t)("\u5148\u786E\u8BA4\u56DE\u590D\u6587\u5B57\uFF0C\u518D\u5230\u5E73\u53F0\u9875\u9762\u53D1\u51FA"));
      it.status = "sent";
      it.sentAt = this.now();
    } else if (next === "approved") {
      if (!editable && it.status !== "approved") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n2.t)("\u8FD9\u6761\u8BC4\u8BBA\u5DF2\u8DF3\u8FC7\uFF0C\u5148\u6539\u56DE\u5F85\u5904\u7406\u518D\u786E\u8BA4"));
      const text = patch.final === void 0 ? it.final || "" : tidyText(String(patch.final)).slice(0, 500);
      if (!text) throw new CreatorHubError("EMPTY_REPLY", (0, import_i18n2.t)("\u56DE\u590D\u5185\u5BB9\u662F\u7A7A\u7684\uFF0C\u5199\u597D\u518D\u786E\u8BA4"));
      it.final = text;
      it.status = "approved";
    } else if (next === "skipped") {
      it.status = "skipped";
    } else if (next === "new") {
      it.status = it.draft !== void 0 ? "drafted" : "new";
    } else if (patch.final !== void 0) {
      if (!editable) throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n2.t)("\u786E\u8BA4\u8FC7\u7684\u56DE\u590D\u8981\u5148\u70B9\u300C\u6539\u56DE\u590D\u300D\u518D\u4FEE\u6539"));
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
    if (!query) throw new CreatorHubError("EMPTY", kind === "profile" ? (0, import_i18n2.t)("\u8BF7\u586B\u5199\u516C\u5F00\u4E3B\u9875\u5730\u5740") : (0, import_i18n2.t)("\u8BF7\u586B\u5199\u5173\u952E\u8BCD"));
    if (kind === "keyword" && (!def.monitor.keyword || !def.urls.search)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n2.t)("{p0} \u6CA1\u6709\u7F51\u9875\u7248\u516C\u5F00\u641C\u7D22\uFF0C\u6682\u4E0D\u652F\u6301\u5173\u952E\u8BCD\u76D1\u63A7", { p0: platformLabel(def.id) }));
    if (kind === "profile") {
      if (!def.monitor.profile) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n2.t)("{p0} \u6682\u4E0D\u652F\u6301\u4E3B\u9875\u76D1\u63A7", { p0: platformLabel(def.id) }));
      if (!urlBelongsToPlatform(def, query)) throw new CreatorHubError("BAD_URL", (0, import_i18n2.t)("\u8FD9\u4E0D\u662F {p0} \u7684\u4E3B\u9875\u5730\u5740", { p0: platformLabel(def.id) }));
    }
    let intervalHours = MONITOR_INTERVALS.includes(Number(input.intervalHours)) ? Number(input.intervalHours) : 0;
    const minH = SCENARIOS[scenarioOf(this.state().settings.scenario)].minIntervalHours;
    if (intervalHours > 0 && intervalHours < minH) intervalHours = nextInterval(minH);
    const m = this.monitors();
    const id = input.id ? String(input.id) : "";
    const existing = id ? m.items.find((x) => x.id === id) : void 0;
    if (existing) {
      Object.assign(existing, { platform: def.id, kind, query, intervalHours });
    } else {
      if (m.items.length >= MAX_MONITORS) throw new CreatorHubError("TOO_MANY", (0, import_i18n2.t)("\u6700\u591A {p0} \u6761\u76D1\u63A7\uFF0C\u5148\u5220\u6389\u4E0D\u7528\u7684", { p0: MAX_MONITORS }));
      if (m.items.some((x) => x.platform === def.id && x.kind === kind && x.query === query)) throw new CreatorHubError("DUPLICATE", (0, import_i18n2.t)("\u5DF2\u7ECF\u6709\u4E00\u6837\u7684\u76D1\u63A7\u4E86"));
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
    return this.monitors().items.filter((t) => !t.pausedReason && t.intervalHours > 0 && (!t.lastRunAt || now - t.lastRunAt >= t.intervalHours * 36e5)).sort((a, b2) => (a.lastRunAt || 0) - (b2.lastRunAt || 0)).map((t) => t.id);
  }
  beginMonitor(id, trigger) {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    const def = this.def(t.platform);
    const now = this.now();
    if (t.pausedReason) throw new CreatorHubError("PAUSED", (0, import_i18n2.t)("\u8FD9\u6761\u76D1\u63A7\u5DF2\u6682\u505C\uFF1A{p0}\u3002\u786E\u8BA4\u95EE\u9898\u5DF2\u5904\u7406\u540E\u70B9\u300C\u6062\u590D\u300D", { p0: t.pausedReason }));
    this.gate(def.id, trigger === "schedule" ? "auto" : "manual");
    if (this.monitorLock && this.monitorLock.until > now && this.monitorLock.id !== t.id) throw new CreatorHubError("BUSY", (0, import_i18n2.t)("\u4E0A\u4E00\u6761\u76D1\u63A7\u8FD8\u5728\u8BFB\u53D6\uFF0C\u7B49\u5B83\u7ED3\u675F\u518D\u8BD5"));
    if (trigger === "schedule") {
      if (!(t.intervalHours > 0) || t.lastRunAt && now - t.lastRunAt < t.intervalHours * 36e5) throw new CreatorHubError("NOT_DUE", (0, import_i18n2.t)("\u8FD8\u6CA1\u5230\u8FD9\u6761\u76D1\u63A7\u7684\u68C0\u67E5\u65F6\u95F4"));
    } else if (t.lastRunAt && now - t.lastRunAt < MONITOR_MANUAL_GAP_MIN * 6e4) {
      const wait = Math.ceil((t.lastRunAt + MONITOR_MANUAL_GAP_MIN * 6e4 - now) / 6e4);
      throw new CreatorHubError("TOO_SOON", (0, import_i18n2.t)("\u540C\u4E00\u6761\u76D1\u63A7 {p0} \u5206\u949F\u5185\u53EA\u67E5\u4E00\u6B21\uFF0C\u8FD8\u8981\u7B49 {p1} \u5206\u949F", { p0: MONITOR_MANUAL_GAP_MIN, p1: wait }));
    }
    const s2 = this.state();
    const cap = SCENARIOS[scenarioOf(s2.settings.scenario)].monitorHourlyCap;
    s2.monitorLog = s2.monitorLog.filter((x) => now - x < 36e5);
    if (s2.monitorLog.length >= cap) throw new CreatorHubError("HOURLY_CAP", (0, import_i18n2.t)("\u5168\u90E8\u76D1\u63A7\u6BCF\u5C0F\u65F6\u6700\u591A\u67E5 {p0} \u6B21\uFF0C\u8FD9\u4E2A\u5C0F\u65F6\u5DF2\u7ECF\u7528\u5B8C\uFF0C\u7A0D\u540E\u518D\u8BD5", { p0: cap }));
    s2.monitorLog.push(now);
    this.saveState(s2);
    const url = this.monitorUrl(def, t);
    if (!url) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n2.t)("{p0} \u6682\u4E0D\u652F\u6301\u8FD9\u79CD\u76D1\u63A7", { p0: platformLabel(def.id) }));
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
      throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    }
    const def = this.def(t.platform);
    try {
      const risk = detectRisk(page);
      if (risk) {
        const reason = this.trip(def.id, risk);
        return { target: t, paused: reason };
      }
      if (!urlBelongsToPlatform(def, page.url)) throw new CreatorHubError("WRONG_PAGE", (0, import_i18n2.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F {p0} \u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 80) }));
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
      this.readOk(def.id);
      const fresh2 = items.filter((x) => x.isNew);
      if (fresh2.length) {
        this.notify(
          "monitor_new",
          (0, import_i18n2.t)("{p0}\u300C{p1}\u300D\u51FA\u73B0 {p2} \u6761\u65B0\u5185\u5BB9", { p0: platformLabel(def.id), p1: t.query.slice(0, 30), p2: fresh2.length }),
          fresh2.slice(0, 3).map((x) => `\xB7 ${x.title.slice(0, 40)}`).join("\n"),
          `${t.id}:${this.now()}`
        );
      }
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
      throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    }
    t.pausedReason = (0, import_i18n2.t)("\u8BFB\u53D6\u51FA\u9519\uFF1A{p0}", { p0: tidyText(String(error || "")).slice(0, 160) || (0, import_i18n2.t)("\u672A\u77E5\u9519\u8BEF") });
    this.deps.io.write(F.monitors, m);
    this.releaseMonitorLock(t.id);
    this.audit("monitor.pause", t.pausedReason, t.platform);
    return t;
  }
  resumeMonitor(id) {
    const m = this.monitors();
    const t = m.items.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    delete t.pausedReason;
    this.deps.io.write(F.monitors, m);
    this.audit("monitor.resume", t.query, t.platform);
    return t;
  }
  // ── 多平台发布（只留记录；真正的上传 / 提交走宿主现成发布链路，最后一步由人点） ──
  async suggestCaptions(title, brief, platforms) {
    const t = tidyText(String(title || "")).slice(0, 120);
    if (!t) throw new CreatorHubError("EMPTY", (0, import_i18n2.t)("\u5148\u586B\u6807\u9898"));
    const ids3 = (Array.isArray(platforms) ? platforms : []).filter(isCreatorPlatformId);
    if (!ids3.length) throw new CreatorHubError("EMPTY", (0, import_i18n2.t)("\u5148\u52FE\u9009\u8981\u53D1\u5E03\u7684\u5E73\u53F0"));
    const json = await this.llmJson("captions", captionPrompt(t, tidyText(String(brief || "")).slice(0, 1e3), ids3.map((id) => ({ id, name: platformLabel(id) }))));
    const out = {};
    for (const id of ids3) {
      const v = json?.captions?.[id];
      if (typeof v === "string" && v.trim()) out[id] = v.trim().slice(0, 2e3);
    }
    return out;
  }
  recordPublish(input) {
    const list = (Array.isArray(input.platforms) ? input.platforms : []).filter((p) => p && isCreatorPlatformId(p.id)).map((p) => ({ id: p.id, route: this.def(p.id).publish, state: "prepared", ...p.note ? { note: String(p.note).slice(0, 300) } : {} }));
    if (!list.length) throw new CreatorHubError("EMPTY", (0, import_i18n2.t)("\u5148\u52FE\u9009\u8981\u53D1\u5E03\u7684\u5E73\u53F0"));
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
    if (!rec) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u53D1\u5E03\u8BB0\u5F55"));
    const row = rec.platforms.find((x) => x.id === platform);
    if (!row) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u8FD9\u6761\u53D1\u5E03\u8BB0\u5F55\u91CC\u6CA1\u6709\u8BE5\u5E73\u53F0"));
    const allowed = ["prepared", "handback", "submitted", "failed", "manual"];
    if (allowed.includes(state)) row.state = state;
    if (note !== void 0) row.note = String(note || "").slice(0, 300);
    this.deps.io.write(F.activity, a);
    this.audit("publish.update", `${row.id}: ${row.state}${row.note ? ` \xB7 ${row.note.slice(0, 80)}` : ""}`, row.id);
    return rec;
  }
  // ── 本账号作品下载 ────────────────────────────────────
  /**
   * 按「设置 → 下载」算保存位置（不含扩展名）：按平台建子文件夹、文件名前加日期；
   * 同名已存在且选了「跳过」时返回 ''。各功能区下载也用这个。
   */
  downloadBase(platform, name) {
    const o = this.settings().downloadOptions;
    const dir = o.byPlatform ? (0, import_node_path.join)(this.downloadDir(), platformLabel(platform)) : this.downloadDir();
    const base = `${o.naming === "date-title" ? `${localDate(this.now())}-` : ""}${name}`;
    if (o.onExists === "skip" && this.deps.baseExists?.(dir, base)) return "";
    return (0, import_node_path.join)(dir, base);
  }
  async downloadWork(platform, workId, page) {
    const def = this.def(platform);
    const work = this.works().byPlatform[def.id]?.items.find((x) => x.id === String(workId));
    if (!work) throw new CreatorHubError("NOT_OWN_WORK", (0, import_i18n2.t)("\u53EA\u80FD\u4E0B\u8F7D\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u5217\u8868\u91CC\u7684\u4F5C\u54C1\uFF0C\u8BF7\u5148\u5728\u7B2C 2 \u6B65\u8BFB\u53D6\u4F5C\u54C1\u5217\u8868"));
    if (def.download !== "direct") throw new CreatorHubError("UNSUPPORTED", (0, import_i18n2.t)("{p0} \u7684\u64AD\u653E\u5668\u662F\u5206\u6BB5 / \u52A0\u5BC6\u89C6\u9891\u6D41\uFF0C\u5DE5\u4F5C\u53F0\u4E0D\u4FDD\u5B58\uFF1B\u8BF7\u7528\u5E73\u53F0\u540E\u53F0\u81EA\u5E26\u7684\u4E0B\u8F7D\u529F\u80FD", { p0: platformLabel(def.id) }));
    if (!work.url || !samePage(page.url, work.url)) {
      throw new CreatorHubError("WRONG_PAGE", (0, import_i18n2.t)("\u4F5C\u54C1\u9875\u5DF2\u7ECF\u8DF3\u5230\u522B\u7684\u9875\u9762\uFF08{p0}\uFF09\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: String(page.url || "").slice(0, 80) }));
    }
    const media = (page.media || []).map(String).find((u) => /^https?:\/\//i.test(u));
    const record = { id: stableId("dl", work.id, String(this.now())), at: this.now(), platform: def.id, workId: work.id, title: work.title, state: "failed" };
    try {
      if (!media) {
        throw new CreatorHubError("NO_MEDIA", (page.media || []).some((u) => /^blob:/i.test(String(u))) ? (0, import_i18n2.t)("\u8FD9\u4E2A\u4F5C\u54C1\u9875\u7528\u7684\u662F\u5206\u6BB5\u89C6\u9891\u6D41\uFF08blob\uFF09\uFF0C\u6CA1\u6709\u53EF\u76F4\u63A5\u4FDD\u5B58\u7684\u6587\u4EF6\uFF1B\u8BF7\u7528\u5E73\u53F0\u540E\u53F0\u81EA\u5E26\u7684\u4E0B\u8F7D\u529F\u80FD") : (0, import_i18n2.t)("\u4F5C\u54C1\u9875\u91CC\u6CA1\u6709\u627E\u5230\u89C6\u9891\u5730\u5740\uFF08\u53EF\u80FD\u662F\u56FE\u6587\u4F5C\u54C1\u6216\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u64AD\u653E\u5668\uFF09"));
      }
      if (!this.deps.download) throw new CreatorHubError("NO_DOWNLOADER", "downloader unavailable");
      const destBase = this.downloadBase(def.id, `${safeFileName(work.title)}-${work.id}`);
      if (!destBase) throw new CreatorHubError("EXISTS", (0, import_i18n2.t)("\u540C\u540D\u6587\u4EF6\u5DF2\u7ECF\u5B58\u5728\uFF0C\u6309\u300C\u8BBE\u7F6E \u2192 \u4E0B\u8F7D\u300D\u8DF3\u8FC7\u4E86"));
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
  // ── 风控：冷却 / 探测 / 夜间休眠 ─────────────────────
  gate(platform, trigger) {
    const now = this.now();
    if (trigger === "auto") {
      const q = this.quiet();
      const at = new Date(now);
      if (inQuietHours(q, at)) {
        const ends = quietEndsAt(q, at);
        throw new CreatorHubError("QUIET", (0, import_i18n2.t)("\u591C\u95F4\u4F11\u7720\u65F6\u6BB5\uFF08{p0}\u2013{p1}\uFF09\u4E0D\u505A\u81EA\u52A8\u8BFB\u53D6\uFF0C{p2} \u540E\u7EE7\u7EED", { p0: q.start, p1: q.end, p2: fmtClock(ends) }));
      }
    }
    const r = this.state().risk[platform];
    const g = riskGate(r, now);
    if (g.ok) return { probe: g.probe };
    if (g.reason === "manual") {
      throw new CreatorHubError("RISK_MANUAL", (0, import_i18n2.t)("{p0} \u4E4B\u524D\u51FA\u73B0\u8FC7\u5E73\u53F0\u9A8C\u8BC1\uFF0C\u5F53\u524D\u65B9\u6848\u8981\u4F60\u786E\u8BA4\u5904\u7406\u597D\u540E\u5728\u300C\u98CE\u63A7\u4E2D\u5FC3\u300D\u70B9\u300C\u6211\u5DF2\u5904\u7406\u597D\uFF0C\u89E3\u9664\u300D\u624D\u7EE7\u7EED\u8BFB\u53D6", { p0: platformLabel(platform) }));
    }
    const mins = Math.max(1, Math.ceil(g.waitMs / 6e4));
    throw new CreatorHubError("COOLING", (0, import_i18n2.t)("{p0} \u98CE\u63A7\u51B7\u5374\u4E2D\uFF08\u7B2C {p1} \u7EA7\uFF09\uFF0C\u8FD8\u8981 {p2} \u5206\u949F\uFF1B\u5230\u70B9\u540E\u4E0B\u4E00\u6B21\u8BFB\u53D6\u4F1A\u5148\u63A2\u6D4B\u4E00\u6B21", { p0: platformLabel(platform), p1: r?.level || 1, p2: mins }));
  }
  trip(platform, risk) {
    const s2 = this.state();
    const scenario = scenarioOf(s2.settings.scenario);
    const next = tripRisk(s2.risk[platform] || emptyRisk(platform), scenario, risk, this.now());
    s2.risk[platform] = next;
    const why = next.needsManual ? (0, import_i18n2.t)("{p0} \u9875\u9762\u51FA\u73B0\u4E86\u9A8C\u8BC1 / \u8BBF\u95EE\u9891\u7E41\u63D0\u793A\uFF0C\u5DF2\u505C\u6B62\u8BE5\u5E73\u53F0\u7684\u5168\u90E8\u8BFB\u53D6\u3002\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u7531\u4F60\u672C\u4EBA\u5904\u7406\uFF08\u5982\u5B8C\u6210\u9A8C\u8BC1\uFF09\uFF0C\u518D\u5230\u300C\u98CE\u63A7\u4E2D\u5FC3\u300D\u70B9\u300C\u6211\u5DF2\u5904\u7406\u597D\uFF0C\u89E3\u9664\u300D\uFF1B\u5DE5\u4F5C\u53F0\u4E0D\u4F1A\u81EA\u52A8\u91CD\u8BD5\u6216\u7ED5\u8FC7\u3002", { p0: platformLabel(platform) }) : (0, import_i18n2.t)("{p0} \u9875\u9762\u51FA\u73B0\u4E86\u9A8C\u8BC1 / \u8BBF\u95EE\u9891\u7E41\u63D0\u793A\uFF0C\u5DF2\u505C\u6B62\u8BE5\u5E73\u53F0\u7684\u5168\u90E8\u8BFB\u53D6\uFF0C\u51B7\u5374 {p1} \u5206\u949F\uFF08\u7B2C {p2} \u7EA7\uFF09\u3002\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u7531\u4F60\u672C\u4EBA\u5904\u7406\uFF1B\u51B7\u5374\u7ED3\u675F\u540E\u5148\u63A2\u6D4B\u4E00\u6B21\uFF0C\u6B63\u5E38\u624D\u6062\u590D\uFF0C\u5DE5\u4F5C\u53F0\u4E0D\u4F1A\u7ED5\u8FC7\u3002", { p0: platformLabel(platform), p1: SCENARIOS[scenario].ladderMin[next.level - 1], p2: next.level });
    s2.audit.push({ at: this.now(), kind: "risk.stop", platform, detail: `${risk} \xB7 L${next.level}` });
    this.saveState(s2);
    this.notify("risk", (0, import_i18n2.t)("{p0} \u89E6\u53D1\u5E73\u53F0\u9A8C\u8BC1\uFF0C\u5DF2\u6682\u505C\u8BFB\u53D6", { p0: platformLabel(platform) }), why, `${platform}:${next.level}`);
    return why;
  }
  readOk(platform) {
    const s2 = this.state();
    const r = s2.risk[platform];
    if (!r || r.level <= 0 || r.needsManual || (r.cooldownUntil || 0) > this.now()) return;
    s2.risk[platform] = riskProbeOk(r, this.now());
    s2.audit.push({ at: this.now(), kind: "risk.recover", platform, detail: (0, import_i18n2.t)("\u51B7\u5374\u540E\u63A2\u6D4B\u6B63\u5E38\uFF0C\u5DF2\u6062\u590D") });
    this.saveState(s2);
  }
  /** 风控中心：现在就探测一次（下一次读取就是探测） */
  riskProbeNow(platform) {
    const def = this.def(platform);
    const s2 = this.state();
    const r = s2.risk[def.id] || emptyRisk(def.id);
    s2.risk[def.id] = riskManualProbe(r, this.now(), "user");
    s2.audit.push({ at: this.now(), kind: "risk.probe", platform: def.id, detail: (0, import_i18n2.t)("\u4EBA\u5DE5\u53D1\u8D77\u63A2\u6D4B") });
    this.saveState(s2);
    return s2.risk[def.id];
  }
  /** 风控中心：人工解除（留记录） */
  riskClear(platform) {
    const def = this.def(platform);
    const s2 = this.state();
    s2.risk[def.id] = riskManualClear(s2.risk[def.id] || emptyRisk(def.id), this.now(), "user");
    s2.audit.push({ at: this.now(), kind: "risk.clear", platform: def.id, detail: (0, import_i18n2.t)("\u4EBA\u5DE5\u89E3\u9664\u98CE\u63A7") });
    this.saveState(s2);
    return s2.risk[def.id];
  }
  // ── 通知 ──────────────────────────────────────────────
  sealChannel(ch) {
    const seal = this.deps.seal;
    if (!seal) return ch;
    const enc = (v) => v && !SEALED.test(v) ? `sealed:${seal.seal(v)}` : v;
    return { ...ch, ...ch.url ? { url: enc(ch.url) } : {}, ...ch.secret ? { secret: enc(ch.secret) } : {}, ...ch.token ? { token: enc(ch.token) } : {} };
  }
  openChannel(ch) {
    const seal = this.deps.seal;
    const dec = (v) => {
      if (!v || !SEALED.test(v)) return v;
      try {
        return seal ? seal.open(v.replace(SEALED, "")) : "";
      } catch {
        return "";
      }
    };
    return { ...ch, ...ch.url ? { url: dec(ch.url) } : {}, ...ch.secret ? { secret: dec(ch.secret) } : {}, ...ch.token ? { token: dec(ch.token) } : {} };
  }
  /** 新增 / 修改渠道。界面上打码显示的字段原样传回来 = 不改 */
  saveChannel(input) {
    const kinds = ["desktop", "dingtalk", "wecom", "feishu", "bark", "telegram"];
    const s2 = this.state();
    const id = input.id ? String(input.id) : "";
    const existing = id ? s2.notifyChannels.find((c) => c.id === id) : void 0;
    const old = existing ? this.openChannel(existing) : void 0;
    const kind = existing?.kind || (kinds.includes(String(input.kind)) ? input.kind : "");
    if (!kind) throw new CreatorHubError("BAD_CHANNEL", (0, import_i18n2.t)("\u4E0D\u8BA4\u8BC6\u7684\u901A\u77E5\u6E20\u9053"));
    if (kind === "desktop" && !existing) throw new CreatorHubError("BAD_CHANNEL", (0, import_i18n2.t)("\u684C\u9762\u901A\u77E5\u5DF2\u7ECF\u6709\u4E86"));
    const masked = old ? maskChannel(old) : void 0;
    const keep = (field, v) => {
      const str4 = v === void 0 ? void 0 : String(v).trim();
      if (str4 === void 0 || masked && str4 === masked[field]) return old?.[field];
      return str4 || void 0;
    };
    const ch = {
      id: existing?.id || stableId("ch", kind, String(this.now())),
      kind,
      name: tidyText(String(input.name ?? existing?.name ?? "")).slice(0, 40),
      enabled: input.enabled === void 0 ? existing?.enabled ?? true : !!input.enabled,
      ...kind !== "desktop" && kind !== "telegram" ? { url: keep("url", input.url) } : {},
      ...kind === "dingtalk" || kind === "feishu" ? { secret: keep("secret", input.secret) } : {},
      ...kind === "telegram" ? { token: keep("token", input.token), chatId: String(input.chatId ?? old?.chatId ?? "").trim() } : {}
    };
    const bad = validateChannel(ch, !!this.deps.allowLoopbackNotify);
    if (bad) throw new CreatorHubError("BAD_CHANNEL", channelError(bad));
    const sealed = this.sealChannel(ch);
    s2.notifyChannels = existing ? s2.notifyChannels.map((c) => c.id === ch.id ? sealed : c) : [...s2.notifyChannels, sealed];
    s2.audit.push({ at: this.now(), kind: "notify.channel", detail: `${kind} \xB7 ${ch.name || ch.id}` });
    this.saveState(s2);
    return maskChannel(ch);
  }
  removeChannel(id) {
    const s2 = this.state();
    if (String(id) === "desktop") throw new CreatorHubError("BAD_CHANNEL", (0, import_i18n2.t)("\u684C\u9762\u901A\u77E5\u4E0D\u80FD\u5220\u9664\uFF0C\u53EF\u4EE5\u5173\u95ED"));
    s2.notifyChannels = s2.notifyChannels.filter((c) => c.id !== String(id));
    this.saveState(s2);
  }
  /** 发一条测试通知（只发给这个渠道；不给 id 发给全部启用的） */
  async testNotify(id) {
    const s2 = this.state();
    const list = s2.notifyChannels.filter((c) => id ? c.id === String(id) : c.enabled).map((c) => ({ ...this.openChannel(c), enabled: true }));
    if (!list.length) throw new CreatorHubError("NO_CHANNEL", (0, import_i18n2.t)("\u6CA1\u6709\u53EF\u7528\u7684\u901A\u77E5\u6E20\u9053"));
    if (!this.deps.sendNotify) throw new CreatorHubError("NO_SENDER", "sender unavailable");
    const entry = await this.deps.sendNotify(list, { event: "test", title: (0, import_i18n2.t)("TotalClaw \u6D4B\u8BD5\u901A\u77E5"), body: (0, import_i18n2.t)("\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0\u7684\u901A\u77E5\u6E20\u9053\u5DF2\u8FDE\u901A") });
    this.pushNotifyLog(entry);
    return entry;
  }
  pushNotifyLog(entry) {
    const s2 = this.state();
    s2.notifyLog = [...s2.notifyLog, entry].slice(-MAX_LOG);
    this.saveState(s2);
  }
  eventListeners = [];
  onEvent(fn) {
    this.eventListeners.push(fn);
    return () => {
      this.eventListeners = this.eventListeners.filter((x) => x !== fn);
    };
  }
  sealText(plain) {
    const seal = this.deps.seal;
    if (!plain || !seal || SEALED.test(plain)) return plain;
    try {
      return `sealed:${seal.seal(plain)}`;
    } catch {
      return plain;
    }
  }
  openText(stored) {
    if (!stored || !SEALED.test(stored)) return stored;
    try {
      return this.deps.seal ? this.deps.seal.open(stored.replace(SEALED, "")) : "";
    } catch {
      return "";
    }
  }
  notify(event, title, body, dedupeKey) {
    try {
      const s2 = this.state();
      const key = `${event}:${dedupeKey || ""}`;
      const now = this.now();
      if (s2.notifyLast[key] && now - s2.notifyLast[key] < DEDUPE_MS) return;
      s2.notifyLast = Object.fromEntries(Object.entries({ ...s2.notifyLast, [key]: now }).filter(([, at]) => now - at < DEDUPE_MS * 4));
      this.saveState(s2);
      for (const fn of this.eventListeners) {
        try {
          fn({ event, title, body, at: now });
        } catch {
        }
      }
      if (this.settings().notifyEvents?.[event] === false) return;
      const channels = s2.notifyChannels.filter((c) => c.enabled).map((c) => this.openChannel(c));
      if (!channels.length || !this.deps.sendNotify) return;
      void this.deps.sendNotify(channels, { event, title, body }).then((entry) => this.pushNotifyLog(entry)).catch(() => {
      });
    } catch {
    }
  }
  // ── 统一任务队列（读页面 / 监控 / 下载 / 发布 / 导出都记在这里） ──
  tasks() {
    const t = this.deps.io.read(F.tasks, {});
    return { items: Array.isArray(t.items) ? t.items : [] };
  }
  saveTasks(t) {
    const live = t.items.filter((x) => x.state === "queued" || x.state === "running" || x.state === "waiting" || x.state === "review");
    const done = t.items.filter((x) => !live.includes(x)).sort((a, b2) => (a.finishedAt || a.createdAt) - (b2.finishedAt || b2.createdAt));
    t.items = [...done.slice(-Math.max(0, MAX_TASKS - live.length)), ...live].sort((a, b2) => a.createdAt - b2.createdAt);
    this.deps.io.write(F.tasks, t);
  }
  /** 新建或更新一条任务（渲染层驱动执行；这里只做校验与存储） */
  upsertTask(input) {
    const t = this.tasks();
    const id = input.id ? String(input.id).slice(0, 80) : "";
    const now = this.now();
    const states = ["queued", "running", "waiting", "done", "failed", "cancelled", "review", "skipped"];
    const existing = id ? t.items.find((x) => x.id === id) : void 0;
    if (existing?.state === "cancelled" && input.state && input.state !== "cancelled") return existing;
    const state = states.includes(input.state) ? input.state : existing?.state || "queued";
    const base = existing || {
      id: id || stableId("task", String(input.type || ""), String(input.platform || ""), String(now), String(Math.random())),
      type: input.type || "works.read",
      title: "",
      state: "queued",
      trigger: "manual",
      createdAt: now
    };
    const next = {
      ...base,
      ...input.type && !existing ? { type: input.type } : {},
      ...input.platform !== void 0 ? isCreatorPlatformId(input.platform) ? { platform: input.platform } : {} : {},
      ...input.title !== void 0 ? { title: tidyText(String(input.title)).slice(0, 120) } : {},
      ...input.trigger ? { trigger: ["manual", "schedule", "patrol", "batch"].includes(input.trigger) ? input.trigger : "manual" } : {},
      ...input.ref !== void 0 ? { ref: String(input.ref).slice(0, 120) } : {},
      ...input.estimateSec !== void 0 ? { estimateSec: Math.max(1, Math.min(3600, Number(input.estimateSec) || 60)) } : {},
      state
    };
    if (input.stage !== void 0) next.stage = tidyText(String(input.stage)).slice(0, 120);
    if (input.progress !== void 0) next.progress = Math.max(0, Math.min(1, Number(input.progress) || 0));
    if (input.note !== void 0) next.note = tidyText(String(input.note)).slice(0, 300);
    if (state === "running" && !next.startedAt) next.startedAt = now;
    if (state === "waiting" || state === "skipped") {
      next.waitReason = tidyText(String(input.waitReason || next.waitReason || "")).slice(0, 200);
      next.waitUntil = Number(input.waitUntil) || next.waitUntil;
    } else {
      delete next.waitReason;
      delete next.waitUntil;
    }
    if (state === "failed") next.error = tidyText(String(input.error || next.error || "")).slice(0, 300);
    if (state === "done" || state === "failed" || state === "cancelled" || state === "skipped") next.finishedAt = now;
    t.items = existing ? t.items.map((x) => x.id === next.id ? next : x) : [...t.items, next];
    this.saveTasks(t);
    if (state === "failed" && existing?.state !== "failed" && next.trigger !== "manual") {
      this.notify("task_failed", (0, import_i18n2.t)("\u540E\u53F0\u4EFB\u52A1\u5931\u8D25\uFF1A{p0}", { p0: next.title }), next.error || "", next.id);
    }
    return next;
  }
  cancelTask(id) {
    const t = this.tasks();
    const it = t.items.find((x) => x.id === String(id));
    if (!it || ["done", "failed", "cancelled", "skipped"].includes(it.state)) return it;
    it.state = "cancelled";
    it.finishedAt = this.now();
    this.saveTasks(t);
    this.audit("task.cancel", it.title, it.platform);
    return it;
  }
  /** 批量停止：排队 / 等待中的全部取消（正在跑的那条在当前阶段结束后停） */
  cancelAllTasks() {
    const t = this.tasks();
    let n = 0;
    for (const it of t.items) {
      if (it.state === "queued" || it.state === "waiting" || it.state === "running") {
        it.state = "cancelled";
        it.finishedAt = this.now();
        n += 1;
      }
    }
    this.saveTasks(t);
    if (n) this.audit("task.cancel", (0, import_i18n2.t)("\u6279\u91CF\u505C\u6B62 {p0} \u6761\u4EFB\u52A1", { p0: n }));
    return n;
  }
  /** 结果不确定的任务由人核对：done = 确认完成，failed = 没完成 */
  resolveTask(id, outcome, note) {
    const t = this.tasks();
    const it = t.items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u4EFB\u52A1"));
    it.state = outcome === "done" ? "done" : "failed";
    it.finishedAt = this.now();
    if (note !== void 0) it.note = tidyText(String(note)).slice(0, 300);
    if (it.state === "failed" && !it.error) it.error = (0, import_i18n2.t)("\u4EBA\u5DE5\u6838\u5BF9\uFF1A\u672A\u5B8C\u6210");
    this.saveTasks(t);
    this.audit("task.resolve", `${it.title} \xB7 ${it.state}`, it.platform);
    return it;
  }
  clearFinishedTasks() {
    const t = this.tasks();
    const before = t.items.length;
    t.items = t.items.filter((x) => !["done", "failed", "cancelled", "skipped"].includes(x.state));
    this.deps.io.write(F.tasks, t);
    return before - t.items.length;
  }
  /**
   * 应用启动时：上次没跑完 / 没结束的任务一律收尾，不留在队列里挂着。
   *   - 手动任务跑到一半被关：标失败（是你点的、没做完，照实说；你可以再点一次）；
   *   - 后台任务（定时 / 巡检 / 批量）跑到一半被关：记「已跳过」并写明原因 —— 任务只是一条记录，真正干活的是
   *     渲染层的一次性动作，重启后没有谁能接着跑同一条；而后台计划每次 tick 自己判断哪条到点了，会按计划重新发起，
   *     不需要、也不该另外替你补跑（补跑等于在你不在场时多打开一次平台页面）；
   *   - 旧版本留下的「排队中 / 重启后恢复」「等待中」同理：从来没有执行者，收成「已跳过」，原因照留。
   */
  recoverTasks() {
    const t = this.tasks();
    let skipped = 0;
    let failed = 0;
    const now = this.now();
    const restartReason = (0, import_i18n2.t)("\u5E94\u7528\u91CD\u542F\u65F6\u8FD9\u6B21\u6CA1\u8DD1\u5B8C\uFF1A\u4E0D\u4F1A\u81EA\u52A8\u8865\u8DD1\uFF0C\u5230\u70B9\u4F1A\u7531\u540E\u53F0\u8BA1\u5212\u91CD\u65B0\u53D1\u8D77");
    for (const it of t.items) {
      if (it.state === "waiting" || it.state === "queued") {
        it.state = "skipped";
        if (!it.waitReason) it.waitReason = restartReason;
        it.finishedAt = it.finishedAt || now;
        delete it.stage;
        delete it.progress;
        skipped += 1;
        continue;
      }
      if (it.state !== "running") continue;
      if (it.trigger !== "manual") {
        it.state = "skipped";
        it.waitReason = restartReason;
        it.finishedAt = now;
        delete it.stage;
        delete it.progress;
        skipped += 1;
      } else {
        it.state = "failed";
        it.error = (0, import_i18n2.t)("\u5E94\u7528\u5173\u95ED\u65F6\u4EFB\u52A1\u8FD8\u6CA1\u8DD1\u5B8C\uFF0C\u5DF2\u4E2D\u65AD");
        it.finishedAt = now;
        failed += 1;
      }
    }
    if (skipped || failed) this.saveTasks(t);
    return { skipped, failed };
  }
  // ── 账号矩阵：备注 / 标签 / 置顶 / 人设组 / 退役 ─────
  setAccountMeta(platform, patch) {
    const def = this.def(platform);
    const s2 = this.state();
    const cur = { ...s2.meta[def.id] || {} };
    if (patch.alias !== void 0) cur.alias = tidyText(String(patch.alias)).slice(0, 40) || void 0;
    if (patch.tags !== void 0) cur.tags = normalizeTags(patch.tags);
    if (patch.pinned !== void 0) cur.pinned = !!patch.pinned;
    if (patch.groupId !== void 0) {
      const gid = String(patch.groupId || "");
      if (gid && !s2.groups.some((g) => g.id === gid)) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u4EBA\u8BBE\u7EC4"));
      cur.groupId = gid || void 0;
    }
    s2.meta[def.id] = cur;
    this.saveState(s2);
    return cur;
  }
  /** 批量：划组 / 加标签 / 去标签 / 置顶 */
  batchAccountMeta(platforms, op) {
    const ids3 = (Array.isArray(platforms) ? platforms : []).filter(isCreatorPlatformId);
    if (!ids3.length) throw new CreatorHubError("NO_SELECTION", (0, import_i18n2.t)("\u5148\u52FE\u9009\u8D26\u53F7"));
    const s2 = this.state();
    const add = op.addTags !== void 0 ? normalizeTags(op.addTags) : [];
    const remove = new Set(op.removeTags !== void 0 ? normalizeTags(op.removeTags) : []);
    if (op.groupId !== void 0 && op.groupId && !s2.groups.some((g) => g.id === String(op.groupId))) throw new CreatorHubError("NOT_FOUND", (0, import_i18n2.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u4EBA\u8BBE\u7EC4"));
    for (const id of ids3) {
      const cur = { ...s2.meta[id] || {} };
      if (op.groupId !== void 0) cur.groupId = String(op.groupId || "") || void 0;
      if (add.length || remove.size) cur.tags = normalizeTags([...(cur.tags || []).filter((x) => !remove.has(x)), ...add]);
      if (op.pinned !== void 0) cur.pinned = !!op.pinned;
      s2.meta[id] = cur;
    }
    s2.audit.push({ at: this.now(), kind: "account.batch", detail: `${ids3.join(",")}` });
    this.saveState(s2);
    return ids3.length;
  }
  saveGroup(input) {
    const s2 = this.state();
    const name = tidyText(String(input.name || "")).slice(0, 30);
    if (!name) throw new CreatorHubError("EMPTY", (0, import_i18n2.t)("\u8BF7\u586B\u5199\u7EC4\u540D"));
    const color2 = /^#[0-9a-f]{6}$/i.test(String(input.color || "")) ? String(input.color) : "#6366f1";
    const existing = input.id ? s2.groups.find((g2) => g2.id === String(input.id)) : void 0;
    if (!existing && s2.groups.length >= MAX_GROUPS) throw new CreatorHubError("TOO_MANY", (0, import_i18n2.t)("\u6700\u591A {p0} \u4E2A\u4EBA\u8BBE\u7EC4", { p0: MAX_GROUPS }));
    if (s2.groups.some((g2) => g2.name === name && g2.id !== existing?.id)) throw new CreatorHubError("DUPLICATE", (0, import_i18n2.t)("\u5DF2\u7ECF\u6709\u540C\u540D\u7684\u7EC4\u4E86"));
    const g = { id: existing?.id || stableId("group", name, String(this.now())), name, color: color2, purpose: tidyText(String(input.purpose || "")).slice(0, 120) || void 0, createdAt: existing?.createdAt || this.now() };
    s2.groups = existing ? s2.groups.map((x) => x.id === g.id ? g : x) : [...s2.groups, g];
    this.saveState(s2);
    return g;
  }
  removeGroup(id) {
    const s2 = this.state();
    s2.groups = s2.groups.filter((g) => g.id !== String(id));
    for (const m of Object.values(s2.meta)) if (m.groupId === String(id)) delete m.groupId;
    this.saveState(s2);
  }
  /** 退役：删掉账号登录记录与资料（作品 / 评论 / 发布等历史保留） */
  retireAccount(platform) {
    const def = this.def(platform);
    const s2 = this.state();
    delete s2.accounts[def.id];
    delete s2.profiles[def.id];
    s2.audit.push({ at: this.now(), kind: "account.retire", platform: def.id, detail: (0, import_i18n2.t)("\u5220\u9664\u8D26\u53F7\u8BB0\u5F55\uFF08\u5386\u53F2\u6570\u636E\u4FDD\u7559\uFF09") });
    this.saveState(s2);
  }
  // ── 小红书 / 海外小红书：主站登录单独检测 ──────────────
  checkMainLogin(platform, page) {
    const def = this.def(platform);
    if (!def.urls.main) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n2.t)("{p0} \u6CA1\u6709\u5355\u72EC\u7684\u4E3B\u7AD9\u767B\u5F55", { p0: platformLabel(def.id) }));
    const risk = detectRisk(page);
    if (risk) this.trip(def.id, risk);
    const foreign = !urlBelongsToPlatform(def, page.url);
    const verdict = risk || foreign ? { status: "unknown", reason: "risk" } : detectLogin(page);
    const s2 = this.state();
    const prev = s2.accounts[def.id] || { platform: def.id, status: "unknown" };
    s2.accounts[def.id] = {
      ...prev,
      mainStatus: verdict.status,
      mainCheckedAt: this.now(),
      mainNote: verdict.status === "logged_in" ? (0, import_i18n2.t)("\u4E3B\u7AD9\u5DF2\u767B\u5F55\uFF08\u53EF\u4EE5\u770B\u7B14\u8BB0\u4E0E\u8BC4\u8BBA\u901A\u77E5\uFF09") : verdict.status === "logged_out" ? (0, import_i18n2.t)("\u4E3B\u7AD9\u672A\u767B\u5F55\uFF1A\u8BC4\u8BBA\u901A\u77E5\u9875\u8981\u767B\u5F55\u4E3B\u7AD9\u624D\u770B\u5F97\u5230") : (0, import_i18n2.t)("\u65E0\u6CD5\u4ECE\u4E3B\u7AD9\u9875\u9762\u5224\u65AD\u662F\u5426\u5DF2\u767B\u5F55")
    };
    s2.audit.push({ at: this.now(), kind: "login.main", platform: def.id, detail: verdict.status });
    this.saveState(s2);
    if (!risk && !foreign) this.readOk(def.id);
    return s2.accounts[def.id];
  }
  // ── 账号资料与粉丝数（A09 / J03 / J04） ────────────────
  beginProfileRead(platform, trigger) {
    const def = this.def(platform);
    const s2 = this.state();
    if (s2.accounts[def.id]?.status !== "logged_in") {
      throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n2.t)("{p0} \u8FD8\u6CA1\u6709\u786E\u8BA4\u767B\u5F55\uFF1A\u8BF7\u5148\u5728\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7\u5E76\u68C0\u6D4B\u767B\u5F55\u6001", { p0: platformLabel(def.id) }));
    }
    const url = def.worksOnProfile ? s2.accounts[def.id]?.profileUrl || "" : def.urls.profile || def.urls.login;
    if (!url) throw new CreatorHubError("NO_PROFILE", (0, import_i18n2.t)("{p0} \u7684\u8D44\u6599\u5728\u4F60\u672C\u4EBA\u4E3B\u9875\u4E0A\uFF1A\u8BF7\u5148\u5728\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u586B\u5199\u4F60\u81EA\u5DF1\u7684\u4E3B\u9875\u94FE\u63A5", { p0: platformLabel(def.id) }));
    this.gate(def.id, trigger === "auto" ? "auto" : "manual");
    const gap = SCENARIOS[scenarioOf(s2.settings.scenario)].readGapSec;
    const key = `profile:${def.id}`;
    const wait = Math.ceil(((s2.guards[key] || 0) + gap * 1e3 - this.now()) / 1e3);
    if (wait > 0) throw new CreatorHubError("TOO_SOON", (0, import_i18n2.t)("\u4E3A\u907F\u514D\u9891\u7E41\u8BBF\u95EE\u5E73\u53F0\uFF0C\u540C\u4E00\u9875\u9762 {p0} \u79D2\u5185\u53EA\u8BFB\u4E00\u6B21\uFF0C\u8BF7 {p1} \u79D2\u540E\u518D\u8BD5", { p0: gap, p1: wait }));
    s2.guards[key] = this.now();
    this.saveState(s2);
    return { url, browser: def.browser };
  }
  async ingestProfile(platform, page) {
    const def = this.def(platform);
    this.assertNoRisk(def, page);
    const profileUrl = this.state().accounts[def.id]?.profileUrl || "";
    const own = def.worksOnProfile ? urlHasPrefix(page.url, profileUrl) : urlHasPrefix(page.url, def.consolePrefix) || urlHasPrefix(page.url, def.urls.profile || "");
    if (!own) throw new CreatorHubError("NOT_OWN_PAGE", (0, import_i18n2.t)("\u8FD9\u4E0D\u662F\u4F60\u672C\u8D26\u53F7\u7684\u9875\u9762\uFF08{p0}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: String(page.url || "").slice(0, 80) }));
    if (compactText(page.text).length < 20) throw new CreatorHubError("EMPTY_PAGE", (0, import_i18n2.t)("\u9875\u9762\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u5185\u5BB9\uFF0C\u8BF7\u7B49\u9875\u9762\u663E\u793A\u51FA\u6765\u540E\u518D\u8BFB"));
    const json = await this.llmJson("profile", profilePrompt(platformLabel(def.id), page));
    const now = this.now();
    const profile = verifyProfile(def.id, json, page, now);
    const s2 = this.state();
    s2.profiles[def.id] = profile;
    const date = localDate(now);
    s2.followerSnapshots = [...s2.followerSnapshots.filter((x) => !(x.platform === def.id && x.date === date)), { platform: def.id, date, followers: profile.metrics.followers ?? null }].sort((a, b2) => a.date.localeCompare(b2.date)).slice(-MAX_SNAPSHOT_DAYS * 11);
    s2.audit.push({ at: now, kind: "profile.read", platform: def.id, detail: PROFILE_METRIC_KEYS.map((k) => `${k}=${profile.raw[k] ?? "-"}`).join(" ") });
    this.saveState(s2);
    this.readOk(def.id);
    return profile;
  }
  /** 登录态巡检：该查的平台（之前确认过登录、超过巡检间隔没查过的），一次一个由渲染层跑 */
  patrolDue() {
    const st = this.settings();
    const hours = Number(st.patrolHours) || 0;
    if (!hours) return [];
    const now = this.now();
    const s2 = this.state();
    return this.platforms().filter((p) => s2.accounts[p.id]?.status === "logged_in" && now - (s2.accounts[p.id]?.checkedAt || 0) >= hours * 36e5).sort((a, b2) => (s2.accounts[a.id]?.checkedAt || 0) - (s2.accounts[b2.id]?.checkedAt || 0)).map((p) => p.id);
  }
  // ── 配置导出 / 导入（Z05）：不含登录状态、不含密钥 ─────
  exportConfig() {
    const s2 = this.state();
    return {
      kind: "totalclaw-creator-hub-config",
      version: 1,
      exportedAt: new Date(this.now()).toISOString(),
      settings: { ...this.settings(), downloadDir: void 0 },
      groups: s2.groups,
      accountMeta: s2.meta,
      profileUrls: Object.fromEntries(Object.entries(s2.accounts).filter(([, a]) => a.profileUrl).map(([k, a]) => [k, a.profileUrl])),
      monitors: this.monitors().items.map((m) => ({ platform: m.platform, kind: m.kind, query: m.query, intervalHours: m.intervalHours })),
      notifyChannels: s2.notifyChannels.map((c) => ({ kind: c.kind, name: c.name, enabled: c.enabled }))
    };
  }
  importConfig(raw) {
    const cfg = raw && typeof raw === "object" ? raw : {};
    if (cfg.kind !== "totalclaw-creator-hub-config") throw new CreatorHubError("BAD_CONFIG", (0, import_i18n2.t)("\u8FD9\u4E0D\u662F\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0\u5BFC\u51FA\u7684\u914D\u7F6E\u6587\u4EF6"));
    let settings = false;
    if (cfg.settings && typeof cfg.settings === "object") {
      const { downloadDir: _ignore, ...rest } = cfg.settings;
      this.setSettings(rest);
      settings = true;
    }
    let groups = 0;
    const idMap = /* @__PURE__ */ new Map();
    for (const g of Array.isArray(cfg.groups) ? cfg.groups : []) {
      try {
        const exist = this.state().groups.find((x) => x.name === tidyText(String(g?.name || "")));
        const saved = exist || this.saveGroup({ name: g?.name, color: g?.color, purpose: g?.purpose });
        idMap.set(String(g?.id || ""), saved.id);
        if (!exist) groups += 1;
      } catch {
      }
    }
    for (const [pid, m] of Object.entries(cfg.accountMeta && typeof cfg.accountMeta === "object" ? cfg.accountMeta : {})) {
      if (!isCreatorPlatformId(pid)) continue;
      const meta = m || {};
      try {
        this.setAccountMeta(pid, { alias: meta.alias, tags: meta.tags, pinned: meta.pinned, groupId: meta.groupId ? idMap.get(meta.groupId) || "" : "" });
      } catch {
      }
    }
    for (const [pid, url] of Object.entries(cfg.profileUrls && typeof cfg.profileUrls === "object" ? cfg.profileUrls : {})) {
      try {
        this.setProfile(pid, url);
      } catch {
      }
    }
    let monitors = 0;
    let skipped = 0;
    for (const m of Array.isArray(cfg.monitors) ? cfg.monitors : []) {
      try {
        this.saveMonitor(m);
        monitors += 1;
      } catch {
        skipped += 1;
      }
    }
    this.audit("config.import", `groups=${groups} monitors=${monitors} skipped=${skipped}`);
    return { settings, groups, monitors, skipped };
  }
};
function trimComments(items) {
  if (items.length <= MAX_COMMENTS) return items;
  const done = items.filter((x) => x.status === "sent" || x.status === "skipped").sort((a, b2) => a.fetchedAt - b2.fetchedAt);
  const drop = new Set(done.slice(0, items.length - MAX_COMMENTS).map((x) => x.id));
  const kept = items.filter((x) => !drop.has(x.id));
  return kept.length <= MAX_COMMENTS ? kept : kept.slice(kept.length - MAX_COMMENTS);
}
function nextInterval(min) {
  return MONITOR_INTERVALS.filter((x) => x >= min)[0] ?? 24;
}
function normalizeTags(raw) {
  const list = Array.isArray(raw) ? raw : String(raw || "").split(/[,，、\s]+/);
  return [...new Set(list.map((x) => tidyText(String(x || "")).slice(0, 16)).filter(Boolean))].slice(0, MAX_TAGS);
}
function fmtClock(ts5) {
  const d = new Date(ts5);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}
function channelError(code) {
  switch (code) {
    case "not_https":
      return (0, import_i18n2.t)("\u5730\u5740\u5FC5\u987B\u662F https");
    case "not_official":
      return (0, import_i18n2.t)("\u5730\u5740\u4E0D\u662F\u8FD9\u5BB6\u673A\u5668\u4EBA\u7684\u5B98\u65B9\u57DF\u540D\uFF0C\u8BF7\u7C98\u8D34\u673A\u5668\u4EBA\u8BBE\u7F6E\u91CC\u7ED9\u7684 Webhook \u5730\u5740");
    case "bad_token":
      return (0, import_i18n2.t)("Telegram \u673A\u5668\u4EBA token \u683C\u5F0F\u4E0D\u5BF9");
    case "bad_chat":
      return (0, import_i18n2.t)("Telegram chat id \u683C\u5F0F\u4E0D\u5BF9");
    default:
      return (0, import_i18n2.t)("\u5730\u5740\u683C\u5F0F\u4E0D\u5BF9");
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/download.ts
var import_node_fs = require("node:fs");
var import_node_path2 = require("node:path");
var import_node_stream = require("node:stream");
var import_promises = require("node:stream/promises");
var import_i18n3 = require("npm:@totalclaw/i18n");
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
  if (!/^https?:\/\//i.test(req.url)) throw new Error((0, import_i18n3.t)("\u4E0D\u662F\u53EF\u4FDD\u5B58\u7684\u7F51\u7EDC\u5730\u5740"));
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 10 * 6e4);
  const max = opts.maxBytes ?? MAX_DOWNLOAD_BYTES;
  let part = "";
  try {
    const res = await fetchFn(req.url, { signal: ctrl.signal, ...req.referer ? { referrer: req.referer } : {} });
    if (!res.ok || !res.body) throw new Error((0, import_i18n3.t)("\u5E73\u53F0\u8FD4\u56DE {p0}\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: res.status }));
    const type = res.headers.get("content-type") || "";
    if (/text\/html|application\/json|text\/plain|application\/xml/i.test(type)) throw new Error((0, import_i18n3.t)("\u5730\u5740\u8FD4\u56DE\u7684\u4E0D\u662F\u89C6\u9891 / \u56FE\u7247\u6587\u4EF6\uFF0C\u6CA1\u6709\u4FDD\u5B58"));
    const declared = Number(res.headers.get("content-length") || 0);
    if (declared > max) throw new Error((0, import_i18n3.t)("\u6587\u4EF6\u8D85\u8FC7 {p0} GB\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: Math.round(max / 1024 ** 3) }));
    const path = uniquePath(`${req.destBase}${extFor(type, req.url)}`);
    (0, import_node_fs.mkdirSync)((0, import_node_path2.dirname)(path), { recursive: true });
    part = `${path}.part`;
    let bytes = 0;
    const counter = new import_node_stream.Transform({
      transform(chunk, _enc, cb) {
        bytes += chunk.length;
        if (bytes > max) cb(new Error((0, import_i18n3.t)("\u6587\u4EF6\u8D85\u8FC7 {p0} GB\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: Math.round(max / 1024 ** 3) })));
        else cb(null, chunk);
      }
    });
    await (0, import_promises.pipeline)(import_node_stream.Readable.fromWeb(res.body), counter, (0, import_node_fs.createWriteStream)(part));
    if (bytes === 0) throw new Error((0, import_i18n3.t)("\u4E0B\u8F7D\u5230\u7684\u6587\u4EF6\u662F\u7A7A\u7684"));
    (0, import_node_fs.renameSync)(part, path);
    part = "";
    return { path, bytes };
  } finally {
    clearTimeout(timer);
    if (part) (0, import_node_fs.rmSync)(part, { force: true });
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/reports.ts
var XLSX = __toESM(require("npm:xlsx"));
var import_adm_zip = __toESM(require("npm:adm-zip"));
var import_i18n4 = require("npm:@totalclaw/i18n");
var REPORT_SHEETS = ["works", "profiles", "comments", "monitors", "publishes", "downloads", "tasks", "audit", "daily", "followers", "snapshots"];
var BAD_XML = /[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g;
function safeCell(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : "";
  if (v === null || v === void 0) return "";
  let s2 = String(v).replace(BAD_XML, "").slice(0, 32e3);
  if (/^[=+\-@\t\r]/.test(s2)) s2 = `'${s2}`;
  return s2;
}
function ts(n) {
  if (!n) return "";
  const d = new Date(n);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function sheetName(k) {
  switch (k) {
    case "works":
      return (0, import_i18n4.t)("\u4F5C\u54C1");
    case "profiles":
      return (0, import_i18n4.t)("\u8D26\u53F7\u8D44\u6599");
    case "comments":
      return (0, import_i18n4.t)("\u8BC4\u8BBA");
    case "monitors":
      return (0, import_i18n4.t)("\u76D1\u63A7\u7ED3\u679C");
    case "publishes":
      return (0, import_i18n4.t)("\u53D1\u5E03\u8BB0\u5F55");
    case "downloads":
      return (0, import_i18n4.t)("\u4E0B\u8F7D\u8BB0\u5F55");
    case "tasks":
      return (0, import_i18n4.t)("\u4EFB\u52A1");
    case "audit":
      return (0, import_i18n4.t)("\u64CD\u4F5C\u8BB0\u5F55");
    case "followers":
      return (0, import_i18n4.t)("\u7C89\u4E1D\u6BCF\u65E5");
    case "snapshots":
      return (0, import_i18n4.t)("\u4F5C\u54C1\u6BCF\u65E5\u5408\u8BA1");
    default:
      return (0, import_i18n4.t)("\u6BCF\u65E5\u8D8B\u52BF");
  }
}
function reportRows(b2, k, now, opts = {}) {
  const P = (id) => id ? platformLabel(id) : "";
  const rows = [];
  const only = opts.platform && opts.platform !== "all" ? opts.platform : "";
  const keep = (id) => !only || id === only;
  const days = Math.min(180, Math.max(1, Math.round(Number(opts.days) || 30)));
  const dates = new Set(lastDays(days, now));
  switch (k) {
    case "works":
      rows.push([(0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u6807\u9898"), (0, import_i18n4.t)("\u53D1\u5E03\u65F6\u95F4"), (0, import_i18n4.t)("\u72B6\u6001"), (0, import_i18n4.t)("\u64AD\u653E"), (0, import_i18n4.t)("\u70B9\u8D5E"), (0, import_i18n4.t)("\u8BC4\u8BBA"), (0, import_i18n4.t)("\u5206\u4EAB"), (0, import_i18n4.t)("\u6536\u85CF"), (0, import_i18n4.t)("\u94FE\u63A5"), (0, import_i18n4.t)("\u672A\u6838\u5B9E"), (0, import_i18n4.t)("\u8BFB\u53D6\u65F6\u95F4")]);
      for (const w of Object.values(b2.works)) for (const it of w.items) {
        if (!keep(it.platform)) continue;
        rows.push([P(it.platform), it.title, it.publishedAt || "", it.status || "", it.metrics.plays ?? "", it.metrics.likes ?? "", it.metrics.comments ?? "", it.metrics.shares ?? "", it.metrics.collects ?? "", it.url || "", it.unverified.join(" "), ts(it.fetchedAt)]);
      }
      break;
    case "profiles":
      rows.push([(0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u6635\u79F0"), (0, import_i18n4.t)("\u7C89\u4E1D"), (0, import_i18n4.t)("\u5173\u6CE8"), (0, import_i18n4.t)("\u83B7\u8D5E"), (0, import_i18n4.t)("\u4F5C\u54C1\u6570"), (0, import_i18n4.t)("\u672A\u6838\u5B9E"), (0, import_i18n4.t)("\u8BFB\u53D6\u65F6\u95F4")]);
      for (const p of Object.values(b2.profiles)) if (keep(p.platform)) rows.push([P(p.platform), p.nickname || "", p.metrics.followers ?? "", p.metrics.following ?? "", p.metrics.likesTotal ?? "", p.metrics.worksCount ?? "", p.unverified.join(" "), ts(p.fetchedAt)]);
      break;
    case "comments":
      rows.push([(0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u4F5C\u54C1"), (0, import_i18n4.t)("\u8BC4\u8BBA\u4EBA"), (0, import_i18n4.t)("\u8BC4\u8BBA"), (0, import_i18n4.t)("\u65F6\u95F4"), (0, import_i18n4.t)("\u72B6\u6001"), (0, import_i18n4.t)("\u56DE\u590D"), (0, import_i18n4.t)("\u8BFB\u53D6\u65F6\u95F4"), (0, import_i18n4.t)("\u53D1\u51FA\u65F6\u95F4")]);
      for (const c of b2.comments) if (keep(c.platform)) rows.push([P(c.platform), c.workTitle || "", c.author, c.text, c.time || "", c.status, c.final || c.draft || "", ts(c.fetchedAt), ts(c.sentAt)]);
      break;
    case "monitors":
      rows.push([(0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u7C7B\u578B"), (0, import_i18n4.t)("\u5173\u952E\u8BCD / \u4E3B\u9875"), (0, import_i18n4.t)("\u67E5\u770B\u65F6\u95F4"), (0, import_i18n4.t)("\u6807\u9898"), (0, import_i18n4.t)("\u4F5C\u8005"), (0, import_i18n4.t)("\u6570\u636E"), (0, import_i18n4.t)("\u65B0\u5185\u5BB9"), (0, import_i18n4.t)("\u94FE\u63A5")]);
      for (const m of b2.monitors) for (const r of m.runs) for (const it of r.items) {
        if (!keep(m.platform)) continue;
        rows.push([P(m.platform), m.kind === "keyword" ? (0, import_i18n4.t)("\u5173\u952E\u8BCD") : (0, import_i18n4.t)("\u516C\u5F00\u4E3B\u9875"), m.query, ts(r.at), it.title, it.author || "", it.metric || "", it.isNew ? (0, import_i18n4.t)("\u662F") : "", it.url || ""]);
      }
      break;
    case "publishes":
      rows.push([(0, import_i18n4.t)("\u65F6\u95F4"), (0, import_i18n4.t)("\u6807\u9898"), (0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u72B6\u6001"), (0, import_i18n4.t)("\u8BF4\u660E"), (0, import_i18n4.t)("\u89C6\u9891\u6587\u4EF6")]);
      for (const p of b2.publishes) for (const x of p.platforms) if (keep(x.id)) rows.push([ts(p.at), p.title, P(x.id), x.state, x.note || "", p.mediaPath]);
      break;
    case "downloads":
      rows.push([(0, import_i18n4.t)("\u65F6\u95F4"), (0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u6807\u9898"), (0, import_i18n4.t)("\u7ED3\u679C"), (0, import_i18n4.t)("\u6587\u4EF6"), (0, import_i18n4.t)("\u5927\u5C0F\uFF08\u5B57\u8282\uFF09"), (0, import_i18n4.t)("\u539F\u56E0")]);
      for (const d of b2.downloads) if (keep(d.platform)) rows.push([ts(d.at), P(d.platform), d.title, d.state, d.path || "", d.bytes ?? "", d.error || ""]);
      break;
    case "tasks":
      rows.push([(0, import_i18n4.t)("\u521B\u5EFA\u65F6\u95F4"), (0, import_i18n4.t)("\u4EFB\u52A1"), (0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u89E6\u53D1"), (0, import_i18n4.t)("\u72B6\u6001"), (0, import_i18n4.t)("\u7B49\u5F85\u539F\u56E0"), (0, import_i18n4.t)("\u51FA\u9519\u539F\u56E0"), (0, import_i18n4.t)("\u5F00\u59CB"), (0, import_i18n4.t)("\u7ED3\u675F")]);
      for (const t of b2.tasks) if (!only || t.platform === only) rows.push([ts(t.createdAt), t.title, P(t.platform), t.trigger, t.state, t.waitReason || "", t.error || "", ts(t.startedAt), ts(t.finishedAt)]);
      break;
    case "audit":
      rows.push([(0, import_i18n4.t)("\u65F6\u95F4"), (0, import_i18n4.t)("\u52A8\u4F5C"), (0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u8BE6\u60C5")]);
      for (const a of b2.audit) if (!only || a.platform === only) rows.push([ts(a.at), a.kind, P(a.platform), a.detail]);
      break;
    case "followers":
      rows.push([(0, import_i18n4.t)("\u65E5\u671F"), (0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u7C89\u4E1D")]);
      for (const f of b2.followerSnapshots) if (keep(f.platform) && dates.has(f.date)) rows.push([f.date, P(f.platform), f.followers]);
      break;
    case "snapshots":
      rows.push([(0, import_i18n4.t)("\u65E5\u671F"), (0, import_i18n4.t)("\u5E73\u53F0"), (0, import_i18n4.t)("\u4F5C\u54C1\u6570"), (0, import_i18n4.t)("\u64AD\u653E"), (0, import_i18n4.t)("\u70B9\u8D5E"), (0, import_i18n4.t)("\u8BC4\u8BBA"), (0, import_i18n4.t)("\u5206\u4EAB")]);
      for (const x of b2.snapshots) if (keep(x.platform) && dates.has(x.date)) rows.push([x.date, P(x.platform), x.count, x.plays, x.likes, x.comments, x.shares]);
      break;
    default:
      rows.push([(0, import_i18n4.t)("\u65E5\u671F"), (0, import_i18n4.t)("\u76D1\u63A7\u65B0\u5185\u5BB9"), (0, import_i18n4.t)("\u65B0\u8BC4\u8BBA"), (0, import_i18n4.t)("\u53D1\u5E03\uFF08\u5E73\u53F0\u6B21\uFF09"), (0, import_i18n4.t)("\u4FDD\u5B58\u4F5C\u54C1")]);
      for (const d of dailySeries(b2, days, now, only || "all")) rows.push([d.date, d.captured, d.comments, d.published, d.downloads]);
  }
  return rows.map((r) => r.map(safeCell));
}
function writeReport(b2, sheets, file, now, opts = {}) {
  const wb = XLSX.utils.book_new();
  let total = 0;
  for (const k of sheets.length ? sheets : REPORT_SHEETS) {
    const rows = reportRows(b2, k, now, opts);
    total += rows.length - 1;
    const ws = XLSX.utils.aoa_to_sheet(rows);
    ws["!cols"] = rows[0].map((_, i) => ({ wch: Math.min(60, Math.max(8, ...rows.slice(0, 200).map((r) => String(r[i] ?? "").length + 2))) }));
    XLSX.utils.book_append_sheet(wb, ws, sheetName(k).slice(0, 31));
  }
  XLSX.writeFile(wb, file);
  return { file, rows: total };
}
function stripUrl(raw) {
  try {
    const u = new URL(raw);
    return `${u.origin}${u.pathname}`;
  } catch {
    return "";
  }
}
function diagnosticsSummary(b2, now) {
  const lines = [];
  lines.push(`# ${(0, import_i18n4.t)("\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0 \xB7 \u6392\u67E5\u6458\u8981")}`, "");
  lines.push(`- ${(0, import_i18n4.t)("\u751F\u6210\u65F6\u95F4")}: ${new Date(now).toISOString()}`);
  if (b2.appVersion) lines.push(`- ${(0, import_i18n4.t)("\u5E94\u7528\u7248\u672C")}: ${b2.appVersion}`);
  lines.push(`- ${(0, import_i18n4.t)("\u98CE\u63A7\u65B9\u6848")}: ${b2.settings.scenario} \xB7 ${(0, import_i18n4.t)("\u591C\u95F4\u4F11\u7720")}: ${b2.settings.quietHours?.enabled ? `${b2.settings.quietHours.start}-${b2.settings.quietHours.end}` : "off"}`);
  lines.push("", `## ${(0, import_i18n4.t)("\u5E73\u53F0\u72B6\u6001")}`, "", `| ${(0, import_i18n4.t)("\u5E73\u53F0")} | ${(0, import_i18n4.t)("\u767B\u5F55")} | ${(0, import_i18n4.t)("\u98CE\u63A7")} | ${(0, import_i18n4.t)("\u4F5C\u54C1")} | ${(0, import_i18n4.t)("\u6700\u8FD1\u68C0\u6D4B")} |`, "|---|---|---|---|---|");
  for (const p of b2.platforms) {
    const a = b2.accounts[p.id];
    const r = b2.risk[p.id];
    lines.push(`| ${p.id} | ${a?.status || "-"}${a?.mainStatus ? ` / main:${a.mainStatus}` : ""} | ${r?.level ? `L${r.level}${r.needsManual ? " manual" : ""}` : "-"} | ${b2.works[p.id]?.items.length ?? "-"} | ${ts(a?.checkedAt)} |`);
  }
  lines.push("", `## ${(0, import_i18n4.t)("\u8BA1\u6570")}`, "");
  lines.push(`- ${(0, import_i18n4.t)("\u8BC4\u8BBA")}: ${b2.comments.length} \xB7 ${(0, import_i18n4.t)("\u76D1\u63A7")}: ${b2.monitors.length} \xB7 ${(0, import_i18n4.t)("\u53D1\u5E03\u8BB0\u5F55")}: ${b2.publishes.length} \xB7 ${(0, import_i18n4.t)("\u4E0B\u8F7D\u8BB0\u5F55")}: ${b2.downloads.length} \xB7 ${(0, import_i18n4.t)("\u4EFB\u52A1")}: ${b2.tasks.length}`);
  lines.push(`- ${(0, import_i18n4.t)("\u901A\u77E5\u6E20\u9053")}: ${b2.notify.channels.map((c) => `${c.kind}${c.enabled ? "" : "(off)"}`).join(", ")}`);
  const errs = b2.tasks.filter((t) => t.state === "failed").slice(-20);
  lines.push("", `## ${(0, import_i18n4.t)("\u6700\u8FD1\u5931\u8D25\u7684\u4EFB\u52A1")}`, "");
  for (const t of errs) lines.push(`- ${ts(t.finishedAt)} ${t.type} ${t.platform || ""}: ${String(t.error || "").replace(/https?:\/\/\S+/g, (m) => stripUrl(m))}`);
  const risky = b2.audit.filter((a) => /risk|pause|fail|error/.test(a.kind)).slice(0, 30);
  lines.push("", `## ${(0, import_i18n4.t)("\u6700\u8FD1\u7684\u98CE\u63A7\u4E0E\u62A5\u9519\u8BB0\u5F55")}`, "");
  for (const a of risky) lines.push(`- ${ts(a.at)} ${a.kind} ${a.platform || ""}: ${String(a.detail || "").replace(/https?:\/\/\S+/g, (m) => stripUrl(m)).slice(0, 200)}`);
  return `${lines.join("\n")}
`;
}
function writeDiagnostics(b2, file, now) {
  const zip = new import_adm_zip.default();
  const summary = diagnosticsSummary(b2, now);
  zip.addFile("summary.md", Buffer.from(summary, "utf8"));
  zip.addFile("settings.json", Buffer.from(JSON.stringify({ ...b2.settings, downloadDir: b2.settings.downloadDir ? "<set>" : "" }, null, 2), "utf8"));
  zip.addFile("risk.json", Buffer.from(JSON.stringify(b2.risk, null, 2), "utf8"));
  zip.addFile("tasks.json", Buffer.from(JSON.stringify(b2.tasks.map((t) => ({ type: t.type, platform: t.platform, trigger: t.trigger, state: t.state, waitReason: t.waitReason, error: t.error, createdAt: t.createdAt, finishedAt: t.finishedAt })), null, 2), "utf8"));
  zip.writeZip(file);
  return summary;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/index.ts
var import_node_fs5 = require("node:fs");
var import_node_path6 = require("node:path");
var import_electron = require("electron");
var XLSX2 = __toESM(require("npm:xlsx"));
var import_i18n8 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/covers.ts
var import_node_crypto3 = require("node:crypto");
var import_node_fs2 = require("node:fs");
var import_node_path3 = require("node:path");
var MAX_COVER_BYTES = 8 * 1024 * 1024;
function coverName(url) {
  return `${(0, import_node_crypto3.createHash)("sha1").update(String(url || "")).digest("hex")}.jpg`;
}
var canvasToJpeg = async (buf) => {
  try {
    const { loadImage: loadImage2, createCanvas: createCanvas2 } = await Promise.resolve().then(() => __toESM(require("npm:@napi-rs/canvas")));
    const img = await loadImage2(buf);
    const w = Math.max(1, Math.min(2e3, img.width));
    const h = Math.max(1, Math.round(img.height * w / Math.max(1, img.width)));
    const cv = createCanvas2(w, h);
    cv.getContext("2d").drawImage(img, 0, 0, w, h);
    return cv.toBuffer("image/jpeg", 88);
  } catch {
    return null;
  }
};
async function cacheCover(fetchFn, url, dir, opts = {}) {
  if (!/^https?:\/\//i.test(String(url || ""))) return "";
  const file = (0, import_node_path3.join)(dir, coverName(url));
  if ((0, import_node_fs2.existsSync)(file)) return file;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 2e4);
  try {
    const res = await fetchFn(url, { signal: ctrl.signal, ...opts.referer ? { referrer: opts.referer } : {} });
    if (!res.ok) return "";
    const type = res.headers.get("content-type") || "";
    if (!/^image\//i.test(type)) return "";
    if (Number(res.headers.get("content-length") || 0) > MAX_COVER_BYTES) return "";
    const raw = Buffer.from(await res.arrayBuffer());
    if (!raw.length || raw.length > MAX_COVER_BYTES) return "";
    const jpeg = /image\/jpe?g/i.test(type) ? raw : await (opts.toJpeg || canvasToJpeg)(raw) || raw;
    (0, import_node_fs2.mkdirSync)(dir, { recursive: true });
    const tmp = `${file}.tmp`;
    (0, import_node_fs2.writeFileSync)(tmp, jpeg);
    (0, import_node_fs2.renameSync)(tmp, file);
    return file;
  } catch {
    return "";
  } finally {
    clearTimeout(timer);
  }
}
function writeCoverSideFile(videoPath, cachedCover) {
  if (!videoPath || !cachedCover || !(0, import_node_fs2.existsSync)(cachedCover)) return "";
  const side = `${videoPath.replace(/\.[A-Za-z0-9]{2,5}$/, "")}.cover.jpg`;
  try {
    if (!(0, import_node_fs2.existsSync)(side)) (0, import_node_fs2.copyFileSync)(cachedCover, side);
    return side;
  } catch {
    return "";
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/history.ts
var import_i18n5 = require("npm:@totalclaw/i18n");
var MAX_LINK_RECORDS = 500;
function settleRecords(list, active2) {
  const arr3 = Array.isArray(list) ? list : [];
  return arr3.filter((r) => r && typeof r === "object" && typeof r.id === "string" && Array.isArray(r.files)).map((r) => {
    if (r.state !== "running" || active2.has(r.id)) return r;
    const any = r.files.some((f) => f.done || f.bytes > 0);
    return { ...r, state: any ? "partial" : "failed", error: r.error || (0, import_i18n5.t)("\u4E0A\u6B21\u6CA1\u4E0B\u5B8C\uFF08\u5E94\u7528\u5173\u95ED\u6216\u4E2D\u65AD\uFF09\uFF0C\u53EF\u4EE5\u91CD\u8BD5\u63A5\u7740\u4E0B") };
  });
}
function upsertRecord(list, rec) {
  const rest = list.filter((r) => r.id !== rec.id);
  return [rec, ...rest].slice(0, MAX_LINK_RECORDS);
}
function recordState(files) {
  if (!files.length) return "failed";
  const done = files.filter((f) => f.done).length;
  if (done === files.length) return "done";
  return done > 0 ? "partial" : "failed";
}
function buildRows(input) {
  const rows = [];
  for (const r of input.link) {
    const done = r.files.filter((f) => f.done);
    const present = done.filter((f) => input.exists(f.path)).sort((a, b2) => a.index - b2.index).map((f) => f.path);
    rows.push({
      id: `link:${r.id}`,
      source: "link",
      at: r.updatedAt || r.at,
      platform: r.platform,
      title: r.title,
      url: r.url,
      kind: r.kind,
      state: r.state,
      files: present,
      missing: done.length - present.length,
      bytes: r.bytes || 0,
      ...r.cover && input.exists(r.cover) ? { cover: r.cover } : {},
      ...r.error ? { error: r.error } : {},
      ...r.notes?.length ? { notes: r.notes } : {},
      // 没下完，或者下完的文件被挪走 / 删掉了：都能重试（已在本机的跳过，缺的重新下）
      retryable: r.state !== "running" && (r.state !== "done" || done.length > present.length)
    });
  }
  const hidden = new Set(input.hiddenCore);
  for (const d of input.core) {
    if (hidden.has(d.id)) continue;
    const url = input.workUrl(d.workId);
    const present = d.path && input.exists(d.path) ? [d.path] : [];
    rows.push({
      id: `works:${d.id}`,
      source: "works",
      at: d.at,
      platform: d.platform,
      title: d.title,
      ...url ? { url } : {},
      kind: "video",
      state: d.state === "done" ? "done" : "failed",
      files: present,
      missing: d.state === "done" && d.path && !present.length ? 1 : 0,
      bytes: d.bytes || 0,
      ...d.error ? { error: d.error } : {},
      retryable: !!url && (d.state !== "done" || !!d.path && !present.length)
    });
  }
  return rows.sort((a, b2) => b2.at - a.at);
}
function historySummary(rows) {
  return { total: rows.length, failed: rows.filter((r) => r.state === "failed" || r.state === "partial").length };
}
function splitRowIds(ids3) {
  const list = (Array.isArray(ids3) ? ids3 : []).map((x) => String(x || "")).filter(Boolean).slice(0, 1e3);
  return {
    link: list.filter((x) => x.startsWith("link:")).map((x) => x.slice(5)),
    core: list.filter((x) => x.startsWith("works:")).map((x) => x.slice(6))
  };
}
function stateLabel(s2) {
  switch (s2) {
    case "done":
      return (0, import_i18n5.t)("\u5DF2\u5B8C\u6210");
    case "partial":
      return (0, import_i18n5.t)("\u90E8\u5206\u5B8C\u6210");
    case "running":
      return (0, import_i18n5.t)("\u4E0B\u8F7D\u4E2D");
    default:
      return (0, import_i18n5.t)("\u5931\u8D25");
  }
}
function ts2(n) {
  if (!n) return "";
  const d = new Date(n);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function historySheet(rows) {
  const out = [[
    (0, import_i18n5.t)("\u65F6\u95F4"),
    (0, import_i18n5.t)("\u5E73\u53F0"),
    (0, import_i18n5.t)("\u6807\u9898"),
    (0, import_i18n5.t)("\u7C7B\u578B"),
    (0, import_i18n5.t)("\u6765\u6E90"),
    (0, import_i18n5.t)("\u72B6\u6001"),
    (0, import_i18n5.t)("\u6587\u4EF6\u6570"),
    (0, import_i18n5.t)("\u5927\u5C0F\uFF08MB\uFF09"),
    (0, import_i18n5.t)("\u4FDD\u5B58\u4F4D\u7F6E"),
    (0, import_i18n5.t)("\u4F5C\u54C1\u94FE\u63A5"),
    (0, import_i18n5.t)("\u8BF4\u660E")
  ]];
  for (const r of rows) {
    out.push([
      ts2(r.at),
      platformLabel(r.platform),
      r.title,
      r.kind === "images" ? (0, import_i18n5.t)("\u56FE\u96C6") : (0, import_i18n5.t)("\u89C6\u9891"),
      r.source === "link" ? (0, import_i18n5.t)("\u94FE\u63A5\u4E0B\u8F7D") : (0, import_i18n5.t)("\u672C\u8D26\u53F7\u4F5C\u54C1\u5217\u8868"),
      stateLabel(r.state),
      r.files.length,
      r.bytes ? Math.round(r.bytes / 1024 ** 2 * 100) / 100 : 0,
      r.files.join("\n"),
      r.url || "",
      [r.error || "", ...r.notes || [], r.missing ? (0, import_i18n5.t)("{n} \u4E2A\u6587\u4EF6\u5728\u672C\u673A\u5DF2\u627E\u4E0D\u5230", { n: r.missing }) : ""].filter(Boolean).join((0, import_i18n5.t)("\uFF1B"))
    ]);
  }
  return out;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/shareLink.ts
var SHARE_TEXT_LIMIT = 4e3;
var LINK_DOWNLOAD_PLATFORMS = ["douyin", "xiaohongshu", "rednote", "kuaishou", "tiktok", "instagram"];
var SHORT_HOSTS = ["v.douyin.com", "xhslink.com", "v.kuaishou.com", "vm.tiktok.com", "vt.tiktok.com", "b23.tv", "t.co", "fb.me", "fb.watch", "youtu.be", "instagr.am"];
var BARE_SHORT = /(?:^|[^a-z0-9.])((?:v\.douyin\.com|xhslink\.com|v\.kuaishou\.com|vm\.tiktok\.com|vt\.tiktok\.com)\/[A-Za-z0-9_\-/]+)/i;
var TRAIL = /[，。！？；：、,!?;:'"“”‘’）)】\]》>」』…]+$/u;
function cleanCandidate(raw) {
  let s2 = String(raw || "").trim();
  s2 = s2.replace(/[^\x21-\x7e].*$/su, "");
  for (let i = 0; i < 3; i += 1) s2 = s2.replace(TRAIL, "");
  return s2;
}
function extractUrls(text) {
  const src = String(text || "").slice(0, SHARE_TEXT_LIMIT).normalize("NFKC");
  const out = [];
  const push = (u) => {
    const c = cleanCandidate(u);
    try {
      const url = new URL(c);
      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      if (!url.hostname.includes(".") && url.hostname !== "localhost") return;
      if (!out.includes(url.href)) out.push(url.href);
    } catch {
    }
  };
  const re = /https?:\/\/[^\s<>"'`，。！？；、（）【】《》「」]+/gi;
  let m;
  while (m = re.exec(src)) push(m[0]);
  if (!out.length) {
    const b2 = BARE_SHORT.exec(src);
    if (b2) push(`https://${b2[1]}`);
  }
  return out;
}
function hostOf(url) {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}
function isLoopbackHost(host) {
  return host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1";
}
function isShortLink(url) {
  const h = hostOf(url);
  if (!h) return false;
  if (SHORT_HOSTS.some((d) => h === d || h.endsWith(`.${d}`))) return true;
  try {
    const u = new URL(url);
    return /(^|\.)tiktok\.com$/.test(h) && /^\/t\/[A-Za-z0-9]+\/?$/.test(u.pathname);
  } catch {
    return false;
  }
}
function detectPlatform(url, defs) {
  const h = hostOf(url);
  if (!h) return "";
  if (isLoopbackHost(h)) {
    let seg = "";
    try {
      seg = new URL(url).pathname.split("/")[1] || "";
    } catch {
      return "";
    }
    const d = defs.find((x) => x.id === seg && x.domains.some((dm) => isLoopbackHost(dm)));
    return d ? d.id : "";
  }
  const hit = defs.find((d) => urlBelongsToPlatform({ domains: d.domains.filter((x) => !isLoopbackHost(x)) }, url));
  return hit ? hit.id : "";
}
var ID = "([A-Za-z0-9_-]{4,64})";
var WORK_PATTERNS = {
  douyin: [
    { re: new RegExp(`^/video/${ID}/?$`), kind: "video" },
    { re: new RegExp(`^/note/${ID}/?$`), kind: "note" },
    { re: new RegExp(`^/share/video/${ID}/?$`), kind: "video" },
    { re: new RegExp(`^/share/note/${ID}/?$`), kind: "note" }
  ],
  xiaohongshu: [
    { re: new RegExp(`^/explore/${ID}/?$`), kind: "note" },
    { re: new RegExp(`^/discovery/item/${ID}/?$`), kind: "note" },
    { re: new RegExp(`^/user/profile/[A-Za-z0-9]+/${ID}/?$`), kind: "note" }
  ],
  rednote: [
    { re: new RegExp(`^/explore/${ID}/?$`), kind: "note" },
    { re: new RegExp(`^/discovery/item/${ID}/?$`), kind: "note" },
    { re: new RegExp(`^/user/profile/[A-Za-z0-9]+/${ID}/?$`), kind: "note" }
  ],
  kuaishou: [
    { re: new RegExp(`^/short-video/${ID}/?$`), kind: "video" },
    { re: new RegExp(`^/photo/${ID}/?$`), kind: "video" },
    { re: new RegExp(`^/fw/photo/${ID}/?$`), kind: "video" }
  ],
  tiktok: [
    { re: new RegExp(`^/@[A-Za-z0-9._-]+/video/${ID}/?$`), kind: "video" },
    { re: new RegExp(`^/@[A-Za-z0-9._-]+/photo/${ID}/?$`), kind: "note" }
  ],
  instagram: [
    { re: new RegExp(`^/(?:[A-Za-z0-9._]+/)?p/${ID}/?$`), kind: "post" },
    { re: new RegExp(`^/(?:[A-Za-z0-9._]+/)?reels?/${ID}/?$`), kind: "video" },
    { re: new RegExp(`^/(?:[A-Za-z0-9._]+/)?tv/${ID}/?$`), kind: "video" }
  ]
};
var KEEP_QUERY = {
  xiaohongshu: ["xsec_token", "xsec_source"],
  rednote: ["xsec_token", "xsec_source"]
};
function classifyWorkUrl(platform, raw) {
  let u;
  try {
    u = new URL(String(raw || "").trim());
  } catch {
    return { ok: false, reason: "bad_url" };
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return { ok: false, reason: "bad_url" };
  const keep = KEEP_QUERY[platform] || [];
  const clean = new URL(`${u.origin}${u.pathname}`);
  for (const k of keep) {
    const v = u.searchParams.get(k);
    if (v) clean.searchParams.set(k, v);
  }
  if (platform === "douyin" && !isLoopbackHost(u.hostname)) {
    const modal = u.searchParams.get("modal_id");
    if (modal && /^\d{6,30}$/.test(modal)) {
      return { ok: true, workId: modal, kind: "video", url: `https://www.douyin.com/video/${modal}` };
    }
  }
  let path = u.pathname;
  if (isLoopbackHost(u.hostname)) {
    path = path.replace(new RegExp(`^/${platform}(?=/)`), "");
    const m = /^\/work\/([A-Za-z0-9_-]{2,64})\/?$/.exec(path);
    if (m) return { ok: true, workId: m[1], kind: "video", url: clean.href };
  }
  for (const p of WORK_PATTERNS[platform] || []) {
    const m = p.re.exec(path);
    if (m) return { ok: true, workId: m[1], kind: p.kind, url: clean.href };
  }
  return { ok: false, reason: "not_work_page" };
}
function workKey(platform, info) {
  return `${platform}:${info.workId || String(info.url || "").toLowerCase()}`;
}
function safeFileName2(s2, max = 60) {
  return String(s2 || "").replace(/[\\/:*?"<>|\u0000-\u001f#%]+/g, " ").replace(/\s+/g, " ").trim().replace(/^\.+/, "").slice(0, max).trim() || "work";
}
function tidyWorkTitle(raw) {
  let s2 = String(raw || "").replace(/\s+/g, " ").trim();
  s2 = s2.replace(/\s*[-|_–—]\s*(抖音|小红书|快手|TikTok|Instagram|rednote|RedNote|小红书 - 你的生活兴趣社区|你的生活兴趣社区)[^-|_–—]*$/i, "");
  return s2.slice(0, 120).trim();
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/items.ts
var MAX_LIBRARY_ITEMS = 6e3;
function pageKey(url) {
  try {
    const u = new URL(String(url || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    return `${u.origin}${u.pathname.replace(/\/+$/, "")}`.toLowerCase();
  } catch {
    return "";
  }
}
function likesFromMetric(metric) {
  const s2 = String(metric || "");
  if (!/(赞|喜欢|like|❤|♥)/i.test(s2)) return null;
  return parseCount(s2);
}
function kindFromUrl(platform, url) {
  if (!platform || !url) return "video";
  const k = classifyWorkUrl(platform, url).kind;
  return k === "note" || k === "post" ? "images" : "video";
}
function isAbs(p) {
  return /^(\/|[A-Za-z]:[\\/]|\\\\)/.test(String(p || ""));
}
function sanitizeLibraryItem(raw, forceSource) {
  const o = raw && typeof raw === "object" ? raw : null;
  if (!o) return null;
  const id = String(o.id || "").slice(0, 200);
  const title = String(o.title || "").replace(/\s+/g, " ").trim().slice(0, 300);
  if (!id || !title) return null;
  const source = forceSource || (["own", "collect", "monitor", "download", "upload"].includes(o.source) ? o.source : "collect");
  const kind = o.kind === "images" || o.kind === "text" ? o.kind : "video";
  const str4 = (v, n) => v === void 0 || v === null || v === "" ? void 0 : String(v).slice(0, n);
  const url = str4(o.url, 2e3);
  return {
    id,
    source,
    ...isCreatorPlatformId(o.platform) ? { platform: o.platform } : {},
    title,
    ...str4(o.author, 120) ? { author: str4(o.author, 120) } : {},
    ...url && /^https?:\/\//i.test(url) ? { url } : {},
    kind,
    ...typeof o.localPath === "string" && isAbs(o.localPath) ? { localPath: o.localPath.slice(0, 2e3) } : {},
    ...Array.isArray(o.images) ? { images: o.images.filter((p) => typeof p === "string" && isAbs(p)).slice(0, 40) } : {},
    ...typeof o.cover === "string" && isAbs(o.cover) ? { cover: o.cover.slice(0, 2e3) } : {},
    ...str4(o.metric, 60) ? { metric: str4(o.metric, 60) } : {},
    likes: typeof o.likes === "number" && Number.isFinite(o.likes) ? o.likes : null,
    ...str4(o.publishedAt, 40) ? { publishedAt: str4(o.publishedAt, 40) } : {},
    at: Number(o.at) || 0
  };
}
function doneFiles(r, exists3) {
  const files = r.files.filter((f) => f.done && exists3(f.path)).sort((a, b2) => a.index - b2.index);
  return { video: files.find((f) => f.kind === "video")?.path, images: files.filter((f) => f.kind === "image").map((f) => f.path) };
}
function attachLocal(item, r, exists3) {
  const d = doneFiles(r, exists3);
  if (r.kind === "images" && d.images.length) {
    item.kind = "images";
    item.images = d.images;
    item.localPath = d.images[0];
  } else if (d.video) {
    item.localPath = d.video;
  }
  if (r.cover && exists3(r.cover)) item.cover = r.cover;
}
function buildLibrary(src, exists3) {
  const out = [];
  const coverOf = (url) => {
    const k = pageKey(url);
    const c = k ? src.covers[k] : "";
    return c && exists3(c) ? c : void 0;
  };
  const linkByPage = /* @__PURE__ */ new Map();
  for (const r of src.linkDownloads) {
    const k = pageKey(r.url);
    if (k && !linkByPage.has(k) && r.files.some((f) => f.done)) linkByPage.set(k, r);
  }
  const hidden = new Set(src.hiddenCore);
  const coreDone = src.coreDownloads.filter((d) => d.state === "done" && d.path && !hidden.has(d.id));
  const workUrlById = /* @__PURE__ */ new Map();
  const ownPages = /* @__PURE__ */ new Set();
  for (const [pid, pw] of Object.entries(src.works || {})) {
    if (!isCreatorPlatformId(pid) || !pw || !Array.isArray(pw.items)) continue;
    for (const w of pw.items) {
      if (w.url) workUrlById.set(w.id, w.url);
      const item = {
        id: `own:${pid}:${w.id}`,
        source: "own",
        platform: pid,
        title: w.title,
        ...w.url ? { url: w.url } : {},
        kind: kindFromUrl(pid, w.url),
        ...w.raw?.likes || w.raw?.plays ? { metric: w.raw.likes ? String(w.raw.likes) : String(w.raw.plays) } : {},
        likes: typeof w.metrics?.likes === "number" ? w.metrics.likes : null,
        ...w.publishedAt ? { publishedAt: w.publishedAt } : {},
        at: w.fetchedAt || pw.fetchedAt || 0
      };
      const core = coreDone.find((d) => d.workId === w.id && exists3(String(d.path)));
      if (core?.path) item.localPath = core.path;
      const link = w.url ? linkByPage.get(pageKey(w.url)) : void 0;
      if (link) attachLocal(item, link, exists3);
      if (!item.cover) {
        const c = coverOf(w.url);
        if (c) item.cover = c;
      }
      if (w.url) ownPages.add(pageKey(w.url));
      out.push(item);
    }
  }
  for (const m of src.monitors || []) {
    if (!m || !isCreatorPlatformId(m.platform) || !Array.isArray(m.runs)) continue;
    const seen = /* @__PURE__ */ new Set();
    const runs = [...m.runs].sort((a, b2) => (b2.at || 0) - (a.at || 0));
    for (const run2 of runs) {
      for (const it of run2.items || []) {
        if (!it?.key || seen.has(it.key)) continue;
        seen.add(it.key);
        const cover = coverOf(it.url);
        out.push({
          id: `monitor:${m.id}:${it.key}`,
          source: "monitor",
          platform: m.platform,
          title: it.title,
          ...it.author ? { author: it.author } : {},
          ...it.url ? { url: it.url } : {},
          kind: kindFromUrl(m.platform, it.url),
          ...it.metric ? { metric: it.metric } : {},
          likes: likesFromMetric(it.metric),
          ...cover ? { cover } : {},
          at: run2.at || 0
        });
      }
    }
  }
  for (const d of coreDone) {
    const url = workUrlById.get(d.workId);
    if (url && ownPages.has(pageKey(url))) continue;
    if (!exists3(String(d.path))) continue;
    out.push({
      id: `download:works:${d.id}`,
      source: "download",
      platform: d.platform,
      title: d.title,
      ...url ? { url } : {},
      kind: "video",
      localPath: d.path,
      likes: null,
      at: d.at
    });
  }
  for (const r of src.linkDownloads) {
    const k = pageKey(r.url);
    if (k && ownPages.has(k)) continue;
    const item = {
      id: `download:${r.id}`,
      source: "download",
      platform: r.platform,
      title: r.title,
      url: r.url,
      kind: r.kind,
      likes: null,
      at: r.updatedAt || r.at
    };
    attachLocal(item, r, exists3);
    if (!item.localPath) continue;
    if (!item.cover) {
      const c = coverOf(r.url);
      if (c) item.cover = c;
    }
    out.push(item);
  }
  for (const u of src.uploads) {
    const paths = u.paths.filter((p) => exists3(p));
    out.push({
      id: `upload:${u.id}`,
      source: "upload",
      title: u.title,
      kind: u.kind,
      ...paths[0] ? { localPath: paths[0] } : {},
      ...u.kind === "images" ? { images: paths } : {},
      likes: null,
      at: u.at
    });
  }
  for (const c of src.collect) {
    const item = sanitizeLibraryItem(c, "collect");
    if (!item) continue;
    if (item.localPath && !exists3(item.localPath)) delete item.localPath;
    if (item.images) item.images = item.images.filter((p) => exists3(p));
    if (item.cover && !exists3(item.cover)) delete item.cover;
    if (!item.cover) {
      const cv = coverOf(item.url);
      if (cv) item.cover = cv;
    }
    out.push(item);
  }
  const ids3 = /* @__PURE__ */ new Set();
  return out.filter((x) => ids3.has(x.id) ? false : (ids3.add(x.id), true)).sort((a, b2) => (b2.at || 0) - (a.at || 0)).slice(0, MAX_LIBRARY_ITEMS);
}
function librarySummary(src) {
  const own = Object.values(src.works || {}).reduce((a, w) => a + (Array.isArray(w?.items) ? w.items.length : 0), 0);
  const monitorKeys = /* @__PURE__ */ new Set();
  for (const m of src.monitors || []) for (const r of m.runs || []) for (const it of r.items || []) monitorKeys.add(`${m.id}:${it.key}`);
  const hidden = new Set(src.hiddenCore);
  const core = src.coreDownloads.filter((d) => d.state === "done" && !hidden.has(d.id)).length;
  const link = src.linkDownloads.filter((r) => r.files.some((f) => f.done)).length;
  const uploads = src.uploads.length;
  return { items: own + monitorKeys.size + core + link + uploads + src.collect.length, local: core + link + uploads };
}
function ownWorkUrls(works, platform) {
  const pw = works?.[platform];
  return Array.isArray(pw?.items) ? pw.items.map((w) => w.url || "").filter((u) => /^https?:\/\//i.test(u)) : [];
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/linkDownload.ts
var import_node_fs4 = require("node:fs");
var import_node_path5 = require("node:path");
var import_i18n7 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/fetcher.ts
var import_node_fs3 = require("node:fs");
var import_node_path4 = require("node:path");
var import_node_stream2 = require("node:stream");
var import_promises2 = require("node:stream/promises");
var import_i18n6 = require("npm:@totalclaw/i18n");
var DownloadFailed = class extends Error {
  constructor(message, dest, bytes, total, cancelled = false) {
    super(message);
    this.dest = dest;
    this.bytes = bytes;
    this.total = total;
    this.cancelled = cancelled;
  }
};
var TYPE_EXT2 = [
  [/video\/mp4/i, ".mp4"],
  [/video\/quicktime/i, ".mov"],
  [/video\/webm/i, ".webm"],
  [/image\/jpe?g/i, ".jpg"],
  [/image\/png/i, ".png"],
  [/image\/webp/i, ".webp"],
  [/image\/gif/i, ".gif"],
  [/image\/avif/i, ".avif"],
  [/image\/heic/i, ".heic"]
];
function extForType(contentType, url, fallback) {
  for (const [re, ext] of TYPE_EXT2) if (re.test(contentType)) return ext;
  try {
    const e = (0, import_node_path4.extname)(new URL(url).pathname).toLowerCase();
    if (/^\.(mp4|mov|webm|m4v|jpg|jpeg|png|webp|gif|avif|heic)$/.test(e)) return e === ".jpeg" ? ".jpg" : e;
  } catch {
  }
  return fallback;
}
function uniquePath2(path) {
  if (!(0, import_node_fs3.existsSync)(path) && !(0, import_node_fs3.existsSync)(`${path}.part`)) return path;
  const ext = (0, import_node_path4.extname)(path);
  const stem = path.slice(0, path.length - ext.length);
  for (let i = 2; i < 1e3; i += 1) {
    const p = `${stem} (${i})${ext}`;
    if (!(0, import_node_fs3.existsSync)(p) && !(0, import_node_fs3.existsSync)(`${p}.part`)) return p;
  }
  return `${stem}-${Date.now()}${ext}`;
}
function parseContentRange(v) {
  const m = /^bytes\s+(\d+)-(\d+)\/(\d+|\*)$/i.exec(String(v || "").trim());
  if (!m) return null;
  return { start: Number(m[1]), ...m[3] !== "*" ? { total: Number(m[3]) } : {} };
}
var NOT_MEDIA = /text\/html|application\/json|text\/plain|application\/xml|text\/xml|application\/javascript/i;
async function fetchFile(fetchFn, input, opts) {
  if (!/^https?:\/\//i.test(input.url)) throw new DownloadFailed((0, import_i18n6.t)("\u4E0D\u662F\u53EF\u4FDD\u5B58\u7684\u7F51\u7EDC\u5730\u5740"), input.dest || "", 0);
  const ctrl = new AbortController();
  const onAbort = () => ctrl.abort();
  opts.signal?.addEventListener("abort", onAbort);
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs ?? 20 * 6e4);
  let dest = input.dest || "";
  let bytes = 0;
  let total;
  try {
    const partBytes = dest && (0, import_node_fs3.existsSync)(`${dest}.part`) ? (0, import_node_fs3.statSync)(`${dest}.part`).size : 0;
    const headers = {};
    if (partBytes > 0) headers.Range = `bytes=${partBytes}-`;
    let res;
    try {
      res = await fetchFn(input.url, { signal: ctrl.signal, headers, ...input.referer ? { referrer: input.referer } : {} });
    } catch (e) {
      throw new DownloadFailed(opts.signal?.aborted ? (0, import_i18n6.t)("\u5DF2\u53D6\u6D88") : (0, import_i18n6.t)("\u8FDE\u4E0D\u4E0A\u6587\u4EF6\u5730\u5740\uFF1A{p0}", { p0: e?.message || String(e) }), dest, partBytes, input.expectedTotal, !!opts.signal?.aborted);
    }
    if (res.status === 416 && partBytes > 0 && dest) {
      (0, import_node_fs3.renameSync)(`${dest}.part`, dest);
      return { path: dest, bytes: partBytes, total: partBytes, resumed: true };
    }
    if (!res.ok || !res.body) throw new DownloadFailed((0, import_i18n6.t)("\u5E73\u53F0\u8FD4\u56DE {p0}\uFF0C\u6CA1\u6709\u4FDD\u5B58\uFF08\u5730\u5740\u53EF\u80FD\u5DF2\u8FC7\u671F\uFF0C\u91CD\u65B0\u6253\u5F00\u4F5C\u54C1\u9875\u518D\u8BD5\uFF09", { p0: res.status }), dest, partBytes, input.expectedTotal);
    const type = res.headers.get("content-type") || "";
    if (NOT_MEDIA.test(type)) throw new DownloadFailed((0, import_i18n6.t)("\u5730\u5740\u8FD4\u56DE\u7684\u4E0D\u662F\u89C6\u9891 / \u56FE\u7247\u6587\u4EF6\uFF0C\u6CA1\u6709\u4FDD\u5B58"), dest, partBytes, input.expectedTotal);
    if (input.accept === "video" && /^image\//i.test(type)) throw new DownloadFailed((0, import_i18n6.t)("\u5730\u5740\u8FD4\u56DE\u7684\u662F\u56FE\u7247\uFF0C\u4E0D\u662F\u89C6\u9891"), dest, partBytes, input.expectedTotal);
    if (input.accept === "image" && /^video\//i.test(type)) throw new DownloadFailed((0, import_i18n6.t)("\u5730\u5740\u8FD4\u56DE\u7684\u662F\u89C6\u9891\uFF0C\u4E0D\u662F\u56FE\u7247"), dest, partBytes, input.expectedTotal);
    let append = false;
    if (res.status === 206 && partBytes > 0) {
      const cr = parseContentRange(res.headers.get("content-range"));
      const sameFile = cr && cr.start === partBytes && (input.expectedTotal === void 0 || cr.total === void 0 || cr.total === input.expectedTotal);
      if (sameFile) {
        append = true;
        total = cr?.total;
      } else {
        try {
          await res.body.cancel();
        } catch {
        }
        (0, import_node_fs3.rmSync)(`${dest}.part`, { force: true });
        clearTimeout(timer);
        opts.signal?.removeEventListener("abort", onAbort);
        return fetchFile(fetchFn, { ...input, expectedTotal: void 0 }, opts);
      }
    } else {
      const declared = Number(res.headers.get("content-length") || 0);
      total = declared > 0 ? declared : void 0;
    }
    if ((total ?? 0) > opts.maxBytes) throw new DownloadFailed((0, import_i18n6.t)("\u6587\u4EF6\u8D85\u8FC7 {p0} MB\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: Math.round(opts.maxBytes / 1024 ** 2) }), dest, 0);
    if (!dest) {
      const ext = extForType(type, input.url, input.fallbackExt || (input.accept === "image" ? ".jpg" : ".mp4"));
      dest = uniquePath2(`${input.destBase}${ext}`);
    }
    (0, import_node_fs3.mkdirSync)((0, import_node_path4.dirname)(dest), { recursive: true });
    const part = `${dest}.part`;
    bytes = append ? partBytes : 0;
    const start = bytes;
    let lastTick = 0;
    const counter = new import_node_stream2.Transform({
      transform(chunk, _enc, cb) {
        bytes += chunk.length;
        if (bytes > opts.maxBytes) {
          cb(new Error((0, import_i18n6.t)("\u6587\u4EF6\u8D85\u8FC7 {p0} MB\uFF0C\u6CA1\u6709\u4FDD\u5B58", { p0: Math.round(opts.maxBytes / 1024 ** 2) })));
          return;
        }
        const now = Date.now();
        if (opts.onProgress && now - lastTick > 400) {
          lastTick = now;
          opts.onProgress(bytes, total);
        }
        cb(null, chunk);
      }
    });
    try {
      await (0, import_promises2.pipeline)(import_node_stream2.Readable.fromWeb(res.body), counter, (0, import_node_fs3.createWriteStream)(part, { flags: append ? "a" : "w" }));
    } catch (e) {
      const cancelled = !!opts.signal?.aborted;
      const msg = cancelled ? (0, import_i18n6.t)("\u5DF2\u53D6\u6D88") : e?.message || String(e);
      if (bytes > opts.maxBytes) (0, import_node_fs3.rmSync)(part, { force: true });
      throw new DownloadFailed(msg, dest, bytes > opts.maxBytes ? 0 : bytes, total, cancelled);
    }
    if (bytes === 0) {
      (0, import_node_fs3.rmSync)(part, { force: true });
      throw new DownloadFailed((0, import_i18n6.t)("\u4E0B\u8F7D\u5230\u7684\u6587\u4EF6\u662F\u7A7A\u7684"), dest, 0);
    }
    if (total !== void 0 && bytes < total) throw new DownloadFailed((0, import_i18n6.t)("\u6587\u4EF6\u6CA1\u4E0B\u5B8C\uFF08{p0} / {p1} \u5B57\u8282\uFF09\uFF0C\u53EF\u4EE5\u91CD\u8BD5\u63A5\u7740\u4E0B", { p0: bytes, p1: total }), dest, bytes, total);
    (0, import_node_fs3.renameSync)(part, dest);
    opts.onProgress?.(bytes, total ?? bytes);
    return { path: dest, bytes, total: total ?? bytes, resumed: start > 0 };
  } finally {
    clearTimeout(timer);
    opts.signal?.removeEventListener("abort", onAbort);
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/ownWork.ts
function handleOf(profileUrl) {
  try {
    const u = new URL(String(profileUrl || "").trim());
    const segs = u.pathname.split("/").filter(Boolean);
    const seg = segs[0] || "";
    if (!seg || segs.length > 1 && !seg.startsWith("@")) return "";
    const h = seg.replace(/^@/, "").toLowerCase();
    return /^[a-z0-9._-]{2,40}$/.test(h) ? h : "";
  } catch {
    return "";
  }
}
function nickMatches(nick, text) {
  const n = compactText(nick).replace(/^@/, "");
  const t = compactText(text).replace(/^@/, "");
  if (n.length < 2 || !t) return false;
  if (t === n) return true;
  return n.length >= 3 && t.length <= n.length + 24 && t.startsWith(n);
}
function hasIdentity(id) {
  return compactText(id.nickname || "").length >= 2 || /^https?:\/\/[^/]+\/./i.test(String(id.profileUrl || "").trim()) || id.ownWorkUrls.length > 0 || !!id.ownWorkIds?.length;
}
function verifyOwnWork(input) {
  const { pageUrl: pageUrl2, workId, hints, identity } = input;
  if (!hasIdentity(identity)) return { ok: false, reason: "no_identity" };
  const own = identity.ownWorkUrls.find((u) => samePage(u, pageUrl2));
  if (own) return { ok: true, proof: "works", matched: own };
  if (workId && identity.ownWorkIds?.includes(workId)) return { ok: true, proof: "works", matched: workId };
  if (distinctAccounts(hints.links) > 1) return { ok: false, reason: "not_own" };
  const rawProfile = String(identity.profileUrl || "").trim();
  const profile = /^https?:\/\/[^/]+\/./i.test(rawProfile) ? rawProfile : "";
  const handle = handleOf(profile);
  if (profile) {
    for (const [text, href] of hints.links) {
      if (samePage(href, profile)) return { ok: true, proof: "profile", matched: href };
      if (handle && handle.length >= 2 && handleOf(href) === handle && sameSite(href, profile)) return { ok: true, proof: "profile", matched: href };
      if (handle && compactText(text).replace(/^@/, "") === compactText(handle)) return { ok: true, proof: "profile", matched: text };
    }
  }
  const nick = String(identity.nickname || "").trim();
  if (nick) {
    for (const t of [...hints.links.map(([text]) => text), ...hints.texts, ...hints.meta]) {
      if (nickMatches(nick, t)) return { ok: true, proof: "nickname", matched: t };
    }
  }
  return { ok: false, reason: "not_own" };
}
function distinctAccounts(links) {
  const keys = /* @__PURE__ */ new Set();
  for (const [, href] of links) {
    try {
      const u = new URL(href);
      keys.add(`${u.hostname.toLowerCase().replace(/^www\./, "")}${u.pathname.replace(/\/+$/, "").toLowerCase()}`);
    } catch {
    }
  }
  return keys.size;
}
function sameSite(a, b2) {
  try {
    const x = new URL(a).hostname.toLowerCase().replace(/^www\./, "");
    const y = new URL(b2).hostname.toLowerCase().replace(/^www\./, "");
    return x === y;
  } catch {
    return false;
  }
}
function sanitizeHints(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  const str4 = (v, n) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, n);
  const links = (Array.isArray(o.links) ? o.links : []).filter((l) => Array.isArray(l) && l.length >= 2).slice(0, 12).map(([t, h]) => [str4(t, 120), str4(h, 1e3)]).filter(([, h]) => /^https?:\/\//i.test(h));
  const texts = (Array.isArray(o.texts) ? o.texts : []).slice(0, 12).map((t) => str4(t, 120)).filter(Boolean);
  const meta = (Array.isArray(o.meta) ? o.meta : []).slice(0, 4).map((t) => str4(t, 120)).filter(Boolean);
  return { links, texts, meta };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/linkDownload.ts
var MAX_IMAGES = 35;
var MAX_IMAGE_BYTES = 60 * 1024 * 1024;
function sanitizeExtra(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  const items = (Array.isArray(o.items) ? o.items : []).filter((x) => !!x && typeof x === "object").slice(0, 60).map((x) => ({ type: x.type === "image" ? "image" : "video", src: String(x.src || "").slice(0, 4e3) })).filter((x) => !!x.src);
  return {
    items,
    cover: String(o.cover || "").slice(0, 4e3),
    title: String(o.title || "").replace(/\s+/g, " ").trim().slice(0, 300),
    hints: sanitizeHints(o.hints)
  };
}
function isPrivateHost(host) {
  const h = String(host || "").toLowerCase().replace(/^\[|\]$/g, "");
  if (!h || isLoopbackHost(h) || h.endsWith(".local") || h.endsWith(".internal")) return true;
  if (/^(127|10)\./.test(h) || /^192\.168\./.test(h) || /^169\.254\./.test(h) || /^0\./.test(h)) return true;
  const m = /^172\.(\d+)\./.exec(h);
  if (m && Number(m[1]) >= 16 && Number(m[1]) <= 31) return true;
  if (h.includes(":") && (/^f[cd]/.test(h) || /^fe80/.test(h) || h === "::")) return true;
  return false;
}
function mediaUrlOk(raw, allowLoopback) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    if (isPrivateHost(u.hostname)) return allowLoopback && isLoopbackHost(u.hostname);
    return true;
  } catch {
    return false;
  }
}
function unsupportedReason(platform) {
  if (platform === "wxchannels") return (0, import_i18n7.t)("\u89C6\u9891\u53F7\u7684\u89C6\u9891\u662F\u52A0\u5BC6\u6D41\uFF0C\u5DE5\u4F5C\u53F0\u4E0D\u4FDD\u5B58\uFF1B\u4F60\u672C\u4EBA\u7684\u4F5C\u54C1\u8BF7\u7528\u89C6\u9891\u53F7\u52A9\u624B\u81EA\u5E26\u7684\u4E0B\u8F7D");
  return (0, import_i18n7.t)("{p0} \u7684\u89C6\u9891\u662F\u5206\u6BB5\u6D41 / \u7B7E\u540D\u53D6\u6D41\uFF0C\u5DE5\u4F5C\u53F0\u4E0D\u4FDD\u5B58\uFF1B\u4F60\u672C\u4EBA\u7684\u4F5C\u54C1\u8BF7\u7528\u5E73\u53F0\u540E\u53F0\u81EA\u5E26\u7684\u4E0B\u8F7D\u529F\u80FD", { p0: platformLabel(platform) });
}
async function parseShare(text, deps) {
  const raw = String(text ?? "").slice(0, SHARE_TEXT_LIMIT);
  const urls = extractUrls(raw);
  if (!urls.length) return { url: "", original: "", platform: "", supported: false, reason: (0, import_i18n7.t)("\u6CA1\u5728\u7C98\u8D34\u7684\u5185\u5BB9\u91CC\u627E\u5230\u94FE\u63A5"), others: 0 };
  const first = urls.find((u) => detectPlatform(u, deps.defs)) || urls[0];
  const others = urls.length - 1;
  let url = first;
  let unresolved = false;
  if (isShortLink(first)) {
    const r = deps.resolve ? await deps.resolve(first).catch(() => "") : "";
    if (r) url = r;
    else unresolved = true;
  }
  const platform = detectPlatform(url, deps.defs) || detectPlatform(first, deps.defs);
  if (!platform) return { url, original: first, platform: "", supported: false, reason: (0, import_i18n7.t)("\u8BA4\u4E0D\u51FA\u8FD9\u662F\u54EA\u4E2A\u5E73\u53F0\u7684\u94FE\u63A5"), others };
  if (!LINK_DOWNLOAD_PLATFORMS.includes(platform)) return { url, original: first, platform, supported: false, reason: unsupportedReason(platform), others };
  if (unresolved) {
    return { url, original: first, platform, supported: true, unresolved: true, reason: (0, import_i18n7.t)("\u77ED\u94FE\u63A5\u8FD8\u6CA1\u5C55\u5F00\uFF0C\u6253\u5F00\u9875\u9762\u65F6\u518D\u6838\u5BF9\u662F\u4E0D\u662F\u4F5C\u54C1\u9875"), others };
  }
  const info = classifyWorkUrl(platform, url);
  if (!info.ok) {
    return { url, original: first, platform, supported: false, reason: (0, import_i18n7.t)("\u8FD9\u4E0D\u662F\u4F5C\u54C1\u9875\u94FE\u63A5\uFF08\u4E3B\u9875\u3001\u641C\u7D22\u9875\u3001\u540E\u53F0\u9875\u4E0D\u80FD\u4FDD\u5B58\uFF09\uFF0C\u8BF7\u590D\u5236\u4F5C\u54C1\u672C\u8EAB\u7684\u5206\u4EAB\u94FE\u63A5"), others };
  }
  const existing = deps.findExisting?.(platform, workKey(platform, info), info.url || url);
  return {
    url: info.url || url,
    original: first,
    platform,
    supported: true,
    workId: info.workId,
    kind: info.kind,
    others,
    ...existing ? { existing } : {}
  };
}
async function resolveShortLink(fetchFn, url, defs, timeoutMs = 8e3) {
  let cur = url;
  for (let hop = 0; hop < 5; hop += 1) {
    if (!isShortLink(cur)) return detectPlatform(cur, defs) ? cur : "";
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    let next = "";
    try {
      const res = await fetchFn(cur, { method: "GET", redirect: "manual", signal: ctrl.signal });
      const loc = res.headers.get("location");
      if (res.status >= 300 && res.status < 400 && loc) next = new URL(loc, cur).href;
      else if (res.url && res.url !== cur) next = res.url;
      try {
        await res.body?.cancel();
      } catch {
      }
    } catch {
      return "";
    } finally {
      clearTimeout(timer);
    }
    if (!next || next === cur) return "";
    if (!/^https?:\/\//i.test(next)) return "";
    if (!isShortLink(next) && !detectPlatform(next, defs)) return "";
    cur = next;
  }
  return isShortLink(cur) ? "" : cur;
}
function identityFor(core, platform) {
  const st = core.io.read(`${DATA_DIR}/state.json`, {});
  const wf = core.io.read(`${DATA_DIR}/works.json`, {});
  const by = wf.byPlatform && typeof wf.byPlatform === "object" ? wf.byPlatform : {};
  const works = by[platform];
  return {
    nickname: st.profiles?.[platform]?.nickname || void 0,
    profileUrl: st.accounts?.[platform]?.profileUrl || void 0,
    ownWorkUrls: ownWorkUrls(by, platform),
    ownWorkIds: (works?.items || []).map((w) => w.url ? classifyWorkUrl(platform, w.url).workId || "" : "").filter(Boolean),
    works
  };
}
function noIdentityMessage(platform) {
  return (0, import_i18n7.t)("\u8FD8\u4E0D\u77E5\u9053\u4F60\u5728 {p0} \u7684\u6635\u79F0\u6216\u4E3B\u9875\uFF0C\u6CA1\u6CD5\u6838\u5BF9\u662F\u4E0D\u662F\u4F60\u672C\u4EBA\u7684\u4F5C\u54C1\uFF1A\u8BF7\u5148\u5230\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u8BFB\u53D6\u4E00\u6B21\u8D44\u6599\uFF08\u6216\u586B\u5199\u672C\u4EBA\u4E3B\u9875\u94FE\u63A5\uFF09\uFF0C\u6216\u5230\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u8BFB\u53D6\u4E00\u6B21\u4F5C\u54C1\u5217\u8868", { p0: platformLabel(platform) });
}
var active = /* @__PURE__ */ new Map();
function activeIds() {
  return new Set(active.keys());
}
function busy() {
  return active.size > 0;
}
function cancelDownload(id) {
  const c = active.get(String(id || ""));
  if (!c) return false;
  c.abort();
  return true;
}
function pickMedia(page, extra, allowLoopback) {
  const notes = [];
  const seen = /* @__PURE__ */ new Set();
  const files = [];
  let blob = 0;
  extra.items.forEach((it, i) => {
    if (/^blob:/i.test(it.src)) {
      blob += 1;
      if (extra.items.length > 1) notes.push((0, import_i18n7.t)("\u7B2C {n} \u9879\u662F\u5206\u6BB5\u89C6\u9891\u6D41\uFF0C\u6CA1\u6709\u53EF\u76F4\u63A5\u4FDD\u5B58\u7684\u6587\u4EF6\uFF0C\u5DF2\u8DF3\u8FC7", { n: i + 1 }));
      return;
    }
    if (!mediaUrlOk(it.src, allowLoopback) || seen.has(it.src)) return;
    seen.add(it.src);
    files.push({ kind: it.type, src: it.src });
  });
  if (!files.length) {
    for (const m of page.media || []) {
      if (/^blob:/i.test(m)) {
        blob += 1;
        continue;
      }
      if (mediaUrlOk(m, allowLoopback) && !seen.has(m)) {
        files.push({ kind: "video", src: m });
        break;
      }
    }
  }
  const hasImage = files.some((f) => f.kind === "image");
  if (!hasImage) {
    return { kind: "video", files: files.slice(0, 1), notes, blobOnly: !files.length && blob > 0 };
  }
  if (files.length > MAX_IMAGES) notes.push((0, import_i18n7.t)("\u56FE\u96C6\u8D85\u8FC7 {n} \u5F20\uFF0C\u53EA\u4FDD\u5B58\u524D {n} \u5F20", { n: MAX_IMAGES }));
  return { kind: "images", files: files.slice(0, MAX_IMAGES), notes, blobOnly: false };
}
function exists(p) {
  try {
    return !!p && (0, import_node_fs4.existsSync)(p);
  } catch {
    return false;
  }
}
function checkLinkWork(core, input, allowLoopback) {
  const def = core.def(input.platform);
  if (!LINK_DOWNLOAD_PLATFORMS.includes(def.id)) throw new CreatorHubError("UNSUPPORTED", unsupportedReason(def.id));
  const page = input.page;
  const risk = detectRisk(page);
  if (risk) throw new CreatorHubError("RISK", core.trip(def.id, risk));
  const info = classifyWorkUrl(def.id, page.url);
  if (detectPlatform(page.url, core.platforms()) !== def.id || !info.ok) {
    throw new CreatorHubError("WRONG_PAGE", (0, import_i18n7.t)("\u6253\u5F00\u540E\u7684\u9875\u9762\u4E0D\u662F {p0} \u7684\u4F5C\u54C1\u9875\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u4FDD\u5B58\uFF1B\u53EF\u80FD\u9700\u8981\u5148\u767B\u5F55\uFF0C\u6216\u94FE\u63A5\u5DF2\u5931\u6548", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 100) }));
  }
  core.readOk(def.id);
  const id = identityFor(core, def.id);
  if (!hasIdentity(id)) throw new CreatorHubError("NO_IDENTITY", noIdentityMessage(def.id));
  const own = verifyOwnWork({ pageUrl: page.url, workId: info.workId, hints: input.extra.hints, identity: id });
  if (!own.ok) {
    core.audit("library.dl.refuse", `${String(page.url).slice(0, 160)}`, def.id);
    throw new CreatorHubError("NOT_OWN", (0, import_i18n7.t)("\u53EA\u9650\u4F60\u672C\u4EBA\u7684\u4F5C\u54C1\uFF1A\u8FD9\u4E2A\u4F5C\u54C1\u9875\u7684\u4F5C\u8005\u680F\u91CC\u6CA1\u6709\u4F60\u7684\u6635\u79F0\u6216\u672C\u4EBA\u4E3B\u9875\u94FE\u63A5\uFF0C\u6CA1\u6709\u4FDD\u5B58\u3002\u82E5\u786E\u5B9E\u662F\u4F60\u7684\u4F5C\u54C1\uFF0C\u8BF7\u5148\u5230\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u8BFB\u53D6\u4E00\u6B21\u4F5C\u54C1\u5217\u8868\u518D\u8BD5"));
  }
  const media = pickMedia(page, input.extra, allowLoopback);
  if (!media.files.length) {
    throw new CreatorHubError("NO_MEDIA", media.blobOnly ? (0, import_i18n7.t)("\u8FD9\u4E2A\u4F5C\u54C1\u9875\u7528\u7684\u662F\u5206\u6BB5\u89C6\u9891\u6D41\uFF08blob\uFF09\uFF0C\u6CA1\u6709\u53EF\u76F4\u63A5\u4FDD\u5B58\u7684\u6587\u4EF6\uFF1B\u8BF7\u7528\u5E73\u53F0\u540E\u53F0\u81EA\u5E26\u7684\u4E0B\u8F7D\u529F\u80FD") : (0, import_i18n7.t)("\u4F5C\u54C1\u9875\u91CC\u6CA1\u6709\u627E\u5230\u89C6\u9891\u6216\u56FE\u7247\u5730\u5740\uFF08\u53EF\u80FD\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u6765\uFF09\uFF1A\u7B49\u9875\u9762\u663E\u793A\u5B8C\u6574\u540E\u70B9\u300C\u6309\u5F53\u524D\u9875\u9762\u4FDD\u5B58\u300D"));
  }
  const pageUrl2 = info.url || page.url;
  const workTitle = own.proof === "works" ? (id.works?.items || []).find((w) => w.url && pageKey(w.url) === pageKey(pageUrl2))?.title : "";
  return {
    platform: def.id,
    pageUrl: pageUrl2,
    workId: info.workId || "",
    key: workKey(def.id, info),
    title: (workTitle || tidyWorkTitle(input.extra.title || page.title) || info.workId || (0, import_i18n7.t)("\u4F5C\u54C1")).slice(0, 120),
    proof: own.proof,
    kind: media.kind,
    files: media.files,
    notes: media.notes
  };
}
async function runLinkDownload(deps, input) {
  const { core } = deps;
  const chk = checkLinkWork(core, input, deps.allowLoopback);
  if (active.size) throw new CreatorHubError("BUSY", (0, import_i18n7.t)("\u6B63\u5728\u4FDD\u5B58\u53E6\u4E00\u6761\u4F5C\u54C1\uFF0C\u7B49\u5B83\u5B8C\u6210\u540E\u518D\u6765"));
  const { pageUrl: pageUrl2, key, title, platform } = chk;
  const media = { kind: chk.kind, files: chk.files, notes: [...chk.notes] };
  const now = deps.now();
  let list = deps.readRecords();
  let rec = input.retryOf ? list.find((r) => r.id === String(input.retryOf) && r.platform === platform) : void 0;
  if (rec && pageKey(rec.url) !== pageKey(pageUrl2) && !(rec.workId && rec.workId === chk.workId)) rec = void 0;
  if (!rec && !input.force) {
    const done = list.find((r) => r.state === "done" && r.platform === platform && (pageKey(r.url) === pageKey(pageUrl2) || !!r.workId && r.workId === chk.workId) && r.files.every((f) => exists(f.path)));
    if (done) return { ...done, notes: [...done.notes || [], (0, import_i18n7.t)("\u8FD9\u6761\u4F5C\u54C1\u4E4B\u524D\u5DF2\u7ECF\u4FDD\u5B58\u8FC7\uFF0C\u6CA1\u6709\u91CD\u590D\u4E0B\u8F7D")] };
  }
  const plan = media.files.map((f, i) => {
    const old = rec?.kind === media.kind ? rec.files.find((x) => x.index === i + 1 && x.kind === f.kind) : void 0;
    return old ? { ...old, error: void 0 } : { index: i + 1, kind: f.kind, path: "", bytes: 0, done: false };
  });
  let base = media.kind === "images" && rec?.dir ? rec.dir : "";
  if (!base && plan.some((f) => !f.path)) {
    const name = `${safeFileName2(title, 50)}-${safeFileName2(chk.workId || stableId(pageUrl2), 40)}`;
    base = core.downloadBase ? core.downloadBase(platform, name) : (0, import_node_path5.join)(core.downloadDir(), safeFileName2(platformLabel(platform), 30), name);
    if (!base) throw new CreatorHubError("EXISTS", (0, import_i18n7.t)("\u540C\u540D\u6587\u4EF6\u5DF2\u7ECF\u5B58\u5728\uFF0C\u6309\u300C\u8BBE\u7F6E \u2192 \u4E0B\u8F7D\u300D\u7684\u300C\u540C\u540D\u65F6\u8DF3\u8FC7\u300D\u6CA1\u6709\u518D\u5B58\uFF1B\u8981\u518D\u5B58\u4E00\u4EFD\uFF0C\u8BF7\u628A\u8BBE\u7F6E\u6539\u6210\u300C\u81EA\u52A8\u6539\u540D\u300D"));
  }
  rec = {
    id: rec?.id || stableId("linkdl", key, String(now)),
    at: rec?.at || now,
    updatedAt: now,
    platform,
    url: pageUrl2,
    workId: chk.workId,
    title,
    kind: media.kind,
    state: "running",
    files: plan,
    ...media.kind === "images" && base ? { dir: base } : {},
    bytes: 0,
    proof: chk.proof,
    attempts: (rec?.attempts || 0) + 1,
    notes: media.notes
  };
  const recId = rec.id;
  list = upsertRecord(list, rec);
  deps.writeRecords(list);
  const ctrl = new AbortController();
  active.set(recId, ctrl);
  let lastEmit = 0;
  let lastIndex = -1;
  const emit = (patch) => {
    const t = Date.now();
    if (patch.index === lastIndex && t - lastEmit < 250) return;
    lastEmit = t;
    lastIndex = patch.index;
    deps.emit("library.dl.progress", { id: recId, count: plan.length, ...patch });
  };
  try {
    for (let i = 0; i < plan.length; i += 1) {
      const f = plan[i];
      if (ctrl.signal.aborted) break;
      if (f.done && exists(f.path)) continue;
      f.done = false;
      const src = media.files[i].src;
      const destBase = media.kind === "images" ? (0, import_node_path5.join)(base, String(i + 1).padStart(2, "0")) : base;
      if (!f.path && !base) continue;
      emit({ index: i + 1, bytes: 0 });
      try {
        const r = await fetchFile(deps.fetch, {
          url: src,
          ...f.path ? { dest: f.path } : { destBase },
          referer: pageUrl2,
          accept: f.kind === "image" ? "image" : "video",
          ...f.total ? { expectedTotal: f.total } : {}
        }, {
          maxBytes: f.kind === "image" ? MAX_IMAGE_BYTES : MAX_DOWNLOAD_BYTES,
          signal: ctrl.signal,
          onProgress: (bytes, total) => emit({ index: i + 1, bytes, total })
        });
        f.path = r.path;
        f.bytes = r.bytes;
        f.total = r.total;
        f.done = true;
      } catch (e) {
        const d = e instanceof DownloadFailed ? e : null;
        if (d?.dest) f.path = d.dest;
        f.bytes = d?.bytes || 0;
        if (d?.total) f.total = d.total;
        f.error = e?.message || String(e);
        if (d?.cancelled || ctrl.signal.aborted) break;
      }
      rec.files = plan;
      rec.updatedAt = deps.now();
      deps.writeRecords(upsertRecord(deps.readRecords(), rec));
    }
    const firstVideo = plan.find((f) => f.kind === "video" && f.done);
    if (input.extra.cover && mediaUrlOk(input.extra.cover, deps.allowLoopback) && !ctrl.signal.aborted) {
      const cached2 = await cacheCover(deps.fetch, input.extra.cover, deps.coversDir, { referer: pageUrl2, toJpeg: deps.toJpeg });
      if (cached2) {
        deps.setCover(pageKey(pageUrl2), cached2);
        const saveCover = core.settings().downloadOptions?.saveCover !== false;
        const side = saveCover && firstVideo && media.kind === "video" ? writeCoverSideFile(firstVideo.path, cached2) : "";
        rec.cover = side || cached2;
      }
    }
    if (!rec.cover) {
      const firstImage = plan.find((f) => f.kind === "image" && f.done);
      if (firstImage) {
        rec.cover = firstImage.path;
        deps.setCover(pageKey(pageUrl2), firstImage.path);
      }
    }
  } finally {
    active.delete(recId);
  }
  rec.files = plan;
  rec.bytes = plan.reduce((a, f) => a + (f.done ? f.bytes : 0), 0);
  rec.state = recordState(plan);
  const errors = plan.filter((f) => !f.done && f.error).map((f) => plan.length > 1 ? `#${f.index} ${f.error}` : String(f.error));
  rec.error = ctrl.signal.aborted ? (0, import_i18n7.t)("\u5DF2\u53D6\u6D88\uFF08\u6CA1\u4E0B\u5B8C\u7684\u90E8\u5206\u53EF\u4EE5\u91CD\u8BD5\u63A5\u7740\u4E0B\uFF09") : errors.length ? errors.slice(0, 3).join((0, import_i18n7.t)("\uFF1B")) : void 0;
  rec.updatedAt = deps.now();
  deps.writeRecords(upsertRecord(deps.readRecords(), rec));
  core.audit("library.dl", `${rec.title} \xB7 ${rec.state} \xB7 ${rec.files.filter((f) => f.done).length}/${rec.files.length}`, platform);
  if (ctrl.signal.aborted) throw new CreatorHubError("CANCELLED", rec.error || (0, import_i18n7.t)("\u5DF2\u53D6\u6D88"));
  return rec;
}
function insideRoots(path, roots) {
  const norm = (p) => String(p || "").replace(/\\/g, "/").replace(/\/+$/, "");
  const f = norm(path);
  return roots.map(norm).some((r) => !!r && (f === r || f.startsWith(`${r}/`)));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/sanitize.ts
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

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/library/index.ts
var LIB_FILE = `${DATA_DIR}/library.json`;
var DL_FILE = `${DATA_DIR}/link-downloads.json`;
var MAX_UPLOADS = 500;
var MAX_COVERS = 5e3;
var VIDEO_EXT = ["mp4", "mov", "m4v", "webm"];
var IMAGE_EXT = ["jpg", "jpeg", "png", "webp", "gif"];
function exists2(p) {
  try {
    return !!p && (0, import_node_fs5.existsSync)(p);
  } catch {
    return false;
  }
}
function register(core, h, env) {
  const fetchFn = (url, init) => env.sessionFetch(url, init);
  const coversDir = () => env.dataPath(`${DATA_DIR}/covers`);
  const lib = () => {
    const f = core.io.read(LIB_FILE, {});
    return {
      uploads: Array.isArray(f.uploads) ? f.uploads.filter((u) => u && typeof u.id === "string" && Array.isArray(u.paths)) : [],
      hiddenCore: Array.isArray(f.hiddenCore) ? f.hiddenCore.map(String) : [],
      covers: f.covers && typeof f.covers === "object" ? { ...f.covers } : {}
    };
  };
  const saveLib = (f) => {
    const keys = Object.keys(f.covers);
    if (keys.length > MAX_COVERS) for (const k of keys.slice(0, keys.length - MAX_COVERS)) delete f.covers[k];
    f.hiddenCore = f.hiddenCore.slice(-1e3);
    core.io.write(LIB_FILE, f);
  };
  const records = () => settleRecords(core.io.read(DL_FILE, {}).items, activeIds());
  const saveRecords = (list) => core.io.write(DL_FILE, { items: list });
  const setCover = (key, file) => {
    if (!key || !file) return;
    const f = lib();
    f.covers[key] = file;
    saveLib(f);
  };
  const worksBy = () => {
    const w = core.io.read(`${DATA_DIR}/works.json`, {});
    return w.byPlatform && typeof w.byPlatform === "object" ? w.byPlatform : {};
  };
  const monitors = () => {
    const m = core.io.read(`${DATA_DIR}/monitors.json`, {});
    return Array.isArray(m.items) ? m.items : [];
  };
  const coreDownloads = () => {
    const a = core.io.read(`${DATA_DIR}/activity.json`, {});
    return Array.isArray(a.downloads) ? a.downloads : [];
  };
  const collectItems = () => {
    const fn = env.use("collect.libraryItems");
    if (!fn) return [];
    try {
      const raw = fn();
      return (Array.isArray(raw) ? raw : []).map((x) => sanitizeLibraryItem(x, "collect")).filter((x) => !!x);
    } catch {
      return [];
    }
  };
  const sources = () => {
    const f = lib();
    return {
      works: worksBy(),
      monitors: monitors(),
      coreDownloads: coreDownloads(),
      hiddenCore: f.hiddenCore,
      linkDownloads: records(),
      uploads: f.uploads,
      collect: collectItems(),
      covers: f.covers
    };
  };
  const items = () => buildLibrary(sources(), exists2);
  const workUrlById = () => {
    const m = /* @__PURE__ */ new Map();
    for (const pw of Object.values(worksBy())) for (const w of pw?.items || []) if (w.url) m.set(w.id, w.url);
    return m;
  };
  const rows = () => {
    const urls = workUrlById();
    return buildRows({ link: records(), core: coreDownloads(), hiddenCore: lib().hiddenCore, workUrl: (id) => urls.get(id), exists: exists2 });
  };
  env.provide("library.items", () => items());
  env.provide("library.get", (id) => items().find((x) => x.id === String(id || "")));
  env.provide("library.cacheCover", async (url, pageUrl2) => {
    const file = await cacheCover(fetchFn, String(url || ""), coversDir(), { referer: String(pageUrl2 || "") });
    if (file && pageUrl2) setCover(pageKey(String(pageUrl2)), file);
    return file;
  });
  env.bootPart("library", () => librarySummary(sources()));
  env.bootPart("downloads", () => historySummary(buildRows({ link: records(), core: coreDownloads(), hiddenCore: lib().hiddenCore, workUrl: () => void 0, exists: () => true })));
  h("library.list", () => {
    const list = items();
    const hasFor = env.use("transcripts.hasFor");
    let transcribed = [];
    if (hasFor) {
      try {
        const r = hasFor(list.map((x) => x.id));
        transcribed = Array.isArray(r) ? r.map(String) : [];
      } catch {
      }
    }
    return { items: list, transcribed, transcriptsReady: !!hasFor, collectReady: !!env.use("collect.libraryItems") };
  });
  h("library.upload", async (p) => {
    const kind = p.kind === "images" ? "images" : "video";
    const picked = await env.pickFiles({
      title: kind === "images" ? (0, import_i18n8.t)("\u9009\u62E9\u4E00\u7EC4\u56FE\u7247\uFF08\u4F5C\u4E3A\u4E00\u4E2A\u56FE\u96C6\uFF09") : (0, import_i18n8.t)("\u9009\u62E9\u672C\u5730\u89C6\u9891\uFF08\u53EF\u591A\u9009\uFF09"),
      filters: [kind === "images" ? { name: (0, import_i18n8.t)("\u56FE\u7247"), extensions: IMAGE_EXT } : { name: (0, import_i18n8.t)("\u89C6\u9891"), extensions: VIDEO_EXT }],
      multi: true
    });
    const allowed = kind === "images" ? IMAGE_EXT : VIDEO_EXT;
    const ok = picked.map(String).filter((f2) => allowed.includes((0, import_node_path6.extname)(f2).slice(1).toLowerCase()) && exists2(f2));
    if (!ok.length) return { added: 0, skipped: 0 };
    const f = lib();
    const now = core.now();
    const add = kind === "images" ? [{ id: stableId("upload", ok.join("|"), String(now)), at: now, title: String(p.title || "").trim().slice(0, 120) || (0, import_node_path6.basename)((0, import_node_path6.dirname)(ok[0])) || (0, import_node_path6.basename)(ok[0]), kind: "images", paths: ok.slice(0, 40) }] : ok.map((path, i) => ({ id: stableId("upload", path, String(now + i)), at: now + i, title: (0, import_node_path6.basename)(path, (0, import_node_path6.extname)(path)).slice(0, 120), kind: "video", paths: [path] }));
    const known = new Set(f.uploads.map((u) => u.paths.join("|")));
    const fresh = add.filter((u) => !known.has(u.paths.join("|")));
    f.uploads = [...fresh, ...f.uploads].slice(0, MAX_UPLOADS);
    saveLib(f);
    core.audit("library.upload", `${fresh.length} \xB7 ${kind}`);
    return { added: fresh.length, skipped: add.length - fresh.length };
  });
  h("library.removeUpload", (p) => {
    const id = String(p.id || "").replace(/^upload:/, "");
    const f = lib();
    const before = f.uploads.length;
    f.uploads = f.uploads.filter((u) => u.id !== id);
    saveLib(f);
    return { removed: before - f.uploads.length };
  });
  h("library.reveal", (p) => {
    const it = items().find((x) => x.id === String(p.id || ""));
    const path = String(p.path || "") || it?.localPath || "";
    if (!it || !path) throw new CreatorHubError("NO_LOCAL", (0, import_i18n8.t)("\u8FD9\u6761\u8FD8\u6CA1\u6709\u4FDD\u5B58\u5230\u672C\u673A"));
    const known = [it.localPath, ...it.images || [], it.cover].filter(Boolean);
    if (!known.includes(path) || !exists2(path)) throw new CreatorHubError("NO_LOCAL", (0, import_i18n8.t)("\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A{p0}", { p0: path }));
    if (it.source === "upload") import_electron.shell.showItemInFolder(path);
    else env.reveal(path);
    return { ok: true };
  });
  h("library.comments", (p) => {
    const it = items().find((x) => x.id === String(p.id || ""));
    if (!it || it.source !== "own" || !it.platform) return { items: [] };
    const c = core.io.read(`${DATA_DIR}/comments.json`, {});
    const t = compactText(it.title).slice(0, 24);
    const list = (Array.isArray(c.items) ? c.items : []).filter((x) => x.platform === it.platform && t.length >= 2 && compactText(x.workTitle || "").includes(t)).slice(0, 12).map((x) => ({ author: x.author, text: x.text, time: x.time || "" }));
    return { items: list };
  });
  const findExisting = (platform, key, url) => {
    const r = records().find((x) => x.state === "done" && x.platform === platform && (workKey(x.platform, { workId: x.workId, url: x.url }) === key || pageKey(x.url) === pageKey(url)));
    return r?.id;
  };
  h("dl.parse", (p) => parseShare(p.text, {
    defs: core.platforms(),
    resolve: (url) => resolveShortLink(fetchFn, url, core.platforms()),
    findExisting
  }));
  h("dl.begin", (p) => {
    const def = core.def(p.platform);
    if (!LINK_DOWNLOAD_PLATFORMS.includes(def.id)) throw new CreatorHubError("UNSUPPORTED", unsupportedReason(def.id));
    const current = p.current === true;
    const url = current ? "" : String(p.url || "").trim().slice(0, 2e3);
    const short = isShortLink(url);
    if (!current && !short && detectPlatform(url, core.platforms()) !== def.id) throw new CreatorHubError("BAD_URL", (0, import_i18n8.t)("\u94FE\u63A5\u4E0D\u662F {p0} \u7684", { p0: platformLabel(def.id) }));
    const info = current || short ? null : classifyWorkUrl(def.id, url);
    if (info && !info.ok) throw new CreatorHubError("BAD_URL", (0, import_i18n8.t)("\u8FD9\u4E0D\u662F\u4F5C\u54C1\u9875\u94FE\u63A5\uFF08\u4E3B\u9875\u3001\u641C\u7D22\u9875\u3001\u540E\u53F0\u9875\u4E0D\u80FD\u4FDD\u5B58\uFF09\uFF0C\u8BF7\u590D\u5236\u4F5C\u54C1\u672C\u8EAB\u7684\u5206\u4EAB\u94FE\u63A5"));
    if (!hasIdentity(identityFor(core, def.id))) throw new CreatorHubError("NO_IDENTITY", noIdentityMessage(def.id));
    if (busy()) throw new CreatorHubError("BUSY", (0, import_i18n8.t)("\u6B63\u5728\u4FDD\u5B58\u53E6\u4E00\u6761\u4F5C\u54C1\uFF0C\u7B49\u5B83\u5B8C\u6210\u540E\u518D\u6765"));
    core.gate(def.id, "manual");
    return { platform: def.id, url: info?.url || url, contextId: `creator-hub-${def.id}`, browser: "embedded", expectVideo: info?.kind === "video" };
  });
  h("dl.check", (p) => {
    const c = checkLinkWork(core, { platform: p.platform, page: sanitizePage(p.page), extra: sanitizeExtra(p.extra) }, env.isE2E);
    return {
      platform: c.platform,
      url: c.pageUrl,
      title: c.title,
      proof: c.proof,
      kind: c.kind,
      videos: c.files.filter((f) => f.kind === "video").length,
      images: c.files.filter((f) => f.kind === "image").length,
      notes: c.notes,
      existing: findExisting(c.platform, c.key, c.pageUrl) || ""
    };
  });
  h("dl.run", (p) => runLinkDownload({
    core,
    fetch: fetchFn,
    coversDir: coversDir(),
    allowLoopback: env.isE2E,
    readRecords: records,
    writeRecords: saveRecords,
    setCover,
    emit: (e, payload) => env.emit(e, payload),
    now: () => core.now()
  }, {
    platform: p.platform,
    url: String(p.url || ""),
    page: sanitizePage(p.page),
    extra: sanitizeExtra(p.extra),
    ...p.retryOf ? { retryOf: String(p.retryOf) } : {},
    force: p.force === true
  }));
  h("dl.cancel", (p) => ({ ok: cancelDownload(String(p.id || "")) }));
  h("dl.list", () => ({ rows: rows(), downloadDir: core.downloadDir() }));
  h("dl.platforms", () => ({
    items: core.platforms().map((d) => ({
      id: d.id,
      supported: LINK_DOWNLOAD_PLATFORMS.includes(d.id),
      ...LINK_DOWNLOAD_PLATFORMS.includes(d.id) ? {} : { reason: unsupportedReason(d.id) },
      identity: hasIdentity(identityFor(core, d.id))
    }))
  }));
  h("dl.remove", (p) => {
    const { link, core: coreIds } = splitRowIds(p.ids);
    const deleteFiles = p.deleteFiles === true;
    const roots = [core.downloadDir(), env.dataPath(DATA_DIR)];
    const coverRoot = coversDir();
    let filesDeleted = 0;
    const rm = (path) => {
      if (!path || !insideRoots(path, roots) || insideRoots(path, [coverRoot])) return;
      if (exists2(`${path}.part`)) {
        try {
          (0, import_node_fs5.rmSync)(`${path}.part`, { force: true });
        } catch {
        }
      }
      if (exists2(path)) {
        try {
          (0, import_node_fs5.rmSync)(path, { force: true });
          filesDeleted += 1;
        } catch {
        }
      }
    };
    const active2 = activeIds();
    const keep = [];
    let removed = 0;
    for (const r of records()) {
      if (!link.includes(r.id) || active2.has(r.id)) {
        keep.push(r);
        continue;
      }
      removed += 1;
      if (!deleteFiles) continue;
      for (const f of r.files) rm(f.path);
      if (r.cover) rm(r.cover);
      if (r.dir && insideRoots(r.dir, roots) && exists2(r.dir)) {
        try {
          if (!(0, import_node_fs5.readdirSync)(r.dir).length) (0, import_node_fs5.rmdirSync)(r.dir);
        } catch {
        }
      }
    }
    saveRecords(keep);
    if (coreIds.length) {
      const f = lib();
      const coreList = coreDownloads();
      const known = new Set(coreList.map((d) => d.id));
      const add = coreIds.filter((id) => known.has(id) && !f.hiddenCore.includes(id));
      if (deleteFiles) {
        for (const d of coreList) if (add.includes(d.id) && d.path) rm(d.path);
      }
      f.hiddenCore = [...f.hiddenCore, ...add];
      saveLib(f);
      removed += add.length;
    }
    core.audit("library.dl.remove", `${removed}${deleteFiles ? ` \xB7 files ${filesDeleted}` : ""}`);
    return { removed, filesDeleted };
  });
  h("dl.reveal", (p) => {
    const path = String(p.path || "");
    const known = rows().some((r) => r.files.includes(path) || r.cover === path);
    if (!known || !exists2(path)) throw new CreatorHubError("NO_LOCAL", (0, import_i18n8.t)("\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A{p0}", { p0: path }));
    env.reveal(path);
    return { ok: true };
  });
  h("dl.export", async (p) => {
    const wanted = new Set((Array.isArray(p.ids) ? p.ids : []).map(String));
    const list = rows().filter((r) => !wanted.size || wanted.has(r.id));
    const name = `${(0, import_i18n8.t)("\u4E0B\u8F7D\u8BB0\u5F55")}-${localDate(core.now())}-${core.now() % 1e5}.xlsx`;
    const file = p.pick === false ? (0, import_node_path6.join)(core.downloadDir(), name) : await env.savePath((0, import_i18n8.t)("\u5BFC\u51FA\u4E0B\u8F7D\u8BB0\u5F55"), name, "xlsx", "Excel");
    if (!file) return { file: "", rows: 0 };
    (0, import_node_fs5.mkdirSync)((0, import_node_path6.dirname)(file), { recursive: true });
    const ws = XLSX2.utils.aoa_to_sheet(historySheet(list).map((r) => r.map(safeCell)));
    const wb = XLSX2.utils.book_new();
    XLSX2.utils.book_append_sheet(wb, ws, (0, import_i18n8.t)("\u4E0B\u8F7D\u8BB0\u5F55").slice(0, 31));
    XLSX2.writeFile(wb, file);
    core.audit("library.dl.export", `${list.length} \u2192 ${file}`);
    return { file, rows: list.length };
  });
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/index.ts
var import_node_fs9 = require("node:fs");
var import_node_path11 = require("node:path");
var XLSX3 = __toESM(require("npm:xlsx"));
var import_i18n13 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/analyze.ts
var import_i18n9 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/segments.ts
function parseFfmpegInfo(stderr) {
  const text = String(stderr || "");
  let durationSec = 0;
  const d = /Duration:\s*(\d+):(\d{2}):(\d{2}(?:\.\d+)?)/.exec(text);
  if (d) durationSec = Number(d[1]) * 3600 + Number(d[2]) * 60 + Number(d[3]);
  const streams = [];
  const re = /Stream #0:(\d+)(?:\[[^\]]*\])?(?:\(([A-Za-z]{2,3}(?:-[A-Za-z]{2,4})?)\))?(?:\[[^\]]*\])?:\s*(Video|Audio|Subtitle|Data|Attachment):\s*([A-Za-z0-9_]+)([^\n]*)/g;
  let m;
  while (m = re.exec(text)) {
    streams.push({
      index: Number(m[1]),
      type: m[3].toLowerCase(),
      codec: m[4].toLowerCase(),
      ...m[2] && m[2].toLowerCase() !== "und" ? { lang: m[2].toLowerCase() } : {},
      .../attached pic/i.test(m[5]) ? { attachedPic: true } : {}
    });
  }
  return { durationSec, streams };
}
var TEXT_SUB_CODECS = /* @__PURE__ */ new Set(["subrip", "srt", "ass", "ssa", "mov_text", "webvtt", "text", "microdvd", "subviewer", "subviewer1", "mpl2", "realtext", "sami", "stl", "jacosub", "pjs", "vplayer"]);
var LANG_RANK = { chi: 0, zho: 0, zh: 0, "zh-cn": 0, "zh-hans": 0, cmn: 0, eng: 1, en: 1 };
function pickSubtitleStream(streams) {
  const subs = streams.filter((s2) => s2.type === "subtitle" && TEXT_SUB_CODECS.has(s2.codec));
  if (!subs.length) return null;
  return [...subs].sort((a, b2) => (LANG_RANK[a.lang || ""] ?? 2) - (LANG_RANK[b2.lang || ""] ?? 2) || a.index - b2.index)[0];
}
function hasRealVideo(info) {
  return info.streams.some((s2) => s2.type === "video" && !s2.attachedPic);
}
function hasAudio(info) {
  return info.streams.some((s2) => s2.type === "audio");
}
var FRAME_SEC = 0.02;
var FrameEnergy = class {
  frames = [];
  sum = 0;
  n = 0;
  perFrame;
  constructor(sampleRate) {
    this.perFrame = Math.max(1, Math.round(sampleRate * FRAME_SEC));
  }
  push(samples) {
    for (let i = 0; i < samples.length; i += 1) {
      const v = samples[i] / 32768;
      this.sum += v * v;
      this.n += 1;
      if (this.n >= this.perFrame) this.flushFrame();
    }
  }
  finish() {
    if (this.n > this.perFrame / 2) this.flushFrame();
    return this.frames;
  }
  flushFrame() {
    const rms = Math.sqrt(this.sum / Math.max(1, this.n));
    this.frames.push(rms > 0 ? Math.max(-100, 20 * Math.log10(rms)) : -100);
    this.sum = 0;
    this.n = 0;
  }
};
function silencesFromFrames(frameDb, opts = {}) {
  const fs = opts.frameSec ?? FRAME_SEC;
  const minSilence = opts.minSilence ?? 0.35;
  if (!frameDb.length) return [];
  const sorted = [...frameDb].sort((a, b2) => a - b2);
  const floor = sorted[Math.floor(sorted.length * 0.03)];
  const loud = sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.9))];
  if (loud < -55) return [{ start: 0, end: round3(frameDb.length * fs) }];
  if (loud - floor < 8) return [];
  const thresh = Math.min(loud - 6, Math.min(-28, Math.max(-50, floor + 12)));
  const out = [];
  let runStart = -1;
  for (let i = 0; i <= frameDb.length; i += 1) {
    const quiet = i < frameDb.length && frameDb[i] < thresh;
    if (quiet && runStart < 0) runStart = i;
    if (!quiet && runStart >= 0) {
      if ((i - runStart) * fs >= minSilence) out.push({ start: round3(runStart * fs), end: round3(i * fs) });
      runStart = -1;
    }
  }
  return out;
}
function round3(n) {
  return Math.round(n * 1e3) / 1e3;
}
function planChunks(durationSec, silences, opts = {}) {
  const maxLen = opts.maxLen ?? 15;
  const minSpeech = opts.minSpeech ?? 0.3;
  const joinGap = opts.joinGap ?? 1.2;
  const pad3 = opts.pad ?? 0.15;
  const dur = Math.max(0, durationSec || 0);
  if (dur <= 0) return [];
  const sil = [...silences].filter((s2) => s2.end > s2.start).sort((a, b2) => a.start - b2.start);
  const speech = [];
  let cur = 0;
  for (const s2 of sil) {
    if (s2.start > cur) speech.push({ start: cur, end: Math.min(dur, s2.start) });
    cur = Math.max(cur, s2.end);
  }
  if (cur < dur) speech.push({ start: cur, end: dur });
  const voiced = speech.filter((s2) => s2.end - s2.start >= minSpeech);
  const pieces = [];
  for (const s2 of voiced) {
    const len = s2.end - s2.start;
    if (len <= maxLen) {
      pieces.push(s2);
      continue;
    }
    const n = Math.ceil(len / maxLen);
    const step = len / n;
    for (let k = 0; k < n; k += 1) pieces.push({ start: s2.start + k * step, end: k === n - 1 ? s2.end : s2.start + (k + 1) * step });
  }
  const chunks = [];
  for (const p of pieces) {
    const last = chunks[chunks.length - 1];
    if (last && p.start - last.end <= joinGap && p.end - last.start <= maxLen) last.end = p.end;
    else chunks.push({ ...p });
  }
  return chunks.map((c) => ({ start: round3(Math.max(0, c.start - pad3)), end: round3(Math.min(dur, c.end + pad3)) }));
}
var CJK = /[㐀-鿿぀-ヿ가-힯]/;
function visibleLen(s2) {
  return s2.replace(/\s+/g, "").length;
}
function maxCharsFor(text) {
  return CJK.test(text) ? 22 : 84;
}
function splitKeep(text, re) {
  const out = [];
  let last = 0;
  let m;
  const g = new RegExp(re.source, "g");
  while (m = g.exec(text)) {
    const end = m.index + m[0].length;
    out.push(text.slice(last, end));
    last = end;
    if (m[0].length === 0) g.lastIndex += 1;
  }
  if (last < text.length) out.push(text.slice(last));
  return out.map((s2) => s2.trim()).filter(Boolean);
}
function hardSplit(piece, max) {
  if (visibleLen(piece) <= max) return [piece];
  if (!CJK.test(piece)) {
    const words = piece.split(/\s+/);
    const out2 = [];
    let cur = "";
    for (const w of words) {
      if (cur && (cur + " " + w).length > max) {
        out2.push(cur);
        cur = w;
      } else cur = cur ? `${cur} ${w}` : w;
    }
    if (cur) out2.push(cur);
    return out2;
  }
  const chars = [...piece.replace(/\s+/g, "")];
  const n = Math.ceil(chars.length / max);
  const size = Math.ceil(chars.length / n);
  const out = [];
  for (let i = 0; i < chars.length; i += size) out.push(chars.slice(i, i + size).join(""));
  return out;
}
function splitSentences(text, start, end) {
  const clean = String(text || "").replace(/\s+/g, " ").trim();
  if (!clean) return [];
  const max = maxCharsFor(clean);
  const strong = splitKeep(clean, /[。！？!?；;…]+["”’」』)]*|\.(?=\s)|\.$/);
  const pieces = [];
  for (const s2 of strong) {
    if (visibleLen(s2) <= max) {
      pieces.push(s2);
      continue;
    }
    const soft2 = CJK.test(s2) ? splitKeep(s2, /[，,、：:]+|\s+/) : splitKeep(s2, /[,，;:]+/);
    let buf = "";
    for (const f of soft2) {
      const joined = buf ? CJK.test(f) ? buf + f : `${buf} ${f}` : f;
      if (buf && visibleLen(joined) > max) {
        pieces.push(...hardSplit(buf, max));
        buf = f;
      } else buf = joined;
    }
    if (buf) pieces.push(...hardSplit(buf, max));
  }
  const total = pieces.reduce((n, p) => n + Math.max(1, visibleLen(p)), 0);
  const span = Math.max(0, end - start);
  const out = [];
  let t = start;
  for (const p of pieces) {
    const len = Math.max(1, visibleLen(p));
    const d = total ? span * len / total : 0;
    out.push({ start: round3(t), end: round3(t + d), text: p });
    t += d;
  }
  if (out.length) out[out.length - 1].end = round3(end);
  return out;
}
function textSimilarity(a, b2) {
  const x = a.replace(/\s+/g, "");
  const y = b2.replace(/\s+/g, "");
  if (!x && !y) return 1;
  if (!x || !y) return 0;
  if (x === y) return 1;
  const grams = (s2) => {
    const m = /* @__PURE__ */ new Map();
    const chars = [...s2];
    if (chars.length === 1) m.set(s2, 1);
    for (let i = 0; i < chars.length - 1; i += 1) {
      const g = chars[i] + chars[i + 1];
      m.set(g, (m.get(g) || 0) + 1);
    }
    return m;
  };
  const ga = grams(x);
  const gb = grams(y);
  let inter = 0;
  let na = 0;
  let nb = 0;
  for (const v of ga.values()) na += v;
  for (const v of gb.values()) nb += v;
  for (const [k, v] of ga) inter += Math.min(v, gb.get(k) || 0);
  return 2 * inter / (na + nb);
}
function ocrLines(text) {
  return String(text || "").split(/\r?\n/).map((l) => l.replace(/\s+/g, " ").trim()).filter((l) => l.replace(/[\p{P}\p{S}\s\d]/gu, "").length >= 2);
}
function mergeOcrFrames(frames, step) {
  const rows = frames.map((f) => ({ t: f.t, lines: ocrLines(f.text) }));
  if (rows.length >= 5) {
    const count = /* @__PURE__ */ new Map();
    for (const r of rows) for (const l of new Set(r.lines)) count.set(l, (count.get(l) || 0) + 1);
    const staticLines = new Set([...count].filter(([, n]) => n / rows.length > 0.6).map(([l]) => l));
    for (const r of rows) r.lines = r.lines.filter((l) => !staticLines.has(l));
  }
  const out = [];
  let cur = null;
  const flush = () => {
    if (cur) out.push({ start: round3(cur.start), end: round3(cur.last + step), text: cur.text });
    cur = null;
  };
  for (const r of rows) {
    const text = r.lines.join(" ").trim();
    if (!text) {
      flush();
      continue;
    }
    if (cur && textSimilarity(cur.text, text) >= 0.8) {
      cur.last = r.t;
      if (text.length > cur.text.length) cur.text = text;
      continue;
    }
    flush();
    cur = { start: r.t, last: r.t, text };
  }
  flush();
  return out;
}
function ocrStep(durationSec) {
  if (!(durationSec > 0)) return 2;
  if (durationSec <= 60) return 1;
  if (durationSec <= 180) return 1.5;
  return Math.ceil(durationSec / 120 * 2) / 2;
}
function parseWavHeader(buf, fileSize) {
  if (buf.length < 12 || buf.toString("ascii", 0, 4) !== "RIFF" || buf.toString("ascii", 8, 12) !== "WAVE") return null;
  let off = 12;
  let fmt = null;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    let size = buf.readUInt32LE(off + 4);
    if (id === "fmt " && off + 24 <= buf.length) {
      fmt = { channels: buf.readUInt16LE(off + 10), sampleRate: buf.readUInt32LE(off + 12), bits: buf.readUInt16LE(off + 22) };
    }
    if (id === "data") {
      if (!fmt) return null;
      const dataOffset = off + 8;
      const avail = (fileSize ?? buf.length) - dataOffset;
      if (size === 0 || size === 4294967295 || size > avail) size = Math.max(0, avail);
      return { sampleRate: fmt.sampleRate, channels: fmt.channels, bitsPerSample: fmt.bits, dataOffset, dataLength: size };
    }
    off += 8 + size + size % 2;
  }
  return null;
}
function wavFromPcm(pcm, sampleRate, channels = 1) {
  const h = Buffer.alloc(44);
  h.write("RIFF", 0, "ascii");
  h.writeUInt32LE(36 + pcm.length, 4);
  h.write("WAVE", 8, "ascii");
  h.write("fmt ", 12, "ascii");
  h.writeUInt32LE(16, 16);
  h.writeUInt16LE(1, 20);
  h.writeUInt16LE(channels, 22);
  h.writeUInt32LE(sampleRate, 24);
  h.writeUInt32LE(sampleRate * channels * 2, 28);
  h.writeUInt16LE(channels * 2, 32);
  h.writeUInt16LE(16, 34);
  h.write("data", 36, "ascii");
  h.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([h, pcm]);
}
function toneWav(sec, freq = 440, sampleRate = 16e3) {
  const n = Math.max(1, Math.round(sec * sampleRate));
  const pcm = Buffer.alloc(n * 2);
  for (let i = 0; i < n; i += 1) pcm.writeInt16LE(Math.round(Math.sin(2 * Math.PI * freq * i / sampleRate) * 8e3), i * 2);
  return wavFromPcm(pcm, sampleRate);
}
function pcmRange(h, start, end) {
  const bpf = Math.max(1, h.bitsPerSample / 8 * h.channels);
  const a = Math.max(0, Math.floor(start * h.sampleRate)) * bpf;
  const b2 = Math.min(h.dataLength, Math.ceil(end * h.sampleRate) * bpf);
  return { offset: h.dataOffset + a, length: Math.max(0, b2 - a) };
}
function segmentsText(segs) {
  return segs.map((s2) => s2.text.trim()).filter(Boolean).join("\n");
}
function firstSecondsText(segs, sec, timed) {
  if (!segs.length) return "";
  if (!timed) return segs[0].text;
  return segs.filter((s2) => s2.start < sec).map((s2) => s2.text).join(" ").trim();
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/subtitle.ts
var TIME_RE = /(?:(\d{1,3}):)?(\d{1,2}):(\d{1,2})(?:[.,](\d{1,3}))?/;
function parseTimestamp(raw) {
  const m = TIME_RE.exec(String(raw || "").trim());
  if (!m) return null;
  const h = m[1] ? Number(m[1]) : 0;
  const mi = Number(m[2]);
  const s2 = Number(m[3]);
  const ms = m[4] ? Number(m[4].padEnd(3, "0")) : 0;
  if (mi >= 60 || s2 >= 60) return null;
  return h * 3600 + mi * 60 + s2 + ms / 1e3;
}
function pad(n, w = 2) {
  return String(Math.floor(n)).padStart(w, "0");
}
function splitClock(sec) {
  const total = Math.max(0, Math.round((Number.isFinite(sec) ? sec : 0) * 1e3));
  return { h: Math.floor(total / 36e5), m: Math.floor(total / 6e4) % 60, s: Math.floor(total / 1e3) % 60, ms: total % 1e3 };
}
function fmtSrtTime(sec) {
  const c = splitClock(sec);
  return `${pad(c.h)}:${pad(c.m)}:${pad(c.s)},${pad(c.ms, 3)}`;
}
function fmtClock2(sec) {
  const c = splitClock(sec);
  return c.h > 0 ? `${c.h}:${pad(c.m)}:${pad(c.s)}` : `${c.m}:${pad(c.s)}`;
}
function stripSubtitleTags(s2) {
  return String(s2 || "").replace(/\{\\[^}]*\}/g, "").replace(/<\/?[a-z][^>]*>/gi, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\\N/g, " ").replace(/[ \t]+/g, " ").trim();
}
var ARROW_RE = /^\s*(\S+)\s*-->\s*(\S+)/;
function parseCues(text) {
  const lines = String(text || "").replace(/^﻿/, "").replace(/\r\n?/g, "\n").split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const m = ARROW_RE.exec(lines[i]);
    if (!m) {
      i += 1;
      continue;
    }
    const start = parseTimestamp(m[1]);
    const end = parseTimestamp(m[2]);
    i += 1;
    const body = [];
    while (i < lines.length && lines[i].trim() !== "" && !ARROW_RE.test(lines[i])) {
      body.push(lines[i]);
      i += 1;
    }
    if (body.length && /^\d+$/.test(body[body.length - 1].trim()) && i < lines.length && ARROW_RE.test(lines[i])) body.pop();
    const t = stripSubtitleTags(body.join(" "));
    if (start === null || end === null || !t) continue;
    out.push({ start, end: Math.max(start, end), text: t });
  }
  return out;
}
function parseSrt(text) {
  return tidySegments(parseCues(text));
}
function parseVtt(text) {
  return tidySegments(parseCues(text));
}
function parseSubtitle(text) {
  return /^﻿?WEBVTT/.test(String(text || "")) ? parseVtt(text) : parseSrt(text);
}
function tidySegments(segs) {
  const sorted = segs.filter((s2) => s2 && typeof s2.text === "string" && s2.text.trim()).map((s2) => ({ start: Math.max(0, Number(s2.start) || 0), end: Math.max(0, Number(s2.end) || 0), text: s2.text.trim() })).sort((a, b2) => a.start - b2.start);
  const out = [];
  let prevFull = "";
  for (const s2 of sorted) {
    const prev = out[out.length - 1];
    if (prev && s2.text === prevFull) {
      prev.end = Math.max(prev.end, s2.end);
      continue;
    }
    if (prev && prevFull && s2.text.startsWith(prevFull) && s2.start - prev.end < 0.5) {
      const rest = s2.text.slice(prevFull.length).trim();
      prevFull = s2.text;
      if (rest) out.push({ start: s2.start, end: Math.max(s2.start, s2.end), text: rest });
      else prev.end = Math.max(prev.end, s2.end);
      continue;
    }
    out.push({ ...s2, end: Math.max(s2.start, s2.end) });
    prevFull = s2.text;
  }
  return out;
}
function toSrt(segs) {
  return segs.filter((s2) => s2.text.trim()).map((s2, i) => `${i + 1}
${fmtSrtTime(s2.start)} --> ${fmtSrtTime(Math.max(s2.end, s2.start + 0.2))}
${s2.text.trim()}
`).join("\n");
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/analyze.ts
function templateName(t) {
  switch (t) {
    case "polish":
      return (0, import_i18n9.t)("\u53E3\u64AD\u7CBE\u6821\u7EAF\u6587\u6848");
    case "viral":
      return (0, import_i18n9.t)("\u7206\u6B3E\u7ED3\u6784\u62C6\u89E3");
    case "shots":
      return (0, import_i18n9.t)("\u5206\u955C\u9010\u5B57\u811A\u672C\u8868");
    case "rewrite":
      return (0, import_i18n9.t)("\u8DE8\u5E73\u53F0\u4E8C\u521B\u6539\u5199");
    default:
      return String(t);
  }
}
function langName(locale) {
  switch (locale) {
    case "en-US":
      return "English";
    case "ar":
      return "Arabic (\u0627\u0644\u0639\u0631\u0628\u064A\u0629)";
    case "vi":
      return "Vietnamese (Ti\u1EBFng Vi\u1EC7t)";
    case "ms":
      return "Malay (Bahasa Melayu)";
    default:
      return "\u7B80\u4F53\u4E2D\u6587";
  }
}
var PROMPT_TEXT_CAP = 12e3;
function transcriptBlock(segs, timed, cap = PROMPT_TEXT_CAP) {
  const lines = [];
  let used = 0;
  for (let i = 0; i < segs.length; i += 1) {
    const s2 = segs[i];
    const line = timed ? `#${i} [${fmtClock2(s2.start)}-${fmtClock2(s2.end)}] ${s2.text}` : `#${i} ${s2.text}`;
    if (used + line.length > cap) {
      lines.push(`\uFF08\u540E\u9762\u8FD8\u6709 ${segs.length - i} \u6BB5\uFF0C\u7565\uFF09`);
      break;
    }
    lines.push(line);
    used += line.length + 1;
  }
  return lines.join("\n");
}
function firstSeconds(ctx) {
  return firstSecondsText(ctx.segments, 3, ctx.timed);
}
function contextBlock(ctx, withComments) {
  const kind = ctx.kind === "text" ? "\u7EAF\u6587\u5B57\u52A8\u6001" : ctx.kind === "image" ? "\u56FE\u6587\uFF08\u753B\u9762\u6587\u5B57\u8BC6\u522B\uFF09" : ctx.kind === "audio" ? "\u97F3\u9891" : "\u89C6\u9891";
  return [
    `\u4F5C\u54C1\u6807\u9898\uFF1A${ctx.title || "\uFF08\u65E0\uFF09"}`,
    `\u5E73\u53F0\uFF1A${ctx.platformName || "\u672C\u5730\u6587\u4EF6"}\uFF1B\u7C7B\u578B\uFF1A${kind}`,
    ...ctx.metric ? [`\u9875\u9762\u4E0A\u7684\u6570\u636E\u539F\u6587\uFF1A${ctx.metric}`] : [],
    ...ctx.kind === "video" || ctx.kind === "audio" ? [`\u3010\u524D 3 \u79D2\u3011${firstSeconds(ctx) || "\uFF08\u6CA1\u6709\uFF09"}`] : [],
    "\u3010\u9010\u5B57\u7A3F\u3011\uFF08#\u6BB5\u53F7 [\u65F6\u95F4] \u539F\u8BDD\uFF09",
    transcriptBlock(ctx.segments, ctx.timed),
    ...withComments ? ["\u3010\u8BC4\u8BBA\u3011\uFF08\u4F60\u672C\u4EBA\u4F5C\u54C1\u4E0B\u7684\u8BC4\u8BBA\u539F\u6587\uFF09", ...ctx.comments.length ? ctx.comments.map((c, i) => `${i + 1}. ${c}`) : ["\uFF08\u6CA1\u6709\u8BFB\u5230\u8BC4\u8BBA\uFF09"]] : [],
    ...ctx.extra ? ["", `\u8865\u5145\u8981\u6C42\uFF08\u521B\u4F5C\u8005\u672C\u4EBA\u5199\u7684\uFF0C\u4F18\u5148\u7167\u505A\uFF0C\u4F46\u4ECD\u987B\u9075\u5B88\u4E0A\u9762\u7684\u89C4\u5219\uFF09\uFF1A${ctx.extra}`] : []
  ];
}
function polishPrompt(text, extra) {
  return [
    "\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u628A\u300C\u4ED6\u81EA\u5DF1\u4F5C\u54C1\u300D\u7684\u8BED\u97F3\u8F6C\u5199\u7A3F\u6574\u7406\u6210\u53E3\u64AD\u7CBE\u6821\u6587\u6848\u3002",
    "\u8981\u6C42\uFF1A",
    "- \u53EA\u4FEE\u6B63\u8F6C\u5199\u9519\u8BEF\uFF08\u540C\u97F3\u9519\u5B57\u3001\u65AD\u53E5\u3001\u6807\u70B9\uFF09\uFF0C\u53BB\u6389\u53E3\u5934\u7985\u548C\u65E0\u610F\u4E49\u7684\u91CD\u590D\uFF08\u55EF\u3001\u554A\u3001\u90A3\u4E2A\u3001\u5C31\u662F\u8BF4\u2026\uFF09\uFF0C\u6309\u610F\u601D\u5206\u81EA\u7136\u6BB5\uFF1B",
    "- \u4E0D\u589E\u52A0\u539F\u6587\u6CA1\u6709\u7684\u5185\u5BB9\u3001\u6570\u5B57\u3001\u89C2\u70B9\uFF0C\u4E0D\u6539\u53D8\u610F\u601D\uFF0C\u4E0D\u603B\u7ED3\u3001\u4E0D\u6269\u5199\u3001\u4E0D\u52A0\u6807\u9898\uFF1B",
    "- \u4FDD\u6301\u539F\u6587\u7684\u8BED\u8A00\uFF08\u539F\u6587\u662F\u82F1\u6587\u5C31\u8F93\u51FA\u82F1\u6587\uFF09\uFF1B",
    "- \u53EA\u8F93\u51FA\u6574\u7406\u540E\u7684\u6B63\u6587\uFF0C\u4E0D\u8981\u4EFB\u4F55\u89E3\u91CA\u3002",
    ...extra ? [`\u8865\u5145\u8981\u6C42\uFF08\u521B\u4F5C\u8005\u672C\u4EBA\u5199\u7684\uFF09\uFF1A${extra}`] : [],
    "",
    "\u8F6C\u5199\u7A3F\uFF1A",
    "<<<",
    text,
    ">>>"
  ].join("\n");
}
function viralPrompt(ctx) {
  return [
    "\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u62C6\u89E3\u300C\u4ED6\u81EA\u5DF1\u53D1\u5E03\u7684\u4F5C\u54C1\u300D\u4E3A\u4EC0\u4E48\u6709\u6548\uFF0C\u65B9\u4FBF\u590D\u7528\u5230\u4E0B\u4E00\u6761\u5185\u5BB9\u3002",
    "\u53EA\u4F9D\u636E\u4E0B\u9762\u7ED9\u51FA\u7684\u6807\u9898\u3001\u9010\u5B57\u7A3F\u548C\u8BC4\u8BBA\u3002\u5F15\u7528\u539F\u8BDD\u7684 quote \u5B57\u6BB5\u5FC5\u987B\u4ECE\u9010\u5B57\u7A3F\u91CC\u9010\u5B57\u6458\u6284\uFF08\u53EF\u4EE5\u53EA\u6458\u4E00\u90E8\u5206\uFF09\uFF0C\u4E0D\u8BB8\u6539\u5199\u3001\u4E0D\u8BB8\u7F16\u9020\uFF1B\u7ED3\u6784\u4E0E\u5206\u955C\u7528\u6BB5\u53F7\u5F15\u7528\uFF0C\u4E0D\u8981\u6284\u5199\u539F\u8BDD\uFF1B\u8BC4\u8BBA\u53EA\u80FD\u4ECE\u3010\u8BC4\u8BBA\u3011\u91CC\u539F\u6837\u6311\u3002",
    `\u5206\u6790\u8BF4\u660E\u7528 ${ctx.outLang} \u5199\u3002`,
    "\u8F93\u51FA JSON\uFF1A",
    '{"hook":{"summary":"\u524D 3 \u79D2\u7528\u4E86\u4EC0\u4E48\u94A9\u5B50\u3001\u4E3A\u4EC0\u4E48\u80FD\u7559\u4F4F\u4EBA","quote":"\u4ECE\u3010\u524D 3 \u79D2\u3011\u91CC\u6458\u6284\u7684\u539F\u8BDD\uFF0C\u6CA1\u6709\u5C31\u7A7A\u5B57\u7B26\u4E32"},',
    ' "painPoints":[{"point":"\u51FB\u4E2D\u7684\u75DB\u70B9 / \u9700\u6C42","quote":"\u4F53\u73B0\u5B83\u7684\u539F\u8BDD"}],',
    ' "structure":[{"part":"\u8FD9\u4E00\u6BB5\u7684\u4F5C\u7528\uFF08\u5F00\u5934\u94A9\u5B50 / \u94FA\u57AB / \u5E72\u8D27 / \u8F6C\u6298 / \u7ED3\u5C3E\u5F15\u5BFC\u2026\uFF09","summary":"\u8FD9\u4E00\u6BB5\u505A\u4E86\u4EC0\u4E48","from":\u8D77\u59CB\u6BB5\u53F7,"to":\u7ED3\u675F\u6BB5\u53F7}],',
    ' "shots":[{"from":\u8D77\u59CB\u6BB5\u53F7,"to":\u7ED3\u675F\u6BB5\u53F7,"scene":"\u753B\u9762 / \u955C\u5934\u5EFA\u8BAE","purpose":"\u8FD9\u4E00\u955C\u7684\u4F5C\u7528"}],',
    ' "comments":[{"comment":"\u8BC4\u8BBA\u539F\u6587","insight":"\u89C2\u4F17\u5728\u610F\u4EC0\u4E48\u3001\u548C\u5185\u5BB9\u54EA\u4E00\u6BB5\u547C\u5E94"}],',
    ' "takeaways":["\u4E0B\u4E00\u6761\u53EF\u4EE5\u590D\u7528\u7684\u505A\u6CD5"]}',
    "painPoints \u6700\u591A 5 \u6761\uFF0Cstructure \u6700\u591A 8 \u6BB5\uFF0Cshots \u6700\u591A 12 \u955C\uFF0Ccomments \u6700\u591A 8 \u6761\uFF0Ctakeaways \u6700\u591A 5 \u6761\uFF1B\u6CA1\u6709\u8BC4\u8BBA\u5C31\u7ED9\u7A7A\u6570\u7EC4\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    ...contextBlock(ctx, true)
  ].join("\n");
}
function shotsPrompt(ctx) {
  return [
    "\u628A\u4E0B\u9762\u8FD9\u6761\u4F5C\u54C1\uFF08\u521B\u4F5C\u8005\u672C\u4EBA\u7684\uFF09\u7684\u9010\u5B57\u7A3F\u6574\u7406\u6210\u5206\u955C\u9010\u5B57\u811A\u672C\u8868\uFF1A\u6309\u610F\u601D\u628A\u76F8\u90BB\u6BB5\u843D\u5206\u6210\u955C\u5934\uFF0C\u7ED9\u51FA\u666F\u522B\u3001\u753B\u9762\u5185\u5BB9\u5EFA\u8BAE\u3001\u8FD0\u955C\u548C\u5907\u6CE8\u3002",
    "\u53F0\u8BCD\u4E0D\u7528\u4F60\u5199\u2014\u2014\u6211\u4F1A\u6309\u6BB5\u53F7\u628A\u539F\u8BDD\u539F\u6837\u586B\u8FDB\u53BB\u3002",
    `\u8BF4\u660E\u6587\u5B57\u7528 ${ctx.outLang} \u5199\u3002`,
    '\u8F93\u51FA JSON\uFF1A{"shots":[{"from":\u8D77\u59CB\u6BB5\u53F7,"to":\u7ED3\u675F\u6BB5\u53F7,"shot":"\u666F\u522B\uFF08\u8FDC\u666F / \u5168\u666F / \u4E2D\u666F / \u8FD1\u666F / \u7279\u5199\uFF09","scene":"\u753B\u9762\u5185\u5BB9\u5EFA\u8BAE","camera":"\u8FD0\u955C\uFF08\u56FA\u5B9A / \u63A8 / \u62C9 / \u6447 / \u8DDF\u2026\uFF09","note":"\u5B57\u5E55\u82B1\u5B57\u3001\u97F3\u6548\u7B49\u5907\u6CE8\uFF0C\u53EF\u4EE5\u7A7A"}]}',
    "\u6BB5\u53F7\u6309\u987A\u5E8F\u3001\u4E0D\u91CD\u53E0\uFF0C\u5C3D\u91CF\u8986\u76D6\u5168\u90E8\u6BB5\u843D\uFF0C\u6700\u591A 40 \u955C\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    ...contextBlock(ctx, false)
  ].join("\n");
}
var PLATFORM_STYLE = {
  douyin: "\u6296\u97F3\uFF1A\u53E3\u64AD\u77ED\u89C6\u9891\uFF0C\u6807\u9898 30 \u5B57\u5185\u4E00\u53E5\u5F3A\u94A9\u5B50\uFF0C\u6B63\u6587 1\u20133 \u53E5\uFF0C3\u20135 \u4E2A\u8BDD\u9898",
  kuaishou: "\u5FEB\u624B\uFF1A\u53E3\u8BED\u5316\u3001\u63A5\u5730\u6C14\uFF0C\u6807\u9898 30 \u5B57\u5185\uFF0C3\u20135 \u4E2A\u8BDD\u9898",
  wxchannels: "\u89C6\u9891\u53F7\uFF1A\u7A33\u91CD\u53EF\u4FE1\uFF0C\u6807\u9898 30 \u5B57\u5185\uFF0C\u6B63\u6587 1\u20133 \u53E5\uFF0C2\u20134 \u4E2A\u8BDD\u9898",
  xiaohongshu: "\u5C0F\u7EA2\u4E66\uFF1A\u6807\u9898 20 \u5B57\u5185\u6709\u60C5\u7EEA\u4EF7\u503C\uFF0C\u6B63\u6587\u5206\u6BB5\u79CD\u8349\uFF08\u53EF\u7528\u5C11\u91CF\u8868\u60C5\uFF09\uFF0C300 \u5B57\u5185\uFF0C3\u20135 \u4E2A\u8BDD\u9898",
  rednote: "\u6D77\u5916\u5C0F\u7EA2\u4E66\uFF08RedNote\uFF09\uFF1A\u540C\u5C0F\u7EA2\u4E66\u98CE\u683C\uFF0C\u6B63\u6587 300 \u5B57\u5185\uFF0C3\u20135 \u4E2A\u8BDD\u9898",
  bilibili: "B \u7AD9\uFF1A\u6807\u9898\u4FE1\u606F\u91CF\u8DB3\u3001\u53EF\u5E26\u6897\uFF0C\u7B80\u4ECB\u5F0F\u6B63\u6587 150 \u5B57\u5185\uFF0C3\u20135 \u4E2A\u6807\u7B7E",
  tiktok: "TikTok\uFF1A\u77ED\u53E5\u3001\u5F3A\u94A9\u5B50\uFF0C\u6B63\u6587 150 \u5B57\u7B26\u5185\uFF0C3\u20135 \u4E2A hashtag",
  instagram: "Instagram\uFF1A\u7B2C\u4E00\u53E5\u6293\u4EBA\uFF0C\u6B63\u6587 2\u20134 \u53E5\uFF0C5\u20138 \u4E2A hashtag",
  twitter: "X\uFF1A\u4E00\u6761\u63A8\u6587 260 \u5B57\u7B26\u5185\uFF0C\u6700\u591A 2 \u4E2A hashtag\uFF0C\u6807\u9898\u53EF\u7A7A",
  facebook: "Facebook\uFF1A2\u20134 \u53E5\u5B8C\u6574\u8BF4\u660E\uFF0C\u8BED\u6C14\u4EB2\u5207\uFF0C0\u20133 \u4E2A hashtag",
  youtube: "YouTube\uFF1A\u6807\u9898 70 \u5B57\u7B26\u5185\u542B\u5173\u952E\u8BCD\uFF0C\u63CF\u8FF0\u7B2C\u4E00\u884C\u6982\u62EC + \u4E24\u4E09\u53E5\u8865\u5145\uFF0C3\u20135 \u4E2A\u6807\u7B7E"
};
var REWRITE_PLATFORMS = Object.keys(PLATFORM_STYLE);
function rewritePrompt(ctx, platforms) {
  return [
    "\u628A\u4E0B\u9762\u8FD9\u6761\u4F5C\u54C1\uFF08\u521B\u4F5C\u8005\u672C\u4EBA\u7684\uFF09\u6539\u5199\u6210\u9002\u5408\u5176\u5B83\u5E73\u53F0\u53D1\u5E03\u7684\u4E8C\u6B21\u521B\u4F5C\u6587\u6848\u3002",
    "\u8981\u6C42\uFF1A\u4FDD\u7559\u539F\u610F\u548C\u4E8B\u5B9E\uFF1B\u4E0D\u8BB8\u65B0\u589E\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\u3001\u4EF7\u683C\u3001\u6548\u679C\u627F\u8BFA\u3001\u4EBA\u540D\u3001\u673A\u6784\uFF1B\u6309\u5404\u5E73\u53F0\u4E60\u60EF\u8C03\u6574\u6807\u9898\u3001\u8BED\u6C14\u3001\u957F\u5EA6\u548C\u8BDD\u9898\u6807\u7B7E\uFF1B\u8BED\u8A00\u8DDF\u968F\u539F\u6587\uFF08\u8865\u5145\u8981\u6C42\u53E6\u6709\u6307\u5B9A\u65F6\u7167\u8865\u5145\u8981\u6C42\uFF09\u3002",
    "\u76EE\u6807\u5E73\u53F0\uFF1A",
    ...platforms.map((p) => `- ${p}\uFF1A${PLATFORM_STYLE[p] || p}`),
    `\u8F93\u51FA JSON\uFF1A{"versions":[{"platform":"\u5E73\u53F0 id\uFF08${platforms.join(" / ")}\uFF09","title":"\u6807\u9898","body":"\u6B63\u6587 / \u53E3\u64AD\u7A3F","tags":["\u8BDD\u9898\uFF0C\u4E0D\u5E26 #"]}]}`,
    "\u6BCF\u4E2A\u5E73\u53F0\u4E00\u6761\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    ...contextBlock(ctx, false)
  ].join("\n");
}
function customPrompt(ctx, name, instruction) {
  return [
    `\u4F60\u5728\u5E2E\u521B\u4F5C\u8005\u5904\u7406\u300C\u4ED6\u81EA\u5DF1\u4F5C\u54C1\u300D\u7684\u6587\u6848\uFF08\u4EFB\u52A1\uFF1A${name}\uFF09\u3002`,
    `\u8981\u6C42\uFF1A${instruction}`,
    "\u89C4\u5219\uFF1A\u53EA\u4F9D\u636E\u4E0B\u9762\u7ED9\u51FA\u7684\u5185\u5BB9\uFF1B\u5F15\u7528\u539F\u8BDD\u65F6\u7528\u300C\u300D\u62EC\u8D77\u6765\u5E76\u9010\u5B57\u6458\u6284\u9010\u5B57\u7A3F\uFF1B\u4E0D\u8BB8\u7F16\u9020\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\u3001\u4E8B\u5B9E\u3002",
    `\u7528 ${ctx.outLang} \u5199\uFF08\u8981\u6C42\u91CC\u53E6\u6709\u6307\u5B9A\u65F6\u7167\u8981\u6C42\uFF09\u3002\u76F4\u63A5\u8F93\u51FA\u7ED3\u679C\uFF0C\u53EF\u4EE5\u7528 Markdown\u3002`,
    "",
    ...contextBlock(ctx, true)
  ].join("\n");
}
var QuoteChecker = class {
  sources;
  constructor(segs, polished) {
    this.sources = [compactText(segs.map((s2) => s2.text).join("")), compactText(polished || "")].filter(Boolean);
  }
  ok(quote) {
    const q = String(quote || "");
    if (compactText(q).length < 2) return false;
    return this.sources.some((src) => appearsIn(src, q));
  }
};
function str(v, max) {
  return tidyText(typeof v === "string" ? v : v === null || v === void 0 ? "" : String(v)).slice(0, max);
}
function arr(v, max) {
  return Array.isArray(v) ? v.slice(0, max) : [];
}
function idx(v, n) {
  const x = Number(v);
  return Number.isInteger(x) && x >= 0 && x < n ? x : null;
}
function rangeOf(segs, from, to) {
  const a = idx(from, segs.length);
  const b0 = to === void 0 || to === null || to === "" ? a : idx(to, segs.length);
  if (a === null || b0 === null) return null;
  const b2 = Math.max(a, b0);
  if (b2 - a > 40) return null;
  const part = segs.slice(a, b2 + 1);
  return { from: a, to: b2, start: part[0].start, end: part[part.length - 1].end, text: part.map((s2) => s2.text).join(" ") };
}
function verifyViral(json, ctx) {
  const qc = new QuoteChecker(ctx.segments, ctx.polished);
  const hookSrc = new QuoteChecker([{ start: 0, end: 0, text: firstSeconds(ctx) || ctx.segments.map((s2) => s2.text).join("") }]);
  let badQuotes = 0;
  let badRanges = 0;
  let badComments = 0;
  const h = json?.hook && typeof json.hook === "object" ? json.hook : {};
  let hookQuote = str(h.quote, 300) || null;
  if (hookQuote && !hookSrc.ok(hookQuote)) {
    hookQuote = null;
    badQuotes += 1;
  }
  const painPoints = arr(json?.painPoints, 5).map((p) => {
    let quote = str(p?.quote, 300) || null;
    if (quote && !qc.ok(quote)) {
      quote = null;
      badQuotes += 1;
    }
    return { point: str(p?.point, 200), quote };
  }).filter((p) => p.point);
  const structure2 = [];
  for (const s2 of arr(json?.structure, 8)) {
    const r = rangeOf(ctx.segments, s2?.from, s2?.to);
    if (!r) {
      badRanges += 1;
      continue;
    }
    structure2.push({ part: str(s2?.part, 40), summary: str(s2?.summary, 300), ...r });
  }
  const shots = [];
  for (const s2 of arr(json?.shots, 12)) {
    const r = rangeOf(ctx.segments, s2?.from, s2?.to);
    if (!r) {
      badRanges += 1;
      continue;
    }
    shots.push({ scene: str(s2?.scene, 200), purpose: str(s2?.purpose, 120), ...r });
  }
  const pool = ctx.comments.map((c) => ({ c, k: compactText(c) }));
  const comments = [];
  for (const c of arr(json?.comments, 8)) {
    const k = compactText(str(c?.comment, 400));
    const hit = k.length >= 2 ? pool.find((p) => p.k === k || p.k.includes(k)) : void 0;
    if (!hit) {
      badComments += 1;
      continue;
    }
    if (comments.some((x) => x.comment === hit.c)) continue;
    comments.push({ comment: hit.c, insight: str(c?.insight, 200) });
  }
  const takeaways = arr(json?.takeaways, 5).map((t) => str(t, 200)).filter(Boolean);
  const warnings = [];
  if (badQuotes) warnings.push((0, import_i18n9.t)("{n} \u5904\u5F15\u7528\u7684\u539F\u8BDD\u5728\u9010\u5B57\u7A3F\u91CC\u627E\u4E0D\u5230\uFF0C\u5DF2\u53BB\u6389", { n: badQuotes }));
  if (badRanges) warnings.push((0, import_i18n9.t)("{n} \u5904\u6BB5\u53F7\u4E0D\u5BF9\uFF0C\u5DF2\u53BB\u6389", { n: badRanges }));
  if (badComments) warnings.push((0, import_i18n9.t)("{n} \u6761\u8BC4\u8BBA\u4E0D\u662F\u4F60\u4F5C\u54C1\u4E0B\u8BFB\u5230\u7684\u539F\u6587\uFF0C\u5DF2\u53BB\u6389", { n: badComments }));
  return { data: { hook: { summary: str(h.summary, 300), quote: hookQuote }, painPoints, structure: structure2, shots, comments, takeaways }, warnings };
}
function verifyShots(json, segs) {
  const rows = [];
  let bad = 0;
  for (const s2 of arr(json?.shots, 60)) {
    const r = rangeOf(segs, s2?.from, s2?.to);
    if (!r) {
      bad += 1;
      continue;
    }
    rows.push({ shot: str(s2?.shot, 20), scene: str(s2?.scene, 200), camera: str(s2?.camera, 40), note: str(s2?.note, 120), ...r });
  }
  rows.sort((a, b2) => a.from - b2.from || a.to - b2.to);
  const out = [];
  let next = 0;
  for (const r of rows) {
    if (r.from < next) {
      bad += 1;
      continue;
    }
    for (let k = next; k < r.from; k += 1) out.push(blankShot(segs, k));
    out.push(r);
    next = r.to + 1;
  }
  for (let k = next; k < segs.length; k += 1) out.push(blankShot(segs, k));
  const warnings = bad ? [(0, import_i18n9.t)("{n} \u4E2A\u955C\u5934\u7684\u6BB5\u53F7\u4E0D\u5BF9\u6216\u91CD\u53E0\uFF0C\u5DF2\u6309\u539F\u8BDD\u8865\u9F50", { n: bad })] : [];
  return { data: { shots: out }, warnings };
}
function blankShot(segs, k) {
  const s2 = segs[k];
  return { from: k, to: k, start: s2.start, end: s2.end, shot: "", scene: "", camera: "", note: "", text: s2.text };
}
function numbersNotIn(text, source) {
  const src = String(source || "").replace(/[,，\s]/g, "");
  const found = String(text || "").replace(/(\d),(\d{3})/g, "$1$2").match(/\d+(?:\.\d+)?%?/g) || [];
  const out = /* @__PURE__ */ new Set();
  for (const n of found) {
    const digits = n.replace("%", "");
    if (digits.length < 2 && !n.includes("%")) continue;
    if (!src.includes(digits)) out.add(n);
  }
  return [...out].slice(0, 8);
}
function verifyRewrite(json, platforms, sourceText, nameOf) {
  const versions = [];
  const warnings = [];
  for (const v of arr(json?.versions, 20)) {
    const platform = str(v?.platform, 20).toLowerCase();
    if (!platforms.includes(platform) || versions.some((x) => x.platform === platform)) continue;
    const title = str(v?.title, 200);
    const body = String(typeof v?.body === "string" ? v.body : "").replace(/\r\n?/g, "\n").trim().slice(0, 3e3);
    const tags = arr(v?.tags, 10).map((t) => str(t, 30).replace(/^#+/, "")).filter(Boolean);
    if (!title && !body) continue;
    const unverifiedNumbers = numbersNotIn(`${title}
${body}`, sourceText);
    if (unverifiedNumbers.length) warnings.push((0, import_i18n9.t)("{p0} \u7248\u672C\u91CC\u6709\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\uFF1A{p1}\uFF0C\u53D1\u5E03\u524D\u8BF7\u6838\u5BF9", { p0: nameOf(platform), p1: unverifiedNumbers.join("\u3001") }));
    versions.push({ platform, title, body, tags, unverifiedNumbers });
  }
  const missing = platforms.filter((p) => !versions.some((v) => v.platform === p));
  if (missing.length) warnings.push((0, import_i18n9.t)("\u6A21\u578B\u6CA1\u6709\u7ED9\u51FA\u8FD9\u4E9B\u5E73\u53F0\u7684\u7248\u672C\uFF1A{p0}", { p0: missing.map(nameOf).join("\u3001") }));
  return { data: { versions }, warnings };
}
function verifyFreeText(text, qc, sourceText) {
  let bad = 0;
  const out = String(text || "").replace(/「([^「」\n]{1,400})」/g, (m, q) => {
    if (qc.ok(q)) return m;
    bad += 1;
    return (0, import_i18n9.t)("\u3014\u5F15\u6587\u672A\u6838\u5B9E\uFF0C\u5DF2\u5220\u9664\u3015");
  }).trim().slice(0, 2e4);
  const warnings = [];
  if (bad) warnings.push((0, import_i18n9.t)("{n} \u5904\u5F15\u7528\u7684\u539F\u8BDD\u5728\u9010\u5B57\u7A3F\u91CC\u627E\u4E0D\u5230\uFF0C\u5DF2\u53BB\u6389", { n: bad }));
  const nums = numbersNotIn(out, sourceText);
  if (nums.length) warnings.push((0, import_i18n9.t)("\u7ED3\u679C\u91CC\u6709\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\uFF1A{p0}\uFF0C\u8BF7\u6838\u5BF9", { p0: nums.join("\u3001") }));
  return { text: out, warnings };
}
function fidelity(raw, polished) {
  const grams = (s2) => {
    const c = [...compactText(s2)];
    const out = [];
    for (let i = 0; i < c.length - 1; i += 1) out.push(c[i] + c[i + 1]);
    return out;
  };
  const p = grams(polished);
  if (!p.length) return 0;
  const r = new Set(grams(raw));
  return p.filter((g) => r.has(g)).length / p.length;
}
function polishChunks(segs, maxChars = 2400) {
  const out = [];
  let cur = "";
  for (const s2 of segs) {
    const t = s2.text.trim();
    if (!t) continue;
    if (cur && cur.length + t.length + 1 > maxChars) {
      out.push(cur);
      cur = "";
    }
    cur = cur ? `${cur}
${t}` : t;
  }
  if (cur) out.push(cur);
  return out;
}
function cleanPolished(text) {
  return String(text || "").replace(/^```[a-z]*\s*/i, "").replace(/```\s*$/i, "").replace(/^(以下是|下面是|整理后的|精校后的)[^\n]{0,30}[：:]\s*\n/, "").replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
}
function matchComments(items, title, platform, limit = 15) {
  const t = compactText(title);
  if (t.length < 2) return [];
  const probe2 = t.slice(0, 16);
  const hits = (Array.isArray(items) ? items : []).filter((c) => {
    if (!c || typeof c.text !== "string" || !c.text.trim()) return false;
    if (platform && c.platform && c.platform !== platform) return false;
    const w = compactText(String(c.workTitle || ""));
    if (w.length < 2) return false;
    if (w === t) return true;
    return Math.min(w.length, t.length) >= 6 && (w.includes(probe2) || t.includes(w.slice(0, 16)));
  });
  const likes = (c) => typeof c.likes === "number" && Number.isFinite(c.likes) ? c.likes : -1;
  hits.sort((a, b2) => likes(b2) - likes(a) || (Number(b2.fetchedAt) || 0) - (Number(a.fetchedAt) || 0));
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const c of hits) {
    const s2 = tidyText(String(c.text)).slice(0, 200);
    if (seen.has(s2)) continue;
    seen.add(s2);
    out.push(s2);
    if (out.length >= limit) break;
  }
  return out;
}
function cell(s2) {
  return String(s2 || "").replace(/\|/g, "\\|").replace(/\n+/g, " ");
}
function timeRange(timed, start, end) {
  return timed ? `${fmtClock2(start)}\u2013${fmtClock2(end)}` : "";
}
function renderViralMd(d, timed) {
  const L2 = [];
  L2.push(`### ${(0, import_i18n9.t)("\u524D 3 \u79D2\u94A9\u5B50")}`, d.hook.summary || "\u2014");
  if (d.hook.quote) L2.push(`> ${(0, import_i18n9.t)("\u539F\u8BDD")}\uFF1A\u300C${d.hook.quote}\u300D`);
  if (d.painPoints.length) {
    L2.push("", `### ${(0, import_i18n9.t)("\u75DB\u70B9 / \u9700\u6C42")}`);
    for (const p of d.painPoints) L2.push(`- ${p.point}${p.quote ? ` \u2014\u300C${p.quote}\u300D` : ""}`);
  }
  if (d.structure.length) {
    L2.push("", `### ${(0, import_i18n9.t)("\u5185\u5BB9\u7ED3\u6784")}`, `| ${(0, import_i18n9.t)("\u6BB5\u843D")} | ${(0, import_i18n9.t)("\u65F6\u95F4")} | ${(0, import_i18n9.t)("\u505A\u4E86\u4EC0\u4E48")} | ${(0, import_i18n9.t)("\u539F\u8BDD")} |`, "|---|---|---|---|");
    for (const s2 of d.structure) L2.push(`| ${cell(s2.part)} | ${timeRange(timed, s2.start, s2.end)} | ${cell(s2.summary)} | ${cell(s2.text)} |`);
  }
  if (d.shots.length) {
    L2.push("", `### ${(0, import_i18n9.t)("\u5206\u955C")}`, `| # | ${(0, import_i18n9.t)("\u65F6\u95F4")} | ${(0, import_i18n9.t)("\u753B\u9762")} | ${(0, import_i18n9.t)("\u4F5C\u7528")} | ${(0, import_i18n9.t)("\u539F\u8BDD")} |`, "|---|---|---|---|---|");
    d.shots.forEach((s2, i) => L2.push(`| ${i + 1} | ${timeRange(timed, s2.start, s2.end)} | ${cell(s2.scene)} | ${cell(s2.purpose)} | ${cell(s2.text)} |`));
  }
  if (d.comments.length) {
    L2.push("", `### ${(0, import_i18n9.t)("\u8BC4\u8BBA\u5BF9\u7167")}`);
    for (const c of d.comments) L2.push(`- \u300C${c.comment}\u300D${c.insight ? ` \u2192 ${c.insight}` : ""}`);
  }
  if (d.takeaways.length) {
    L2.push("", `### ${(0, import_i18n9.t)("\u53EF\u590D\u7528\u7684\u505A\u6CD5")}`);
    for (const t of d.takeaways) L2.push(`- ${t}`);
  }
  return L2.join("\n");
}
function renderShotsMd(rows, timed) {
  const L2 = [`| # | ${(0, import_i18n9.t)("\u65F6\u95F4")} | ${(0, import_i18n9.t)("\u666F\u522B")} | ${(0, import_i18n9.t)("\u753B\u9762")} | ${(0, import_i18n9.t)("\u8FD0\u955C")} | ${(0, import_i18n9.t)("\u53F0\u8BCD\uFF08\u539F\u8BDD\uFF09")} | ${(0, import_i18n9.t)("\u5907\u6CE8")} |`, "|---|---|---|---|---|---|---|"];
  rows.forEach((r, i) => L2.push(`| ${i + 1} | ${timeRange(timed, r.start, r.end)} | ${cell(r.shot)} | ${cell(r.scene)} | ${cell(r.camera)} | ${cell(r.text)} | ${cell(r.note)} |`));
  return L2.join("\n");
}
function renderRewriteMd(versions, nameOf) {
  const L2 = [];
  for (const v of versions) {
    L2.push(`### ${nameOf(v.platform)}`);
    if (v.title) L2.push(`**${v.title}**`, "");
    if (v.body) L2.push(v.body);
    if (v.tags.length) L2.push("", v.tags.map((t) => `#${t}`).join(" "));
    if (v.unverifiedNumbers.length) L2.push("", `> ${(0, import_i18n9.t)("\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\uFF1A{p0}", { p0: v.unverifiedNumbers.join("\u3001") })}`);
    L2.push("");
  }
  return L2.join("\n").trim();
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/engines.ts
var PREFERRED = "large-v3";
function wantedModel(model) {
  return !model || model === "auto" ? PREFERRED : model;
}
function hostEngines(isE2E) {
  const stubAsr = isE2E ? process.env.TOTALCLAW_E2E_CREATOR_HUB_ASR : void 0;
  const stubOcr = isE2E ? process.env.TOTALCLAW_E2E_CREATOR_HUB_OCR : void 0;
  const localAsr = () => Promise.resolve().then(() => __toESM(require("host:apps/desktop-shell/src/main/services/localAsr.ts")));
  const whisper = () => Promise.resolve().then(() => __toESM(require("host:apps/desktop-shell/src/main/services/whisperModels.ts")));
  return {
    async tools() {
      const asr = await localAsr();
      const { resolveFfmpegPair: resolveFfmpegPair2 } = await Promise.resolve().then(() => __toESM(require("host:apps/desktop-shell/src/main/services/ffmpegPath.ts")));
      return resolveFfmpegPair2(asr.resolveResourcesDir());
    },
    async status(model) {
      const t = await this.tools();
      const base = { platform: process.platform, ffmpeg: t.ffmpeg, ffprobe: t.ffprobe };
      if (stubAsr !== void 0) return { ...base, asrRuntime: true, models: ["stub"], model: "stub", ocr: stubOcr !== void 0 || this.ocrAvailable() };
      const asr = await localAsr();
      const wm = await whisper();
      try {
        wm.ensureBundledWhisperModels(asr.resolveResourcesDir());
      } catch {
      }
      const models = wm.WHISPER_SIZE_ORDER.filter((m) => wm.isWhisperModelCached(m));
      const picked = wm.pickWhisperModel(wm.fallbackChain(wantedModel(model)));
      const cached2 = wm.isWhisperModelCached(picked.model);
      return {
        ...base,
        asrRuntime: !!asr.resolveLocalAsrPython(),
        models,
        model: cached2 ? picked.model : null,
        ...cached2 && picked.downgradedFrom ? { downgradedFrom: picked.downgradedFrom } : {},
        ocr: this.ocrAvailable(),
        // 本机朗读：mac / Windows 系统自带（一键检测用它合成测试语音）
        tts: process.platform === "darwin" || process.platform === "win32"
      };
    },
    async transcribe(wav, opts) {
      if (stubAsr !== void 0) return { ok: true, text: stubAsr, model: "stub" };
      const asr = await localAsr();
      const r = await asr.transcribeWavLocal(wav.toString("base64"), {
        model: wantedModel(opts.model),
        ...opts.language ? { language: opts.language } : {},
        timeoutMs: opts.timeoutMs
      });
      return {
        ok: !!r.ok,
        text: r.text,
        uncertain: r.uncertain,
        language: r.language,
        model: r.model,
        downgradedFrom: r.downgradedFrom,
        error: r.error,
        unavailable: r.unavailable
      };
    },
    ocrAvailable() {
      if (stubOcr !== void 0) return true;
      return process.platform === "darwin";
    },
    async ocrImages(paths) {
      if (stubOcr !== void 0) return new Map(paths.map((p) => [p, stubOcr]));
      const { ocrImageFiles, ocrAvailable } = await Promise.resolve().then(() => __toESM(require("host:apps/desktop-shell/src/main/services/pdfOcr.ts")));
      if (!ocrAvailable()) return /* @__PURE__ */ new Map();
      return ocrImageFiles(paths);
    },
    async tts(text, lang) {
      try {
        const { synthesizeLocalSpeech: synthesizeLocalSpeech2 } = await Promise.resolve().then(() => __toESM(require("host:apps/desktop-shell/src/main/services/localTts.ts")));
        const r = await synthesizeLocalSpeech2({ text, lang });
        return r.ok && r.wavBase64 ? Buffer.from(r.wavBase64, "base64") : null;
      } catch {
        return null;
      }
    },
    async testImage(lines) {
      try {
        const mod = await Promise.resolve().then(() => __toESM(require("npm:@napi-rs/canvas")));
        const canvas = mod.createCanvas(900, 120 + lines.length * 90);
        const g = canvas.getContext("2d");
        g.fillStyle = "#ffffff";
        g.fillRect(0, 0, canvas.width, canvas.height);
        g.fillStyle = "#000000";
        g.font = "bold 64px sans-serif";
        lines.forEach((l, i) => g.fillText(l, 40, 100 + i * 90));
        return canvas.toBuffer("image/png");
      } catch {
        return null;
      }
    }
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/exporters.ts
var import_node_path7 = require("node:path");
var import_i18n10 = require("npm:@totalclaw/i18n");
var EXPORT_FORMATS = ["txt", "srt", "md", "json"];
function methodLabel(m) {
  switch (m) {
    case "subtitle":
      return (0, import_i18n10.t)("\u5B57\u5E55\u76F4\u8BFB");
    case "asr":
      return (0, import_i18n10.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199");
    case "ocr":
      return (0, import_i18n10.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B");
    case "text":
      return (0, import_i18n10.t)("\u539F\u6587\u6587\u5B57");
    default:
      return "";
  }
}
function canSrt(item) {
  return !!item.raw?.timed && (item.raw.segments.length || 0) > 0;
}
function toTxt(item) {
  const body = (item.polished || "").trim() || segmentsText(item.raw?.segments || []);
  return `${body}
`;
}
function toSrtFile(item) {
  return toSrt(item.raw?.segments || []);
}
function ts3(n) {
  const d = new Date(n);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function toMarkdown(item) {
  const L2 = [`# ${item.title || (0, import_i18n10.t)("\u672A\u547D\u540D")}`, ""];
  const meta = [];
  if (item.platform) meta.push(`${(0, import_i18n10.t)("\u5E73\u53F0")}\uFF1A${platformLabel(item.platform)}`);
  if (item.mediaPath) meta.push(`${(0, import_i18n10.t)("\u6587\u4EF6")}\uFF1A${(0, import_node_path7.basename)(item.mediaPath)}`);
  if (item.method) meta.push(`${(0, import_i18n10.t)("\u63D0\u53D6\u65B9\u5F0F")}\uFF1A${methodLabel(item.method)}`);
  if (item.raw?.model) meta.push(`${(0, import_i18n10.t)("\u8BED\u97F3\u6A21\u578B")}\uFF1A${item.raw.model}`);
  if (item.raw?.durationSec) meta.push(`${(0, import_i18n10.t)("\u65F6\u957F")}\uFF1A${fmtClock2(item.raw.durationSec)}`);
  meta.push(`${(0, import_i18n10.t)("\u63D0\u53D6\u65F6\u95F4")}\uFF1A${ts3(item.updatedAt)}`);
  L2.push(...meta.map((m) => `- ${m}`), "");
  if (item.polished?.trim()) L2.push(`## ${(0, import_i18n10.t)("\u7CBE\u6821\u6587\u6848")}`, "", item.polished.trim(), "");
  const segs = item.raw?.segments || [];
  if (segs.length) {
    L2.push(`## ${item.method === "ocr" ? (0, import_i18n10.t)("\u753B\u9762\u6587\u5B57") : (0, import_i18n10.t)("\u9010\u5B57\u7A3F")}`, "");
    for (const s2 of segs) L2.push(item.raw?.timed ? `- [${fmtClock2(s2.start)}] ${s2.text}` : `- ${s2.text}`);
    L2.push("");
  }
  for (const a of item.analyses || []) {
    L2.push(`## ${a.name}${a.extra ? `\uFF08${a.extra.slice(0, 40)}\uFF09` : ""}`, "", a.text.trim(), "");
    if (a.warnings?.length) L2.push(...a.warnings.map((w) => `> ${w}`), "");
  }
  return `${L2.join("\n").trim()}
`;
}
function toJsonFile(item) {
  const { force: _f, cancelled: _c, progress: _p, ...rest } = item;
  return `${JSON.stringify(rest, null, 2)}
`;
}
function exportContent(item, format) {
  switch (format) {
    case "srt":
      return toSrtFile(item);
    case "md":
      return toMarkdown(item);
    case "json":
      return toJsonFile(item);
    default:
      return toTxt(item);
  }
}
function safeName(s2, fallback = "transcript") {
  return String(s2 || "").replace(/[\\/:*?"<>|\u0000-\u001f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, 60) || fallback;
}
function xlsxRows(items) {
  const head = [(0, import_i18n10.t)("\u6807\u9898"), (0, import_i18n10.t)("\u5E73\u53F0"), (0, import_i18n10.t)("\u6587\u4EF6"), (0, import_i18n10.t)("\u63D0\u53D6\u65B9\u5F0F"), (0, import_i18n10.t)("\u65F6\u957F\uFF08\u79D2\uFF09"), (0, import_i18n10.t)("\u5B57\u6570"), (0, import_i18n10.t)("\u7CBE\u6821\u6587\u6848"), (0, import_i18n10.t)("\u9010\u5B57\u7A3F"), (0, import_i18n10.t)("AI \u62C6\u89E3"), (0, import_i18n10.t)("\u63D0\u53D6\u65F6\u95F4")];
  const rows = [head];
  for (const it of items) {
    const raw = segmentsText(it.raw?.segments || []);
    const body = (it.polished || "").trim() || raw;
    const latest = (it.analyses || [])[0];
    rows.push([
      it.title,
      it.platform ? platformLabel(it.platform) : (0, import_i18n10.t)("\u672C\u5730\u6587\u4EF6"),
      it.mediaPath || "",
      methodLabel(it.method),
      it.raw?.durationSec ? Math.round(it.raw.durationSec) : "",
      body.replace(/\s+/g, "").length,
      body,
      raw,
      latest ? `\u3010${latest.name}\u3011
${latest.text}` : "",
      ts3(it.updatedAt)
    ].map(safeCell));
  }
  return rows;
}
function sidecarTargets(mediaPath, exists3, ours, alt = "tc") {
  const dir = (0, import_node_path7.dirname)(mediaPath);
  const base = (0, import_node_path7.basename)(mediaPath, (0, import_node_path7.extname)(mediaPath));
  const free = (p) => !exists3(p) || ours.has(p);
  const pick3 = (...cands) => cands.find(free) || "";
  const md = pick3((0, import_node_path7.join)(dir, `${base}.transcript.md`), (0, import_node_path7.join)(dir, `${base}.${alt}.transcript.md`));
  const srt = pick3((0, import_node_path7.join)(dir, `${base}.srt`), (0, import_node_path7.join)(dir, `${base}.transcript.srt`), (0, import_node_path7.join)(dir, `${base}.${alt}.transcript.srt`));
  return { md, srt };
}
function sidecarSubtitleCandidates(mediaPath, dirEntries, ours) {
  const dir = (0, import_node_path7.dirname)(mediaPath);
  const base = (0, import_node_path7.basename)(mediaPath, (0, import_node_path7.extname)(mediaPath));
  const rank = (name) => {
    const mid = name.slice(base.length + 1, name.length - 4).toLowerCase();
    if (!mid) return 1;
    if (/^(zh|chs|chi|zho|cn|zh-cn|zh-hans|sc)$/.test(mid)) return 0;
    if (/^(en|eng|en-us)$/.test(mid)) return 2;
    return 3;
  };
  return dirEntries.filter((n) => n.startsWith(`${base}.`) && /\.(srt|vtt)$/i.test(n) && !/\.transcript\.(srt|vtt)$/i.test(n)).map((n) => ({ n, p: (0, import_node_path7.join)(dir, n) })).filter((x) => !ours.has(x.p)).sort((a, b2) => rank(a.n) - rank(b2.n) || a.n.localeCompare(b2.n)).map((x) => x.p);
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/media.ts
var import_node_child_process = require("node:child_process");
var import_node_crypto4 = require("node:crypto");
var import_node_fs6 = require("node:fs");
var import_node_path8 = require("node:path");
var JobCancelled = class extends Error {
  constructor() {
    super("cancelled");
  }
};
var JobSignal = class {
  cancelled = false;
  hooks = /* @__PURE__ */ new Set();
  onCancel(fn) {
    this.hooks.add(fn);
    return () => this.hooks.delete(fn);
  }
  cancel() {
    if (this.cancelled) return;
    this.cancelled = true;
    for (const fn of this.hooks) {
      try {
        fn();
      } catch {
      }
    }
    this.hooks.clear();
  }
  throwIfCancelled() {
    if (this.cancelled) throw new JobCancelled();
  }
};
function runProcess(bin, args, opts) {
  return new Promise((resolve5, reject) => {
    if (opts.signal?.cancelled) {
      reject(new JobCancelled());
      return;
    }
    const child = (0, import_node_child_process.spawn)(bin, args, { stdio: ["ignore", "pipe", "pipe"], windowsHide: true });
    const out = [];
    let outLen = 0;
    let err = "";
    const outCap = opts.stdoutLimit ?? 32 * 1024 * 1024;
    const errCap = opts.stderrLimit ?? 256 * 1024;
    let killedBy = null;
    const kill = (why) => {
      killedBy = why;
      try {
        child.kill("SIGKILL");
      } catch {
      }
    };
    const timer = setTimeout(() => kill("timeout"), opts.timeoutMs);
    const off = opts.signal?.onCancel(() => kill("cancel"));
    child.stdout.on("data", (b2) => {
      if (outLen >= outCap) return;
      out.push(b2);
      outLen += b2.length;
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (s2) => {
      if (err.length < errCap) err += s2;
    });
    child.once("error", (e) => {
      clearTimeout(timer);
      off?.();
      reject(e);
    });
    child.once("close", (code) => {
      clearTimeout(timer);
      off?.();
      if (killedBy === "cancel") {
        reject(new JobCancelled());
        return;
      }
      if (killedBy === "timeout") {
        reject(new Error(`timeout: ${bin.split(/[\\/]/).pop()}`));
        return;
      }
      resolve5({ code, stdout: Buffer.concat(out), stderr: err });
    });
  });
}
async function probeMedia(ffmpeg, file, signal) {
  const r = await runProcess(ffmpeg, ["-hide_banner", "-nostdin", "-i", file], { timeoutMs: 6e4, signal });
  return parseFfmpegInfo(r.stderr);
}
async function extractSubtitleTrack(ffmpeg, file, streamIndex, signal) {
  const r = await runProcess(ffmpeg, ["-v", "error", "-nostdin", "-i", file, "-map", `0:${streamIndex}`, "-f", "srt", "pipe:1"], { timeoutMs: 18e4, signal, stdoutLimit: 16 * 1024 * 1024 });
  if (r.code !== 0 && !r.stdout.length) return [];
  return parseSubtitle(r.stdout.toString("utf8"));
}
async function extractAudioWav(ffmpeg, file, out, signal) {
  const r = await runProcess(ffmpeg, ["-v", "error", "-nostdin", "-y", "-i", file, "-vn", "-sn", "-dn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", "-f", "wav", out], { timeoutMs: 20 * 6e4, signal });
  if (r.code !== 0 || !(0, import_node_fs6.existsSync)(out)) throw new Error(r.stderr.trim().split("\n").slice(-2).join(" ").slice(0, 300) || `ffmpeg exit ${r.code}`);
}
async function sampleFrames(ffmpeg, file, dir, step, maxFrames, signal) {
  (0, import_node_fs6.mkdirSync)(dir, { recursive: true });
  const fps = (1 / Math.max(0.2, step)).toFixed(4);
  const r = await runProcess(ffmpeg, [
    "-v",
    "error",
    "-nostdin",
    "-y",
    "-i",
    file,
    "-an",
    "-sn",
    "-vf",
    `fps=${fps},scale=w=1280:h=1280:force_original_aspect_ratio=decrease`,
    "-frames:v",
    String(maxFrames),
    "-q:v",
    "3",
    (0, import_node_path8.join)(dir, "f_%04d.jpg")
  ], { timeoutMs: 20 * 6e4, signal });
  const names = (0, import_node_fs6.readdirSync)(dir).filter((n) => /^f_\d+\.jpg$/.test(n)).sort();
  if (!names.length && r.code !== 0) throw new Error(r.stderr.trim().split("\n").slice(-2).join(" ").slice(0, 300) || `ffmpeg exit ${r.code}`);
  return names.map((n, i) => ({ path: (0, import_node_path8.join)(dir, n), t: Math.round(i * step * 1e3) / 1e3 }));
}
async function ffmpegVersion(ffmpeg) {
  const r = await runProcess(ffmpeg, ["-hide_banner", "-version"], { timeoutMs: 15e3, stdoutLimit: 64 * 1024 });
  return r.stdout.toString("utf8").split("\n")[0].trim().slice(0, 120);
}
function sha256File(file, signal) {
  return new Promise((resolve5, reject) => {
    const hash = (0, import_node_crypto4.createHash)("sha256");
    const s2 = (0, import_node_fs6.createReadStream)(file, { highWaterMark: 1024 * 1024 });
    const off = signal?.onCancel(() => s2.destroy(new JobCancelled()));
    s2.on("data", (b2) => hash.update(b2));
    s2.once("error", (e) => {
      off?.();
      reject(e);
    });
    s2.once("end", () => {
      off?.();
      resolve5(hash.digest("hex"));
    });
  });
}
function readWavHeader(file) {
  const fd = (0, import_node_fs6.openSync)(file, "r");
  try {
    const buf = Buffer.alloc(64 * 1024);
    const n = (0, import_node_fs6.readSync)(fd, buf, 0, buf.length, 0);
    return parseWavHeader(buf.subarray(0, n), (0, import_node_fs6.statSync)(file).size);
  } finally {
    (0, import_node_fs6.closeSync)(fd);
  }
}
function wavEnergyFrames(file, h) {
  const fe = new FrameEnergy(h.sampleRate);
  const fd = (0, import_node_fs6.openSync)(file, "r");
  try {
    const block = Buffer.alloc(1024 * 1024);
    let pos = h.dataOffset;
    const end = h.dataOffset + h.dataLength;
    while (pos < end) {
      const want = Math.min(block.length, end - pos);
      const n = (0, import_node_fs6.readSync)(fd, block, 0, want - want % 2, pos);
      if (n <= 0) break;
      fe.push(new Int16Array(block.buffer, block.byteOffset, Math.floor(n / 2)));
      pos += n;
    }
  } finally {
    (0, import_node_fs6.closeSync)(fd);
  }
  return fe.finish();
}
function readWavSlice(file, h, start, end) {
  const { offset, length } = pcmRange(h, start, end);
  const pcm = Buffer.alloc(length);
  const fd = (0, import_node_fs6.openSync)(file, "r");
  try {
    let got = 0;
    while (got < length) {
      const n = (0, import_node_fs6.readSync)(fd, pcm, got, length - got, offset + got);
      if (n <= 0) break;
      got += n;
    }
    return wavFromPcm(pcm.subarray(0, got), h.sampleRate, h.channels);
  } finally {
    (0, import_node_fs6.closeSync)(fd);
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/pipeline.ts
var import_node_fs7 = require("node:fs");
var import_node_os = require("node:os");
var import_node_path9 = require("node:path");
var import_i18n11 = require("npm:@totalclaw/i18n");
function methodOrder(kind, mode) {
  if (kind === "text") return ["text"];
  if (kind === "image") return ["ocr"];
  if (kind === "audio") return mode === "auto" ? ["subtitle", "asr"] : mode === "ocr" ? [] : [mode];
  return mode === "auto" ? ["subtitle", "asr", "ocr"] : [mode];
}
function enoughText(segs) {
  return compactText(segs.map((s2) => s2.text).join("")).length >= 4;
}
function textSegments(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split(/\n+/).map((s2) => s2.trim()).filter(Boolean).slice(0, 2e3).map((t) => ({ start: 0, end: 0, text: t.slice(0, 2e3) }));
}
var MAX_SUB_FILE = 5 * 1024 * 1024;
var MAX_FRAMES = 120;
var OCR_BATCH = 12;
async function extractItem(item, settings, deps) {
  const notes = [];
  const { signal, report, engines } = deps;
  const order = methodOrder(item.kind, item.mode);
  if (!order.length) throw new CreatorHubError("BAD_MODE", (0, import_i18n11.t)("\u97F3\u9891\u6CA1\u6709\u753B\u9762\uFF0C\u4E0D\u80FD\u7528\u753B\u9762\u8BC6\u522B\uFF1B\u8BF7\u6362\u6210\u300C\u81EA\u52A8\u300D\u6216\u300C\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u300D"));
  if (item.kind === "text") {
    const segments = textSegments(item.textInput || item.title);
    if (!segments.length) throw new CreatorHubError("NO_TEXT", (0, import_i18n11.t)("\u8FD9\u6761\u7D20\u6750\u6CA1\u6709\u6587\u5B57"));
    return { method: "text", raw: { segments, timed: false }, notes };
  }
  if (item.kind === "image") {
    const images = (item.images?.length ? item.images : [item.mediaPath || ""]).filter(Boolean);
    if (!engines.ocrAvailable()) throw new CreatorHubError("NO_OCR", (0, import_i18n11.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B\u76EE\u524D\u53EA\u5728 macOS \u4E0A\u53EF\u7528\uFF08\u7528\u7CFB\u7EDF\u81EA\u5E26\u7684\u6587\u5B57\u8BC6\u522B\uFF09\uFF1B\u8FD9\u53F0\u7535\u8111\u4E0A\u56FE\u7247\u63D0\u4E0D\u4E86\u6587\u5B57"));
    const segments = [];
    for (let i = 0; i < images.length; i += OCR_BATCH) {
      signal.throwIfCancelled();
      report((0, import_i18n11.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B {a}/{b}", { a: Math.min(images.length, i + OCR_BATCH), b: images.length }), i / images.length);
      const batch = images.slice(i, i + OCR_BATCH);
      const map = await engines.ocrImages(batch);
      for (const p of batch) {
        const t = (map.get(p) || "").split(/\r?\n/).map((l) => l.trim()).filter(Boolean).join(" ");
        if (t) segments.push({ start: 0, end: 0, text: t });
      }
    }
    if (!enoughText(segments)) throw new CreatorHubError("NO_TEXT", (0, import_i18n11.t)("\u56FE\u7247\u4E0A\u6CA1\u6709\u8BC6\u522B\u5230\u6587\u5B57"));
    return { method: "ocr", raw: { segments, timed: false }, notes };
  }
  const file = item.mediaPath || "";
  const tools = await engines.tools();
  if (!tools.ffmpeg) throw new CreatorHubError("NO_FFMPEG", (0, import_i18n11.t)("\u627E\u4E0D\u5230 ffmpeg\uFF08\u672C\u673A\u5904\u7406\u97F3\u89C6\u9891\u8981\u7528\uFF09\uFF1A\u8BF7\u91CD\u65B0\u5B89\u88C5\u5E94\u7528\uFF0C\u6216\u5728\u7535\u8111\u4E0A\u88C5\u597D ffmpeg \u540E\u91CD\u542F"));
  signal.throwIfCancelled();
  report((0, import_i18n11.t)("\u8BFB\u53D6\u5A92\u4F53\u4FE1\u606F"), 0.02);
  const info = await probeMedia(tools.ffmpeg, file, signal);
  if (!info.streams.length) throw new CreatorHubError("BAD_MEDIA", (0, import_i18n11.t)("\u8BFB\u4E0D\u51FA\u8FD9\u4E2A\u6587\u4EF6\u91CC\u7684\u97F3\u89C6\u9891\uFF0C\u6587\u4EF6\u53EF\u80FD\u635F\u574F\u6216\u683C\u5F0F\u4E0D\u652F\u6301"));
  const duration = info.durationSec;
  for (const step of order) {
    signal.throwIfCancelled();
    if (step === "subtitle") {
      const r = await trySubtitles(tools.ffmpeg, file, info, deps);
      if (r) return { method: "subtitle", raw: { ...r, durationSec: duration || void 0 }, notes };
      notes.push((0, import_i18n11.t)("\u6CA1\u6709\u5185\u5C01\u5B57\u5E55\uFF0C\u4E5F\u6CA1\u6709\u540C\u540D\u5B57\u5E55\u6587\u4EF6"));
      continue;
    }
    if (step === "asr") {
      if (!hasAudio(info)) {
        notes.push((0, import_i18n11.t)("\u6587\u4EF6\u91CC\u6CA1\u6709\u97F3\u8F68"));
        continue;
      }
      const status = await engines.status(settings.model);
      if (!status.asrRuntime) {
        notes.push((0, import_i18n11.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u8FD0\u884C\u65F6\u4E0D\u53EF\u7528"));
        continue;
      }
      if (!status.model) {
        notes.push((0, import_i18n11.t)("\u8FD8\u6CA1\u6709\u53EF\u7528\u7684\u672C\u673A\u8BED\u97F3\u6A21\u578B"));
        continue;
      }
      const r = await runAsr(tools.ffmpeg, file, settings, deps);
      if (enoughText(r.segments)) return { method: "asr", raw: { ...r, durationSec: duration || r.durationSec }, notes: [...notes, ...r.notes] };
      notes.push(...r.notes, (0, import_i18n11.t)("\u6CA1\u6709\u542C\u5230\u4EBA\u58F0\uFF08\u53EF\u80FD\u662F\u7EAF\u97F3\u4E50\u6216\u7A7A\u955C\uFF09"));
      continue;
    }
    if (step === "ocr") {
      if (!hasRealVideo(info)) {
        notes.push((0, import_i18n11.t)("\u6CA1\u6709\u753B\u9762\u53EF\u8BC6\u522B"));
        continue;
      }
      if (!engines.ocrAvailable()) {
        notes.push((0, import_i18n11.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B\u76EE\u524D\u53EA\u5728 macOS \u4E0A\u53EF\u7528"));
        continue;
      }
      const segs = await runVideoOcr(tools.ffmpeg, file, duration, deps);
      if (enoughText(segs)) return { method: "ocr", raw: { segments: segs, timed: true, durationSec: duration || void 0 }, notes };
      notes.push((0, import_i18n11.t)("\u753B\u9762\u4E0A\u6CA1\u6709\u8BC6\u522B\u5230\u6587\u5B57"));
    }
  }
  throw new CreatorHubError("NO_TEXT", (0, import_i18n11.t)("\u6CA1\u6709\u63D0\u5230\u6587\u5B57\uFF1A{p0}", { p0: [...new Set(notes)].join("\uFF1B") || (0, import_i18n11.t)("\u539F\u56E0\u4E0D\u660E") }));
}
async function trySubtitles(ffmpeg, file, info, deps) {
  const track = pickSubtitleStream(info.streams);
  if (track) {
    deps.report((0, import_i18n11.t)("\u8BFB\u53D6\u5185\u5C01\u5B57\u5E55"), 0.05);
    try {
      const segs = await extractSubtitleTrack(ffmpeg, file, track.index, deps.signal);
      if (enoughText(segs)) return { segments: segs, timed: true, subtitleSource: (0, import_i18n11.t)("\u5185\u5C01\u5B57\u5E55\u8F68 #{n}{p0}", { n: track.index, p0: track.lang ? ` (${track.lang})` : "" }) };
    } catch (e) {
      if (e?.message === "cancelled") throw e;
    }
  }
  let entries = [];
  try {
    entries = (0, import_node_fs7.readdirSync)((0, import_node_path9.dirname)(file));
  } catch {
    entries = [];
  }
  for (const cand of sidecarSubtitleCandidates(file, entries, deps.ours)) {
    try {
      if ((0, import_node_fs7.statSync)(cand).size > MAX_SUB_FILE) continue;
      const segs = parseSubtitle((0, import_node_fs7.readFileSync)(cand, "utf8"));
      if (enoughText(segs)) {
        deps.report((0, import_i18n11.t)("\u8BFB\u53D6\u540C\u540D\u5B57\u5E55\u6587\u4EF6"), 0.05);
        return { segments: segs, timed: true, subtitleSource: cand };
      }
    } catch {
    }
  }
  return null;
}
async function runAsr(ffmpeg, file, settings, deps) {
  const { signal, report, engines } = deps;
  const dir = (0, import_node_fs7.mkdtempSync)((0, import_node_path9.join)((0, import_node_os.tmpdir)(), "ch-tr-"));
  const notes = [];
  try {
    report((0, import_i18n11.t)("\u63D0\u53D6\u97F3\u8F68"), 0.05);
    const wav = (0, import_node_path9.join)(dir, "audio.wav");
    await extractAudioWav(ffmpeg, file, wav, signal);
    signal.throwIfCancelled();
    const h = readWavHeader(wav);
    if (!h || h.bitsPerSample !== 16) throw new CreatorHubError("BAD_MEDIA", (0, import_i18n11.t)("\u97F3\u8F68\u8F6C\u6362\u5931\u8D25"));
    const durationSec = h.dataLength / (h.sampleRate * h.channels * 2);
    report((0, import_i18n11.t)("\u6309\u505C\u987F\u5207\u5206"), 0.08);
    const chunks = planChunks(durationSec, silencesFromFrames(wavEnergyFrames(wav, h)));
    const segments = [];
    let model;
    let downgradedFrom;
    let language;
    let uncertain = false;
    let failures = 0;
    for (let i = 0; i < chunks.length; i += 1) {
      signal.throwIfCancelled();
      const c = chunks[i];
      report((0, import_i18n11.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199 {a}/{b}", { a: i + 1, b: chunks.length }), 0.1 + 0.85 * i / Math.max(1, chunks.length));
      const r = await engines.transcribe(readWavSlice(wav, h, c.start, c.end), {
        model: settings.model,
        language: settings.language,
        // 第一段要等模型加载（large-v3 冷启动十几秒）
        timeoutMs: i === 0 ? 18e4 : 12e4
      });
      if (!r.ok) {
        if (r.unavailable) throw new CreatorHubError("ASR_UNAVAILABLE", (0, import_i18n11.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u4E0D\u53EF\u7528\uFF1A{p0}", { p0: r.error || "" }));
        failures += 1;
        if (failures >= 3) throw new CreatorHubError("ASR_FAILED", (0, import_i18n11.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u8FDE\u7EED\u51FA\u9519\uFF1A{p0}", { p0: r.error || "" }));
        continue;
      }
      failures = 0;
      model = r.model || model;
      downgradedFrom = r.downgradedFrom || downgradedFrom;
      language = r.language || language;
      if (r.uncertain) uncertain = true;
      segments.push(...splitSentences(r.text || "", c.start, c.end));
    }
    if (downgradedFrom && model) notes.push((0, import_i18n11.t)("{p0} \u6A21\u578B\u8FD8\u6CA1\u4E0B\u8F7D\uFF0C\u8FD9\u6B21\u7528\u7684\u662F {p1}\uFF08\u51C6\u786E\u5EA6\u4F4E\u4E00\u4E9B\uFF09", { p0: downgradedFrom, p1: model }));
    return { segments: tidySegments(segments), timed: true, durationSec, model, downgradedFrom, language, ...uncertain ? { uncertain } : {}, notes };
  } finally {
    (0, import_node_fs7.rmSync)(dir, { recursive: true, force: true });
  }
}
async function runVideoOcr(ffmpeg, file, duration, deps) {
  const { signal, report, engines } = deps;
  const dir = (0, import_node_fs7.mkdtempSync)((0, import_node_path9.join)((0, import_node_os.tmpdir)(), "ch-ocr-"));
  try {
    const step = ocrStep(duration);
    report((0, import_i18n11.t)("\u62BD\u53D6\u5173\u952E\u5E27"), 0.1);
    const frames = await sampleFrames(ffmpeg, file, dir, step, MAX_FRAMES, signal);
    const texts = [];
    for (let i = 0; i < frames.length; i += OCR_BATCH) {
      signal.throwIfCancelled();
      report((0, import_i18n11.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B {a}/{b}", { a: Math.min(frames.length, i + OCR_BATCH), b: frames.length }), 0.15 + 0.8 * i / Math.max(1, frames.length));
      const batch = frames.slice(i, i + OCR_BATCH);
      const map = await engines.ocrImages(batch.map((f) => f.path));
      for (const f of batch) texts.push({ t: f.t, text: map.get(f.path) || "" });
    }
    return mergeOcrFrames(texts, step);
  } finally {
    (0, import_node_fs7.rmSync)(dir, { recursive: true, force: true });
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/setupTest.ts
var import_node_fs8 = require("node:fs");
var import_node_os2 = require("node:os");
var import_node_path10 = require("node:path");
var import_i18n12 = require("npm:@totalclaw/i18n");
function errText(e) {
  return String(e?.message || e || "").slice(0, 200);
}
async function runSetupTest(engines, settings) {
  const dir = (0, import_node_fs8.mkdtempSync)((0, import_node_path10.join)((0, import_node_os2.tmpdir)(), "ch-trtest-"));
  try {
    const tools = await engines.tools();
    const tone = (0, import_node_path10.join)(dir, "tone.wav");
    (0, import_node_fs8.writeFileSync)(tone, toneWav(1.5));
    let ffmpeg;
    if (!tools.ffmpeg) {
      ffmpeg = { ok: false, detail: (0, import_i18n12.t)("\u627E\u4E0D\u5230 ffmpeg\uFF1A\u5B57\u5E55\u76F4\u8BFB\u3001\u8BED\u97F3\u8F6C\u5199\u3001\u5173\u952E\u5E27\u8BC6\u522B\u90FD\u8981\u7528\u5B83\u3002\u8BF7\u91CD\u65B0\u5B89\u88C5\u5E94\u7528\uFF0C\u6216\u5728\u7535\u8111\u4E0A\u88C5\u597D ffmpeg \u540E\u91CD\u542F") };
    } else {
      const t0 = Date.now();
      try {
        await extractAudioWav(tools.ffmpeg, tone, (0, import_node_path10.join)(dir, "tone16.wav"));
        const h = readWavHeader((0, import_node_path10.join)(dir, "tone16.wav"));
        const ver = await ffmpegVersion(tools.ffmpeg).catch(() => "");
        ffmpeg = h && h.sampleRate === 16e3 ? { ok: true, detail: (0, import_i18n12.t)("\u6B63\u5E38\uFF1A{p0}", { p0: ver || tools.ffmpeg }), ms: Date.now() - t0 } : { ok: false, detail: (0, import_i18n12.t)("ffmpeg \u8F6C\u6362\u6D4B\u8BD5\u97F3\u5931\u8D25") };
      } catch (e) {
        ffmpeg = { ok: false, detail: (0, import_i18n12.t)("ffmpeg \u8F6C\u6362\u6D4B\u8BD5\u97F3\u5931\u8D25\uFF1A{p0}", { p0: errText(e) }) };
      }
    }
    let asr;
    const status = await engines.status(settings.model);
    if (!status.asrRuntime) {
      asr = { ok: false, detail: (0, import_i18n12.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u8FD0\u884C\u65F6\u4E0D\u53EF\u7528\uFF08Python + faster-whisper\uFF09\uFF1A\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 AI \u6A21\u578B \u2192 \u8BED\u97F3\u8BC6\u522B\u300D\u91CC\u68C0\u67E5\uFF0C\u6216\u91CD\u65B0\u5B89\u88C5\u5E94\u7528") };
    } else if (!status.model) {
      asr = { ok: false, detail: (0, import_i18n12.t)("\u8FD8\u6CA1\u6709\u53EF\u7528\u7684\u672C\u673A\u8BED\u97F3\u6A21\u578B\uFF1A\u8BF7\u5230\u300C\u8BBE\u7F6E \u2192 AI \u6A21\u578B \u2192 \u8BED\u97F3\u8BC6\u522B\u300D\u4E0B\u8F7D\uFF08\u63A8\u8350 large-v3\uFF0C\u6700\u5C11 base\uFF09") };
    } else {
      const zh = (0, import_i18n12.getLocale)() === "zh-CN";
      const phrase = zh ? "\u4F60\u597D\uFF0C\u8FD9\u662F\u6587\u6848\u63D0\u53D6\u7684\u6D4B\u8BD5\u8BED\u97F3\u3002" : "Hello, this is a transcript test.";
      const speech = await engines.tts(phrase, zh ? "zh-CN" : "en-US");
      const src = (0, import_node_path10.join)(dir, "speech.wav");
      (0, import_node_fs8.writeFileSync)(src, speech || toneWav(1.5));
      const t0 = Date.now();
      try {
        let wav;
        if (tools.ffmpeg) {
          const out = (0, import_node_path10.join)(dir, "speech16.wav");
          await extractAudioWav(tools.ffmpeg, src, out);
          const h = readWavHeader(out);
          if (!h) throw new Error("wav");
          wav = readWavSlice(out, h, 0, h.dataLength / (h.sampleRate * h.channels * 2));
        } else {
          wav = speech || toneWav(1.5);
        }
        const r = await engines.transcribe(wav, { model: settings.model, language: "", timeoutMs: 18e4 });
        const model = r.model || status.model;
        if (!r.ok) asr = { ok: false, detail: (0, import_i18n12.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u5931\u8D25\uFF1A{p0}", { p0: r.error || "" }) };
        else if (!speech) asr = { ok: true, detail: (0, import_i18n12.t)("\u94FE\u8DEF\u80FD\u8DD1\u901A\uFF08\u6A21\u578B {p0}\uFF09\uFF1B\u8FD9\u53F0\u7535\u8111\u6CA1\u6709\u7CFB\u7EDF\u6717\u8BFB\uFF0C\u6D4B\u8BD5\u7528\u7684\u662F\u4E00\u6BB5\u6D4B\u8BD5\u97F3\uFF0C\u6240\u4EE5\u6CA1\u6709\u6587\u5B57", { p0: model }), ms: Date.now() - t0 };
        else if (r.text?.trim()) asr = { ok: true, text: r.text.trim(), detail: (0, import_i18n12.t)("\u8BC6\u522B\u51FA\uFF1A\u300C{p0}\u300D\uFF08\u6A21\u578B {p1}\uFF09", { p0: r.text.trim().slice(0, 60), p1: model }), ms: Date.now() - t0 };
        else asr = { ok: false, detail: (0, import_i18n12.t)("\u94FE\u8DEF\u80FD\u8DD1\u901A\uFF0C\u4F46\u6D4B\u8BD5\u8BED\u97F3\u6CA1\u8BC6\u522B\u51FA\u6587\u5B57\uFF08\u6A21\u578B {p0}\uFF09", { p0: model }) };
      } catch (e) {
        asr = { ok: false, detail: (0, import_i18n12.t)("\u672C\u673A\u8BED\u97F3\u8F6C\u5199\u5931\u8D25\uFF1A{p0}", { p0: errText(e) }) };
      }
    }
    let ocr;
    if (!engines.ocrAvailable()) {
      ocr = { ok: false, detail: (0, import_i18n12.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B\u76EE\u524D\u53EA\u5728 macOS \u4E0A\u53EF\u7528\uFF08\u7CFB\u7EDF\u81EA\u5E26\u7684\u6587\u5B57\u8BC6\u522B\uFF09\uFF1B\u8FD9\u53F0\u7535\u8111\u4E0A\u89C6\u9891\u53EA\u80FD\u9760\u5B57\u5E55\u548C\u8BED\u97F3\u63D0\u6587\u6848\uFF0C\u56FE\u7247\u63D0\u4E0D\u4E86") };
    } else {
      const png = await engines.testImage(["TotalClaw OCR 2026", "\u6587\u6848\u63D0\u53D6 \u6D4B\u8BD5"]);
      if (!png) {
        ocr = { ok: false, detail: (0, import_i18n12.t)("\u751F\u6210\u6D4B\u8BD5\u56FE\u5931\u8D25") };
      } else {
        const t0 = Date.now();
        try {
          let img = (0, import_node_path10.join)(dir, "test.png");
          (0, import_node_fs8.writeFileSync)(img, png);
          if (tools.ffmpeg) {
            const jpg = (0, import_node_path10.join)(dir, "frame.jpg");
            const r = await runProcess(tools.ffmpeg, ["-v", "error", "-nostdin", "-y", "-i", img, "-frames:v", "1", "-q:v", "3", jpg], { timeoutMs: 6e4 });
            if (r.code === 0) img = jpg;
          }
          const text = ((await engines.ocrImages([img])).get(img) || "").replace(/\s+/g, " ").trim();
          ocr = /2026|totalclaw/i.test(text) ? { ok: true, text, detail: (0, import_i18n12.t)("\u8BC6\u522B\u51FA\uFF1A\u300C{p0}\u300D", { p0: text.slice(0, 60) }), ms: Date.now() - t0 } : { ok: false, text, detail: text ? (0, import_i18n12.t)("\u8BC6\u522B\u7ED3\u679C\u4E0D\u5BF9\uFF1A\u300C{p0}\u300D", { p0: text.slice(0, 60) }) : (0, import_i18n12.t)("\u6D4B\u8BD5\u56FE\u6CA1\u6709\u8BC6\u522B\u51FA\u6587\u5B57") };
        } catch (e) {
          ocr = { ok: false, detail: (0, import_i18n12.t)("\u672C\u673A\u753B\u9762\u8BC6\u522B\u5931\u8D25\uFF1A{p0}", { p0: errText(e) }) };
        }
      }
    }
    return { ffmpeg, asr, ocr, at: Date.now() };
  } finally {
    (0, import_node_fs8.rmSync)(dir, { recursive: true, force: true });
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/store.ts
var INDEX_FILE = "creator-hub/transcripts.json";
var MAX_ITEMS = 500;
var MAX_SEGMENTS = 3e3;
var MAX_ANALYSES = 12;
var MAX_PRESETS = 20;
var MAX_POLISHED = 6e4;
var STATUSES = ["queued", "running", "done", "failed"];
var METHODS = ["subtitle", "asr", "ocr", "text"];
var KINDS = ["video", "audio", "image", "text"];
var SOURCES = ["local", "library", "download", "work", "paste"];
var MODES = ["auto", "subtitle", "asr", "ocr"];
var MODEL_CHOICES = ["auto", "large-v3", "medium", "small", "base", "tiny"];
var LANG_CHOICES = ["", "zh", "en", "ja", "ko", "ar", "vi", "ms", "es", "fr", "de", "ru", "pt", "id", "th"];
var DEFAULT_SETTINGS = {
  mode: "auto",
  model: "auto",
  language: "",
  autoPolish: true,
  sidecar: true,
  sidecarLocal: false
};
function str2(v, max) {
  return typeof v === "string" ? v.slice(0, max) : "";
}
function num(v) {
  const n = Number(v);
  return Number.isFinite(n) ? n : 0;
}
function oneOf(v, list, fallback) {
  return list.includes(v) ? v : fallback;
}
function sanitizeSegments(v) {
  if (!Array.isArray(v)) return [];
  const out = [];
  for (const s2 of v.slice(0, MAX_SEGMENTS)) {
    if (!s2 || typeof s2 !== "object") continue;
    const text = str2(s2.text, 2e3).trim();
    if (!text) continue;
    const start = Math.max(0, num(s2.start));
    out.push({ start, end: Math.max(start, num(s2.end)), text });
  }
  return out;
}
function sanitizeAnalysis(v) {
  if (!v || typeof v !== "object") return null;
  const a = v;
  const text = str2(a.text, 4e4);
  const template = str2(a.template, 60);
  if (!template || !text) return null;
  return {
    id: str2(a.id, 40) || `${template}-${num(a.at)}`,
    template,
    name: str2(a.name, 80) || template,
    text,
    ...a.data !== void 0 ? { data: a.data } : {},
    at: num(a.at),
    ...typeof a.extra === "string" && a.extra ? { extra: a.extra.slice(0, 1e3) } : {},
    ...Array.isArray(a.warnings) ? { warnings: a.warnings.filter((w) => typeof w === "string").slice(0, 10) } : {}
  };
}
function sanitizeItem(v) {
  if (!v || typeof v !== "object") return null;
  const r = v;
  const id = str2(r.id, 40);
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id)) return null;
  const raw = r.raw && typeof r.raw === "object" ? r.raw : null;
  const item = {
    id,
    title: str2(r.title, 300),
    createdAt: num(r.createdAt),
    updatedAt: num(r.updatedAt),
    status: oneOf(r.status, STATUSES, "failed"),
    kind: oneOf(r.kind, KINDS, "video"),
    source: oneOf(r.source, SOURCES, "local"),
    mode: oneOf(r.mode, MODES, "auto")
  };
  if (typeof r.itemId === "string" && r.itemId) item.itemId = r.itemId.slice(0, 200);
  if (typeof r.mediaPath === "string" && r.mediaPath) item.mediaPath = r.mediaPath.slice(0, 2e3);
  if (Array.isArray(r.images)) item.images = r.images.filter((x) => typeof x === "string").slice(0, 60);
  if (isCreatorPlatformId(r.platform)) item.platform = r.platform;
  if (typeof r.sha256 === "string" && /^[a-f0-9]{64}$/.test(r.sha256)) item.sha256 = r.sha256;
  if (typeof r.stage === "string") item.stage = r.stage.slice(0, 200);
  if (typeof r.error === "string") item.error = r.error.slice(0, 500);
  if (METHODS.includes(r.method)) item.method = r.method;
  if (typeof r.template === "string" && r.template) item.template = r.template.slice(0, 60);
  if (typeof r.textInput === "string") item.textInput = r.textInput.slice(0, 2e4);
  if (typeof r.workId === "string") item.workId = r.workId.slice(0, 80);
  if (typeof r.metric === "string") item.metric = r.metric.slice(0, 80);
  if (raw) {
    item.raw = {
      segments: sanitizeSegments(raw.segments),
      timed: raw.timed === true || raw.timed === void 0 && sanitizeSegments(raw.segments).some((s2) => s2.end > 0),
      ...typeof raw.language === "string" ? { language: raw.language.slice(0, 20) } : {},
      ...typeof raw.model === "string" ? { model: raw.model.slice(0, 40) } : {},
      ...typeof raw.downgradedFrom === "string" ? { downgradedFrom: raw.downgradedFrom.slice(0, 40) } : {},
      ...num(raw.durationSec) > 0 ? { durationSec: num(raw.durationSec) } : {},
      ...typeof raw.subtitleSource === "string" ? { subtitleSource: raw.subtitleSource.slice(0, 2e3) } : {},
      ...typeof raw.reusedFrom === "string" ? { reusedFrom: raw.reusedFrom.slice(0, 40) } : {},
      ...raw.uncertain === true ? { uncertain: true } : {}
    };
  }
  if (typeof r.polished === "string") item.polished = r.polished.slice(0, MAX_POLISHED);
  if (r.polishedBy === "ai" || r.polishedBy === "user" || r.polishedBy === "raw") item.polishedBy = r.polishedBy;
  if (Array.isArray(r.analyses)) item.analyses = r.analyses.map(sanitizeAnalysis).filter((a) => !!a).slice(0, MAX_ANALYSES);
  if (Array.isArray(r.sidecars)) item.sidecars = r.sidecars.filter((x) => typeof x === "string").slice(0, 10);
  if (Array.isArray(r.notes)) item.notes = r.notes.filter((x) => typeof x === "string").slice(0, 10);
  if (r.cancelled === true) item.cancelled = true;
  return item;
}
function sanitizeSettings(v, base = DEFAULT_SETTINGS) {
  const r = v && typeof v === "object" ? v : {};
  return {
    mode: oneOf(r.mode, MODES, base.mode),
    model: oneOf(r.model, MODEL_CHOICES, base.model),
    language: oneOf(r.language, LANG_CHOICES, base.language),
    autoPolish: typeof r.autoPolish === "boolean" ? r.autoPolish : base.autoPolish,
    sidecar: typeof r.sidecar === "boolean" ? r.sidecar : base.sidecar,
    sidecarLocal: typeof r.sidecarLocal === "boolean" ? r.sidecarLocal : base.sidecarLocal
  };
}
function sanitizePreset(v) {
  if (!v || typeof v !== "object") return null;
  const r = v;
  const id = str2(r.id, 40);
  const name = str2(r.name, 40).trim();
  const instruction = str2(r.instruction, 2e3).trim();
  if (!/^[A-Za-z0-9_-]{4,40}$/.test(id) || !name || !instruction) return null;
  return { id, name, instruction, createdAt: num(r.createdAt) };
}
function loadIndex(raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const items = (Array.isArray(r.items) ? r.items : []).map(sanitizeItem).filter((x) => !!x);
  const seen = /* @__PURE__ */ new Set();
  return {
    version: 1,
    items: items.filter((x) => seen.has(x.id) ? false : (seen.add(x.id), true)).slice(-MAX_ITEMS),
    settings: sanitizeSettings(r.settings),
    presets: (Array.isArray(r.presets) ? r.presets : []).map(sanitizePreset).filter((x) => !!x).slice(0, MAX_PRESETS)
  };
}
function capItems(items) {
  if (items.length <= MAX_ITEMS) return items;
  const drop = new Set(
    items.filter((x) => x.status === "done" || x.status === "failed").sort((a, b2) => a.updatedAt - b2.updatedAt).slice(0, items.length - MAX_ITEMS).map((x) => x.id)
  );
  return items.filter((x) => !drop.has(x.id));
}
function summarize(it) {
  const segs = it.raw?.segments || [];
  const body = (it.polished || "").trim() || segs.map((s2) => s2.text).join("");
  return {
    id: it.id,
    title: it.title,
    ...it.itemId ? { itemId: it.itemId } : {},
    ...it.mediaPath ? { mediaPath: it.mediaPath } : {},
    ...it.platform ? { platform: it.platform } : {},
    status: it.status,
    ...it.stage ? { stage: it.stage } : {},
    ...it.progress !== void 0 ? { progress: it.progress } : {},
    ...it.error ? { error: it.error } : {},
    ...it.method ? { method: it.method } : {},
    kind: it.kind,
    source: it.source,
    createdAt: it.createdAt,
    updatedAt: it.updatedAt,
    chars: body.replace(/\s+/g, "").length,
    segments: segs.length,
    ...it.raw?.durationSec ? { durationSec: it.raw.durationSec } : {},
    analyses: it.analyses?.length || 0,
    ...it.cancelled ? { cancelled: true } : {},
    ...it.raw?.reusedFrom ? { reused: true } : {}
  };
}
function findReusable(items, sha, self) {
  if (!sha) return void 0;
  return items.filter((x) => x.id !== self.id && x.sha256 === sha && x.status === "done" && (x.raw?.segments.length || 0) > 0).filter((x) => self.mode === "auto" || x.method === self.mode).sort((a, b2) => b2.updatedAt - a.updatedAt)[0];
}
function requeueInterrupted(items, now, stage) {
  let n = 0;
  for (const it of items) {
    if (it.status !== "running") continue;
    it.status = "queued";
    it.stage = stage;
    it.progress = void 0;
    it.updatedAt = now;
    n += 1;
  }
  return n;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/types.ts
var BUILTIN_TEMPLATES = ["polish", "viral", "shots", "rewrite"];

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/transcripts/index.ts
var VIDEO_EXT2 = /* @__PURE__ */ new Set(["mp4", "mov", "m4v", "webm", "mkv", "avi", "flv", "3gp"]);
var AUDIO_EXT = /* @__PURE__ */ new Set(["mp3", "m4a", "wav", "aac", "flac", "ogg", "opus"]);
var IMAGE_EXT2 = /* @__PURE__ */ new Set(["jpg", "jpeg", "png", "webp"]);
var PICK_EXTENSIONS = [...VIDEO_EXT2, ...AUDIO_EXT, ...IMAGE_EXT2];
var MAX_MEDIA_BYTES = 4 * 1024 ** 3;
var MAX_BATCH = 50;
var MAX_QUEUED = 200;
function kindOfPath(p) {
  const ext = (0, import_node_path11.extname)(p).slice(1).toLowerCase();
  if (VIDEO_EXT2.has(ext)) return "video";
  if (AUDIO_EXT.has(ext)) return "audio";
  if (IMAGE_EXT2.has(ext)) return "image";
  return null;
}
function errMsg(e) {
  return String(e?.message || e || "").slice(0, 300);
}
function ids(v, max = 200) {
  return (Array.isArray(v) ? v : typeof v === "string" ? [v] : []).map((x) => String(x || "")).filter((x) => /^[A-Za-z0-9_-]{4,40}$/.test(x)).slice(0, max);
}
function clone(v) {
  return JSON.parse(JSON.stringify(v));
}
function register2(core, h, env) {
  const engines = hostEngines(env.isE2E);
  const idx2 = loadIndex(core.io.read(INDEX_FILE, {}));
  const picked = /* @__PURE__ */ new Set();
  let current = null;
  const removeAfterRun = /* @__PURE__ */ new Set();
  let pumping = false;
  let saveTimer = null;
  const persist = () => {
    if (saveTimer) {
      clearTimeout(saveTimer);
      saveTimer = null;
    }
    idx2.items = capItems(idx2.items);
    core.io.write(INDEX_FILE, idx2);
  };
  const persistSoon = () => {
    if (!saveTimer) saveTimer = setTimeout(() => {
      saveTimer = null;
      persist();
    }, 3e3);
  };
  if (requeueInterrupted(idx2.items, core.now(), (0, import_i18n13.t)("\u5E94\u7528\u91CD\u542F\u540E\u7B49\u5F85\u7EE7\u7EED"))) persist();
  const find = (id) => idx2.items.find((x) => x.id === String(id || ""));
  const must = (id) => {
    const it = find(id);
    if (!it) throw new CreatorHubError("NOT_FOUND", (0, import_i18n13.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u6587\u6848\u8BB0\u5F55\uFF08\u53EF\u80FD\u5DF2\u5220\u9664\uFF09"));
    return it;
  };
  const lastEmit = /* @__PURE__ */ new Map();
  const emitProgress = (it, force = false) => {
    const now = Date.now();
    if (!force && now - (lastEmit.get(it.id) || 0) < 600) return;
    lastEmit.set(it.id, now);
    const ev = {
      id: it.id,
      status: it.status,
      ...it.stage ? { stage: it.stage } : {},
      ...it.progress !== void 0 ? { progress: it.progress } : {},
      ...it.error ? { error: it.error } : {}
    };
    env.emit("tr.progress", ev);
  };
  const downloadRoot = () => (0, import_node_path11.resolve)(core.downloadDir());
  const under = (p, root) => p === root || p.startsWith(root + import_node_path11.sep);
  const downloadRecords = () => {
    const a = core.io.read("creator-hub/activity.json", {});
    return (Array.isArray(a?.downloads) ? a.downloads : []).filter((d) => d && d.state === "done" && typeof d.path === "string" && d.path && (0, import_node_path11.isAbsolute)(d.path)).map((d) => ({
      id: String(d.id || ""),
      ...isCreatorPlatformId(d.platform) ? { platform: d.platform } : {},
      title: tidyText(String(d.title || "")).slice(0, 200),
      path: (0, import_node_path11.resolve)(d.path),
      at: Number(d.at) || 0
    }));
  };
  const allowedPath = (p) => picked.has(p) || under(p, downloadRoot()) || under(p, (0, import_node_path11.resolve)(env.dataPath("creator-hub"))) || downloadRecords().some((d) => d.path === p);
  const checkMedia = (raw, trusted) => {
    const s2 = typeof raw === "string" ? raw : "";
    if (!s2 || s2.length > 2e3 || !(0, import_node_path11.isAbsolute)(s2)) throw new CreatorHubError("BAD_PATH", (0, import_i18n13.t)("\u6587\u4EF6\u8DEF\u5F84\u4E0D\u5BF9"));
    const p = (0, import_node_path11.resolve)(s2);
    const kind = kindOfPath(p);
    if (!kind) throw new CreatorHubError("BAD_TYPE", (0, import_i18n13.t)("\u4E0D\u652F\u6301\u8FD9\u79CD\u6587\u4EF6\uFF1A{p0}\uFF08\u652F\u6301 MP4 / MOV / MP3 / M4A / WAV / JPG / PNG \u7B49\uFF09", { p0: (0, import_node_path11.basename)(p) }));
    if (!trusted && !allowedPath(p)) throw new CreatorHubError("NOT_ALLOWED", (0, import_i18n13.t)("\u8FD9\u4E2A\u6587\u4EF6\u4E0D\u662F\u5728\u672C\u9875\u9009\u7684\uFF0C\u4E5F\u4E0D\u5728\u5DE5\u4F5C\u53F0\u7684\u4E0B\u8F7D\u76EE\u5F55\u91CC\uFF1A\u8BF7\u70B9\u300C\u9009\u62E9\u672C\u5730\u6587\u4EF6\u300D\u91CD\u65B0\u9009\u4E00\u6B21"));
    let size = 0;
    try {
      const st = (0, import_node_fs9.statSync)(p);
      if (!st.isFile()) throw new Error("not file");
      size = st.size;
    } catch {
      throw new CreatorHubError("NO_FILE", (0, import_i18n13.t)("\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A{p0}", { p0: p }));
    }
    if (size <= 0) throw new CreatorHubError("NO_FILE", (0, import_i18n13.t)("\u6587\u4EF6\u662F\u7A7A\u7684\uFF1A{p0}", { p0: (0, import_node_path11.basename)(p) }));
    if (size > MAX_MEDIA_BYTES) throw new CreatorHubError("TOO_BIG", (0, import_i18n13.t)("\u6587\u4EF6\u592A\u5927\uFF08\u8D85\u8FC7 4GB\uFF09\uFF1A{p0}", { p0: (0, import_node_path11.basename)(p) }));
    return { path: p, kind, size };
  };
  const libraryItems = async () => {
    const fn = env.use("library.items");
    if (!fn) return [];
    try {
      const r = await fn();
      return Array.isArray(r) ? r.filter((x) => x && typeof x === "object") : [];
    } catch {
      return [];
    }
  };
  const libraryOwner = async (p) => {
    let other = false;
    for (const li of await libraryItems()) {
      const files = [li.localPath, ...li.images || []].filter((x) => typeof x === "string" && (0, import_node_path11.isAbsolute)(x)).map((x) => (0, import_node_path11.resolve)(x));
      if (!files.includes(p)) continue;
      if (li.source === "collect" || li.source === "monitor") other = true;
      else return "own";
    }
    return other ? "other" : null;
  };
  const libraryGet = async (id) => {
    const fn = env.use("library.get");
    if (!fn) return void 0;
    try {
      return await fn(id) || void 0;
    } catch {
      return void 0;
    }
  };
  const oursSet = () => new Set(idx2.items.flatMap((x) => x.sidecars || []).map((p) => (0, import_node_path11.resolve)(p)));
  const resolveSource = async (src) => {
    const title = tidyText(String(src.title || "")).slice(0, 200);
    if (typeof src.itemId === "string" && src.itemId) {
      const li = await libraryGet(src.itemId.slice(0, 200));
      if (!li) throw new CreatorHubError("NOT_FOUND", (0, import_i18n13.t)("\u6C47\u603B\u5E93\u91CC\u627E\u4E0D\u5230\u8FD9\u6761\u7D20\u6750\uFF08\u53EF\u80FD\u5DF2\u5220\u9664\uFF0C\u6216\u6C47\u603B\u5E93\u8FD8\u6CA1\u5C31\u7EEA\uFF09"));
      if (li.source === "collect" || li.source === "monitor") {
        throw new CreatorHubError("NOT_OWN", (0, import_i18n13.t)("\u53EA\u80FD\u63D0\u53D6\u4F60\u672C\u4EBA\u4F5C\u54C1\u6216\u672C\u673A\u6587\u4EF6\u7684\u6587\u6848\uFF1B\u8FD9\u6761\u6765\u81EA\u5173\u952E\u8BCD\u91C7\u96C6 / \u4E3B\u9875\u76D1\u63A7\uFF08\u522B\u4EBA\u7684\u4F5C\u54C1\uFF09"));
      }
      const base = {
        title: tidyText(li.title || "").slice(0, 200) || title,
        itemId: li.id,
        kind: "video",
        source: "library",
        ...li.platform ? { platform: li.platform } : {},
        ...li.metric ? { metric: String(li.metric).slice(0, 80) } : {}
      };
      if (li.kind === "text") {
        if (!li.title?.trim()) throw new CreatorHubError("NO_TEXT", (0, import_i18n13.t)("\u8FD9\u6761\u7D20\u6750\u6CA1\u6709\u6587\u5B57"));
        return { ...base, kind: "text", textInput: li.title.slice(0, 2e4) };
      }
      if (li.kind === "images") {
        const imgs = (li.images?.length ? li.images : [li.localPath || ""]).filter((p) => {
          try {
            return checkMedia(p, true).kind === "image";
          } catch {
            return false;
          }
        }).map((p) => (0, import_node_path11.resolve)(p));
        if (!imgs.length) throw new CreatorHubError("NOT_LOCAL", (0, import_i18n13.t)("\u8FD9\u6761\u56FE\u96C6\u8FD8\u6CA1\u4FDD\u5B58\u5230\u672C\u673A\uFF1A\u5148\u5728\u6C47\u603B\u5E93\u6216\u4E0B\u8F7D\u8BB0\u5F55\u91CC\u4FDD\u5B58"));
        return { ...base, kind: "image", mediaPath: imgs[0], images: imgs.slice(0, 60) };
      }
      if (!li.localPath) throw new CreatorHubError("NOT_LOCAL", (0, import_i18n13.t)("\u8FD9\u6761\u4F5C\u54C1\u8FD8\u6CA1\u4FDD\u5B58\u5230\u672C\u673A\uFF1A\u5148\u5728\u6C47\u603B\u5E93\u6216\u4E0B\u8F7D\u8BB0\u5F55\u91CC\u4FDD\u5B58"));
      const m = checkMedia(li.localPath, true);
      return { ...base, kind: m.kind, mediaPath: m.path, ...m.kind === "image" ? { images: [m.path] } : {} };
    }
    if (typeof src.downloadId === "string" && src.downloadId) {
      const d = downloadRecords().find((x) => x.id === src.downloadId);
      if (!d) throw new CreatorHubError("NOT_FOUND", (0, import_i18n13.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u4E0B\u8F7D\u8BB0\u5F55"));
      const m = checkMedia(d.path, true);
      return { title: d.title || (0, import_node_path11.basename)(d.path), kind: m.kind, mediaPath: m.path, source: "download", ...m.kind === "image" ? { images: [m.path] } : {}, ...d.platform ? { platform: d.platform } : {} };
    }
    if (typeof src.workId === "string" && src.workId) {
      if (!isCreatorPlatformId(src.platform)) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n13.t)("\u5E73\u53F0\u4E0D\u5BF9"));
      const works = core.io.read("creator-hub/works.json", {});
      const list = works?.byPlatform?.[src.platform]?.items;
      const w = (Array.isArray(list) ? list : []).find((x) => x && x.id === src.workId);
      if (!w || typeof w.title !== "string" || !w.title.trim()) throw new CreatorHubError("NOT_FOUND", (0, import_i18n13.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u672C\u8D26\u53F7\u4F5C\u54C1\uFF08\u5148\u5728\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u91CC\u8BFB\u4E00\u6B21\uFF09"));
      return { title: tidyText(w.title).slice(0, 200), kind: "text", source: "work", textInput: String(w.title).slice(0, 2e4), workId: String(w.id).slice(0, 80), platform: src.platform };
    }
    if (typeof src.text === "string" && src.text.trim()) {
      const text = src.text.replace(/\r\n?/g, "\n").trim().slice(0, 2e4);
      return { title: title || tidyText(text).slice(0, 30), kind: "text", source: "paste", textInput: text, ...isCreatorPlatformId(src.platform) ? { platform: src.platform } : {} };
    }
    if (typeof src.mediaPath === "string" && src.mediaPath) {
      const asked = (0, import_node_path11.isAbsolute)(src.mediaPath) ? (0, import_node_path11.resolve)(src.mediaPath) : "";
      const owner = asked && !allowedPath(asked) ? await libraryOwner(asked) : null;
      if (owner === "other") throw new CreatorHubError("NOT_OWN", (0, import_i18n13.t)("\u53EA\u80FD\u63D0\u53D6\u4F60\u672C\u4EBA\u4F5C\u54C1\u6216\u672C\u673A\u6587\u4EF6\u7684\u6587\u6848\uFF1B\u8FD9\u6761\u6765\u81EA\u5173\u952E\u8BCD\u91C7\u96C6 / \u4E3B\u9875\u76D1\u63A7\uFF08\u522B\u4EBA\u7684\u4F5C\u54C1\uFF09"));
      const m = checkMedia(src.mediaPath, owner === "own");
      const fromDl = downloadRecords().find((d) => d.path === m.path);
      return {
        title: title || fromDl?.title || (0, import_node_path11.basename)(m.path, (0, import_node_path11.extname)(m.path)),
        kind: m.kind,
        mediaPath: m.path,
        ...m.kind === "image" ? { images: [m.path] } : {},
        source: fromDl || under(m.path, downloadRoot()) ? "download" : "local",
        ...fromDl?.platform ? { platform: fromDl.platform } : isCreatorPlatformId(src.platform) ? { platform: src.platform } : {}
      };
    }
    throw new CreatorHubError("BAD_SOURCE", (0, import_i18n13.t)("\u6CA1\u6709\u53EF\u63D0\u53D6\u7684\u7D20\u6750"));
  };
  const sameSource = (a, d) => !!d.itemId && a.itemId === d.itemId || !!d.workId && a.workId === d.workId && a.platform === d.platform || !d.itemId && !d.workId && !!d.mediaPath && a.mediaPath === d.mediaPath && a.kind === d.kind;
  const ctxFor = (it, extra) => {
    const commentsFile = it.platform ? core.io.read("creator-hub/comments.json", {}) : null;
    return {
      title: it.title,
      ...it.platform ? { platformName: platformLabel(it.platform) } : {},
      kind: it.kind,
      segments: it.raw?.segments || [],
      timed: !!it.raw?.timed,
      ...it.polished ? { polished: it.polished } : {},
      ...it.metric ? { metric: it.metric } : {},
      comments: commentsFile ? matchComments(Array.isArray(commentsFile?.items) ? commentsFile.items : [], it.title, it.platform) : [],
      outLang: langName((0, import_i18n13.getLocale)()),
      ...extra ? { extra } : {}
    };
  };
  const polishText = async (it, signal, extra) => {
    const chunks = polishChunks(it.raw?.segments || []);
    if (!chunks.length) throw new CreatorHubError("NO_TEXT", (0, import_i18n13.t)("\u8FD8\u6CA1\u6709\u9010\u5B57\u7A3F\uFF0C\u5148\u63D0\u53D6"));
    const out = [];
    let rejected = 0;
    let loose = 0;
    for (const c of chunks) {
      signal?.throwIfCancelled();
      const txt = cleanPolished(await core.llmText("transcript.polish", polishPrompt(c, extra), 18e4));
      const f = fidelity(c, txt);
      if (!txt || f < 0.35) {
        out.push(c);
        rejected += 1;
        continue;
      }
      out.push(txt);
      if (f < 0.6) loose += 1;
    }
    const notes = [];
    if (rejected) notes.push((0, import_i18n13.t)("{n} \u6BB5\u7CBE\u6821\u7A3F\u548C\u539F\u8BDD\u5DEE\u522B\u592A\u5927\uFF0C\u5DF2\u4FDD\u7559\u539F\u8BDD", { n: rejected }));
    if (loose) notes.push((0, import_i18n13.t)("{n} \u6BB5\u7CBE\u6821\u6539\u52A8\u8F83\u591A\uFF0C\u8BF7\u5BF9\u7167\u9010\u5B57\u7A3F\u6838\u5BF9", { n: loose }));
    return { text: out.join("\n\n").slice(0, MAX_POLISHED), notes };
  };
  const rewriteTargets = (it, raw) => {
    const want = (Array.isArray(raw) ? raw : []).filter((p) => isCreatorPlatformId(p) && REWRITE_PLATFORMS.includes(p));
    if (want.length) return [...new Set(want)].slice(0, 6);
    const logged = core.platforms().map((p) => p.id).filter((p) => p !== it.platform && core.account(p)?.status === "logged_in");
    const fallback = ["douyin", "xiaohongshu", "tiktok"].filter((p) => p !== it.platform);
    return (logged.length ? logged : fallback).slice(0, 4);
  };
  const runAnalysis = async (it, template, opts) => {
    if (!it.raw?.segments.length) throw new CreatorHubError("NO_TEXT", (0, import_i18n13.t)("\u8FD8\u6CA1\u6709\u9010\u5B57\u7A3F\uFF0C\u5148\u63D0\u53D6"));
    const extra = opts.extra ? tidyText(opts.extra).slice(0, 1e3) : void 0;
    const ctx = ctxFor(it, extra);
    const sourceText = `${it.title}
${segmentsText(ctx.segments)}
${it.polished || ""}`;
    let name = templateName(template);
    let text = "";
    let data;
    let warnings = [];
    if (template === "viral") {
      const r = verifyViral(await core.llmJson("transcript.viral", viralPrompt(ctx)), ctx);
      data = r.data;
      warnings = r.warnings;
      text = renderViralMd(r.data, ctx.timed);
    } else if (template === "shots") {
      const r = verifyShots(await core.llmJson("transcript.shots", shotsPrompt(ctx)), ctx.segments);
      data = r.data;
      warnings = r.warnings;
      text = renderShotsMd(r.data.shots, ctx.timed);
    } else if (template === "rewrite") {
      const targets = rewriteTargets(it, opts.platforms);
      if (!targets.length) throw new CreatorHubError("NO_TARGET", (0, import_i18n13.t)("\u9009\u51E0\u4E2A\u8981\u6539\u5199\u7684\u5E73\u53F0"));
      const r = verifyRewrite(await core.llmJson("transcript.rewrite", rewritePrompt(ctx, targets)), targets, sourceText, platformLabel);
      if (!r.data.versions.length) throw new CreatorHubError("LLM_FORMAT", (0, import_i18n13.t)("\u6A21\u578B\u6CA1\u6709\u7ED9\u51FA\u53EF\u7528\u7684\u6539\u5199\u7A3F\uFF0C\u8BF7\u91CD\u8BD5"));
      data = r.data;
      warnings = r.warnings;
      text = renderRewriteMd(r.data.versions, platformLabel);
    } else if (template.startsWith("preset:")) {
      const preset = idx2.presets.find((p) => `preset:${p.id}` === template);
      if (!preset) throw new CreatorHubError("NOT_FOUND", (0, import_i18n13.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u81EA\u5B9A\u4E49\u9884\u8BBE\uFF08\u53EF\u80FD\u5DF2\u5220\u9664\uFF09"));
      name = preset.name;
      const raw = await core.llmText("transcript.custom", customPrompt(ctx, preset.name, preset.instruction), 18e4);
      const r = verifyFreeText(raw.replace(/^```[a-z]*\s*|```\s*$/gi, ""), new QuoteChecker(ctx.segments, it.polished), sourceText);
      if (!r.text) throw new CreatorHubError("LLM_FORMAT", (0, import_i18n13.t)("\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u5185\u5BB9\uFF0C\u8BF7\u91CD\u8BD5"));
      text = r.text;
      warnings = r.warnings;
    } else {
      throw new CreatorHubError("BAD_TEMPLATE", (0, import_i18n13.t)("\u6CA1\u6709\u8FD9\u4E2A\u6A21\u677F"));
    }
    const a = {
      id: `an-${stableId(it.id, template, String(core.now()), String(Math.random()))}`,
      template,
      name,
      text,
      ...data !== void 0 ? { data } : {},
      at: core.now(),
      ...extra ? { extra } : {},
      ...warnings.length ? { warnings } : {}
    };
    it.analyses = [a, ...it.analyses || []].slice(0, MAX_ANALYSES);
    it.updatedAt = core.now();
    return a;
  };
  const writeSidecars = (it, manual) => {
    const p = it.mediaPath;
    if (!p || it.kind === "text" || it.status !== "done") {
      if (manual) throw new CreatorHubError("NO_MEDIA", (0, import_i18n13.t)("\u8FD9\u6761\u6CA1\u6709\u672C\u673A\u5A92\u4F53\u6587\u4EF6\uFF0C\u5199\u4E0D\u4E86\u65C1\u8DEF\u6587\u4EF6"));
      return [];
    }
    const inDownloads = under((0, import_node_path11.resolve)(p), downloadRoot());
    const allowed = manual || (inDownloads ? idx2.settings.sidecar : idx2.settings.sidecarLocal) || (it.sidecars?.length || 0) > 0;
    if (!allowed || !(0, import_node_fs9.existsSync)((0, import_node_path11.dirname)(p))) return [];
    const t = sidecarTargets(p, import_node_fs9.existsSync, oursSet(), it.id.slice(-6));
    const files = [];
    if (t.md) {
      (0, import_node_fs9.writeFileSync)(t.md, toMarkdown(it), "utf8");
      files.push(t.md);
    }
    if (t.srt && canSrt(it)) {
      (0, import_node_fs9.writeFileSync)(t.srt, toSrtFile(it), "utf8");
      files.push(t.srt);
    }
    it.sidecars = [.../* @__PURE__ */ new Set([...it.sidecars || [], ...files])].slice(-10);
    return files;
  };
  const runJob = async (it) => {
    const signal = new JobSignal();
    current = { id: it.id, signal };
    Object.assign(it, { status: "running", stage: (0, import_i18n13.t)("\u51C6\u5907\u4E2D"), progress: 0, updatedAt: core.now() });
    delete it.error;
    delete it.cancelled;
    persist();
    emitProgress(it, true);
    const report = (stage, progress) => {
      it.stage = stage;
      if (progress !== void 0) it.progress = Math.max(0, Math.min(1, progress));
      it.updatedAt = core.now();
      emitProgress(it);
      persistSoon();
    };
    const notes = [];
    try {
      if (it.mediaPath && it.kind !== "text") {
        if (!(0, import_node_fs9.existsSync)(it.mediaPath)) throw new CreatorHubError("NO_FILE", (0, import_i18n13.t)("\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A{p0}", { p0: it.mediaPath }));
        report((0, import_i18n13.t)("\u8BA1\u7B97\u6587\u4EF6\u6307\u7EB9"), 0.01);
        it.sha256 = await sha256File(it.mediaPath, signal);
      }
      const sameShape = idx2.items.filter((x) => x.kind === it.kind && (x.images?.length || 0) === (it.images?.length || 0));
      const reuse = !it.force && it.sha256 ? findReusable(sameShape, it.sha256, it) : void 0;
      let result;
      if (reuse?.raw && reuse.method) {
        report((0, import_i18n13.t)("\u540C\u4E00\u6587\u4EF6\u4E4B\u524D\u63D0\u53D6\u8FC7\uFF0C\u76F4\u63A5\u590D\u7528\u7ED3\u679C"), 0.6);
        result = { method: reuse.method, raw: { ...clone(reuse.raw), reusedFrom: reuse.id }, notes: [] };
        if (!it.polished && reuse.polished) {
          it.polished = reuse.polished;
          it.polishedBy = reuse.polishedBy;
        }
      } else {
        result = await extractItem(it, idx2.settings, { engines, signal, report, ours: oursSet() });
      }
      signal.throwIfCancelled();
      it.method = result.method;
      it.raw = result.raw;
      notes.push(...result.notes);
      if (!it.polished) {
        if (it.kind === "text" || !idx2.settings.autoPolish && it.template !== "polish") {
          it.polishedBy = "raw";
        } else {
          report((0, import_i18n13.t)("\u6574\u7406\u7CBE\u6821\u6587\u6848"), 0.95);
          try {
            const r = await polishText(it, signal);
            it.polished = r.text;
            it.polishedBy = "ai";
            notes.push(...r.notes);
          } catch (e) {
            if (e instanceof JobCancelled) throw e;
            it.polishedBy = "raw";
            notes.push((0, import_i18n13.t)("\u7CBE\u6821\u6CA1\u5B8C\u6210\uFF08{p0}\uFF09\uFF0C\u53EF\u4EE5\u7A0D\u540E\u70B9\u300C\u91CD\u65B0\u7CBE\u6821\u300D", { p0: errMsg(e) }));
          }
        }
      }
      if (it.template && it.template !== "polish") {
        signal.throwIfCancelled();
        report((0, import_i18n13.t)("\u5957\u7528\u6A21\u677F\uFF1A{p0}", { p0: templateName(it.template) }), 0.97);
        try {
          await runAnalysis(it, it.template, {});
        } catch (e) {
          notes.push((0, import_i18n13.t)("\u6A21\u677F\u5206\u6790\u6CA1\u5B8C\u6210\uFF1A{p0}", { p0: errMsg(e) }));
        }
      }
      Object.assign(it, { status: "done", progress: 1, updatedAt: core.now() });
      delete it.stage;
      try {
        writeSidecars(it, false);
      } catch (e) {
        notes.push((0, import_i18n13.t)("\u65C1\u8DEF\u6587\u4EF6\u6CA1\u5199\u6210\uFF1A{p0}", { p0: errMsg(e) }));
      }
      it.notes = [...new Set(notes)].slice(0, 10);
      core.audit("transcript.done", `${it.title} \xB7 ${it.method}${it.raw?.reusedFrom ? " (reused)" : ""}`, it.platform);
    } catch (e) {
      const cancelled = signal.cancelled || e instanceof JobCancelled;
      Object.assign(it, { status: "failed", updatedAt: core.now(), error: cancelled ? (0, import_i18n13.t)("\u5DF2\u53D6\u6D88") : errMsg(e) || (0, import_i18n13.t)("\u63D0\u53D6\u5931\u8D25") });
      if (cancelled) it.cancelled = true;
      delete it.stage;
      delete it.progress;
      it.notes = [...new Set(notes)].slice(0, 10);
    } finally {
      current = null;
      delete it.force;
      if (removeAfterRun.delete(it.id)) idx2.items = idx2.items.filter((x) => x.id !== it.id);
      persist();
      emitProgress(it, true);
    }
  };
  const pump = async () => {
    if (pumping) return;
    pumping = true;
    try {
      for (; ; ) {
        const next = idx2.items.filter((x) => x.status === "queued").sort((a, b2) => a.createdAt - b2.createdAt)[0];
        if (!next) break;
        await runJob(next);
      }
    } finally {
      pumping = false;
    }
  };
  const kick = () => {
    void pump().catch(() => {
    });
  };
  const active2 = () => idx2.items.filter((x) => x.status === "queued" || x.status === "running");
  env.bootPart("transcripts", () => ({ done: idx2.items.filter((x) => x.status === "done").length, running: active2().length }));
  env.provide("transcripts.hasFor", (itemIds) => {
    const want = new Set((Array.isArray(itemIds) ? itemIds : []).map((x) => String(x)));
    const out = /* @__PURE__ */ new Set();
    for (const it of idx2.items) if (it.status === "done" && it.itemId && want.has(it.itemId)) out.add(it.itemId);
    return [...out];
  });
  env.provide("transcripts.get", (id) => {
    const key = String(id || "");
    const it = idx2.items.find((x) => x.id === key) || idx2.items.filter((x) => x.itemId === key && x.status === "done").sort((a, b2) => b2.updatedAt - a.updatedAt)[0];
    return it ? clone(it) : void 0;
  });
  h("tr.list", () => ({
    items: idx2.items.map(summarize).sort((a, b2) => b2.createdAt - a.createdAt),
    settings: idx2.settings,
    presets: idx2.presets,
    current: current?.id || null
  }));
  h("tr.get", (p) => clone(must(p.id)));
  h("tr.status", (p) => {
    const want = ids(p.ids);
    return (want.length ? idx2.items.filter((x) => want.includes(x.id)) : active2()).map(summarize);
  });
  h("tr.setup", () => engines.status(idx2.settings.model));
  h("tr.test", () => runSetupTest(engines, idx2.settings));
  h("tr.pick", async () => {
    const paths = await env.pickFiles({
      title: (0, import_i18n13.t)("\u9009\u62E9\u8981\u63D0\u6587\u6848\u7684\u6587\u4EF6"),
      filters: [{ name: (0, import_i18n13.t)("\u89C6\u9891 / \u97F3\u9891 / \u56FE\u7247"), extensions: PICK_EXTENSIONS }],
      multi: true
    });
    const files = [];
    let skipped = Math.max(0, paths.length - MAX_BATCH);
    for (const raw of paths.slice(0, MAX_BATCH)) {
      try {
        const m = checkMedia(raw, true);
        picked.add(m.path);
        files.push({ path: m.path, name: (0, import_node_path11.basename)(m.path), kind: m.kind, size: m.size });
      } catch {
        skipped += 1;
      }
    }
    return { files, skipped };
  });
  h("tr.sources", async () => {
    const done = new Set(idx2.items.filter((x) => x.status === "done").flatMap((x) => [x.mediaPath, x.itemId].filter(Boolean)));
    const downloads = downloadRecords().filter((d) => !!kindOfPath(d.path) && (0, import_node_fs9.existsSync)(d.path)).sort((a, b2) => b2.at - a.at).slice(0, 300).map((d) => ({ ...d, kind: kindOfPath(d.path), done: done.has(d.path) }));
    const library = (await libraryItems()).filter((x) => (x.source === "own" || x.source === "download" || x.source === "upload") && (x.localPath || x.kind === "text" || x.images?.length)).sort((a, b2) => (Number(b2.at) || 0) - (Number(a.at) || 0)).slice(0, 300).map((x) => ({
      id: x.id,
      ...x.platform ? { platform: x.platform } : {},
      title: String(x.title || "").slice(0, 200),
      kind: x.kind,
      ...x.localPath ? { localPath: x.localPath } : {},
      source: x.source,
      at: Number(x.at) || 0,
      done: done.has(x.id)
    }));
    return { downloads, library, libraryReady: !!env.use("library.items") };
  });
  h("tr.enqueue", async (p) => {
    const sources = (Array.isArray(p.sources) ? p.sources : []).slice(0, MAX_BATCH);
    if (!sources.length) throw new CreatorHubError("BAD_SOURCE", (0, import_i18n13.t)("\u5148\u9009\u8981\u63D0\u6587\u6848\u7684\u7D20\u6750"));
    if (active2().length + sources.length > MAX_QUEUED) throw new CreatorHubError("QUEUE_FULL", (0, import_i18n13.t)("\u6392\u961F\u7684\u592A\u591A\u4E86\uFF08\u6700\u591A {n} \u6761\uFF09\uFF0C\u7B49\u524D\u9762\u7684\u8DD1\u5B8C\u518D\u52A0", { n: MAX_QUEUED }));
    const mode = MODES.includes(p.mode) ? p.mode : idx2.settings.mode;
    const templates = [...BUILTIN_TEMPLATES, ...idx2.presets.map((x) => `preset:${x.id}`)];
    const template = typeof p.template === "string" && templates.includes(p.template) ? p.template : void 0;
    const force = p.force === true;
    const out = [];
    const existing = [];
    const errors = [];
    for (let index = 0; index < sources.length; index += 1) {
      const src = sources[index];
      if (!src || typeof src !== "object") continue;
      let draft;
      try {
        draft = await resolveSource(src);
      } catch (e) {
        const label = tidyText(String(src.title || (typeof src.mediaPath === "string" ? (0, import_node_path11.basename)(src.mediaPath) : "") || src.itemId || src.workId || "")).slice(0, 80);
        errors.push({ index, label, error: errMsg(e) });
        continue;
      }
      const now = core.now();
      const same = idx2.items.find((x) => sameSource(x, draft));
      if (same && (same.status === "queued" || same.status === "running")) {
        existing.push(same.id);
        continue;
      }
      if (same && same.status === "done" && !force) {
        existing.push(same.id);
        continue;
      }
      if (same && same.status === "failed") {
        Object.assign(same, { status: "queued", mode, updatedAt: now, stage: (0, import_i18n13.t)("\u6392\u961F\u4E2D") });
        if (template) same.template = template;
        if (force) same.force = true;
        delete same.error;
        delete same.cancelled;
        out.push(same.id);
        continue;
      }
      const it = {
        ...draft,
        id: `tr-${stableId(draft.mediaPath || draft.itemId || draft.workId || draft.title, String(now), String(Math.random()))}`,
        createdAt: now,
        updatedAt: now,
        status: "queued",
        stage: (0, import_i18n13.t)("\u6392\u961F\u4E2D"),
        mode,
        ...template ? { template } : {},
        ...force ? { force: true } : {}
      };
      idx2.items.push(it);
      out.push(it.id);
    }
    persist();
    if (out.length) core.audit("transcript.enqueue", (0, import_i18n13.t)("\u63D0\u6587\u6848 {n} \u6761", { n: out.length }));
    kick();
    return { ids: out, existing, errors };
  });
  h("tr.resume", () => {
    const q = active2().map((x) => x.id);
    if (q.length) kick();
    return { ids: q };
  });
  h("tr.cancel", (p) => {
    let n = 0;
    for (const id of ids(p.ids)) {
      const it = find(id);
      if (!it) continue;
      if (it.status === "queued") {
        Object.assign(it, { status: "failed", cancelled: true, error: (0, import_i18n13.t)("\u5DF2\u53D6\u6D88"), updatedAt: core.now() });
        delete it.stage;
        emitProgress(it, true);
        n += 1;
      } else if (it.status === "running" && current?.id === id) {
        current.signal.cancel();
        n += 1;
      }
    }
    persist();
    return { count: n };
  });
  h("tr.retry", (p) => {
    const out = [];
    for (const id of ids(p.ids)) {
      const it = find(id);
      if (!it || it.status !== "failed") continue;
      Object.assign(it, { status: "queued", stage: (0, import_i18n13.t)("\u6392\u961F\u4E2D"), updatedAt: core.now() });
      delete it.error;
      delete it.cancelled;
      if (p.force === true) it.force = true;
      out.push(id);
    }
    persist();
    kick();
    return { ids: out };
  });
  h("tr.remove", (p) => {
    const want = new Set(ids(p.ids));
    let n = 0;
    if (current && want.has(current.id)) {
      removeAfterRun.add(current.id);
      current.signal.cancel();
      want.delete(current.id);
      n += 1;
    }
    const before = idx2.items.length;
    idx2.items = idx2.items.filter((x) => !want.has(x.id));
    n += before - idx2.items.length;
    persist();
    if (n) core.audit("transcript.remove", (0, import_i18n13.t)("\u5220\u9664\u6587\u6848\u8BB0\u5F55 {n} \u6761", { n }));
    return { count: n };
  });
  h("tr.save", (p) => {
    const it = must(p.id);
    if (it.status !== "done") throw new CreatorHubError("NOT_DONE", (0, import_i18n13.t)("\u63D0\u53D6\u5B8C\u6210\u540E\u624D\u80FD\u7F16\u8F91"));
    if (typeof p.title === "string" && tidyText(p.title)) it.title = tidyText(p.title).slice(0, 200);
    if (typeof p.polished === "string") {
      it.polished = p.polished.replace(/\r\n?/g, "\n").slice(0, MAX_POLISHED);
      it.polishedBy = "user";
    }
    if (Array.isArray(p.segments) && it.raw) {
      const segs = sanitizeSegments(p.segments);
      if (segs.length) it.raw.segments = it.raw.timed ? segs : segs.map((s2) => ({ ...s2, start: 0, end: 0 }));
    }
    it.updatedAt = core.now();
    let sidecars = [];
    try {
      sidecars = writeSidecars(it, false);
    } catch {
      sidecars = [];
    }
    persist();
    return { item: clone(it), sidecars };
  });
  h("tr.polish", async (p) => {
    const it = must(p.id);
    if (it.status !== "done") throw new CreatorHubError("NOT_DONE", (0, import_i18n13.t)("\u63D0\u53D6\u5B8C\u6210\u540E\u624D\u80FD\u7CBE\u6821"));
    const r = await polishText(it, void 0, typeof p.extra === "string" ? tidyText(p.extra).slice(0, 1e3) : void 0);
    const fresh = find(it.id);
    if (!fresh) throw new CreatorHubError("NOT_FOUND", (0, import_i18n13.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u6587\u6848\u8BB0\u5F55\uFF08\u53EF\u80FD\u5DF2\u5220\u9664\uFF09"));
    fresh.polished = r.text;
    fresh.polishedBy = "ai";
    fresh.notes = r.notes.slice(0, 10);
    fresh.updatedAt = core.now();
    try {
      writeSidecars(fresh, false);
    } catch {
    }
    persist();
    return { item: clone(fresh), notes: r.notes };
  });
  h("tr.analyze", async (p) => {
    const it = must(p.id);
    if (it.status !== "done") throw new CreatorHubError("NOT_DONE", (0, import_i18n13.t)("\u63D0\u53D6\u5B8C\u6210\u540E\u624D\u80FD\u5957\u7528\u6A21\u677F"));
    const a = await runAnalysis(it, String(p.template || ""), { extra: typeof p.extra === "string" ? p.extra : void 0, platforms: p.platforms });
    try {
      writeSidecars(it, false);
    } catch {
    }
    persist();
    core.audit("transcript.analyze", `${it.title} \xB7 ${a.name}`, it.platform);
    return { analysis: a, item: clone(it) };
  });
  h("tr.analysis.remove", (p) => {
    const it = must(p.id);
    const before = it.analyses?.length || 0;
    it.analyses = (it.analyses || []).filter((a) => a.id !== String(p.analysisId || ""));
    if (it.analyses.length !== before) {
      it.updatedAt = core.now();
      persist();
    }
    return { item: clone(it) };
  });
  h("tr.export", async (p) => {
    const it = must(p.id);
    if (it.status !== "done") throw new CreatorHubError("NOT_DONE", (0, import_i18n13.t)("\u63D0\u53D6\u5B8C\u6210\u540E\u624D\u80FD\u5BFC\u51FA"));
    const format = EXPORT_FORMATS.includes(p.format) ? p.format : "txt";
    if (format === "srt" && !canSrt(it)) throw new CreatorHubError("NO_TIMING", (0, import_i18n13.t)("\u8FD9\u6761\u6CA1\u6709\u65F6\u95F4\u8F74\uFF08\u56FE\u7247 / \u6587\u5B57\u7D20\u6750\uFF09\uFF0C\u4E0D\u80FD\u5BFC\u51FA SRT"));
    const label = format === "txt" ? (0, import_i18n13.t)("\u6587\u672C") : format === "srt" ? (0, import_i18n13.t)("\u5B57\u5E55") : format === "md" ? "Markdown" : "JSON";
    const file = await env.savePath((0, import_i18n13.t)("\u5BFC\u51FA\u6587\u6848"), `${safeName(it.title)}.${format}`, format, label);
    if (!file) return { file: "" };
    (0, import_node_fs9.writeFileSync)(file, exportContent(it, format), "utf8");
    core.audit("transcript.export", `${format} \u2192 ${file}`, it.platform);
    return { file };
  });
  h("tr.exportXlsx", async (p) => {
    const want = ids(p.ids, 500);
    const list = idx2.items.filter((x) => x.status === "done" && (!want.length || want.includes(x.id))).sort((a, b2) => b2.updatedAt - a.updatedAt);
    if (!list.length) throw new CreatorHubError("EMPTY", (0, import_i18n13.t)("\u6CA1\u6709\u63D0\u53D6\u5B8C\u6210\u7684\u6587\u6848\u53EF\u4EE5\u5BFC\u51FA"));
    const file = await env.savePath((0, import_i18n13.t)("\u5BFC\u51FA\u6587\u6848\u603B\u8868"), `${(0, import_i18n13.t)("\u6587\u6848\u603B\u8868")}-${localDate(core.now())}.xlsx`, "xlsx", "Excel");
    if (!file) return { file: "", rows: 0 };
    const rows = xlsxRows(list);
    const wb = XLSX3.utils.book_new();
    const ws = XLSX3.utils.aoa_to_sheet(rows);
    ws["!cols"] = [30, 10, 40, 12, 10, 8, 60, 60, 60, 18].map((wch) => ({ wch }));
    XLSX3.utils.book_append_sheet(wb, ws, safeName((0, import_i18n13.t)("\u6587\u6848\u603B\u8868"), "Transcripts").replace(/[[\]*?:/\\]/g, " ").slice(0, 31));
    XLSX3.writeFile(wb, file);
    core.audit("transcript.export", `xlsx ${list.length} \u2192 ${file}`);
    return { file, rows: list.length };
  });
  h("tr.sidecar", (p) => {
    const it = must(p.id);
    const files = writeSidecars(it, true);
    persist();
    if (files.length) core.audit("transcript.sidecar", files.join(" \xB7 "), it.platform);
    return { files };
  });
  h("tr.settings.save", (p) => {
    idx2.settings = sanitizeSettings(p, idx2.settings);
    persist();
    return idx2.settings;
  });
  h("tr.preset.save", (p) => {
    const name = tidyText(String(p.name || "")).slice(0, 40);
    const instruction = String(p.instruction || "").replace(/\r\n?/g, "\n").trim().slice(0, 2e3);
    if (!name || !instruction) throw new CreatorHubError("BAD_PRESET", (0, import_i18n13.t)("\u9884\u8BBE\u8981\u6709\u540D\u79F0\u548C\u8981\u6C42"));
    const id = typeof p.id === "string" && idx2.presets.some((x) => x.id === p.id) ? p.id : "";
    if (id) {
      idx2.presets = idx2.presets.map((x) => x.id === id ? { ...x, name, instruction } : x);
    } else {
      if (idx2.presets.length >= MAX_PRESETS) throw new CreatorHubError("TOO_MANY", (0, import_i18n13.t)("\u81EA\u5B9A\u4E49\u9884\u8BBE\u6700\u591A {n} \u4E2A", { n: MAX_PRESETS }));
      idx2.presets.push({ id: `ps-${stableId(name, String(core.now()), String(Math.random()))}`, name, instruction, createdAt: core.now() });
    }
    persist();
    return { presets: idx2.presets };
  });
  h("tr.preset.remove", (p) => {
    idx2.presets = idx2.presets.filter((x) => x.id !== String(p.id || ""));
    persist();
    return { presets: idx2.presets };
  });
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/index.ts
var import_node_fs18 = require("node:fs");
var import_node_path20 = require("node:path");
var import_i18n19 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/ai.ts
var import_node_fs13 = require("node:fs");
var import_node_path14 = require("node:path");
var import_i18n15 = require("npm:@totalclaw/i18n");
var import_qiyeApiBridge = require("host:apps/desktop-shell/src/main/services/qiyeApiBridge.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/model.ts
var ASPECTS = ["9:16", "3:4", "4:5", "1:1", "16:9"];
var CANVAS = {
  "9:16": { w: 1080, h: 1920 },
  "3:4": { w: 1080, h: 1440 },
  "4:5": { w: 1080, h: 1350 },
  "1:1": { w: 1080, h: 1080 },
  "16:9": { w: 1920, h: 1080 }
};
var TARGET_PLATFORMS = [
  "douyin",
  "xiaohongshu",
  "rednote",
  "kuaishou",
  "wxchannels",
  "tiktok",
  "bilibili",
  "instagram",
  "twitter",
  "facebook",
  "youtube",
  "generic"
];
var VERTICAL_SAFE = {
  douyin: { top: 0.11, bottom: 0.21, left: 0.04, right: 0.15 },
  kuaishou: { top: 0.11, bottom: 0.21, left: 0.04, right: 0.15 },
  tiktok: { top: 0.1, bottom: 0.22, left: 0.04, right: 0.16 },
  wxchannels: { top: 0.09, bottom: 0.2, left: 0.04, right: 0.13 },
  xiaohongshu: { top: 0.08, bottom: 0.17, left: 0.04, right: 0.11 },
  rednote: { top: 0.08, bottom: 0.17, left: 0.04, right: 0.11 },
  instagram: { top: 0.12, bottom: 0.2, left: 0.04, right: 0.14 },
  facebook: { top: 0.12, bottom: 0.21, left: 0.04, right: 0.14 },
  youtube: { top: 0.09, bottom: 0.19, left: 0.04, right: 0.14 },
  bilibili: { top: 0.08, bottom: 0.15, left: 0.04, right: 0.1 },
  twitter: { top: 0.06, bottom: 0.14, left: 0.04, right: 0.08 },
  generic: { top: 0.08, bottom: 0.16, left: 0.05, right: 0.08 }
};
var LANDSCAPE_SAFE = { top: 0.07, bottom: 0.13, left: 0.04, right: 0.04 };
var RECOMMENDED_ASPECT = {
  douyin: "9:16",
  kuaishou: "9:16",
  tiktok: "9:16",
  wxchannels: "9:16",
  youtube: "9:16",
  instagram: "9:16",
  facebook: "9:16",
  xiaohongshu: "3:4",
  rednote: "3:4",
  bilibili: "16:9",
  twitter: "16:9",
  generic: "9:16"
};
function safeAreaFor(platform, aspect) {
  if (aspect === "16:9") return { ...LANDSCAPE_SAFE };
  const v = VERTICAL_SAFE[platform] || VERTICAL_SAFE.generic;
  if (aspect === "9:16") return { ...v };
  const r = (n, k) => Math.round(n * k * 1e3) / 1e3;
  return { top: r(v.top, 0.6), bottom: r(v.bottom, 0.6), left: v.left, right: r(v.right, 0.5) };
}
var FIT_MODES = ["blur", "crop", "fit"];
var MOTIONS = ["none", "zoomIn", "zoomOut", "panLeft", "panRight"];
var COLOR_GRADES = ["none", "vivid", "warm", "cool", "mono", "film", "bright"];
var TRANSITIONS = ["none", "fade", "dissolve", "slideleft", "slideright", "wipeleft", "wiperight", "circleopen", "smoothup"];
var VOICE_PROVIDERS = ["auto", "local", "clone", "elevenlabs", "minimax"];
var LIMITS = {
  shots: 200,
  cues: 3e3,
  layers: 20,
  text: 2e3,
  name: 80,
  caption: 3e3,
  segments: 600,
  outputs: 20,
  maxSec: 3 * 3600
};
function round4(n) {
  return Math.round(n * 1e4) / 1e4;
}
function round32(n) {
  return Math.round(n * 1e3) / 1e3;
}
function num2(v, def, lo, hi) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  if (!Number.isFinite(n)) return def;
  return Math.min(hi, Math.max(lo, n));
}
function str3(v, max, def = "") {
  if (typeof v !== "string") return def;
  return v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").slice(0, max);
}
function color(v, def) {
  return typeof v === "string" && /^#[0-9a-fA-F]{6}$/.test(v) ? v.toUpperCase() : def;
}
function pick(v, list, def) {
  return typeof v === "string" && list.includes(v) ? v : def;
}
function absPath(v) {
  if (typeof v !== "string" || !v || v.length > 1024 || /[\r\n\0]/.test(v)) return "";
  if (v.startsWith("/") || /^[A-Za-z]:[\\/]/.test(v) || v.startsWith("\\\\")) return v;
  return "";
}
function newId(prefix = "") {
  return `${prefix}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
function idOf(v, prefix) {
  return typeof v === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(v) ? v : newId(prefix);
}
var VIDEO_EXT3 = /\.(mp4|mov|m4v|webm|mkv|avi|flv|ts|mts|3gp)$/i;
var IMAGE_EXT3 = /\.(jpe?g|png|webp|bmp|gif|heic|heif|tiff?)$/i;
var AUDIO_EXT2 = /\.(mp3|wav|m4a|aac|flac|ogg|opus)$/i;
function mediaKindOf(path) {
  if (VIDEO_EXT3.test(path)) return "video";
  if (IMAGE_EXT3.test(path)) return "image";
  if (AUDIO_EXT2.test(path)) return "audio";
  return "other";
}
function defaultTitle() {
  return { enabled: false, text: "", sub: "", x: 0.5, y: 0.2, scale: 1, color: "#FFFFFF", bg: "#E8352E", style: "bar", durationSec: 0 };
}
function defaultSubtitleStyle() {
  return { enabled: true, mode: "karaoke", x: 0.5, y: 0.74, scale: 1, color: "#FFFFFF", highlight: "#FFD400", outline: "#000000", box: false, color2: "#FFE7A8" };
}
function defaultAudio() {
  return {
    originalVolume: 1,
    loudnorm: true,
    bgm: { path: "", volume: 0.25, duck: true, fadeIn: 1, fadeOut: 2, offset: 0 },
    voice: { enabled: false, source: "shots", field: "text", provider: "auto", voiceId: "", lang: "auto", rate: 1, gender: "female", volume: 1, duckOriginal: 0.2, subtitlesFollow: true, segments: [] }
  };
}
function defaultShot(src, kind, inSec, outSec) {
  return {
    id: newId("s"),
    src,
    kind,
    in: inSec,
    out: outSec,
    fit: "blur",
    focusX: 0.5,
    focusY: 0.5,
    zoom: 1,
    motion: kind === "image" ? "zoomIn" : "none",
    speed: 1,
    color: "none",
    transition: "none",
    transitionSec: 0.5,
    mute: false,
    volume: 1,
    text: "",
    note: "",
    enabled: true
  };
}
function blankProject(name, now, platform = "douyin") {
  return {
    v: 1,
    id: newId("p"),
    name: name || "Remix",
    createdAt: now,
    updatedAt: now,
    platform,
    aspect: RECOMMENDED_ASPECT[platform],
    shots: [],
    title: defaultTitle(),
    subtitles: { style: defaultSubtitleStyle(), cues: [] },
    audio: defaultAudio(),
    layers: [],
    clean: false,
    caption: "",
    outputs: []
  };
}
function normShot(raw) {
  const src = absPath(raw?.src);
  if (!src) return null;
  const kind = raw?.kind === "image" ? "image" : "video";
  const inS = num2(raw?.in, 0, 0, LIMITS.maxSec);
  let outS = num2(raw?.out, inS + (kind === "image" ? 3 : 5), 0, LIMITS.maxSec);
  if (outS - inS < 0.1) outS = inS + 0.1;
  const visual = absPath(raw?.visual);
  const s2 = {
    id: idOf(raw?.id, "s"),
    src,
    kind,
    in: round32(inS),
    out: round32(outS),
    fit: pick(raw?.fit, FIT_MODES, "blur"),
    focusX: round4(num2(raw?.focusX, 0.5, 0, 1)),
    focusY: round4(num2(raw?.focusY, 0.5, 0, 1)),
    zoom: round32(num2(raw?.zoom, 1, 1, 2)),
    motion: pick(raw?.motion, MOTIONS, "none"),
    speed: round32(num2(raw?.speed, 1, 0.25, 4)),
    color: pick(raw?.color, COLOR_GRADES, "none"),
    transition: pick(raw?.transition, TRANSITIONS, "none"),
    transitionSec: round32(num2(raw?.transitionSec, 0.5, 0.1, 2)),
    mute: raw?.mute === true,
    volume: round32(num2(raw?.volume, 1, 0, 2)),
    text: str3(raw?.text, LIMITS.text),
    note: str3(raw?.note, 600),
    enabled: raw?.enabled !== false
  };
  if (visual) {
    s2.visual = visual;
    s2.visualKind = raw?.visualKind === "image" || mediaKindOf(visual) === "image" ? "image" : "video";
    s2.visualIn = round32(num2(raw?.visualIn, 0, 0, LIMITS.maxSec));
  }
  return s2;
}
function normCue(raw) {
  const start = num2(raw?.start, NaN, 0, LIMITS.maxSec);
  const end = num2(raw?.end, NaN, 0, LIMITS.maxSec);
  const text = str3(raw?.text, 500).trim();
  const text2 = str3(raw?.text2, 500).trim();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start || !text && !text2) return null;
  return { start: round32(start), end: round32(end), text, ...text2 ? { text2 } : {} };
}
function normLayer(raw) {
  const kind = pick(raw?.kind, ["badge", "guide", "text", "image"], "text");
  const text = str3(raw?.text, 200);
  const image = absPath(raw?.image);
  if (!text.trim() && !image) return null;
  return {
    id: idOf(raw?.id, "l"),
    kind,
    text,
    image,
    x: round4(num2(raw?.x, 0.5, 0, 1)),
    y: round4(num2(raw?.y, 0.5, 0, 1)),
    scale: round32(num2(raw?.scale, 1, 0.3, 4)),
    color: color(raw?.color, "#FFFFFF"),
    bg: color(raw?.bg, "#000000"),
    opacity: round32(num2(raw?.opacity, 1, 0.1, 1)),
    visible: raw?.visible !== false
  };
}
function normSegment(raw) {
  const text = str3(raw?.text, 800).trim();
  if (!text) return null;
  const file = absPath(raw?.file);
  const dur = num2(raw?.dur, NaN, 0, 600);
  const slot = num2(raw?.slot, NaN, 0, 600);
  const tempo = num2(raw?.tempo, NaN, 0.8, 1.25);
  return {
    id: idOf(raw?.id, "v"),
    start: round32(num2(raw?.start, 0, 0, LIMITS.maxSec)),
    text,
    ...file ? { file } : {},
    ...Number.isFinite(dur) ? { dur: round32(dur) } : {},
    ...Number.isFinite(slot) ? { slot: round32(slot) } : {},
    ...Number.isFinite(tempo) ? { tempo: round32(tempo) } : {}
  };
}
function normalizeProject(raw, now) {
  const base = blankProject("", now);
  const p = raw && typeof raw === "object" ? raw : {};
  const platform = pick(p.platform, TARGET_PLATFORMS, "douyin");
  const t = p.title || {};
  const ss = p.subtitles?.style || {};
  const a = p.audio || {};
  const b2 = a.bgm || {};
  const v = a.voice || {};
  const shots = (Array.isArray(p.shots) ? p.shots : []).slice(0, LIMITS.shots).map(normShot).filter((x) => !!x);
  const cues = (Array.isArray(p.subtitles?.cues) ? p.subtitles.cues : []).slice(0, LIMITS.cues).map(normCue).filter((x) => !!x).sort((x, y) => x.start - y.start);
  const out = {
    v: 1,
    id: idOf(p.id, "p"),
    name: str3(p.name, LIMITS.name).trim() || "Remix",
    createdAt: num2(p.createdAt, now, 0, 9e15),
    updatedAt: num2(p.updatedAt, now, 0, 9e15),
    platform,
    aspect: pick(p.aspect, ASPECTS, RECOMMENDED_ASPECT[platform]),
    shots,
    title: {
      enabled: t.enabled === true,
      text: str3(t.text, 120),
      sub: str3(t.sub, 120),
      x: round4(num2(t.x, base.title.x, 0, 1)),
      y: round4(num2(t.y, base.title.y, 0, 1)),
      scale: round32(num2(t.scale, 1, 0.4, 3)),
      color: color(t.color, base.title.color),
      bg: color(t.bg, base.title.bg),
      style: pick(t.style, ["bar", "card", "plain"], "bar"),
      durationSec: round32(num2(t.durationSec, 0, 0, LIMITS.maxSec))
    },
    subtitles: {
      style: {
        enabled: ss.enabled !== false,
        mode: pick(ss.mode, ["plain", "karaoke", "bilingual"], "karaoke"),
        x: round4(num2(ss.x, 0.5, 0, 1)),
        y: round4(num2(ss.y, base.subtitles.style.y, 0, 1)),
        scale: round32(num2(ss.scale, 1, 0.4, 3)),
        color: color(ss.color, "#FFFFFF"),
        highlight: color(ss.highlight, "#FFD400"),
        outline: color(ss.outline, "#000000"),
        box: ss.box === true,
        color2: color(ss.color2, "#FFE7A8")
      },
      cues
    },
    audio: {
      originalVolume: round32(num2(a.originalVolume, 1, 0, 2)),
      loudnorm: a.loudnorm !== false,
      bgm: {
        path: absPath(b2.path),
        volume: round32(num2(b2.volume, 0.25, 0, 1.5)),
        duck: b2.duck !== false,
        fadeIn: round32(num2(b2.fadeIn, 1, 0, 10)),
        fadeOut: round32(num2(b2.fadeOut, 2, 0, 10)),
        offset: round32(num2(b2.offset, 0, 0, LIMITS.maxSec))
      },
      voice: {
        enabled: v.enabled === true,
        source: v.source === "cues" ? "cues" : "shots",
        field: v.field === "text2" ? "text2" : "text",
        provider: pick(v.provider, VOICE_PROVIDERS, "auto"),
        voiceId: str3(v.voiceId, 200),
        lang: typeof v.lang === "string" && /^(auto|[a-z]{2,3}(-[A-Za-z0-9]{2,8})?)$/.test(v.lang) ? v.lang : "auto",
        rate: round32(num2(v.rate, 1, 0.5, 2)),
        gender: v.gender === "male" ? "male" : "female",
        volume: round32(num2(v.volume, 1, 0, 2)),
        duckOriginal: round32(num2(v.duckOriginal, 0.2, 0, 1)),
        subtitlesFollow: v.subtitlesFollow !== false,
        segments: (Array.isArray(v.segments) ? v.segments : []).slice(0, LIMITS.segments).map(normSegment).filter((x) => !!x).sort((x, y) => x.start - y.start)
      }
    },
    layers: (Array.isArray(p.layers) ? p.layers : []).slice(0, LIMITS.layers).map(normLayer).filter((x) => !!x),
    clean: p.clean === true,
    caption: str3(p.caption, LIMITS.caption),
    outputs: (Array.isArray(p.outputs) ? p.outputs : []).map((o) => ({
      path: absPath(o?.path),
      at: num2(o?.at, 0, 0, 9e15),
      kind: o?.kind === "preview" ? "preview" : "full",
      sec: round32(num2(o?.sec, 0, 0, LIMITS.maxSec)),
      encoder: str3(o?.encoder, 40)
    })).filter((o) => !!o.path).slice(-LIMITS.outputs)
  };
  if (p.origin && typeof p.origin === "object") {
    out.origin = {
      kind: pick(p.origin.kind, ["blank", "quick", "replica", "highlight", "narrate", "hook", "recipe", "dub"], "blank"),
      ...typeof p.origin.ref === "string" ? { ref: str3(p.origin.ref, 200) } : {},
      ...typeof p.origin.note === "string" ? { note: str3(p.origin.note, 400) } : {}
    };
  }
  if (typeof p.hookGroup === "string" && /^[A-Za-z0-9_-]{1,40}$/.test(p.hookGroup)) out.hookGroup = p.hookGroup;
  return out;
}
function shotDuration(s2) {
  return Math.max(0.1, (s2.out - s2.in) / (s2.speed || 1));
}
function clampTransition(sec, a, b2) {
  const cap = Math.min(a, b2) * 0.4;
  return round32(Math.max(0, Math.min(sec, cap, 2)));
}
function timeline(p) {
  const shots = p.shots.filter((s2) => s2.enabled);
  const entries = [];
  let t = 0;
  shots.forEach((shot, i) => {
    const dur = round32(shotDuration(shot));
    const next = shots[i + 1];
    const xf = next && shot.transition !== "none" ? clampTransition(shot.transitionSec, dur, shotDuration(next)) : 0;
    entries.push({ shot, index: i, start: round32(t), dur, xfade: xf });
    t += dur - xf;
  });
  return { entries, total: round32(Math.max(0, t)) };
}
function projectDuration(p) {
  return timeline(p).total;
}
function sliceProject(p, from, len) {
  const { entries } = timeline(p);
  const to = from + len;
  const shots = [];
  for (const e of entries) {
    const end = e.start + e.dur;
    if (end <= from + 0.01 || e.start >= to - 0.01) continue;
    const headCut = Math.max(0, from - e.start);
    const tailEnd = Math.min(end, to) - e.start;
    const sp = e.shot.speed || 1;
    shots.push({
      ...e.shot,
      in: round32(e.shot.in + headCut * sp),
      out: round32(e.shot.in + tailEnd * sp),
      ...e.shot.visual ? { visualIn: round32((e.shot.visualIn || 0) + headCut * sp) } : {}
    });
  }
  if (shots.length) shots[shots.length - 1] = { ...shots[shots.length - 1], transition: "none" };
  const shift = (x) => round32(x - from);
  const cues = p.subtitles.cues.filter((c) => c.end > from && c.start < to).map((c) => ({ ...c, start: Math.max(0, shift(c.start)), end: Math.min(len, shift(c.end)) })).filter((c) => c.end > c.start);
  const segments = p.audio.voice.segments.filter((s2) => s2.start < to && s2.start + (s2.dur || 0) > from).filter((s2) => s2.start >= from - 0.01).map((s2) => ({ ...s2, start: shift(s2.start) }));
  const title = { ...p.title };
  if (title.enabled && title.durationSec > 0) {
    const left = title.durationSec - from;
    if (left <= 0) title.enabled = false;
    else title.durationSec = round32(left);
  }
  return {
    ...p,
    shots,
    title,
    subtitles: { style: p.subtitles.style, cues },
    audio: { ...p.audio, bgm: { ...p.audio.bgm, offset: round32(p.audio.bgm.offset + from), fadeIn: from > 0 ? 0 : p.audio.bgm.fadeIn }, voice: { ...p.audio.voice, segments } }
  };
}
function shotVoiceLines(p) {
  return timeline(p).entries.filter((e) => e.shot.text.trim()).map((e) => ({ id: `sh-${e.shot.id}`, start: round32(e.start + 0.15), text: e.shot.text.trim(), slot: round32(Math.max(0.5, e.dur - 0.25)) }));
}
function cueVoiceLines(cues, field) {
  return cues.map((c, i) => ({ id: `cu-${i}`, start: c.start, text: String((field === "text2" ? c.text2 : c.text) || "").trim(), slot: round32(c.end - c.start) })).filter((x) => x.text);
}
function summarize2(p) {
  const first = p.shots.find((s2) => s2.enabled);
  const lastFull = [...p.outputs].reverse().find((o) => o.kind === "full");
  return {
    id: p.id,
    name: p.name,
    createdAt: p.createdAt,
    updatedAt: p.updatedAt,
    platform: p.platform,
    aspect: p.aspect,
    shots: p.shots.length,
    sec: projectDuration(p),
    cover: first ? first.visual || first.src : "",
    lastOutput: lastFull?.path || "",
    ...p.origin ? { origin: p.origin.kind } : {},
    ...p.hookGroup ? { hookGroup: p.hookGroup } : {}
  };
}
function searchProjects(list, q) {
  const k = q.trim().toLowerCase();
  const sorted = [...list].sort((a, b2) => b2.updatedAt - a.updatedAt);
  return k ? sorted.filter((x) => x.name.toLowerCase().includes(k)) : sorted;
}
function recipeFromProject(p, name, now) {
  const first = p.shots[0];
  const { segments: _seg, ...voice } = p.audio.voice;
  return {
    id: newId("r"),
    name: str3(name, LIMITS.name).trim() || p.name,
    createdAt: now,
    platform: p.platform,
    aspect: p.aspect,
    title: { ...p.title, text: p.title.text, sub: p.title.sub },
    subtitleStyle: { ...p.subtitles.style },
    audio: { originalVolume: p.audio.originalVolume, loudnorm: p.audio.loudnorm, bgm: { ...p.audio.bgm }, voice },
    layers: p.layers.map((l) => ({ ...l })),
    clean: p.clean,
    shotDefaults: { fit: first?.fit || "blur", color: first?.color || "none", transition: first?.transition || "none", transitionSec: first?.transitionSec || 0.5, motion: first?.motion || "none" }
  };
}
function normalizeRecipe(raw, now) {
  if (!raw || typeof raw !== "object") return null;
  const asProject = normalizeProject({
    platform: raw.platform,
    aspect: raw.aspect,
    title: raw.title,
    subtitles: { style: raw.subtitleStyle, cues: [] },
    audio: { ...raw.audio || {}, voice: { ...raw.audio?.voice || {}, segments: [] } },
    layers: raw.layers,
    clean: raw.clean,
    shots: [{ src: "/x", kind: "video", in: 0, out: 1, ...raw.shotDefaults || {} }]
  }, now);
  const sd = asProject.shots[0];
  const { segments: _seg, ...voice } = asProject.audio.voice;
  return {
    id: idOf(raw.id, "r"),
    name: str3(raw.name, LIMITS.name).trim() || "Recipe",
    createdAt: num2(raw.createdAt, now, 0, 9e15),
    platform: asProject.platform,
    aspect: asProject.aspect,
    title: asProject.title,
    subtitleStyle: asProject.subtitles.style,
    audio: { originalVolume: asProject.audio.originalVolume, loudnorm: asProject.audio.loudnorm, bgm: asProject.audio.bgm, voice },
    layers: asProject.layers,
    clean: asProject.clean,
    shotDefaults: { fit: sd.fit, color: sd.color, transition: sd.transition, transitionSec: sd.transitionSec, motion: sd.motion }
  };
}
function applyRecipe(p, r) {
  return {
    ...p,
    platform: r.platform,
    aspect: r.aspect,
    title: { ...r.title, text: p.title.text || r.title.text, sub: p.title.sub || r.title.sub },
    subtitles: { style: { ...r.subtitleStyle }, cues: p.subtitles.cues },
    audio: { originalVolume: r.audio.originalVolume, loudnorm: r.audio.loudnorm, bgm: { ...r.audio.bgm }, voice: { ...r.audio.voice, segments: p.audio.voice.segments } },
    layers: r.layers.map((l) => ({ ...l, id: newId("l") })),
    clean: r.clean,
    shots: p.shots.map((s2) => ({ ...s2, ...r.shotDefaults, motion: s2.kind === "image" && r.shotDefaults.motion === "none" ? s2.motion : r.shotDefaults.motion }))
  };
}
function normalizeBrandKit(raw) {
  if (!raw || typeof raw !== "object") return null;
  const badgeText = str3(raw.badgeText, 40).trim();
  const badgeImage = absPath(raw.badgeImage);
  const guideText = str3(raw.guideText, 60).trim();
  if (!badgeText && !badgeImage && !guideText) return null;
  return {
    id: idOf(raw.id, "b"),
    name: str3(raw.name, 40).trim() || badgeText || "Brand",
    badgeText,
    badgeImage,
    corner: pick(raw.corner, ["tl", "tr", "bl", "br"], "tl"),
    color: color(raw.color, "#FFFFFF"),
    bg: color(raw.bg, "#111111"),
    guideText,
    titleBg: color(raw.titleBg, "#E8352E")
  };
}
function brandLayers(kit, safe) {
  const out = [];
  if (kit.badgeText || kit.badgeImage) {
    const left = kit.corner === "tl" || kit.corner === "bl";
    const top = kit.corner === "tl" || kit.corner === "tr";
    out.push({
      id: newId("l"),
      kind: "badge",
      text: kit.badgeText,
      image: kit.badgeImage,
      x: round4(left ? safe.left + 0.1 : 1 - safe.right - 0.1),
      y: round4(top ? safe.top + 0.03 : 1 - safe.bottom - 0.03),
      scale: 1,
      color: kit.color,
      bg: kit.bg,
      opacity: 0.92,
      visible: true
    });
  }
  if (kit.guideText) {
    out.push({ id: newId("l"), kind: "guide", text: kit.guideText, image: "", x: 0.5, y: round4(1 - safe.bottom - 0.035), scale: 1, color: kit.color, bg: kit.bg, opacity: 0.88, visible: true });
  }
  return out;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/analysis.ts
function parseSilence(stderr) {
  const out = [];
  let open = null;
  for (const line of String(stderr || "").split(/\r?\n/)) {
    const s2 = /silence_start[:=]\s*(-?[\d.]+)/.exec(line);
    if (s2) {
      open = Math.max(0, Number(s2[1]));
      continue;
    }
    const e = /silence_end[:=]\s*([\d.]+)/.exec(line);
    if (e && open !== null) {
      out.push({ start: open, end: Number(e[1]) });
      open = null;
    }
  }
  if (open !== null) out.push({ start: open, end: Number.POSITIVE_INFINITY });
  return out;
}
function speechSegments(silences, total, minLen = 0.4, maxLen = 12) {
  const segs = [];
  let t = 0;
  for (const s2 of silences) {
    if (s2.start > t) segs.push({ start: t, end: Math.min(s2.start, total) });
    t = Math.max(t, s2.end);
  }
  if (t < total) segs.push({ start: t, end: total });
  const out = [];
  for (const s2 of segs) {
    const len = s2.end - s2.start;
    if (len < minLen) continue;
    const n = Math.ceil(len / maxLen);
    for (let i = 0; i < n; i += 1) out.push({ start: round32(s2.start + len * i / n), end: round32(s2.start + len * (i + 1) / n) });
  }
  return out;
}
function chapterize(cues, total, minLen = 20, maxLen = 75, pause = 1.2) {
  const out = [];
  if (!cues.length) {
    const n = Math.max(1, Math.round(total / 45));
    for (let i = 0; i < n; i += 1) out.push({ id: i + 1, start: round32(total * i / n), end: round32(total * (i + 1) / n), text: "" });
    return out;
  }
  let curStart = cues[0].start;
  let curEnd = cues[0].start;
  let texts = [];
  const flush = () => {
    if (texts.length) out.push({ id: out.length + 1, start: round32(curStart), end: round32(curEnd), text: texts.join(" ").slice(0, 1200) });
    texts = [];
  };
  for (const c of cues) {
    const gap = c.start - curEnd;
    if (texts.length && (gap >= pause && curEnd - curStart >= minLen || c.end - curStart > maxLen)) {
      flush();
    }
    if (!texts.length) curStart = c.start;
    curEnd = c.end;
    texts.push(c.text);
  }
  flush();
  if (out.length > 1 && out[out.length - 1].end - out[out.length - 1].start < minLen / 2) {
    const last = out.pop();
    const prev = out[out.length - 1];
    prev.end = last.end;
    prev.text = `${prev.text} ${last.text}`.slice(0, 1200);
  }
  return out;
}
function verifyChapterScores(chapters, raw) {
  const byId = new Map(chapters.map((c) => [c.id, c]));
  const items = Array.isArray(raw?.chapters) ? raw.chapters : Array.isArray(raw) ? raw : [];
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const it of items) {
    const id = Number(it?.id);
    const ch = byId.get(id);
    if (!ch || seen.has(id)) continue;
    seen.add(id);
    const score = Math.round(Math.min(100, Math.max(0, Number(it?.score) || 0)));
    const title = String(it?.title || "").trim().slice(0, 60) || ch.text.slice(0, 24);
    out.push({ ...ch, score, title, reason: String(it?.reason || "").trim().slice(0, 160) });
  }
  for (const ch of chapters) if (!seen.has(ch.id)) out.push({ ...ch, score: 0, title: ch.text.slice(0, 24), reason: "" });
  return out.sort((a, b2) => a.start - b2.start);
}
function skinCenterX(data, width, height) {
  const cols = new Array(width).fill(0);
  let n = 0;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const i = (y * width + x) * 4;
      const r = data[i];
      const g = data[i + 1];
      const b2 = data[i + 2];
      const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b2;
      const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b2;
      if (cb >= 77 && cb <= 127 && cr >= 137 && cr <= 173 && r > 60 && r > b2) {
        cols[x] += 1;
        n += 1;
      }
    }
  }
  if (n < width * height * 8e-3) return null;
  let sum2 = 0;
  cols.forEach((c, x) => {
    sum2 += c * (x + 0.5);
  });
  return round32(sum2 / n / width);
}
function medianOf(values) {
  const v = values.filter((x) => typeof x === "number").sort((a, b2) => a - b2);
  if (!v.length) return null;
  const m = Math.floor(v.length / 2);
  return round32(v.length % 2 ? v[m] : (v[m - 1] + v[m]) / 2);
}
function tokens(text) {
  const t = String(text || "").toLowerCase();
  const out = [];
  for (const w of t.match(/[a-z0-9]{2,}/g) || []) out.push(w);
  for (const run2 of t.match(/[\u3400-\u9fff]+/g) || []) {
    const chars = Array.from(run2);
    if (chars.length === 1) out.push(chars[0]);
    for (let i = 0; i + 1 < chars.length; i += 1) out.push(chars[i] + chars[i + 1]);
  }
  return out;
}
function scoreBroll(shotText, cand, df, docs) {
  const q = new Set(tokens(shotText));
  const d = new Set(tokens(cand.label));
  let s2 = 0;
  for (const t of q) if (d.has(t)) s2 += Math.log(1 + docs / (1 + (df.get(t) || 0)));
  return round32(s2);
}
function assignBroll(shotTexts, cands, exclude = /* @__PURE__ */ new Set()) {
  const df = /* @__PURE__ */ new Map();
  for (const c of cands) for (const t of new Set(tokens(c.label))) df.set(t, (df.get(t) || 0) + 1);
  const pairs = [];
  shotTexts.forEach((txt, i) => {
    cands.forEach((c, j) => {
      if (exclude.has(c.path)) return;
      const s2 = scoreBroll(txt, c, df, cands.length);
      if (s2 > 0) pairs.push({ shot: i, cand: j, score: s2 });
    });
  });
  pairs.sort((a, b2) => b2.score - a.score);
  const used = /* @__PURE__ */ new Set();
  const out = shotTexts.map(() => null);
  for (const p of pairs) {
    if (out[p.shot] || used.has(p.cand)) continue;
    out[p.shot] = { path: cands[p.cand].path, score: p.score };
    used.add(p.cand);
  }
  return out;
}
function topCandidates(shotText, cands, n) {
  const df = /* @__PURE__ */ new Map();
  for (const c of cands) for (const t of new Set(tokens(c.label))) df.set(t, (df.get(t) || 0) + 1);
  return cands.map((c) => ({ c, s: scoreBroll(shotText, c, df, cands.length) })).sort((a, b2) => b2.s - a.s).slice(0, n).map((x) => x.c);
}
function longestCommon(a, b2) {
  const norm = (s2) => Array.from(String(s2 || "").toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, ""));
  const x = norm(a);
  const y = norm(b2);
  if (!x.length || !y.length) return 0;
  let best = 0;
  let prev = new Array(y.length + 1).fill(0);
  for (let i = 1; i <= x.length; i += 1) {
    const cur = new Array(y.length + 1).fill(0);
    for (let j = 1; j <= y.length; j += 1) {
      if (x[i - 1] === y[j - 1]) {
        cur[j] = prev[j - 1] + 1;
        if (cur[j] > best) best = cur[j];
      }
    }
    prev = cur;
  }
  return best;
}
function copiesReference(line, reference, limit = 12) {
  return longestCommon(line, reference) >= limit;
}
function verifySkeleton(raw, maxTotal = 180) {
  const r = raw || {};
  const list = Array.isArray(r.shots) ? r.shots : [];
  const shots = [];
  let total = 0;
  for (const it of list.slice(0, 40)) {
    const sec = round32(Math.min(30, Math.max(1, Number(it?.sec) || 0)));
    if (!Number.isFinite(sec) || total + sec > maxTotal) break;
    const role = it?.role === "hook" || it?.role === "cta" ? it.role : "body";
    shots.push({ sec, role, line: String(it?.line || "").trim().slice(0, 300), visual: String(it?.visual || "").trim().slice(0, 200) });
    total += sec;
  }
  if (shots.length) shots[0].role = "hook";
  return { hook: String(r.hook || "").trim().slice(0, 200), shots: shots.length >= 2 ? shots : [] };
}
function verifyNarration(raw, total, charsPerSec2) {
  const list = Array.isArray(raw?.shots) ? raw.shots : [];
  const out = [];
  let last = 0;
  for (const it of list.slice(0, 60)) {
    let start = Number(it?.start);
    let end = Number(it?.end);
    if (!Number.isFinite(start) || !Number.isFinite(end)) continue;
    start = Math.max(start, last);
    end = Math.min(end, total);
    if (end - start < 0.8) continue;
    const budget = Math.max(4, Math.floor((end - start) * charsPerSec2));
    const line = String(it?.line || "").trim();
    out.push({ start: round32(start), end: round32(end), line: Array.from(line).slice(0, budget).join(""), visual: String(it?.visual || "").trim().slice(0, 200) });
    last = end;
  }
  return out;
}
function verifyHooks(raw, shotCount, max = 5) {
  const list = Array.isArray(raw?.hooks) ? raw.hooks : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const it of list) {
    const hook = String(it?.hook || "").trim().slice(0, 120);
    const key = hook.replace(/\s+/g, "");
    if (!hook || seen.has(key)) continue;
    const shot = Math.floor(Number(it?.shot));
    seen.add(key);
    out.push({
      hook,
      title: String(it?.title || "").trim().slice(0, 40) || hook.slice(0, 16),
      shot: Number.isFinite(shot) && shot >= 0 && shot < shotCount ? shot : 0,
      sec: round32(Math.min(3, Math.max(1.5, Number(it?.sec) || 3)))
    });
    if (out.length >= max) break;
  }
  return out;
}
function unsupportedNumbers(text, source) {
  const norm = (s2) => s2.replace(/(\d)[,\uff0c](?=\d{3})/g, "$1");
  const src = norm(source);
  const nums = norm(text).match(/\d+(?:\.\d+)?/g) || [];
  return [...new Set(nums)].filter((n) => !src.includes(n));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/dubbing.ts
var CHARS_PER_SEC = {
  zh: 4.4,
  ja: 6.5,
  ko: 5,
  en: 14,
  es: 15,
  fr: 14.5,
  de: 13,
  pt: 14.5,
  it: 14.5,
  ru: 13,
  ar: 11.5,
  vi: 13.5,
  ms: 14,
  id: 14,
  th: 9,
  tr: 13
};
function langKey(lang) {
  return String(lang || "").toLowerCase().split(/[-_]/)[0];
}
function charsPerSec(lang) {
  return CHARS_PER_SEC[langKey(lang)] || 13;
}
function speechLength(text, lang) {
  const k = langKey(lang);
  const t = String(text || "").trim();
  if (k === "zh" || k === "ja" || k === "ko") return Array.from(t.replace(/[\s\p{P}\p{S}]/gu, "")).length;
  return Array.from(t).length;
}
function charBudget(slotSec, lang) {
  return Math.max(2, Math.floor(slotSec * charsPerSec(lang) * 0.95));
}
function condenseBudget(currentChars, actualSec, slotSec) {
  if (actualSec <= 0) return currentChars;
  return Math.max(2, Math.floor(currentChars * slotSec / actualSec * 0.95));
}
var MAX_TEMPO = 1.15;
function judgeFit(actualSec, slotSec, currentChars, roundsLeft) {
  if (actualSec <= slotSec * 1.03) return { kind: "fits" };
  if (roundsLeft > 0) return { kind: "condense", budget: condenseBudget(currentChars, actualSec, slotSec) };
  const need = actualSec / slotSec;
  if (need <= MAX_TEMPO) return { kind: "tempo", tempo: Math.round(need * 1e3) / 1e3 };
  return { kind: "over", tempo: MAX_TEMPO };
}
function verifyLines(raw, ids3) {
  const ok = new Set(ids3);
  const out = /* @__PURE__ */ new Map();
  const list = Array.isArray(raw?.lines) ? raw.lines : [];
  for (const it of list) {
    const id = String(it?.id ?? "");
    const text = String(it?.text ?? "").replace(/\s+/g, " ").trim();
    if (ok.has(id) && text && !out.has(id)) out.set(id, text.slice(0, 600));
  }
  return out;
}
function langName2(lang) {
  const m = {
    zh: "Simplified Chinese",
    en: "English",
    ja: "Japanese",
    ko: "Korean",
    es: "Spanish",
    fr: "French",
    de: "German",
    pt: "Portuguese",
    it: "Italian",
    ru: "Russian",
    ar: "Arabic",
    vi: "Vietnamese",
    ms: "Malay",
    id: "Indonesian",
    th: "Thai",
    tr: "Turkish"
  };
  return m[langKey(lang)] || lang;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/overlay.ts
var import_node_fs10 = require("node:fs");
var import_canvas = require("npm:@napi-rs/canvas");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/layout.ts
var FONT_STACK = '"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans CJK SC", "Noto Sans", "Arial Unicode MS", "Geeza Pro", "Segoe UI", sans-serif';
function titleFontPx(w, h, scale) {
  return Math.max(8, Math.round(Math.min(w, h) * 0.068 * scale));
}
function titleSubFontPx(w, h, scale) {
  return Math.max(6, Math.round(titleFontPx(w, h, scale) * 0.6));
}
function layerFontPx(kind, w, h, scale) {
  const k = kind === "badge" ? 0.034 : kind === "guide" ? 0.038 : 0.05;
  return Math.max(6, Math.round(Math.min(w, h) * k * scale));
}
function imageLayerWidth(w, scale) {
  return Math.round(w * 0.22 * scale);
}
var MAX_TEXT_WIDTH = 0.84;
function wrapLines(text, maxWidth, measure, maxLines = 3) {
  const out = [];
  for (const para of String(text || "").split(/\r?\n/)) {
    const tokens2 = para.match(/[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]|[^\s\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]+|\s+/g) || [];
    let cur = "";
    for (const tok of tokens2) {
      const next = cur + tok;
      if (measure(next.trimEnd()) > maxWidth && cur.trim()) {
        out.push(cur.trim());
        cur = tok.trimStart();
      } else {
        cur = next;
      }
    }
    if (cur.trim()) out.push(cur.trim());
  }
  if (out.length <= maxLines) return out;
  const kept = out.slice(0, maxLines);
  let last = kept[maxLines - 1];
  while (last && measure(`${last}\u2026`) > maxWidth) last = last.slice(0, -1);
  kept[maxLines - 1] = `${last}\u2026`;
  return kept;
}
function layoutCard(card, w, h, measure) {
  const maxW = w * 0.84;
  let titlePx = Math.round(w * 0.072);
  let bodyPx = Math.round(w * 0.042);
  for (let pass = 0; pass < 4; pass += 1) {
    const titleLines = wrapLines(card.title, maxW, (s2) => measure(s2, titlePx), 3);
    const bodyLines = wrapLines(card.body, maxW, (s2) => measure(s2, bodyPx), 7);
    const blockH = titleLines.length * titlePx * 1.3 + (bodyLines.length ? bodyPx * 0.8 + bodyLines.length * bodyPx * 1.5 : 0);
    const room = h * 0.46;
    if (blockH <= room || pass === 3) {
      return { titleLines, bodyLines, titlePx, bodyPx, top: Math.round(h - h * 0.07 - Math.min(blockH, room)) };
    }
    titlePx = Math.round(titlePx * 0.88);
    bodyPx = Math.round(bodyPx * 0.9);
  }
  return { titleLines: [], bodyLines: [], titlePx, bodyPx, top: 0 };
}
function coverRect(srcW, srcH, dstW, dstH, focusX = 0.5, focusY = 0.5) {
  const k = Math.max(dstW / srcW, dstH / srcH);
  const sw = dstW / k;
  const sh = dstH / k;
  return { sx: (srcW - sw) * focusX, sy: (srcH - sh) * focusY, sw, sh };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/overlay.ts
function font(px, weight = 700) {
  return `${weight} ${px}px ${FONT_STACK}`;
}
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, h / 2, w / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function hexA(hex, a) {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] || "000000";
  return `rgba(${parseInt(h.slice(0, 2), 16)},${parseInt(h.slice(2, 4), 16)},${parseInt(h.slice(4, 6), 16)},${a})`;
}
function strokeText(ctx, text, x, y, px, fill) {
  ctx.lineJoin = "round";
  ctx.lineWidth = Math.max(2, px * 0.16);
  ctx.strokeStyle = "rgba(0,0,0,0.85)";
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
function textBlock(ctx, lines, cx, cy, px, color2, bg, radius, lineH = 1.28) {
  if (!lines.length) return;
  ctx.font = font(px);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const widths = lines.map((l) => ctx.measureText(l).width);
  const pad3 = px * 0.45;
  const bw = Math.max(...widths) + pad3 * 2;
  const bh = lines.length * px * lineH + pad3 * 1.2;
  const top = cy - bh / 2;
  if (bg) {
    ctx.fillStyle = bg;
    roundRect(ctx, cx - bw / 2, top, bw, bh, radius);
    ctx.fill();
  }
  lines.forEach((l, i) => {
    const y = top + pad3 * 0.6 + px * lineH * (i + 0.5);
    if (bg) {
      ctx.fillStyle = color2;
      ctx.fillText(l, cx, y);
    } else {
      strokeText(ctx, l, cx, y, px, color2);
    }
  });
}
function drawTitlePng(p, w, h, out) {
  const t = p.title;
  if (!t.enabled || !t.text.trim()) return false;
  const c = (0, import_canvas.createCanvas)(w, h);
  const ctx = c.getContext("2d");
  const px = titleFontPx(w, h, t.scale);
  const subPx = titleSubFontPx(w, h, t.scale);
  ctx.font = font(px, 800);
  const lines = wrapLines(t.text, w * MAX_TEXT_WIDTH - px, (s2) => ctx.measureText(s2).width, 3);
  ctx.font = font(subPx, 600);
  const subLines = t.sub.trim() ? wrapLines(t.sub, w * MAX_TEXT_WIDTH - px, (s2) => ctx.measureText(s2).width, 2) : [];
  const cx = t.x * w;
  const cy = t.y * h;
  const mainH = lines.length * px * 1.25;
  const subH = subLines.length * subPx * 1.3;
  const plain = p.clean || t.style === "plain";
  if (plain) {
    textBlock(ctx, lines, cx, cy - subH / 2, px, t.color, null, 0, 1.25);
    if (subLines.length) textBlock(ctx, subLines, cx, cy + mainH / 2 + subH / 2 - subPx * 0.2, subPx, t.color, null, 0, 1.3);
  } else if (t.style === "card") {
    ctx.font = font(px, 800);
    const mw = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.font = font(subPx, 600);
    const sw = subLines.length ? Math.max(...subLines.map((l) => ctx.measureText(l).width)) : 0;
    const pad3 = px * 0.6;
    const bw = Math.max(mw, sw) + pad3 * 2;
    const bh = mainH + subH + pad3 * 1.4;
    ctx.fillStyle = hexA(t.bg, 0.92);
    ctx.shadowColor = "rgba(0,0,0,0.35)";
    ctx.shadowBlur = px * 0.5;
    roundRect(ctx, cx - bw / 2, cy - bh / 2, bw, bh, px * 0.4);
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = t.color;
    ctx.font = font(px, 800);
    lines.forEach((l, i) => ctx.fillText(l, cx, cy - bh / 2 + pad3 * 0.7 + px * 1.25 * (i + 0.5)));
    ctx.font = font(subPx, 600);
    subLines.forEach((l, i) => ctx.fillText(l, cx, cy - bh / 2 + pad3 * 0.7 + mainH + subPx * 1.3 * (i + 0.5)));
  } else {
    ctx.font = font(px, 800);
    textBlock(ctx, lines, cx, cy - subH / 2, px, t.color, hexA(t.bg, 0.95), px * 0.22, 1.25);
    if (subLines.length) {
      ctx.font = font(subPx, 600);
      textBlock(ctx, subLines, cx, cy + mainH / 2 + subH / 2 + subPx * 0.3, subPx, "#FFFFFF", "rgba(0,0,0,0.72)", subPx * 0.2, 1.3);
    }
  }
  (0, import_node_fs10.writeFileSync)(out, c.toBuffer("image/png"));
  return true;
}
async function drawLayer(ctx, l, w, h, clean) {
  const cx = l.x * w;
  const cy = l.y * h;
  ctx.globalAlpha = l.opacity;
  if (l.kind === "image" || l.kind === "badge" && l.image) {
    try {
      const img = await (0, import_canvas.loadImage)(l.image);
      const iw = l.kind === "image" ? imageLayerWidth(w, l.scale) : Math.round(layerFontPx("badge", w, h, l.scale) * 1.8 * (img.width / img.height));
      const ih = Math.round(iw * (img.height / img.width));
      if (l.kind === "badge" && l.text) {
        const px2 = layerFontPx("badge", w, h, l.scale);
        ctx.font = font(px2);
        const tw = ctx.measureText(l.text).width;
        const total = iw + px2 * 0.4 + tw;
        const left = cx - total / 2;
        if (!clean) {
          ctx.fillStyle = hexA(l.bg, 0.78);
          roundRect(ctx, left - px2 * 0.4, cy - ih / 2 - px2 * 0.25, total + px2 * 0.8, ih + px2 * 0.5, (ih + px2 * 0.5) / 2);
          ctx.fill();
        }
        ctx.drawImage(img, left, cy - ih / 2, iw, ih);
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        if (clean) strokeText(ctx, l.text, left + iw + px2 * 0.4, cy, px2, l.color);
        else {
          ctx.fillStyle = l.color;
          ctx.fillText(l.text, left + iw + px2 * 0.4, cy);
        }
      } else {
        ctx.drawImage(img, cx - iw / 2, cy - ih / 2, iw, ih);
      }
    } catch {
    }
    ctx.globalAlpha = 1;
    return;
  }
  const px = layerFontPx(l.kind, w, h, l.scale);
  ctx.font = font(px);
  const lines = wrapLines(l.text, w * MAX_TEXT_WIDTH, (s2) => ctx.measureText(s2).width, l.kind === "text" ? 3 : 1);
  const bg = clean ? null : l.kind === "text" ? null : hexA(l.bg, l.kind === "guide" ? 0.7 : 0.78);
  textBlock(ctx, lines, cx, cy, px, l.color, bg, px, 1.25);
  ctx.globalAlpha = 1;
}
async function drawLayersPng(p, w, h, out) {
  const layers = p.layers.filter((l) => l.visible);
  if (!layers.length) return false;
  const c = (0, import_canvas.createCanvas)(w, h);
  const ctx = c.getContext("2d");
  for (const l of layers) await drawLayer(ctx, l, w, h, p.clean);
  (0, import_node_fs10.writeFileSync)(out, c.toBuffer("image/png"));
  return true;
}
async function drawContactSheet(frames, cols, cellW, out) {
  const imgs = [];
  for (const f of frames) {
    try {
      imgs.push({ img: await (0, import_canvas.loadImage)(f.file), sec: f.sec });
    } catch {
    }
  }
  if (!imgs.length) throw new Error("no frames");
  const ratio = imgs[0].img.height / imgs[0].img.width;
  const cellH = Math.round(cellW * ratio);
  const rows = Math.ceil(imgs.length / cols);
  const gap = 6;
  const c = (0, import_canvas.createCanvas)(cols * cellW + (cols + 1) * gap, rows * cellH + (rows + 1) * gap);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#111111";
  ctx.fillRect(0, 0, c.width, c.height);
  imgs.forEach((f, i) => {
    const x = gap + i % cols * (cellW + gap);
    const y = gap + Math.floor(i / cols) * (cellH + gap);
    const r = coverRect(f.img.width, f.img.height, cellW, cellH);
    ctx.drawImage(f.img, r.sx, r.sy, r.sw, r.sh, x, y, cellW, cellH);
    const label = `#${i + 1}  ${Math.floor(f.sec / 60)}:${String(Math.floor(f.sec % 60)).padStart(2, "0")}.${Math.floor(f.sec % 1 * 10)}`;
    const px = Math.max(12, Math.round(cellW * 0.075));
    ctx.font = font(px);
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = "rgba(0,0,0,0.7)";
    ctx.fillRect(x, y, tw + px * 0.8, px * 1.5);
    ctx.fillStyle = "#FFD400";
    ctx.fillText(label, x + px * 0.4, y + px * 0.25);
  });
  (0, import_node_fs10.writeFileSync)(out, c.toBuffer("image/jpeg", 85));
  return { width: c.width, height: c.height };
}
async function drawCard(opts) {
  const { w, h } = opts;
  const c = (0, import_canvas.createCanvas)(w, h);
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#1B1B1F";
  ctx.fillRect(0, 0, w, h);
  if (opts.image) {
    try {
      const img = await (0, import_canvas.loadImage)(opts.image);
      const r = coverRect(img.width, img.height, w, h, 0.5, 0.4);
      ctx.drawImage(img, r.sx, r.sy, r.sw, r.sh, 0, 0, w, h);
    } catch {
    }
  }
  const measure = (s2, px) => {
    ctx.font = font(px);
    return ctx.measureText(s2).width;
  };
  const lay = layoutCard(opts.card, w, h, measure);
  const grad = ctx.createLinearGradient(0, lay.top - h * 0.12, 0, h);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(0.35, "rgba(0,0,0,0.55)");
  grad.addColorStop(1, "rgba(0,0,0,0.85)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, lay.top - h * 0.12, w, h - lay.top + h * 0.12);
  const rtl = /[\u0590-\u08ff]/.test(`${opts.card.title}${opts.card.body}`);
  const left = w * 0.08;
  const x = rtl ? w - left : left;
  let y = lay.top;
  ctx.textAlign = rtl ? "right" : "left";
  ctx.textBaseline = "top";
  ctx.fillStyle = opts.accent;
  const barW = lay.titlePx * 1.4;
  ctx.fillRect(rtl ? x - barW : x, y - lay.titlePx * 0.35, barW, Math.max(4, lay.titlePx * 0.12));
  ctx.font = font(lay.titlePx, 800);
  ctx.fillStyle = "#FFFFFF";
  for (const l of lay.titleLines) {
    ctx.fillText(l, x, y);
    y += lay.titlePx * 1.3;
  }
  if (lay.bodyLines.length) {
    y += lay.bodyPx * 0.8;
    ctx.font = font(lay.bodyPx, 500);
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    for (const l of lay.bodyLines) {
      ctx.fillText(l, x, y);
      y += lay.bodyPx * 1.5;
    }
  }
  const tagPx = Math.round(w * 0.032);
  ctx.font = font(tagPx);
  const page = `${opts.index + 1} / ${opts.total}`;
  const pw = ctx.measureText(page).width + tagPx;
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  roundRect(ctx, w - pw - w * 0.05, h * 0.04, pw, tagPx * 1.6, tagPx * 0.8);
  ctx.fill();
  ctx.fillStyle = "#FFFFFF";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.fillText(page, w - pw / 2 - w * 0.05, h * 0.04 + tagPx * 0.8);
  if (opts.badge) {
    const bw = ctx.measureText(opts.badge).width + tagPx * 1.2;
    ctx.fillStyle = hexA(opts.accent, 0.9);
    roundRect(ctx, w * 0.05, h * 0.04, bw, tagPx * 1.6, tagPx * 0.8);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(opts.badge, w * 0.05 + bw / 2, h * 0.04 + tagPx * 0.8);
  }
  (0, import_node_fs10.writeFileSync)(opts.out, c.toBuffer("image/png"));
}
async function readPixels(file, maxW = 96) {
  try {
    const img = await (0, import_canvas.loadImage)(file);
    const k = Math.min(1, maxW / img.width);
    const w = Math.max(1, Math.round(img.width * k));
    const h = Math.max(1, Math.round(img.height * k));
    const c = (0, import_canvas.createCanvas)(w, h);
    const ctx = c.getContext("2d");
    ctx.drawImage(img, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h);
    return { data: d.data, width: w, height: h };
  } catch {
    return null;
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/patch.ts
var SHOT_FIELDS = ["in", "out", "speed", "color", "transition", "transitionSec", "fit", "zoom", "motion", "mute", "volume", "text", "note", "enabled", "focusX"];
var TITLE_FIELDS = ["enabled", "text", "sub", "style", "durationSec", "color", "bg", "y", "scale"];
var SUBTITLE_FIELDS = ["enabled", "mode", "y", "scale", "color", "highlight", "box"];
var AUDIO_FIELDS = ["originalVolume", "loudnorm", "bgmVolume", "bgmDuck", "voiceEnabled", "voiceRate", "voiceGender"];
var PROJECT_FIELDS = ["aspect", "platform", "clean", "caption", "name"];
var FIELDS = {
  shot: SHOT_FIELDS,
  title: TITLE_FIELDS,
  subtitles: SUBTITLE_FIELDS,
  audio: AUDIO_FIELDS,
  project: PROJECT_FIELDS
};
function audioGet(p, f) {
  switch (f) {
    case "originalVolume":
      return p.audio.originalVolume;
    case "loudnorm":
      return p.audio.loudnorm;
    case "bgmVolume":
      return p.audio.bgm.volume;
    case "bgmDuck":
      return p.audio.bgm.duck;
    case "voiceEnabled":
      return p.audio.voice.enabled;
    case "voiceRate":
      return p.audio.voice.rate;
    case "voiceGender":
      return p.audio.voice.gender;
    default:
      return void 0;
  }
}
function audioSet(p, f, v) {
  switch (f) {
    case "originalVolume":
      p.audio.originalVolume = v;
      break;
    case "loudnorm":
      p.audio.loudnorm = v;
      break;
    case "bgmVolume":
      p.audio.bgm.volume = v;
      break;
    case "bgmDuck":
      p.audio.bgm.duck = v;
      break;
    case "voiceEnabled":
      p.audio.voice.enabled = v;
      break;
    case "voiceRate":
      p.audio.voice.rate = v;
      break;
    case "voiceGender":
      p.audio.voice.gender = v;
      break;
    default:
      break;
  }
}
function readField(p, op) {
  switch (op.target) {
    case "shot":
      return p.shots[op.index]?.[op.field];
    case "title":
      return p.title[op.field];
    case "subtitles":
      return p.subtitles.style[op.field];
    case "audio":
      return audioGet(p, op.field);
    default:
      return p[op.field];
  }
}
function parseOps(raw) {
  const list = Array.isArray(raw?.ops) ? raw.ops : Array.isArray(raw) ? raw : [];
  const ops = [];
  const skipped = [];
  for (const it of list.slice(0, 60)) {
    const op = it?.op;
    const target = it?.target;
    if (!["set", "remove", "move", "duplicate"].includes(op)) {
      skipped.push({ op: it, reason: "bad_op" });
      continue;
    }
    if (!(target in FIELDS)) {
      skipped.push({ op: it, reason: "bad_target" });
      continue;
    }
    if (op !== "set" && target !== "shot") {
      skipped.push({ op: it, reason: "bad_target" });
      continue;
    }
    if (op === "set" && !FIELDS[target].includes(String(it?.field))) {
      skipped.push({ op: it, reason: "bad_field" });
      continue;
    }
    const o = { op, target };
    if (it?.index !== void 0) o.index = Math.floor(Number(it.index));
    if (it?.to !== void 0) o.to = Math.floor(Number(it.to));
    if (op === "set") {
      o.field = String(it.field);
      o.value = it.value;
    }
    ops.push(o);
  }
  return { ops, skipped };
}
function applyPatch(base, ops, now) {
  const draft = JSON.parse(JSON.stringify(base));
  const changes = [];
  const skipped = [];
  const n = base.shots.length;
  const sets = ops.filter((o) => o.op === "set");
  const structural = ops.filter((o) => o.op !== "set");
  for (const o of sets) {
    if (o.target === "shot" && (!Number.isInteger(o.index) || o.index < 0 || o.index >= n)) {
      skipped.push({ op: o, reason: "bad_index" });
      continue;
    }
    const before = readField(base, o);
    if (o.target === "shot") draft.shots[o.index][o.field] = o.value;
    else if (o.target === "title") draft.title[o.field] = o.value;
    else if (o.target === "subtitles") draft.subtitles.style[o.field] = o.value;
    else if (o.target === "audio") audioSet(draft, o.field, o.value);
    else draft[o.field] = o.value;
    changes.push({ op: "set", target: o.target, index: o.index, field: o.field, before });
  }
  const ids3 = draft.shots.map((s2) => s2.id);
  const byIndex = (i) => draft.shots.find((s2) => s2.id === ids3[i]);
  const sorted = [...structural].sort((a, b2) => (b2.index ?? -1) - (a.index ?? -1));
  for (const o of sorted) {
    const i = o.index;
    if (!Number.isInteger(i) || i < 0 || i >= n || !byIndex(i)) {
      skipped.push({ op: o, reason: "bad_index" });
      continue;
    }
    const cur = draft.shots.indexOf(byIndex(i));
    if (o.op === "remove") {
      draft.shots.splice(cur, 1);
      changes.push({ op: "remove", target: "shot", index: i });
    } else if (o.op === "duplicate") {
      const copy = { ...draft.shots[cur], id: `${draft.shots[cur].id}d${Math.random().toString(36).slice(2, 5)}` };
      draft.shots.splice(cur + 1, 0, copy);
      changes.push({ op: "duplicate", target: "shot", index: i });
    } else {
      const to = o.to;
      if (!Number.isInteger(to) || to < 0 || to >= draft.shots.length) {
        skipped.push({ op: o, reason: "bad_index" });
        continue;
      }
      const [s2] = draft.shots.splice(cur, 1);
      draft.shots.splice(to, 0, s2);
      changes.push({ op: "move", target: "shot", index: i, to });
    }
  }
  const project = normalizeProject({ ...draft, updatedAt: now }, now);
  const finalChanges = [];
  for (const c of changes) {
    if (c.op !== "set") {
      finalChanges.push(c);
      continue;
    }
    const id = c.target === "shot" ? base.shots[c.index]?.id : "";
    const target = c.target === "shot" ? project.shots.find((s2) => s2.id === id) : null;
    const after = c.target === "shot" ? target?.[c.field] : readField(project, { op: "set", target: c.target, field: c.field });
    if (c.target === "shot" && !target) {
      finalChanges.push({ ...c, after: void 0 });
      continue;
    }
    if (JSON.stringify(after) === JSON.stringify(c.before)) {
      skipped.push({ op: c, reason: "no_change" });
      continue;
    }
    finalChanges.push({ ...c, after });
  }
  return { project, changes: finalChanges, skipped };
}
function projectBrief(p) {
  const base = (s2) => s2.split(/[\\/]/).pop() || s2;
  return {
    name: p.name,
    platform: p.platform,
    aspect: p.aspect,
    clean: p.clean,
    title: { enabled: p.title.enabled, text: p.title.text, sub: p.title.sub, style: p.title.style, durationSec: p.title.durationSec },
    subtitles: { enabled: p.subtitles.style.enabled, mode: p.subtitles.style.mode, cues: p.subtitles.cues.length },
    audio: { originalVolume: p.audio.originalVolume, loudnorm: p.audio.loudnorm, bgm: !!p.audio.bgm.path, bgmVolume: p.audio.bgm.volume, voiceEnabled: p.audio.voice.enabled },
    shots: p.shots.map((s2, i) => ({
      index: i,
      file: base(s2.visual || s2.src),
      kind: s2.kind,
      in: s2.in,
      out: s2.out,
      speed: s2.speed,
      color: s2.color,
      fit: s2.fit,
      zoom: s2.zoom,
      motion: s2.motion,
      transition: s2.transition,
      mute: s2.mute,
      enabled: s2.enabled,
      text: s2.text.slice(0, 200),
      note: s2.note.slice(0, 200)
    }))
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/prompts.ts
var JSON_ONLY = "\u53EA\u8F93\u51FA\u4E00\u4E2A JSON \u5BF9\u8C61\uFF0C\u4E0D\u8981\u4EFB\u4F55\u89E3\u91CA\u3001\u4E0D\u8981\u4EE3\u7801\u5757\u6807\u8BB0\u3002";
var OPS_SPEC = [
  "\u53EF\u7528\u7684\u4FEE\u6539\u64CD\u4F5C\uFF08ops \u6570\u7EC4\uFF0C\u6BCF\u9879\u4E00\u4E2A\u5BF9\u8C61\uFF09\uFF1A",
  '- {"op":"set","target":"shot","index":\u955C\u53F7(0\u8D77),"field":\u5B57\u6BB5,"value":\u503C}\uFF1B\u955C\u5934\u5B57\u6BB5\uFF1A' + SHOT_FIELDS.join(", "),
  `  \u53D6\u503C\uFF1Acolor \u2208 ${COLOR_GRADES.join("/")}\uFF1Btransition \u2208 ${TRANSITIONS.join("/")}\uFF1Bfit \u2208 ${FIT_MODES.join("/")}\uFF1Bmotion \u2208 ${MOTIONS.join("/")}\uFF1Bspeed 0.25\u20134\uFF1Bin/out \u662F\u7D20\u6750\u91CC\u7684\u79D2\u6570\uFF1Bvolume 0\u20132`,
  '- {"op":"set","target":"title","field":\u5B57\u6BB5,"value":\u503C}\uFF1B\u6807\u9898\u6846\u5B57\u6BB5\uFF1A' + TITLE_FIELDS.join(", ") + "\uFF08style \u2208 bar/card/plain\uFF0CdurationSec 0=\u5168\u7A0B\uFF09",
  '- {"op":"set","target":"subtitles","field":\u5B57\u6BB5,"value":\u503C}\uFF1B\u5B57\u5E55\u5B57\u6BB5\uFF1A' + SUBTITLE_FIELDS.join(", ") + "\uFF08mode \u2208 plain/karaoke/bilingual\uFF09",
  '- {"op":"set","target":"audio","field":\u5B57\u6BB5,"value":\u503C}\uFF1B\u58F0\u97F3\u5B57\u6BB5\uFF1A' + AUDIO_FIELDS.join(", ") + "\uFF08\u97F3\u91CF 0\u20131\uFF09",
  '- {"op":"set","target":"project","field":\u5B57\u6BB5,"value":\u503C}\uFF1B\u5DE5\u7A0B\u5B57\u6BB5\uFF1A' + PROJECT_FIELDS.join(", ") + `\uFF08aspect \u2208 ${ASPECTS.join("/")}\uFF09`,
  '- {"op":"remove","target":"shot","index":\u955C\u53F7}\uFF1B{"op":"move","target":"shot","index":\u955C\u53F7,"to":\u65B0\u4F4D\u7F6E}\uFF1B{"op":"duplicate","target":"shot","index":\u955C\u53F7}',
  "\u955C\u53F7\u4E00\u5F8B\u6309\u300C\u4FEE\u6539\u524D\u300D\u7684\u5DE5\u7A0B\u7F16\u53F7\u3002\u4E0D\u80FD\u65B0\u589E\u7D20\u6750\uFF0C\u4E0D\u80FD\u6539\u7D20\u6750\u8DEF\u5F84\u3002"
].join("\n");
function editPrompt(brief, instruction) {
  return [
    "\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u4FEE\u6539\u4ED6\u81EA\u5DF1\u7684\u89C6\u9891\u526A\u8F91\u5DE5\u7A0B\u3002\u4E0B\u9762\u662F\u5DE5\u7A0B\u6458\u8981\uFF08JSON\uFF09\u548C\u4ED6\u7684\u4FEE\u6539\u8981\u6C42\u3002",
    "\u628A\u8981\u6C42\u7FFB\u8BD1\u6210\u6700\u5C11\u7684\u4FEE\u6539\u64CD\u4F5C\uFF1B\u8981\u6C42\u91CC\u6CA1\u63D0\u7684\u4E0D\u8981\u52A8\uFF1B\u505A\u4E0D\u5230\u7684\uFF08\u6BD4\u5982\u8981\u65B0\u7D20\u6750\uFF09\u4E0D\u8981\u786C\u51D1\uFF0C\u5728 explain \u91CC\u8BF4\u660E\u3002",
    OPS_SPEC,
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"ops":[...],"explain":"\u4E00\u53E5\u8BDD\u8BF4\u660E\u4F60\u6539\u4E86\u4EC0\u4E48 / \u54EA\u4E9B\u505A\u4E0D\u5230"}',
    JSON_ONLY,
    "\u3010\u5DE5\u7A0B\u6458\u8981\u3011",
    JSON.stringify(brief),
    "\u3010\u4FEE\u6539\u8981\u6C42\u3011",
    instruction.slice(0, 1e3)
  ].join("\n");
}
function directorPrompt(brief, platformName) {
  return [
    `\u4F60\u662F\u77ED\u89C6\u9891\u526A\u8F91\u5BFC\u6F14\uFF0C\u5728\u5E2E\u521B\u4F5C\u8005\u68C0\u67E5\u4ED6\u81EA\u5DF1\u7684\u526A\u8F91\u5DE5\u7A0B\uFF0C\u76EE\u6807\u5E73\u53F0\uFF1A${platformName}\u3002`,
    "\u4ECE\u8282\u594F\uFF08\u524D 3 \u79D2\u94A9\u5B50\u3001\u955C\u5934\u65F6\u957F\uFF09\u3001\u5B57\u5E55\u53EF\u8BFB\u6027\u3001\u8F6C\u573A\u3001\u58F0\u97F3\uFF08\u914D\u4E50 / \u539F\u58F0 / \u914D\u97F3\uFF09\u3001\u6807\u9898\u6846\u51E0\u65B9\u9762\u7ED9 3\u20136 \u6761\u5177\u4F53\u5EFA\u8BAE\u3002",
    "\u6BCF\u6761\u5EFA\u8BAE\u5C3D\u91CF\u9644\u4E0A\u80FD\u76F4\u63A5\u6267\u884C\u7684 ops\uFF1B\u53EA\u662F\u63D0\u9192\u3001\u6CA1\u6CD5\u81EA\u52A8\u6539\u7684\uFF0Cops \u7ED9\u7A7A\u6570\u7EC4\u3002\u4E0D\u8981\u7F16\u9020\u5DE5\u7A0B\u91CC\u6CA1\u6709\u7684\u5185\u5BB9\u3002",
    OPS_SPEC,
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"suggestions":[{"text":"\u5EFA\u8BAE\uFF08\u4E00\u53E5\u8BDD\uFF0C\u8BF4\u6E05\u4E3A\u4EC0\u4E48\uFF09","ops":[...]}]}',
    JSON_ONLY,
    "\u3010\u5DE5\u7A0B\u6458\u8981\u3011",
    JSON.stringify(brief)
  ].join("\n");
}
function lookPrompt(count) {
  return [
    `\u8FD9\u662F\u4E00\u5F20\u62FC\u56FE\uFF0C\u6309\u987A\u5E8F\u662F\u4E00\u6761\u89C6\u9891\u526A\u8F91\u5DE5\u7A0B\u91CC ${count} \u4E2A\u955C\u5934\u5404\u81EA\u4E2D\u95F4\u4E00\u5E27\uFF0C\u5DE6\u4E0A\u89D2\u6807\u7740\u300C#\u955C\u53F7 \u65F6\u95F4\u300D\u3002`,
    "\u8BF7\u9010\u955C\u63CF\u8FF0\u753B\u9762\u91CC\u771F\u5B9E\u80FD\u770B\u5230\u7684\u5185\u5BB9\uFF08\u4E3B\u4F53\u3001\u52A8\u4F5C\u3001\u573A\u666F\u3001\u753B\u9762\u4E0A\u7684\u6587\u5B57\uFF09\uFF0C\u6BCF\u955C\u4E0D\u8D85\u8FC7 30 \u5B57\uFF1B\u770B\u4E0D\u6E05\u5C31\u5199\u300C\u770B\u4E0D\u6E05\u300D\uFF0C\u4E0D\u8981\u731C\u6D4B\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"shots":[{"n":\u955C\u53F7(\u4ECE1\u5F00\u59CB),"note":"\u753B\u9762\u63CF\u8FF0"}]}',
    JSON_ONLY
  ].join("\n");
}
function titlesPrompt(text, platformName) {
  return [
    `\u4E3A\u4E00\u6761${platformName}\u77ED\u89C6\u9891\u8D77 5 \u4E2A\u6807\u9898\u6846\u6587\u6848\uFF08\u89C6\u9891\u5F00\u5934\u5927\u5B57\uFF09\uFF0C\u6BCF\u4E2A\u4E0D\u8D85\u8FC7 16 \u4E2A\u5B57\u3002`,
    "\u53EA\u80FD\u4F9D\u636E\u4E0B\u9762\u7684\u53F0\u8BCD\u5185\u5BB9\uFF0C\u4E0D\u80FD\u51FA\u73B0\u53F0\u8BCD\u91CC\u6CA1\u6709\u7684\u6570\u5B57\u3001\u54C1\u724C\u3001\u627F\u8BFA\uFF1B\u4E0D\u8981\u6807\u70B9\u5806\u780C\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"titles":["\u2026"]}',
    JSON_ONLY,
    "\u3010\u53F0\u8BCD\u3011",
    text.slice(0, 4e3)
  ].join("\n");
}
function replicaPrompt(reference, topic, footage, maxSec) {
  return [
    "\u4E0B\u9762\u662F\u4E00\u6761\u53C2\u8003\u89C6\u9891\u7684\u9010\u5B57\u7A3F\u3002\u8BF7\u53EA\u5B66\u4E60\u5B83\u7684\u300C\u7ED3\u6784\u300D\uFF1A\u5F00\u5934\u94A9\u5B50\u7684\u7C7B\u578B\u3001\u6BCF\u6BB5\u7684\u4F5C\u7528\u3001\u8282\u594F\uFF08\u6BCF\u6BB5\u5927\u7EA6\u51E0\u79D2\uFF09\u3001\u7ED3\u5C3E\u5F15\u5BFC\u65B9\u5F0F\u3002",
    `\u7136\u540E\u4E3A\u521B\u4F5C\u8005\u81EA\u5DF1\u7684\u4E3B\u9898\u5199\u4E00\u6761\u5168\u65B0\u7684\u539F\u521B\u811A\u672C\uFF0C\u603B\u65F6\u957F\u4E0D\u8D85\u8FC7 ${maxSec} \u79D2\u3002`,
    "\u786C\u6027\u8981\u6C42\uFF1A",
    "- \u53F0\u8BCD\u5FC5\u987B\u662F\u5168\u65B0\u7684\u539F\u521B\u5185\u5BB9\uFF0C\u56F4\u7ED5\u521B\u4F5C\u8005\u7684\u4E3B\u9898\uFF0C\u7EDD\u4E0D\u80FD\u7167\u6284\u6216\u6539\u5199\u53C2\u8003\u7A3F\u7684\u53E5\u5B50\uFF1B",
    "- \u4E0D\u80FD\u51FA\u73B0\u53C2\u8003\u7A3F\u91CC\u7684\u5177\u4F53\u4EBA\u540D\u3001\u54C1\u724C\u3001\u6570\u5B57\uFF1B",
    "- \u6BCF\u955C\u7ED9 sec\uFF08\u79D2\uFF09\u3001role\uFF08hook/body/cta\uFF09\u3001line\uFF08\u8FD9\u955C\u7684\u53F0\u8BCD\uFF09\u3001visual\uFF08\u5EFA\u8BAE\u7528\u521B\u4F5C\u8005\u54EA\u6BB5\u7D20\u6750\u62CD\u4EC0\u4E48\uFF09\u3001purpose\uFF08\u8FD9\u4E00\u6BB5\u5728\u7ED3\u6784\u91CC\u7684\u4F5C\u7528\uFF09\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"hook":"\u5F00\u5934\u94A9\u5B50\u6587\u6848\uFF08\u505A\u6807\u9898\u6846\uFF09","structure":"\u4E00\u53E5\u8BDD\u6982\u62EC\u53C2\u8003\u7A3F\u7684\u7ED3\u6784","shots":[{"sec":3,"role":"hook","line":"\u2026","visual":"\u2026","purpose":"\u2026"}]}',
    JSON_ONLY,
    "\u3010\u521B\u4F5C\u8005\u7684\u4E3B\u9898\u3011",
    topic.slice(0, 500),
    "\u3010\u521B\u4F5C\u8005\u624B\u4E0A\u7684\u7D20\u6750\u6587\u4EF6\u540D\u3011",
    footage.slice(0, 30).join("\u3001") || "\uFF08\u672A\u63D0\u4F9B\uFF09",
    "\u3010\u53C2\u8003\u9010\u5B57\u7A3F\u3011",
    reference.slice(0, 6e3)
  ].join("\n");
}
function highlightPrompt(chapters) {
  return [
    "\u4E0B\u9762\u662F\u4E00\u6761\u957F\u89C6\u9891\u6309\u505C\u987F\u5207\u51FA\u7684\u7AE0\u8282\uFF08\u5E26\u8D77\u6B62\u79D2\u548C\u539F\u8BDD\uFF09\u3002\u8BF7\u4E3A\u6BCF\u7AE0\u6253\u300C\u9002\u5408\u5355\u72EC\u526A\u6210\u77ED\u89C6\u9891\u300D\u7684\u5206\u6570 0\u2013100\uFF1A",
    "\u770B\u4FE1\u606F\u5BC6\u5EA6\u3001\u6709\u6CA1\u6709\u5B8C\u6574\u89C2\u70B9 / \u6545\u4E8B\u3001\u5F00\u5934\u80FD\u4E0D\u80FD\u6293\u4EBA\u3001\u662F\u5426\u4F9D\u8D56\u4E0A\u4E0B\u6587\u624D\u770B\u5F97\u61C2\u3002",
    "\u6BCF\u7AE0\u518D\u8D77\u4E00\u4E2A\u4E0D\u8D85\u8FC7 14 \u4E2A\u5B57\u7684\u77ED\u6807\u9898\uFF08\u53EA\u80FD\u7528\u539F\u8BDD\u91CC\u6709\u7684\u4FE1\u606F\uFF0C\u4E0D\u80FD\u51FA\u73B0\u539F\u8BDD\u91CC\u6CA1\u6709\u7684\u6570\u5B57\uFF09\uFF0C\u5E76\u7528\u4E00\u53E5\u8BDD\u8BF4\u660E\u6253\u5206\u7406\u7531\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"chapters":[{"id":\u7AE0\u8282\u53F7,"score":\u5206\u6570,"title":"\u2026","reason":"\u2026"}]}',
    JSON_ONLY,
    "\u3010\u7AE0\u8282\u3011",
    ...chapters.map((c) => `#${c.id} [${c.start.toFixed(1)}\u2013${c.end.toFixed(1)}s] ${c.text.slice(0, 600)}`)
  ].join("\n");
}
function narrationPrompt(total, frames, lang, cps, style) {
  return [
    `\u8FD9\u662F\u4E00\u5F20\u62FC\u56FE\uFF1A\u4E00\u6761 ${total.toFixed(1)} \u79D2\u3001\u6CA1\u6709\u58F0\u97F3\u7684\u89C6\u9891\u6309\u65F6\u95F4\u5747\u5300\u62BD\u7684 ${frames} \u5E27\uFF0C\u6BCF\u683C\u5DE6\u4E0A\u89D2\u6807\u7740\u300C#\u5E8F\u53F7 \u5206:\u79D2\u300D\u3002`,
    `\u8BF7\u4E3A\u5B83\u5199${langName2(lang)}\u89E3\u8BF4\uFF1A\u5148\u6309\u753B\u9762\u5185\u5BB9\u628A\u89C6\u9891\u5207\u6210\u82E5\u5E72\u955C\uFF08\u76F8\u90BB\u5E27\u5185\u5BB9\u76F8\u540C\u5C31\u5408\u5728\u4E00\u8D77\uFF09\uFF0C\u6BCF\u955C\u7ED9\u8D77\u6B62\u79D2\uFF08\u4EE5\u683C\u5B50\u4E0A\u7684\u65F6\u95F4\u7801\u4E3A\u51C6\uFF0C0 \u5230 ${total.toFixed(1)} \u4E4B\u95F4\uFF0C\u6309\u987A\u5E8F\u3001\u4E0D\u91CD\u53E0\uFF09\u3001\u753B\u9762\u63CF\u8FF0\uFF08\u53EA\u5199\u770B\u5F97\u5230\u7684\uFF09\u3001\u65C1\u767D\u3002`,
    `\u65C1\u767D\u8981\u914D\u5408\u753B\u9762\u3001\u53E3\u8BED\u5316\uFF1B\u6BCF\u955C\u65C1\u767D\u5B57\u6570\u4E0D\u80FD\u8D85\u8FC7\u8FD9\u955C\u79D2\u6570 \xD7 ${cps}\uFF08\u5FF5\u5F97\u5B8C\uFF09\u3002${style ? `\u98CE\u683C\uFF1A${style.slice(0, 200)}\u3002` : ""}`,
    "\u4E0D\u8981\u7F16\u9020\u753B\u9762\u91CC\u770B\u4E0D\u51FA\u6765\u7684\u5730\u540D\u3001\u4EBA\u540D\u3001\u6570\u5B57\u3001\u4EF7\u683C\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"title":"\u6807\u9898\u6846\u6587\u6848","shots":[{"start":0,"end":4.5,"visual":"\u2026","line":"\u2026"}]}',
    JSON_ONLY
  ].join("\n");
}
function brollPrompt(lines) {
  return [
    "\u7ED9\u89C6\u9891\u7684\u6BCF\u4E00\u955C\u53F0\u8BCD\u6311\u4E00\u4E2A\u6700\u8D34\u5207\u7684\u7A7A\u955C / \u8865\u5145\u753B\u9762\u7D20\u6750\uFF08\u53EA\u80FD\u4ECE\u8BE5\u955C\u7ED9\u51FA\u7684\u5019\u9009\u6587\u4EF6\u540D\u91CC\u6311\uFF0C\u6216\u8005\u4E0D\u6311\uFF09\u3002",
    "\u540C\u4E00\u4E2A\u7D20\u6750\u4E0D\u8981\u7ED9\u4E24\u955C\u3002\u548C\u53F0\u8BCD\u5173\u7CFB\u4E0D\u5927\u5C31\u522B\u6311\uFF08pick \u7ED9 -1\uFF09\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"picks":[{"shot":\u955C\u53F7,"pick":\u5019\u9009\u5E8F\u53F7(0\u8D77\uFF0C-1=\u4E0D\u6311)}]}',
    JSON_ONLY,
    ...lines.map((l) => `\u955C ${l.shot}\uFF1A\u300C${l.text.slice(0, 120)}\u300D\u5019\u9009\uFF1A${l.options.map((o, i) => `${i}=${o}`).join("\uFF1B")}`)
  ].join("\n");
}
function hooksPrompt(shots, count, platformName) {
  return [
    `\u4E3A\u8FD9\u6761${platformName}\u77ED\u89C6\u9891\u5199 ${count} \u4E2A\u4E0D\u540C\u7684\u5F00\u5934\u94A9\u5B50\uFF08\u524D 1.5\u20133 \u79D2\uFF09\uFF0C\u7528\u4E8E\u6D4B\u8BD5\u54EA\u79CD\u5F00\u5934\u7559\u5B58\u66F4\u597D\u3002`,
    "\u6BCF\u4E2A\u94A9\u5B50\uFF1Ahook = \u5F00\u5934\u8BF4\u7684 / \u6253\u5728\u5C4F\u5E55\u4E0A\u7684\u4E00\u53E5\u8BDD\uFF08\u2264 24 \u5B57\uFF09\uFF0Ctitle = \u6807\u9898\u6846\u77ED\u53E5\uFF08\u2264 14 \u5B57\uFF09\uFF0Cshot = \u7528\u7B2C\u51E0\u955C\u7684\u753B\u9762\u5F00\u5934\uFF080 \u8D77\uFF09\uFF0Csec = \u5F00\u5934\u65F6\u957F\uFF081.5\u20133\uFF09\u3002",
    "\u94A9\u5B50\u7C7B\u578B\u8981\u4E0D\u540C\uFF08\u63D0\u95EE\u3001\u53CD\u5E38\u8BC6\u3001\u7ED3\u679C\u5148\u884C\u3001\u75DB\u70B9\u3001\u60AC\u5FF5\u2026\uFF09\uFF1B\u53EA\u80FD\u4F9D\u636E\u4E0B\u9762\u955C\u5934\u91CC\u5DF2\u6709\u7684\u5185\u5BB9\uFF0C\u4E0D\u80FD\u51FA\u73B0\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\u6216\u627F\u8BFA\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"hooks":[{"hook":"\u2026","title":"\u2026","shot":0,"sec":2.5,"type":"\u63D0\u95EE"}]}',
    JSON_ONLY,
    ...shots.map((s2) => `\u955C ${s2.n}\uFF08${s2.sec.toFixed(1)}s\uFF09\u53F0\u8BCD\uFF1A${s2.text.slice(0, 160) || "\uFF08\u65E0\uFF09"}\uFF1B\u753B\u9762\uFF1A${s2.note.slice(0, 80) || "\uFF08\u672A\u63CF\u8FF0\uFF09"}`)
  ].join("\n");
}
function translatePrompt(lines, lang, sourceHint) {
  return [
    `\u628A\u4E0B\u9762\u6BCF\u4E00\u53E5${sourceHint ? `\uFF08${sourceHint}\uFF09` : ""}\u7FFB\u8BD1\u6210${langName2(lang)}\uFF0C\u7528\u4E8E\u89C6\u9891\u914D\u97F3\u548C\u5B57\u5E55\u3002`,
    "\u8981\u6C42\uFF1A\u610F\u601D\u51C6\u786E\u3001\u53E3\u8BED\u81EA\u7136\uFF1B\u6BCF\u53E5\u7684\u957F\u5EA6\u4E0D\u80FD\u8D85\u8FC7\u7ED9\u51FA\u7684\u4E0A\u9650\uFF08\u4E2D\u65E5\u97E9\u6587\u6309\u5B57\u6570\uFF0C\u5176\u5B83\u8BED\u8A00\u6309\u5B57\u6BCD\u6570\uFF0C\u7A7A\u683C\u6807\u70B9\u4E0D\u7B97\uFF09\uFF0C\u8D85\u4E86\u5C31\u6362\u66F4\u77ED\u7684\u8BF4\u6CD5\uFF1B",
    "\u4EBA\u540D\u3001\u54C1\u724C\u3001\u6570\u5B57\u7167\u539F\u6587\u4FDD\u7559\uFF0C\u4E0D\u8981\u589E\u52A0\u539F\u6587\u6CA1\u6709\u7684\u5185\u5BB9\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"lines":[{"id":"\u2026","text":"\u2026"}]}',
    JSON_ONLY,
    ...lines.map((l) => `${l.id}\uFF08\u4E0A\u9650 ${l.max}\uFF09\uFF1A${l.text}`)
  ].join("\n");
}
function condensePrompt(lines, lang) {
  return [
    `\u4E0B\u9762\u8FD9\u4E9B${langName2(lang)}\u914D\u97F3\u53E5\u5B50\u5FF5\u51FA\u6765\u6BD4\u539F\u7247\u7684\u65F6\u95F4\u957F\uFF0C\u8BF7\u5728\u4FDD\u7559\u539F\u610F\u7684\u524D\u63D0\u4E0B\u6539\u5F97\u66F4\u77ED\uFF0C\u6BCF\u53E5\u4E0D\u80FD\u8D85\u8FC7\u7ED9\u51FA\u7684\u4E0A\u9650\uFF08\u4E2D\u65E5\u97E9\u6587\u6309\u5B57\u6570\uFF0C\u5176\u5B83\u6309\u5B57\u6BCD\u6570\uFF09\u3002`,
    "\u53EF\u4EE5\u5220\u6389\u4FEE\u9970\u8BED\u3001\u6362\u66F4\u77ED\u7684\u540C\u4E49\u8BF4\u6CD5\uFF1B\u4EBA\u540D\u3001\u54C1\u724C\u3001\u6570\u5B57\u4FDD\u7559\uFF1B\u4E0D\u8981\u589E\u52A0\u5185\u5BB9\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"lines":[{"id":"\u2026","text":"\u2026"}]}',
    JSON_ONLY,
    ...lines.map((l) => `${l.id}\uFF08\u4E0A\u9650 ${l.max}\uFF09\u539F\u6587\uFF1A${l.source} \uFF5C \u73B0\u5728\uFF1A${l.text}`)
  ].join("\n");
}
function cardsPrompt(text, count, kind) {
  return [
    `\u628A\u4E0B\u9762\u8FD9\u6761\u89C6\u9891\u7684\u5185\u5BB9\u6574\u7406\u6210 ${count} \u5F20${kind}\u56FE\u6587\u5361\u7247\u7684\u6587\u6848\uFF1A\u7B2C 1 \u5F20\u662F\u5C01\u9762\uFF08\u6807\u9898\u6293\u4EBA\uFF09\uFF0C\u4E2D\u95F4\u51E0\u5F20\u5404\u8BB2\u4E00\u4E2A\u8981\u70B9\uFF0C\u6700\u540E\u4E00\u5F20\u603B\u7ED3 / \u5F15\u5BFC\u4E92\u52A8\u3002`,
    "\u6BCF\u5F20\uFF1Atitle \u2264 16 \u5B57\uFF0Cbody \u2264 80 \u5B57\u3002\u53EA\u80FD\u4F9D\u636E\u539F\u6587\uFF0C\u4E0D\u80FD\u51FA\u73B0\u539F\u6587\u6CA1\u6709\u7684\u6570\u5B57\u3001\u4EF7\u683C\u3001\u529F\u6548\u627F\u8BFA\u3002",
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"cards":[{"title":"\u2026","body":"\u2026"}]}',
    JSON_ONLY,
    "\u3010\u539F\u6587\u3011",
    text.slice(0, 6e3)
  ].join("\n");
}
function subtitleTranslatePrompt(lines, lang) {
  return [
    `\u628A\u4E0B\u9762\u7684\u89C6\u9891\u5B57\u5E55\u9010\u53E5\u7FFB\u8BD1\u6210${langName2(lang)}\uFF08\u505A\u53CC\u8BED\u5B57\u5E55\u7684\u7B2C\u4E8C\u884C\uFF09\u3002\u610F\u601D\u51C6\u786E\u3001\u7B80\u77ED\u53E3\u8BED\uFF1B\u4EBA\u540D\u3001\u54C1\u724C\u3001\u6570\u5B57\u7167\u539F\u6587\uFF1B\u4E0D\u589E\u52A0\u5185\u5BB9\u3002`,
    '\u8F93\u51FA\u683C\u5F0F\uFF1A{"lines":[{"id":"\u2026","text":"\u2026"}]}',
    JSON_ONLY,
    ...lines.map((l) => `${l.id}\uFF1A${l.text}`)
  ].join("\n");
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/subtitles.ts
function parseTimecode(raw) {
  const s2 = String(raw || "").trim().replace(",", ".");
  const m = /^(?:(\d+):)?(\d{1,2}):(\d{1,2}(?:\.\d+)?)$/.exec(s2);
  if (m) return Number(m[1] || 0) * 3600 + Number(m[2]) * 60 + Number(m[3]);
  const n = Number(s2);
  return /^\d+(?:\.\d+)?$/.test(s2) && Number.isFinite(n) ? n : NaN;
}
function pad2(n, w = 2) {
  return String(n).padStart(w, "0");
}
function formatTimecode(sec, sep5 = ",") {
  const ms = Math.max(0, Math.round(sec * 1e3));
  const h = Math.floor(ms / 36e5);
  const m = Math.floor(ms % 36e5 / 6e4);
  const s2 = Math.floor(ms % 6e4 / 1e3);
  return `${pad2(h)}:${pad2(m)}:${pad2(s2)}${sep5}${pad2(ms % 1e3, 3)}`;
}
function assTimecode(sec) {
  const cs = Math.max(0, Math.round(sec * 100));
  const h = Math.floor(cs / 36e4);
  const m = Math.floor(cs % 36e4 / 6e3);
  const s2 = Math.floor(cs % 6e3 / 100);
  return `${h}:${pad2(m)}:${pad2(s2)}.${pad2(cs % 100)}`;
}
function scriptOf(text) {
  const t = String(text || "");
  const cjk = (t.match(/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g) || []).length;
  const ar = (t.match(/[؀-ۿݐ-ݿ]/g) || []).length;
  const lat = (t.match(/[A-Za-zÀ-ɏ]/g) || []).length;
  const max = Math.max(cjk, ar, lat);
  if (!max) return "other";
  if (max === cjk) return "cjk";
  if (max === ar) return "arabic";
  return "latin";
}
function splitBilingual(lines) {
  const clean = lines.map((l) => l.trim()).filter(Boolean);
  if (clean.length === 2) {
    const a = scriptOf(clean[0]);
    const b2 = scriptOf(clean[1]);
    if (a !== b2 && a !== "other" && b2 !== "other") return { text: clean[0], text2: clean[1] };
  }
  return { text: clean.join(" ") };
}
function stripTags(s2) {
  return s2.replace(/<[^>]{1,40}>/g, "").replace(/\{\\[^}]{0,80}\}/g, "");
}
function parseSubtitleFile(content) {
  const text = String(content || "").replace(/^﻿/, "").replace(/\r\n?/g, "\n");
  const blocks = text.split(/\n{2,}/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split("\n");
    const idx2 = lines.findIndex((l) => l.includes("-->"));
    if (idx2 < 0) continue;
    const [a, rest] = lines[idx2].split("-->");
    const start = parseTimecode(a);
    const end = parseTimecode(String(rest || "").trim().split(/\s+/)[0] || "");
    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) continue;
    const body = lines.slice(idx2 + 1).map((l) => stripTags(l)).filter((l) => l.trim());
    if (!body.length) continue;
    cues.push({ start: round32(start), end: round32(end), ...splitBilingual(body) });
  }
  return cues.sort((x, y) => x.start - y.start);
}
function formatSubtitleFile(cues, kind, which = "both") {
  const body = cues.map((c, i) => {
    const lines = which === "both" ? [c.text, c.text2].filter(Boolean) : [which === "text2" ? c.text2 || "" : c.text].filter(Boolean);
    if (!lines.length) return "";
    const sep5 = kind === "srt" ? "," : ".";
    const times = `${formatTimecode(c.start, sep5)} --> ${formatTimecode(c.end, sep5)}`;
    return kind === "srt" ? `${i + 1}
${times}
${lines.join("\n")}` : `${times}
${lines.join("\n")}`;
  }).filter(Boolean);
  return kind === "vtt" ? `WEBVTT

${body.join("\n\n")}
` : `${body.join("\n\n")}
`;
}
function alignCuesToShots(cues, entries) {
  const out = entries.map(() => void 0);
  for (const c of cues) {
    const mid = (c.start + c.end) / 2;
    let k = entries.findIndex((e) => mid >= e.start && mid < e.start + e.dur);
    if (k < 0) k = mid < 0 ? 0 : entries.length - 1;
    if (k < 0) continue;
    (out[k] ||= []).push(c.text);
  }
  return out.map((x) => x ? x.join(" ").trim() : void 0);
}
function textWidth(s2) {
  let w = 0;
  for (const ch of s2) w += /[\u3000-\u9fff\uac00-\ud7af\uff00-\uffef]/.test(ch) ? 1 : 0.55;
  return w;
}
function maxLineWidth(aspect, scale) {
  const base = aspect === "16:9" ? 24 : aspect === "1:1" ? 15 : 14;
  return Math.max(6, Math.floor(base / Math.max(0.4, scale)));
}
function splitForScreen(text, max) {
  const t = String(text || "").replace(/\s+/g, " ").trim();
  if (!t) return [];
  if (textWidth(t) <= max) return [t];
  const parts = t.split(/(?<=[，。！？；、,.!?;:：])\s*/).filter(Boolean);
  const out = [];
  let cur = "";
  const flush = () => {
    if (cur.trim()) out.push(cur.trim());
    cur = "";
  };
  for (const part of parts) {
    if (textWidth(part) > max) {
      flush();
      const tokens2 = /\s/.test(part) ? part.split(/(\s+)/) : Array.from(part);
      for (const tok of tokens2) {
        if (textWidth(cur + tok) > max && cur.trim()) flush();
        cur += tok;
      }
      flush();
      continue;
    }
    if (textWidth(cur + part) > max) flush();
    cur += (cur && /[A-Za-z0-9]$/.test(cur) ? " " : "") + part;
  }
  flush();
  return out.map((x) => x.replace(/[，、,]$/, ""));
}
function cuesForSpan(text, start, end, max, text2) {
  const parts = splitForScreen(text, max);
  if (!parts.length) return [];
  const total = parts.reduce((n, p) => n + Math.max(1, textWidth(p)), 0);
  const span = Math.max(0.2, end - start);
  const out = [];
  let t = start;
  parts.forEach((p, i) => {
    const d = span * Math.max(1, textWidth(p)) / total;
    const e = i === parts.length - 1 ? end : t + d;
    out.push({ start: round32(t), end: round32(e), text: p, ...text2 && parts.length === 1 ? { text2 } : {} });
    t = e;
  });
  if (text2 && parts.length > 1) out[0].text2 = text2;
  return out;
}
function cuesFromVoice(segments, max) {
  return segments.filter((s2) => s2.text && (s2.dur || 0) > 0.1).flatMap((s2) => cuesForSpan(s2.text, s2.start, s2.start + s2.dur, max, s2.text2));
}
function assEscape(text) {
  return String(text || "").replace(/\\/g, "\uFF3C").replace(/\{/g, "\uFF5B").replace(/\}/g, "\uFF5D").replace(/\r?\n/g, "\\N");
}
function assColor(hex, alpha = 0) {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] || "FFFFFF";
  const [r, g, b2] = [h.slice(0, 2), h.slice(2, 4), h.slice(4, 6)];
  return `&H${alpha.toString(16).toUpperCase().padStart(2, "0")}${b2}${g}${r}`.toUpperCase();
}
function karaokeTokens(text) {
  const out = [];
  const re = /([\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af])|([^\s\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]+)|(\s+)/g;
  let m;
  while (m = re.exec(text)) {
    if (m[1]) out.push({ t: m[1], w: 1 });
    else if (m[2]) {
      const letters = (m[2].match(/[\p{L}\p{N}]/gu) || []).length;
      out.push({ t: m[2], w: letters ? Math.max(1, letters / 3) : 0.2 });
    } else if (m[3] && out.length) out[out.length - 1].t += " ";
  }
  return out;
}
function karaokeLine(text, durSec) {
  const toks = karaokeTokens(text);
  if (!toks.length) return "";
  const totalCs = Math.max(toks.length, Math.round(durSec * 100));
  const wsum = toks.reduce((n, x) => n + x.w, 0);
  let used = 0;
  return toks.map((x, i) => {
    const cs = i === toks.length - 1 ? totalCs - used : Math.max(1, Math.round(totalCs * x.w / wsum));
    used += cs;
    return `{\\kf${Math.max(1, cs)}}${assEscape(x.t)}`;
  }).join("");
}
function subtitleFontPx(w, h, scale) {
  return Math.round(Math.min(w, h) * 0.058 * scale);
}
function buildAss(cues, style, opts) {
  const { width: W, height: H, safe } = opts;
  const size = subtitleFontPx(W, H, style.scale);
  const size2 = Math.round(size * 0.72);
  const outlinePx = Math.max(2, Math.round(size * 0.08));
  const borderStyle = style.box ? 3 : 1;
  const back = style.box ? assColor("#000000", 96) : assColor("#000000", 128);
  const primary = style.mode === "karaoke" ? assColor(style.highlight) : assColor(style.color);
  const secondary = style.mode === "karaoke" ? assColor(style.color) : assColor(style.highlight);
  const lines2 = style.mode === "bilingual";
  const blockH = (size * 1.25 + (lines2 ? size2 * 1.25 : 0)) / H;
  const x = Math.min(1 - safe.right - 0.02, Math.max(safe.left + 0.02, style.x));
  const yBottom = Math.min(1 - safe.bottom, Math.max(safe.top + blockH, style.y + blockH / 2));
  const px = Math.round(x * W);
  const py = Math.round(yBottom * H);
  const head = [
    "[Script Info]",
    "ScriptType: v4.00+",
    `PlayResX: ${W}`,
    `PlayResY: ${H}`,
    "WrapStyle: 2",
    "ScaledBorderAndShadow: yes",
    "",
    "[V4+ Styles]",
    "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
    `Style: Main,${opts.font},${size},${primary},${secondary},${assColor(style.outline)},${back},-1,0,0,0,100,100,0,0,${borderStyle},${outlinePx},1,2,20,20,20,1`,
    `Style: Second,${opts.font},${size2},${assColor(style.color2)},${assColor(style.color2)},${assColor(style.outline)},${back},-1,0,0,0,100,100,0,0,${borderStyle},${Math.max(2, Math.round(outlinePx * 0.8))},1,2,20,20,20,1`,
    "",
    "[Events]",
    "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
  ];
  const events = cues.filter((c) => c.end > c.start).map((c) => {
    const dur = c.end - c.start;
    const main = c.text ? style.mode === "karaoke" ? karaokeLine(c.text, dur) : assEscape(c.text) : "";
    const second = lines2 && c.text2 ? `{\\rSecond}${assEscape(c.text2)}` : "";
    const body = [main, second].filter(Boolean).join("\\N");
    return `Dialogue: 0,${assTimecode(c.start)},${assTimecode(c.end)},Main,,0,0,0,,{\\an2\\pos(${px},${py})}${body}`;
  });
  return `${head.join("\n")}
${events.join("\n")}
`;
}
function timedSegmentsOf(tr) {
  const raw = tr?.raw;
  if (!raw || raw.timed !== true || !Array.isArray(raw.segments)) return [];
  return raw.segments.map((s2) => ({ start: Number(s2?.start), end: Number(s2?.end), text: String(s2?.text || "").trim() })).filter((s2) => Number.isFinite(s2.start) && Number.isFinite(s2.end) && s2.end > s2.start && s2.text);
}
function segmentsToCues(p, bySrc) {
  const { entries } = timeline(p);
  const max = maxLineWidth(p.aspect, p.subtitles.style.scale);
  const out = [];
  for (const e of entries) {
    const s2 = e.shot;
    if (s2.mute || s2.kind !== "video") continue;
    const segs = bySrc.get(s2.src) || [];
    for (const g of segs) {
      const a = Math.max(g.start, s2.in);
      const b2 = Math.min(g.end, s2.out);
      if (b2 - a < 0.25) continue;
      const ta = e.start + (a - s2.in) / s2.speed;
      const tb = Math.min(e.start + e.dur, e.start + (b2 - s2.in) / s2.speed);
      const frac = (b2 - a) / (g.end - g.start);
      const chars = Array.from(g.text);
      const text = frac > 0.92 ? g.text : chars.slice(Math.floor((a - g.start) / (g.end - g.start) * chars.length), Math.ceil((b2 - g.start) / (g.end - g.start) * chars.length)).join("");
      if (text.trim()) out.push(...cuesForSpan(text.trim(), Math.round(ta * 1e3) / 1e3, Math.round(tb * 1e3) / 1e3, max));
    }
  }
  return out.sort((x, y) => x.start - y.start);
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/tools.ts
var import_node_child_process2 = require("node:child_process");
var import_node_fs11 = require("node:fs");
var import_node_path12 = require("node:path");
var import_ffmpegPath = require("host:apps/desktop-shell/src/main/services/ffmpegPath.ts");
var import_localAsr = require("host:apps/desktop-shell/src/main/services/localAsr.ts");
var import_media4 = require("host:apps/desktop-shell/src/main/services/charityContent/media.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/encoders.ts
var GPU_ENCODERS = ["h264_videotoolbox", "h264_nvenc", "h264_qsv", "h264_amf"];
function parseEncoderList(output) {
  const found = /* @__PURE__ */ new Set();
  for (const line of String(output || "").split(/\r?\n/)) {
    const m = /^\s*V[.A-Z]{5}\s+(\S+)/.exec(line);
    if (m) found.add(m[1]);
  }
  return ["libx264", ...GPU_ENCODERS].filter((e) => found.has(e));
}
function gpuCandidates(listed, platform) {
  const order = platform === "darwin" ? ["h264_videotoolbox"] : ["h264_nvenc", "h264_qsv", "h264_amf"];
  return order.filter((e) => listed.includes(e));
}
function testEncodeArgs(enc) {
  return ["-hide_banner", "-nostdin", "-v", "error", "-f", "lavfi", "-i", "color=c=black:s=320x240:r=30:d=0.5", ...encoderArgs(enc, { preview: true, width: 320, height: 240 }), "-f", "null", "-"];
}
function bitrateFor(width, height, preview) {
  const px = width * height;
  const base = px >= 1920 * 1080 * 0.9 ? 10 : px >= 1080 * 1350 ? 8 : 6;
  return preview ? 1.5 : base;
}
function encoderArgs(enc, o) {
  const mbps = bitrateFor(o.width, o.height, o.preview);
  const br = `${mbps}M`;
  const max = `${Math.round(mbps * 1.6)}M`;
  switch (enc) {
    case "h264_videotoolbox":
      return ["-c:v", "h264_videotoolbox", "-b:v", br, "-maxrate", max, "-allow_sw", "1", "-pix_fmt", "yuv420p"];
    case "h264_nvenc":
      return ["-c:v", "h264_nvenc", "-rc", "vbr", "-cq", o.preview ? "30" : "21", "-b:v", br, "-maxrate", max, "-pix_fmt", "yuv420p"];
    case "h264_qsv":
      return ["-c:v", "h264_qsv", "-global_quality", o.preview ? "30" : "22", "-b:v", br, "-maxrate", max, "-pix_fmt", "nv12"];
    case "h264_amf":
      return ["-c:v", "h264_amf", "-quality", o.preview ? "speed" : "balanced", "-rc", "vbr_peak", "-b:v", br, "-maxrate", max, "-pix_fmt", "yuv420p"];
    default:
      return ["-c:v", "libx264", "-preset", o.preview ? "ultrafast" : "medium", "-crf", o.preview ? "30" : "20", "-pix_fmt", "yuv420p"];
  }
}
function chooseEncoder(usable, prefer) {
  if (prefer !== "auto" && (prefer === "libx264" || usable.includes(prefer))) return prefer;
  return usable.find((e) => e !== "libx264") || "libx264";
}
function createProgressParser() {
  let cur = NaN;
  return (line) => {
    const i = line.indexOf("=");
    if (i < 0) return null;
    const k = line.slice(0, i).trim();
    const v = line.slice(i + 1).trim();
    if (k === "out_time_us" || k === "out_time_ms") {
      const n = Number(v);
      if (Number.isFinite(n) && n >= 0) cur = n / 1e6;
    } else if (k === "out_time" && !Number.isFinite(cur)) {
      const m = /^(\d+):(\d+):(\d+(?:\.\d+)?)$/.exec(v);
      if (m) cur = Number(m[1]) * 3600 + Number(m[2]) * 60 + Number(m[3]);
    } else if (k === "progress") {
      const sec = Number.isFinite(cur) ? cur : 0;
      cur = NaN;
      return { sec, end: v === "end" };
    }
    return null;
  };
}
function overallProgress(weights, stepIndex, stepFraction) {
  const total = weights.reduce((n, w) => n + w, 0) || 1;
  const done = weights.slice(0, stepIndex).reduce((n, w) => n + w, 0);
  const cur = (weights[stepIndex] || 0) * Math.min(1, Math.max(0, stepFraction));
  return Math.min(1, Math.max(0, (done + cur) / total));
}
function createThrottle(ms, now) {
  let lastAt = -Infinity;
  let lastP = -1;
  return (progress, force = false) => {
    const t = now();
    if (force || t - lastAt >= ms && Math.abs(progress - lastP) >= 0.01) {
      lastAt = t;
      lastP = progress;
      return true;
    }
    return false;
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/tools.ts
var cached = null;
var cachedAt = 0;
function versionOf(bin) {
  try {
    const out = (0, import_node_child_process2.execFileSync)(bin, ["-version"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 1e4 });
    const m = /version n?(\d+)\./.exec(out);
    return m ? Number(m[1]) : 0;
  } catch {
    return -1;
  }
}
function pathCandidates(tool) {
  const bin = process.platform === "win32" ? `${tool}.exe` : tool;
  const dirs = (process.env.PATH || "").split(import_node_path12.delimiter).filter(Boolean);
  if (process.platform !== "win32") dirs.push("/opt/homebrew/bin", "/usr/local/bin", "/usr/bin", (0, import_node_path12.join)(process.env.HOME || "", ".local/bin"));
  return [...new Set(dirs.map((d) => (0, import_node_path12.join)(d, bin)))].filter((p) => (0, import_node_fs11.existsSync)(p));
}
function resolveTools(force = false) {
  if (cached && !force && Date.now() - cachedAt < 10 * 6e4) return cached;
  let ffmpeg = process.env.TOTALCLAW_FFMPEG && (0, import_node_fs11.existsSync)(process.env.TOTALCLAW_FFMPEG) ? process.env.TOTALCLAW_FFMPEG : "";
  let ffprobe = process.env.TOTALCLAW_FFPROBE && (0, import_node_fs11.existsSync)(process.env.TOTALCLAW_FFPROBE) ? process.env.TOTALCLAW_FFPROBE : "";
  if (!ffmpeg || !ffprobe) {
    try {
      const pair = (0, import_ffmpegPath.resolveFfmpegPair)((0, import_localAsr.resolveResourcesDir)());
      ffmpeg = ffmpeg || pair.ffmpeg || "";
      ffprobe = ffprobe || pair.ffprobe || "";
    } catch {
    }
  }
  let legacy = false;
  if (!ffmpeg) {
    const hit = pathCandidates("ffmpeg").find((p) => versionOf(p) >= 0);
    if (hit) {
      ffmpeg = hit;
      legacy = true;
    }
  }
  if (!ffprobe) ffprobe = pathCandidates("ffprobe").find((p) => versionOf(p) >= 0) || "";
  if (!ffmpeg || !ffprobe) return null;
  cached = { ffmpeg, ffprobe, major: Math.max(0, versionOf(ffmpeg)), legacy };
  cachedAt = Date.now();
  return cached;
}
async function probe(tools, file, registry) {
  if (!(0, import_node_fs11.existsSync)(file)) return null;
  const r = await (0, import_media4.runProc)(tools.ffprobe, ["-v", "error", "-show_entries", "format=duration:stream=codec_type,width,height,duration", "-of", "json", file], { timeoutMs: 3e4, registry });
  if (r.code !== 0) return null;
  try {
    const j = JSON.parse(r.stdout);
    const streams = j.streams || [];
    const v = streams.find((s2) => s2.codec_type === "video");
    const dur = Number(j.format?.duration) || Number(v?.duration) || 0;
    return { duration: dur, width: Number(v?.width) || 0, height: Number(v?.height) || 0, hasAudio: streams.some((s2) => s2.codec_type === "audio"), hasVideo: !!v };
  } catch {
    return null;
  }
}
function runWithProgress(tools, args, opts) {
  const feed = createProgressParser();
  return (0, import_media4.runProc)(tools.ffmpeg, args, {
    registry: opts.registry,
    cwd: opts.cwd,
    timeoutMs: opts.timeoutMs ?? 3 * 36e5,
    onStdoutLine: (line) => {
      const r = feed(line);
      if (r) opts.onSec?.(r.sec);
    }
  });
}
async function frameAt(tools, video, sec, out, width, registry) {
  const r = await (0, import_media4.runProc)(tools.ffmpeg, ["-hide_banner", "-nostdin", "-y", "-v", "error", "-ss", String(Math.max(0, sec)), "-i", video, "-frames:v", "1", "-vf", `scale=${width}:-2`, "-q:v", "4", out], { timeoutMs: 6e4, registry });
  return r.code === 0 && (0, import_node_fs11.existsSync)(out);
}
async function sampleFrames2(tools, video, duration, n, outDir, width, registry) {
  (0, import_node_fs11.mkdirSync)(outDir, { recursive: true });
  const out = [];
  for (let i = 0; i < n; i += 1) {
    const sec = Math.round(duration * (i + 0.5) / n * 10) / 10;
    const f = (0, import_node_path12.join)(outDir, `f${String(i).padStart(3, "0")}.jpg`);
    if (await frameAt(tools, video, sec, f, width, registry)) out.push({ file: f, sec });
  }
  return out;
}
async function detectSilence(tools, file, registry, noiseDb = -32, minSilence = 0.45) {
  const lines = [];
  await (0, import_media4.runProc)(tools.ffmpeg, ["-hide_banner", "-nostdin", "-v", "error", "-i", file, "-vn", "-af", `silencedetect=noise=${noiseDb}dB:d=${minSilence},ametadata=mode=print:file=-`, "-f", "null", "-"], {
    timeoutMs: 30 * 6e4,
    registry,
    onStdoutLine: (l) => {
      if (l.includes("silence_")) lines.push(l);
    }
  });
  return parseSilence(lines.join("\n"));
}
async function cutWav(tools, file, start, dur, out, registry) {
  const r = await (0, import_media4.runProc)(tools.ffmpeg, ["-hide_banner", "-nostdin", "-y", "-v", "error", "-ss", String(start), "-t", String(dur), "-i", file, "-vn", "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", out], { timeoutMs: 12e4, registry });
  return r.code === 0 && (0, import_node_fs11.existsSync)(out);
}
async function toWav48(tools, src, out, tempo = 1, registry) {
  const af = Math.abs(tempo - 1) > 1e-3 ? ["-af", `atempo=${Math.round(tempo * 1e3) / 1e3}`] : [];
  const r = await (0, import_media4.runProc)(tools.ffmpeg, ["-hide_banner", "-nostdin", "-y", "-v", "error", "-i", src, ...af, "-ac", "2", "-ar", "48000", "-c:a", "pcm_s16le", out], { timeoutMs: 12e4, registry });
  return r.code === 0 && (0, import_node_fs11.existsSync)(out);
}
function wavDuration(file) {
  try {
    const buf = (0, import_node_fs11.readFileSync)(file);
    if (buf.toString("ascii", 0, 4) !== "RIFF") return 0;
    let off = 12;
    let byteRate = 0;
    while (off + 8 <= buf.length) {
      const id = buf.toString("ascii", off, off + 4);
      const size = buf.readUInt32LE(off + 4);
      if (id === "fmt ") byteRate = buf.readUInt32LE(off + 16);
      if (id === "data") return byteRate ? Math.min(size, buf.length - off - 8) / byteRate : 0;
      off += 8 + size + size % 2;
    }
    return 0;
  } catch {
    return 0;
  }
}
function dirSize(dir) {
  let total = 0;
  const walk = (d, depth) => {
    if (depth > 6) return;
    let names = [];
    try {
      names = (0, import_node_fs11.readdirSync)(d);
    } catch {
      return;
    }
    for (const n of names) {
      const p = (0, import_node_path12.join)(d, n);
      try {
        const st = (0, import_node_fs11.statSync)(p);
        if (st.isDirectory()) walk(p, depth + 1);
        else total += st.size;
      } catch {
      }
    }
  };
  walk(dir, 0);
  return total;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/voice.ts
var import_node_crypto5 = require("node:crypto");
var import_node_fs12 = require("node:fs");
var import_node_path13 = require("node:path");
var import_i18n14 = require("npm:@totalclaw/i18n");
var import_ttsRouter = require("host:apps/desktop-shell/src/main/services/media/ttsRouter.ts");
var import_localTts = require("host:apps/desktop-shell/src/main/services/localTts.ts");
var import_mediaModelConfig = require("host:apps/desktop-shell/src/main/services/mediaModelConfig.ts");
var SOLUTION_ID = "workbench-creator-hub";
function resolveLang(lang, text) {
  if (lang && lang !== "auto") return lang;
  const s2 = scriptOf(text);
  return s2 === "cjk" ? "zh-CN" : s2 === "arabic" ? "ar" : "en-US";
}
var EXT_OF = { "audio/mpeg": "mp3", "audio/mp3": "mp3", "audio/wav": "wav", "audio/x-wav": "wav", "audio/wave": "wav", "audio/ogg": "ogg", "audio/aac": "aac", "audio/mp4": "m4a", "audio/webm": "webm", "audio/flac": "flac" };
function cacheKey(o, text, tempo) {
  return (0, import_node_crypto5.createHash)("sha256").update(JSON.stringify([o.provider, o.voiceId, o.lang, Math.round(o.rate * 100), o.gender, Math.round(tempo * 1e3), text])).digest("hex").slice(0, 32);
}
function rawKey(o, text) {
  return cacheKey(o, text, 1) + "-raw";
}
async function synthLine(d, text, o, tempo = 1) {
  const clean = text.replace(/\s+/g, " ").trim();
  if (!clean) throw new CreatorHubError("EMPTY_TEXT", (0, import_i18n14.t)("\u8FD9\u4E00\u53E5\u6CA1\u6709\u6587\u5B57"));
  const dir = d.store.dir("tts-cache");
  const key = cacheKey(o, clean, tempo);
  const out = (0, import_node_path13.join)(dir, `${key}.wav`);
  const metaFile = (0, import_node_path13.join)(dir, `${key}.json`);
  if ((0, import_node_fs12.existsSync)(out)) {
    const dur = wavDuration(out);
    if (dur > 0) {
      let meta = {};
      try {
        meta = JSON.parse((0, import_node_fs12.readFileSync)(metaFile, "utf8"));
      } catch {
      }
      return { file: out, dur, provider: meta.provider || o.provider, note: meta.note, cached: true };
    }
  }
  const rk = rawKey(o, clean);
  let raw = ["mp3", "wav", "ogg", "m4a", "aac", "webm", "flac"].map((e) => (0, import_node_path13.join)(dir, `${rk}.${e}`)).find((f) => (0, import_node_fs12.existsSync)(f)) || "";
  let provider = o.provider;
  let note;
  if (!raw) {
    const got = await fetchAudio(d, clean, o);
    raw = (0, import_node_path13.join)(dir, `${rk}.${got.ext}`);
    (0, import_node_fs12.writeFileSync)(raw, got.bytes);
    provider = got.provider;
    note = got.note;
    (0, import_node_fs12.writeFileSync)((0, import_node_path13.join)(dir, `${rk}.json`), JSON.stringify({ provider, note }));
  } else {
    try {
      const m = JSON.parse((0, import_node_fs12.readFileSync)((0, import_node_path13.join)(dir, `${rk}.json`), "utf8"));
      provider = m.provider || provider;
      note = m.note;
    } catch {
    }
  }
  const direct = o.provider === "clone" || o.provider === "elevenlabs" || o.provider === "minimax";
  const t = Math.min(2, Math.max(0.5, tempo * (direct ? o.rate : 1)));
  const ok = await toWav48(d.tools(), raw, out, t, d.registry);
  if (!ok) {
    try {
      (0, import_node_fs12.unlinkSync)(raw);
    } catch {
    }
    throw new CreatorHubError("TTS_DECODE", (0, import_i18n14.t)("\u914D\u97F3\u97F3\u9891\u8F6C\u6362\u5931\u8D25"));
  }
  (0, import_node_fs12.writeFileSync)(metaFile, JSON.stringify({ provider, note }));
  return { file: out, dur: wavDuration(out), provider, note, cached: false };
}
async function fetchAudio(d, text, o) {
  const lang = resolveLang(o.lang, text);
  if (o.provider === "clone") {
    const prof = d.store.index().voices.find((v) => v.id === o.voiceId);
    if (!prof) throw new CreatorHubError("NO_VOICE", (0, import_i18n14.t)("\u6CA1\u6709\u627E\u5230\u8FD9\u4E2A\u672C\u4EBA\u97F3\u8272\uFF0C\u8BF7\u5148\u5728\u300C\u914D\u97F3\u4E0E\u97F3\u4E50\u300D\u91CC\u767B\u8BB0"));
    if (!prof.provider || !prof.providerVoiceId) throw new CreatorHubError("VOICE_NOT_READY", (0, import_i18n14.t)("\u8FD9\u4E2A\u672C\u4EBA\u97F3\u8272\u8FD8\u6CA1\u5728\u914D\u97F3\u670D\u52A1\u4E0A\u5EFA\u597D\uFF0C\u8BF7\u5148\u70B9\u300C\u5EFA\u7ACB\u590D\u523B\u97F3\u8272\u300D"));
    const bytes = await cloneSpeak(d.store, prof, text, lang);
    return { bytes, ext: "mp3", provider: `clone:${prof.provider}` };
  }
  if (o.provider === "elevenlabs" || o.provider === "minimax") {
    const voiceId = o.voiceId || (o.provider === "elevenlabs" ? ELEVEN_DEFAULT_VOICE : o.gender === "male" ? "male-qn-jingying" : "female-shaonv");
    const bytes = await cloneSpeak(d.store, { provider: o.provider, providerVoiceId: voiceId }, text, lang);
    return { bytes, ext: "mp3", provider: o.provider };
  }
  if (o.provider === "local") {
    const r2 = await (0, import_localTts.synthesizeLocalSpeech)({ text, voice: o.voiceId || void 0, lang, rate: o.rate });
    if (!r2.ok || !r2.wavBase64) {
      throw new CreatorHubError("TTS_LOCAL", r2.unavailable ? (0, import_i18n14.t)("\u672C\u673A\u6CA1\u6709\u53EF\u7528\u7684\u7CFB\u7EDF\u5408\u6210\u97F3\u8272") : (0, import_i18n14.t)("\u672C\u673A\u5408\u6210\u5931\u8D25\uFF1A{p0}", { p0: r2.error || "" }));
    }
    return { bytes: Buffer.from(r2.wavBase64, "base64"), ext: "wav", provider: "local" };
  }
  const router = (0, import_ttsRouter.bindTtsRouterToSolution)((0, import_ttsRouter.getTtsRouter)(), SOLUTION_ID);
  const r = await router.synthesize({ text, lang, falVoice: o.voiceId || void 0, gender: o.gender, rate: o.rate, timeoutMs: 9e4 }, async (req) => {
    const loc = await (0, import_localTts.synthesizeLocalSpeech)({ text: req.text, lang, rate: o.rate });
    if (!loc.ok || !loc.wavBase64) return null;
    return { audioBase64: loc.wavBase64, mimeType: "audio/wav", provider: "local" };
  });
  if (!r.ok || !r.audioBase64) {
    throw new CreatorHubError("TTS_FAILED", r.unavailable ? (0, import_i18n14.t)("\u914D\u97F3\u901A\u9053\u4E0D\u53EF\u7528\uFF1A\u6CA1\u6709\u914D\u7F6E\u914D\u97F3\u670D\u52A1\uFF0C\u672C\u673A\u5408\u6210\u4E5F\u4E0D\u53EF\u7528") : (0, import_i18n14.t)("\u914D\u97F3\u5931\u8D25\uFF1A{p0}", { p0: r.error || "" }));
  }
  const ext = EXT_OF[(r.mimeType || "").toLowerCase()] || "mp3";
  const note = r.degraded ? (0, import_ttsRouter.narrationDegradedNote)(r.degradedReason, (0, import_ttsRouter.ttsRouterDeps)().agentHome?.()) : void 0;
  return { bytes: Buffer.from(r.audioBase64, "base64"), ext, provider: r.provider, note };
}
async function localVoices() {
  try {
    return await (0, import_localTts.listLocalVoices)();
  } catch {
    return { available: false, voices: [] };
  }
}
function routerStatus() {
  try {
    const s2 = (0, import_ttsRouter.bindTtsRouterToSolution)((0, import_ttsRouter.getTtsRouter)(), SOLUTION_ID).falAvailable();
    return { hifi: s2.ok, reason: s2.reason };
  } catch {
    return { hifi: false, reason: "error" };
  }
}
var ELEVEN = "https://api.elevenlabs.io/v1";
var ELEVEN_DEFAULT_VOICE = "EXAVITQu4vr4xnSDxMaL";
var MINIMAX_DEFAULT = "https://api.minimaxi.com";
function cloneKeys(store, provider) {
  const saved = store.getSecret(provider);
  let env = {};
  try {
    const home = (0, import_ttsRouter.ttsRouterDeps)().agentHome?.();
    if (home) env = (0, import_mediaModelConfig.readAgentEnv)(home);
  } catch {
  }
  if (provider === "elevenlabs") {
    if (saved) return { key: saved, group: "", base: ELEVEN, source: "saved" };
    return { key: env.ELEVENLABS_API_KEY || "", group: "", base: ELEVEN, source: env.ELEVENLABS_API_KEY ? "env" : "" };
  }
  const base = (store.getSecret("minimax_base") || MINIMAX_DEFAULT).replace(/\/+$/, "");
  if (saved) return { key: saved, group: store.getSecret("minimax_group"), base, source: "saved" };
  return { key: env.MINIMAX_API_KEY || "", group: env.MINIMAX_GROUP_ID || "", base, source: env.MINIMAX_API_KEY ? "env" : "" };
}
async function failText(res) {
  let t = "";
  try {
    t = (await res.text()).slice(0, 300);
  } catch {
  }
  return `HTTP ${res.status} ${t.replace(/(sk|key)[-_A-Za-z0-9]{12,}/gi, "***")}`;
}
async function cloneRegister(store, prof, provider, fetchFn = fetch) {
  const k = cloneKeys(store, provider);
  if (!k.key) throw new CreatorHubError("NO_KEY", provider === "elevenlabs" ? (0, import_i18n14.t)("\u6CA1\u6709\u914D\u7F6E ElevenLabs \u5BC6\u94A5") : (0, import_i18n14.t)("\u6CA1\u6709\u914D\u7F6E MiniMax \u5BC6\u94A5"));
  const sample = (0, import_node_fs12.readFileSync)(prof.sample);
  if (provider === "elevenlabs") {
    const fd2 = new FormData();
    fd2.append("name", prof.name.slice(0, 40));
    fd2.append("description", "Self voice registered by the account owner (self-declared).");
    fd2.append("files", new Blob([sample], { type: "audio/wav" }), "sample.wav");
    const res = await fetchFn(`${ELEVEN}/voices/add`, { method: "POST", headers: { "xi-api-key": k.key }, body: fd2 });
    if (!res.ok) throw new CreatorHubError("CLONE_FAILED", (0, import_i18n14.t)("ElevenLabs \u5EFA\u7ACB\u97F3\u8272\u5931\u8D25\uFF1A{p0}", { p0: await failText(res) }));
    const j = await res.json();
    if (!j?.voice_id) throw new CreatorHubError("CLONE_FAILED", (0, import_i18n14.t)("ElevenLabs \u6CA1\u6709\u8FD4\u56DE\u97F3\u8272 id"));
    return String(j.voice_id);
  }
  const q = k.group ? `?GroupId=${encodeURIComponent(k.group)}` : "";
  const fd = new FormData();
  fd.append("purpose", "voice_clone");
  fd.append("file", new Blob([sample], { type: "audio/wav" }), "sample.wav");
  const up = await fetchFn(`${k.base}/v1/files/upload${q}`, { method: "POST", headers: { Authorization: `Bearer ${k.key}` }, body: fd });
  if (!up.ok) throw new CreatorHubError("CLONE_FAILED", (0, import_i18n14.t)("MiniMax \u4E0A\u4F20\u6837\u672C\u5931\u8D25\uFF1A{p0}", { p0: await failText(up) }));
  const uj = await up.json();
  const fileId = uj?.file?.file_id;
  if (!fileId) throw new CreatorHubError("CLONE_FAILED", (0, import_i18n14.t)("MiniMax \u4E0A\u4F20\u6837\u672C\u5931\u8D25\uFF1A{p0}", { p0: String(uj?.base_resp?.status_msg || "") }));
  const voiceId = `TcSelf${prof.id.replace(/[^A-Za-z0-9]/g, "")}`.slice(0, 40);
  const cl = await fetchFn(`${k.base}/v1/voice_clone${q}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${k.key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ file_id: fileId, voice_id: voiceId })
  });
  if (!cl.ok) throw new CreatorHubError("CLONE_FAILED", (0, import_i18n14.t)("MiniMax \u5EFA\u7ACB\u97F3\u8272\u5931\u8D25\uFF1A{p0}", { p0: await failText(cl) }));
  const cj = await cl.json();
  if (cj?.base_resp && Number(cj.base_resp.status_code) !== 0) throw new CreatorHubError("CLONE_FAILED", (0, import_i18n14.t)("MiniMax \u5EFA\u7ACB\u97F3\u8272\u5931\u8D25\uFF1A{p0}", { p0: String(cj.base_resp.status_msg || "") }));
  return voiceId;
}
async function cloneSpeak(store, prof, text, lang, fetchFn = fetch) {
  const provider = prof.provider;
  const k = cloneKeys(store, provider);
  if (!k.key) throw new CreatorHubError("NO_KEY", provider === "elevenlabs" ? (0, import_i18n14.t)("\u6CA1\u6709\u914D\u7F6E ElevenLabs \u5BC6\u94A5") : (0, import_i18n14.t)("\u6CA1\u6709\u914D\u7F6E MiniMax \u5BC6\u94A5"));
  if (provider === "elevenlabs") {
    const res2 = await fetchFn(`${ELEVEN}/text-to-speech/${encodeURIComponent(prof.providerVoiceId || "")}?output_format=mp3_44100_128`, {
      method: "POST",
      headers: { "xi-api-key": k.key, "Content-Type": "application/json", Accept: "audio/mpeg" },
      body: JSON.stringify({ text, model_id: "eleven_multilingual_v2", voice_settings: { stability: 0.5, similarity_boost: 0.85 } })
    });
    if (!res2.ok) throw new CreatorHubError("TTS_FAILED", (0, import_i18n14.t)("ElevenLabs \u5408\u6210\u5931\u8D25\uFF1A{p0}", { p0: await failText(res2) }));
    return Buffer.from(await res2.arrayBuffer());
  }
  const q = k.group ? `?GroupId=${encodeURIComponent(k.group)}` : "";
  const res = await fetchFn(`${k.base}/v1/t2a_v2${q}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${k.key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "speech-02-hd",
      text,
      stream: false,
      voice_setting: { voice_id: prof.providerVoiceId, speed: 1, vol: 1, pitch: 0 },
      audio_setting: { sample_rate: 32e3, bitrate: 128e3, format: "mp3", channel: 1 },
      ...lang.startsWith("zh") ? { language_boost: "Chinese" } : lang.startsWith("en") ? { language_boost: "English" } : lang.startsWith("ar") ? { language_boost: "Arabic" } : {}
    })
  });
  if (!res.ok) throw new CreatorHubError("TTS_FAILED", (0, import_i18n14.t)("MiniMax \u5408\u6210\u5931\u8D25\uFF1A{p0}", { p0: await failText(res) }));
  const j = await res.json();
  const hex = j?.data?.audio;
  if (!hex || j?.base_resp && Number(j.base_resp.status_code) !== 0) throw new CreatorHubError("TTS_FAILED", (0, import_i18n14.t)("MiniMax \u5408\u6210\u5931\u8D25\uFF1A{p0}", { p0: String(j?.base_resp?.status_msg || "") }));
  return Buffer.from(String(hex), "hex");
}
async function cloneDelete(store, prof, fetchFn = fetch) {
  if (prof.provider !== "elevenlabs" || !prof.providerVoiceId) return false;
  const k = cloneKeys(store, "elevenlabs");
  if (!k.key) return false;
  try {
    const res = await fetchFn(`${ELEVEN}/voices/${encodeURIComponent(prof.providerVoiceId)}`, { method: "DELETE", headers: { "xi-api-key": k.key } });
    return res.ok;
  } catch {
    return false;
  }
}
function voiceDir(store, id) {
  const d = (0, import_node_path13.join)(store.root(), "voices", id.replace(/[^A-Za-z0-9_-]/g, ""));
  (0, import_node_fs12.mkdirSync)(d, { recursive: true });
  return d;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/ai.ts
var MODULE = "remix";
function platformNameOf(p) {
  return p === "generic" ? (0, import_i18n15.t)("\u901A\u7528") : platformLabel(p);
}
function projectSource(p) {
  return [p.name, p.title.text, p.title.sub, p.caption, ...p.shots.map((s2) => `${s2.text} ${s2.note}`), ...p.subtitles.cues.map((c) => `${c.text} ${c.text2 || ""}`)].join("\n");
}
function parseLooseJson(text) {
  const s2 = String(text || "");
  const a = s2.indexOf("{");
  const b2 = s2.lastIndexOf("}");
  if (a < 0 || b2 <= a) return null;
  try {
    return JSON.parse(s2.slice(a, b2 + 1));
  } catch {
    return null;
  }
}
async function vision(imageFile, prompt, maxTokens = 1800) {
  const b642 = (0, import_node_fs13.readFileSync)(imageFile).toString("base64");
  const r = await import_qiyeApiBridge.qiyeApiBridge.chatCompletionsForVision({ imageDataUrl: `data:image/jpeg;base64,${b642}`, prompt, timeoutMs: 18e4, maxTokens });
  const j = parseLooseJson(r?.text || "");
  if (!j) throw new CreatorHubError("LLM_FORMAT", (0, import_i18n15.t)("\u770B\u56FE\u6A21\u578B\u8FD4\u56DE\u7684\u683C\u5F0F\u4E0D\u5BF9"));
  return j;
}
async function aiEdit(ctx, p, instruction) {
  const raw = await ctx.core.llmJson(MODULE, editPrompt(projectBrief(p), instruction), 9e4);
  const { ops, skipped } = parseOps(raw);
  const src = `${projectSource(p)}
${instruction}`;
  const unverified = ops.filter((o) => !numbersOk(o, src));
  const r = applyPatch(p, ops.filter((o) => numbersOk(o, src)), ctx.core.now());
  return {
    ...r,
    skipped: [...skipped, ...unverified.map((op) => ({ op, reason: "unverified" })), ...r.skipped],
    explain: String(raw?.explain || "").slice(0, 400)
  };
}
function numbersOk(o, src) {
  return typeof o.value !== "string" || !["text", "sub", "caption", "name", "note"].includes(o.field || "") || !unsupportedNumbers(o.value, src).length;
}
async function aiDirector(ctx, p) {
  const raw = await ctx.core.llmJson(MODULE, directorPrompt(projectBrief(p), platformNameOf(p.platform)), 9e4);
  const list = Array.isArray(raw?.suggestions) ? raw.suggestions : [];
  const src = projectSource(p);
  const out = [];
  for (const s2 of list.slice(0, 8)) {
    const text = String(s2?.text || "").trim().slice(0, 300);
    if (!text) continue;
    const { ops } = parseOps({ ops: s2?.ops });
    const safeOps = ops.filter((o) => numbersOk(o, src));
    const changes = safeOps.length ? applyPatch(p, safeOps, ctx.core.now()).changes.length : 0;
    out.push({ text, ops: changes ? safeOps : [], changes });
  }
  return out;
}
function applyOps(p, rawOps, now) {
  const { ops, skipped } = parseOps({ ops: rawOps });
  const r = applyPatch(p, ops, now);
  return { ...r, skipped: [...skipped, ...r.skipped] };
}
async function aiLook(ctx, p) {
  const tools = ctx.tools();
  const { entries } = timeline(p);
  const pick3 = entries.slice(0, 16);
  if (!pick3.length) throw new CreatorHubError("NO_SHOTS", (0, import_i18n15.t)("\u5DE5\u7A0B\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u955C\u5934"));
  const dir = (0, import_node_path14.join)(ctx.store.root(), "frames", `look-${p.id}`);
  (0, import_node_fs13.rmSync)(dir, { recursive: true, force: true });
  (0, import_node_fs13.mkdirSync)(dir, { recursive: true });
  const frames = [];
  for (const e of pick3) {
    const s2 = e.shot;
    const file = s2.visual || s2.src;
    const kind = s2.visual ? s2.visualKind : s2.kind;
    if (kind === "image") {
      frames.push({ file, sec: e.start });
      continue;
    }
    const at = (s2.visual ? s2.visualIn || 0 : s2.in) + (s2.out - s2.in) / 2;
    const f = (0, import_node_path14.join)(dir, `s${e.index}.jpg`);
    if (await frameAt(tools, file, at, f, 360, ctx.registry)) frames.push({ file: f, sec: e.start });
  }
  if (frames.length !== pick3.length) throw new CreatorHubError("FRAME_FAILED", (0, import_i18n15.t)("\u6709\u955C\u5934\u62BD\u4E0D\u51FA\u753B\u9762\uFF0C\u8BF7\u68C0\u67E5\u7D20\u6750"));
  const sheet = (0, import_node_path14.join)(dir, "sheet.jpg");
  await drawContactSheet(frames, 4, 320, sheet);
  let raw;
  try {
    raw = await vision(sheet, lookPrompt(frames.length));
  } catch (e) {
    return { available: false, reason: (0, import_i18n15.t)("\u770B\u56FE\u6A21\u578B\u4E0D\u53EF\u7528\uFF08{p0}\uFF09\uFF1A\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u6A21\u578B\u300D\u91CC\u914D\u4E00\u4E2A\u652F\u6301\u770B\u56FE\u7684\u6A21\u578B\uFF1B\u6CA1\u6709\u770B\u56FE\u80FD\u529B\u65F6\uFF0CAI \u5BFC\u6F14\u53EA\u80FD\u4F9D\u636E\u53F0\u8BCD\u548C\u5B57\u5E55\u7ED9\u5EFA\u8BAE", { p0: String(e?.message || e).slice(0, 120) }) };
  } finally {
    (0, import_node_fs13.rmSync)(dir, { recursive: true, force: true });
  }
  const list = Array.isArray(raw?.shots) ? raw.shots : [];
  const ops = [];
  for (const it of list) {
    const n = Math.floor(Number(it?.n)) - 1;
    const note = String(it?.note || "").trim().slice(0, 120);
    if (n < 0 || n >= pick3.length || !note) continue;
    const idx2 = p.shots.indexOf(pick3[n].shot);
    if (idx2 >= 0) ops.push({ op: "set", target: "shot", index: idx2, field: "note", value: note });
  }
  return { available: true, result: applyPatch(p, ops, ctx.core.now()) };
}
async function aiTitles(ctx, p) {
  const text = [...p.shots.map((s2) => s2.text), ...p.subtitles.cues.map((c) => c.text)].filter(Boolean).join("\n");
  if (!text.trim()) throw new CreatorHubError("NO_TEXT", (0, import_i18n15.t)("\u5DE5\u7A0B\u91CC\u8FD8\u6CA1\u6709\u53F0\u8BCD\u6216\u5B57\u5E55\uFF0C\u6CA1\u6CD5\u636E\u6B64\u8D77\u6807\u9898"));
  const raw = await ctx.core.llmJson(MODULE, titlesPrompt(text, platformNameOf(p.platform)), 6e4);
  const all = (Array.isArray(raw?.titles) ? raw.titles : []).map((x) => String(x || "").trim().slice(0, 30)).filter(Boolean);
  const src = projectSource(p);
  const titles = all.filter((t) => !unsupportedNumbers(t, src).length);
  return { titles: [...new Set(titles)].slice(0, 6), dropped: all.length - titles.length };
}
async function replicaAnalyze(ctx, reference, topic, footage, maxSec) {
  if (reference.trim().length < 20) throw new CreatorHubError("NO_REFERENCE", (0, import_i18n15.t)("\u53C2\u8003\u7A3F\u592A\u77ED\uFF1A\u8BF7\u5E26\u5165\u4E00\u6761\u5DF2\u63D0\u53D6\u7684\u6587\u6848\uFF0C\u6216\u7C98\u8D34\u53C2\u8003\u9010\u5B57\u7A3F"));
  if (!topic.trim()) throw new CreatorHubError("NO_TOPIC", (0, import_i18n15.t)("\u8BF7\u5199\u4E00\u53E5\u4F60\u8FD9\u6761\u89C6\u9891\u8981\u8BB2\u4EC0\u4E48"));
  const raw = await ctx.core.llmJson(MODULE, replicaPrompt(reference, topic, footage.map((f) => (0, import_node_path14.basename)(f)), maxSec), 12e4);
  const sk = verifySkeleton(raw, maxSec);
  if (!sk.shots.length) throw new CreatorHubError("LLM_FORMAT", (0, import_i18n15.t)("\u6A21\u578B\u6CA1\u7ED9\u51FA\u53EF\u7528\u7684\u7ED3\u6784\uFF0C\u8BF7\u91CD\u8BD5"));
  const purposes = Array.isArray(raw?.shots) ? raw.shots : [];
  let cleared = 0;
  const shots = sk.shots.map((s2, i) => {
    const copied = !!s2.line && copiesReference(s2.line, reference);
    const nums = s2.line ? unsupportedNumbers(s2.line, topic) : [];
    if (copied || nums.length) cleared += 1;
    return { ...s2, line: copied || nums.length ? "" : s2.line, purpose: String(purposes[i]?.purpose || "").slice(0, 120), ...copied ? { copied: true } : {} };
  });
  const hookCopied = copiesReference(sk.hook, reference, 10) || unsupportedNumbers(sk.hook, topic).length > 0;
  return { hook: hookCopied ? "" : sk.hook, structure: String(raw?.structure || "").slice(0, 300), shots, cleared: cleared + (hookCopied && sk.hook ? 1 : 0) };
}
function replicaProject(draft, media, probes, platform, name, now, ref) {
  const p = blankProject(name, now, platform);
  const usable = media.filter((m) => probes[m]?.hasVideo);
  if (!usable.length) throw new CreatorHubError("NO_MEDIA", (0, import_i18n15.t)("\u8BF7\u5148\u9009\u51E0\u6BB5\u4F60\u81EA\u5DF1\u7684\u89C6\u9891\u6216\u56FE\u7247\u4F5C\u4E3A\u7D20\u6750"));
  const cursor = /* @__PURE__ */ new Map();
  draft.shots.forEach((s2, i) => {
    const src = usable[i % usable.length];
    const pr = probes[src];
    const isImage = mediaKindOf(src) === "image" || pr.duration <= 0.05;
    let shot;
    if (isImage) shot = defaultShot(src, "image", 0, s2.sec);
    else {
      let at = cursor.get(src) || 0;
      if (at + s2.sec > pr.duration) at = 0;
      const out = Math.min(pr.duration, at + s2.sec);
      cursor.set(src, out);
      shot = defaultShot(src, "video", round32(at), round32(out));
    }
    shot.text = s2.line;
    shot.note = [s2.purpose, s2.visual].filter(Boolean).join(" \xB7 ").slice(0, 200);
    shot.transition = i < draft.shots.length - 1 ? "fade" : "none";
    shot.transitionSec = 0.3;
    p.shots.push(shot);
  });
  if (draft.hook) p.title = { ...p.title, enabled: true, text: draft.hook.slice(0, 40), durationSec: Math.min(4, draft.shots[0]?.sec || 3) };
  p.audio.voice = { ...p.audio.voice, enabled: p.shots.some((s2) => s2.text), source: "shots" };
  p.origin = { kind: "replica", ref, note: (0, import_i18n15.t)("\u6309\u53C2\u8003\u7ED3\u6784\u8D77\u8349\u7684\u539F\u521B\u811A\u672C\uFF0C\u53F0\u8BCD\u8BF7\u81EA\u5DF1\u8FC7\u4E00\u904D") };
  return p;
}
async function highlightScore(ctx, cues, total) {
  const chapters = chapterize(cues, total);
  if (!chapters.length) throw new CreatorHubError("TOO_SHORT", (0, import_i18n15.t)("\u89C6\u9891\u592A\u77ED\uFF0C\u4E0D\u7528\u62C6"));
  if (!cues.length) {
    return { chapters: chapters.map((c) => ({ ...c, score: null, title: "", reason: "" })), scored: false, reason: (0, import_i18n15.t)("\u6CA1\u6709\u5B57\u5E55 / \u9010\u5B57\u7A3F\uFF1A\u53EA\u6309\u65F6\u95F4\u5207\u4E86\u7AE0\u8282\uFF0C\u6CA1\u6253\u5206") };
  }
  try {
    const raw = await ctx.core.llmJson(MODULE, highlightPrompt(chapters), 12e4);
    const src = cues.map((c) => c.text).join("\n");
    const scored = verifyChapterScores(chapters, raw).map((c) => unsupportedNumbers(c.title, src).length ? { ...c, title: "" } : c);
    return { chapters: scored, scored: true };
  } catch (e) {
    return { chapters: chapters.map((c) => ({ ...c, score: null, title: "", reason: "" })), scored: false, reason: (0, import_i18n15.t)("\u6A21\u578B\u4E0D\u53EF\u7528\uFF0C\u6CA1\u6253\u5206\uFF1A{p0}", { p0: String(e?.message || e).slice(0, 120) }) };
  }
}
async function personFocus(tools, file, start, end, dir, registry) {
  (0, import_node_fs13.mkdirSync)(dir, { recursive: true });
  const xs = [];
  for (let i = 0; i < 5; i += 1) {
    const at = start + (end - start) * (i + 0.5) / 5;
    const f = (0, import_node_path14.join)(dir, `focus-${i}.jpg`);
    if (!await frameAt(tools, file, at, f, 160, registry)) continue;
    const px = await readPixels(f, 96);
    xs.push(px ? skinCenterX(px.data, px.width, px.height) : null);
  }
  (0, import_node_fs13.rmSync)(dir, { recursive: true, force: true });
  return medianOf(xs);
}
async function highlightProjects(ctx, file, picks, cues, platform, aspect) {
  const tools = ctx.tools();
  const out = [];
  let centered = 0;
  const now = ctx.core.now();
  const stem = (0, import_node_path14.basename)(file, (0, import_node_path14.extname)(file));
  for (const [i, c] of picks.entries()) {
    const fx = aspect === "16:9" ? 0.5 : await personFocus(tools, file, c.start, c.end, (0, import_node_path14.join)(ctx.store.root(), "frames", `hl-${i}`), ctx.registry);
    if (fx === null) centered += 1;
    const p = blankProject(c.title || `${stem} #${i + 1}`, now + i, platform);
    p.aspect = aspect;
    const s2 = defaultShot(file, "video", round32(c.start), round32(c.end));
    s2.fit = aspect === "16:9" ? "blur" : "crop";
    s2.focusX = fx === null ? 0.5 : round32(fx);
    p.shots = [s2];
    const max = maxLineWidth(aspect, p.subtitles.style.scale);
    p.subtitles.cues = cues.filter((q) => q.end > c.start && q.start < c.end).flatMap((q) => cuesForSpan(q.text, round32(Math.max(0, q.start - c.start)), round32(Math.min(c.end, q.end) - c.start), max, q.text2));
    if (c.title) p.title = { ...p.title, enabled: true, text: c.title, durationSec: 3 };
    p.origin = { kind: "highlight", ref: file, note: `${c.start.toFixed(1)}\u2013${c.end.toFixed(1)}s` };
    out.push(p);
  }
  return { projects: out, centered };
}
async function narrate(ctx, file, total, lang, style, platform, name) {
  const tools = ctx.tools();
  const dir = (0, import_node_path14.join)(ctx.store.root(), "frames", `nar-${newId()}`);
  const n = Math.max(6, Math.min(24, Math.round(total / 2.5)));
  const p = blankProject(name, ctx.core.now(), platform);
  p.audio.voice = { ...p.audio.voice, enabled: true, source: "shots", lang: lang || "auto", subtitlesFollow: true };
  p.origin = { kind: "narrate", ref: file };
  const even2 = () => {
    const step = 4;
    for (let t = 0; t < total - 0.5; t += step) {
      const s2 = defaultShot(file, "video", round32(t), round32(Math.min(total, t + step)));
      s2.mute = true;
      p.shots.push(s2);
    }
  };
  let raw;
  try {
    const frames = await sampleFrames2(tools, file, total, n, dir, 360, ctx.registry);
    if (frames.length < 3) throw new Error("frames");
    const sheet = (0, import_node_path14.join)(dir, "sheet.jpg");
    await drawContactSheet(frames, frames.length > 12 ? 6 : 4, 300, sheet);
    raw = await vision(sheet, narrationPrompt(total, frames.length, lang || "zh", charsPerSec(lang || "zh"), style), 2500);
  } catch (e) {
    even2();
    return { project: p, vision: false, reason: (0, import_i18n15.t)("\u770B\u56FE\u6A21\u578B\u4E0D\u53EF\u7528\uFF08{p0}\uFF09\uFF1A\u5DF2\u6309 4 \u79D2\u5207\u597D\u955C\u5934\uFF0C\u8BF7\u5728\u300C\u5206\u955C\u53F0\u672C\u300D\u91CC\u81EA\u5DF1\u5199\u65C1\u767D", { p0: String(e?.message || e).slice(0, 120) }), withNumbers: 0 };
  } finally {
    (0, import_node_fs13.rmSync)(dir, { recursive: true, force: true });
  }
  const shots = verifyNarration(raw, total, charsPerSec(lang || "zh"));
  if (!shots.length) {
    even2();
    return { project: p, vision: false, reason: (0, import_i18n15.t)("\u6A21\u578B\u6CA1\u7ED9\u51FA\u53EF\u7528\u7684\u5206\u955C\uFF1A\u5DF2\u6309 4 \u79D2\u5207\u597D\u955C\u5934\uFF0C\u8BF7\u81EA\u5DF1\u5199\u65C1\u767D"), withNumbers: 0 };
  }
  let withNumbers = 0;
  for (const s2 of shots) {
    const shot = defaultShot(file, "video", s2.start, s2.end);
    shot.mute = true;
    shot.text = s2.line;
    shot.note = s2.visual;
    if (/\d/.test(s2.line)) {
      withNumbers += 1;
      shot.note = `${(0, import_i18n15.t)("\u3010\u65C1\u767D\u542B\u6570\u5B57\uFF0C\u672A\u6838\u5B9E\u3011")}${s2.visual}`.slice(0, 200);
    }
    p.shots.push(shot);
  }
  const title = String(raw?.title || "").trim().slice(0, 30);
  if (title && !/\d/.test(title)) p.title = { ...p.title, enabled: true, text: title, durationSec: 3 };
  return { project: p, vision: true, withNumbers };
}
var MEDIA_EXT = /* @__PURE__ */ new Set([".mp4", ".mov", ".m4v", ".webm", ".mkv", ".jpg", ".jpeg", ".png", ".webp"]);
function scanFolder(dir, max = 800) {
  const out = [];
  const walk = (d, depth) => {
    if (depth > 3 || out.length >= max) return;
    let names = [];
    try {
      names = (0, import_node_fs13.readdirSync)(d);
    } catch {
      return;
    }
    for (const n of names) {
      if (n.startsWith(".")) continue;
      const f = (0, import_node_path14.join)(d, n);
      let st;
      try {
        st = (0, import_node_fs13.statSync)(f);
      } catch {
        continue;
      }
      if (st.isDirectory()) walk(f, depth + 1);
      else if (MEDIA_EXT.has((0, import_node_path14.extname)(n).toLowerCase())) {
        const stem = (0, import_node_path14.basename)(n, (0, import_node_path14.extname)(n)).replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[_\-.]+/g, " ");
        out.push({ path: f, label: `${stem} ${(0, import_node_path14.basename)(d)}` });
      }
      if (out.length >= max) return;
    }
  };
  walk(dir, 0);
  return out;
}
async function brollMatch(ctx, p, dir, useAi) {
  if (!dir || !(0, import_node_fs13.existsSync)(dir)) throw new CreatorHubError("NO_DIR", (0, import_i18n15.t)("\u8BF7\u9009\u62E9\u5B58\u653E\u4F60\u81EA\u5DF1\u7A7A\u955C\u7D20\u6750\u7684\u6587\u4EF6\u5939"));
  const used = new Set(p.shots.flatMap((s2) => [s2.src, s2.visual || ""]));
  const cands = scanFolder(dir).filter((c) => !used.has(c.path));
  if (!cands.length) throw new CreatorHubError("NO_MEDIA", (0, import_i18n15.t)("\u8FD9\u4E2A\u6587\u4EF6\u5939\u91CC\u6CA1\u6709\u89C6\u9891\u6216\u56FE\u7247"));
  const texts = p.shots.map((s2) => s2.enabled && !s2.visual ? `${s2.text} ${s2.note}`.trim() : "");
  const kw = assignBroll(texts, cands);
  const picks = kw.flatMap((r, i) => r ? [{ shot: i, path: r.path, score: Math.round(r.score * 100) / 100, by: "keyword" }] : []);
  if (!useAi) return { picks, candidates: cands.length, ai: false };
  try {
    const lines = texts.map((t, i) => ({ shot: i, text: t, opts: t ? topCandidates(t, cands, 8) : [] })).filter((l) => l.text && l.opts.length);
    if (!lines.length) return { picks, candidates: cands.length, ai: false };
    const raw = await ctx.core.llmJson(MODULE, brollPrompt(lines.map((l) => ({ shot: l.shot, text: l.text, options: l.opts.map((o) => o.label) }))), 9e4);
    const list = Array.isArray(raw?.picks) ? raw.picks : [];
    const taken = /* @__PURE__ */ new Set();
    const aiPicks = [];
    for (const it of list) {
      const line = lines.find((l) => l.shot === Math.floor(Number(it?.shot)));
      const k = Math.floor(Number(it?.pick));
      if (!line || !(k >= 0 && k < line.opts.length)) continue;
      const path = line.opts[k].path;
      if (taken.has(path) || aiPicks.some((x) => x.shot === line.shot)) continue;
      taken.add(path);
      aiPicks.push({ shot: line.shot, path, score: 1, by: "ai" });
    }
    return { picks: aiPicks, candidates: cands.length, ai: true };
  } catch (e) {
    return { picks, candidates: cands.length, ai: false, reason: (0, import_i18n15.t)("\u6A21\u578B\u4E0D\u53EF\u7528\uFF0C\u6539\u7528\u5173\u952E\u8BCD\u5339\u914D\uFF1A{p0}", { p0: String(e?.message || e).slice(0, 120) }) };
  }
}
function applyBroll(p, picks) {
  const shots = p.shots.map((s2) => ({ ...s2 }));
  for (const k of picks) {
    const s2 = shots[k.shot];
    if (!s2 || !k.path) continue;
    s2.visual = k.path;
    s2.visualKind = mediaKindOf(k.path) === "image" ? "image" : "video";
    s2.visualIn = 0;
  }
  return { ...p, shots };
}
async function hookVariants(ctx, p, count) {
  const { entries } = timeline(p);
  if (!entries.length) throw new CreatorHubError("NO_SHOTS", (0, import_i18n15.t)("\u5DE5\u7A0B\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u955C\u5934"));
  const raw = await ctx.core.llmJson(MODULE, hooksPrompt(entries.map((e) => ({ n: e.index, text: e.shot.text, note: e.shot.note, sec: e.dur })), count, platformNameOf(p.platform)), 9e4);
  const all = verifyHooks(raw, entries.length, count);
  const src = projectSource(p);
  const hooks = all.filter((h) => !unsupportedNumbers(`${h.hook} ${h.title}`, src).length);
  return { hooks, dropped: all.length - hooks.length };
}
function hookProjects(p, hooks, now) {
  const enabled = p.shots.filter((s2) => s2.enabled);
  const group = newId("g");
  return hooks.map((h, i) => {
    const base = enabled[h.shot] || enabled[0];
    const lenSrc = Math.min(base.out - base.in, h.sec * base.speed);
    const hookShot = { ...base, id: newId("s"), out: round32(base.in + lenSrc), text: h.hook, transition: "fade", transitionSec: 0.25, note: (0, import_i18n15.t)("\u94A9\u5B50\u5F00\u5934") };
    const copy = JSON.parse(JSON.stringify(p));
    copy.id = newId("p");
    copy.name = `${p.name} \xB7 ${String.fromCharCode(65 + i)}`.slice(0, LIMITS.name);
    copy.createdAt = now + i;
    copy.updatedAt = now + i;
    copy.shots = [hookShot, ...copy.shots];
    copy.title = { ...copy.title, enabled: true, text: h.title, durationSec: round32(h.sec + 0.5) };
    copy.outputs = [];
    copy.hookGroup = group;
    copy.origin = { kind: "hook", ref: p.id, note: h.hook };
    const shift = timeline({ shots: [hookShot, ...p.shots] }).entries[1]?.start || h.sec;
    copy.subtitles.cues = copy.subtitles.cues.map((c) => ({ ...c, start: round32(c.start + shift), end: round32(c.end + shift) }));
    copy.audio.voice.segments = [];
    return copy;
  });
}
async function cardsDraft(ctx, text, count, kind) {
  if (text.trim().length < 10) throw new CreatorHubError("NO_TEXT", (0, import_i18n15.t)("\u6CA1\u6709\u53EF\u6574\u7406\u7684\u6587\u5B57\uFF1A\u5148\u7ED9\u955C\u5934\u5199\u53F0\u8BCD\u3001\u751F\u6210\u5B57\u5E55\uFF0C\u6216\u5E26\u5165\u4E00\u6761\u5DF2\u63D0\u53D6\u7684\u6587\u6848"));
  const raw = await ctx.core.llmJson(MODULE, cardsPrompt(text, count, kind), 9e4);
  const list = Array.isArray(raw?.cards) ? raw.cards : [];
  let dropped = 0;
  const cards = list.slice(0, 12).map((c) => ({ title: String(c?.title || "").trim().slice(0, 30), body: String(c?.body || "").trim().slice(0, 200) })).filter((c) => {
    const bad = !c.title || unsupportedNumbers(`${c.title} ${c.body}`, text).length > 0;
    if (bad) dropped += 1;
    return !bad;
  });
  return { cards, dropped };
}
async function translateCues(ctx, cues, lang) {
  if (!cues.length) throw new CreatorHubError("NO_CUES", (0, import_i18n15.t)("\u8FD8\u6CA1\u6709\u5B57\u5E55"));
  const out = cues.map((c) => ({ ...c }));
  let missing = 0;
  for (let i = 0; i < cues.length; i += 60) {
    const chunk = cues.slice(i, i + 60).map((c, k) => ({ id: String(i + k), text: c.text }));
    const raw = await ctx.core.llmJson(MODULE, subtitleTranslatePrompt(chunk, lang), 12e4);
    const got = verifyLines(raw, chunk.map((c) => c.id));
    for (const c of chunk) {
      const t = got.get(c.id);
      if (t) out[Number(c.id)].text2 = t;
      else missing += 1;
    }
  }
  return { cues: out, missing };
}
async function dub(ctx, p, lang, rounds, onStage) {
  let cues = p.subtitles.cues.map((c) => ({ ...c }));
  if (!cues.length) {
    cues = timeline(p).entries.filter((e) => e.shot.text.trim()).map((e) => ({ start: round32(e.start + 0.15), end: round32(e.start + e.dur - 0.1), text: e.shot.text.trim() }));
  }
  if (!cues.length) throw new CreatorHubError("NO_LINES", (0, import_i18n15.t)("\u6CA1\u6709\u53EF\u8BD1\u7684\u53E5\u5B50\uFF1A\u5148\u751F\u6210\u5B57\u5E55\u6216\u5199\u5206\u955C\u53F0\u8BCD"));
  const items = cues.map((c, i) => ({ id: `cu-${i}`, idx: i, source: c.text, slot: Math.max(0.6, c.end - c.start) }));
  onStage((0, import_i18n15.t)("\u7FFB\u8BD1\u4E2D"), 0.05);
  const trans = /* @__PURE__ */ new Map();
  for (let i = 0; i < items.length; i += 40) {
    const chunk = items.slice(i, i + 40);
    const raw = await ctx.core.llmJson(MODULE, translatePrompt(chunk.map((x) => ({ id: x.id, text: x.source, max: charBudget(x.slot, lang) })), lang, ""), 12e4);
    for (const [k, v2] of verifyLines(raw, chunk.map((x) => x.id))) trans.set(k, v2);
  }
  const v = p.audio.voice;
  const opts = { provider: v.provider, voiceId: v.voiceId, lang, rate: v.rate, gender: v.gender };
  const deps = { store: ctx.store, tools: ctx.tools, registry: ctx.registry };
  const lines = items.map((x) => ({ id: x.id, source: x.source, text: trans.get(x.id) || "", slot: x.slot, dur: 0, tempo: 1, status: trans.get(x.id) ? "fits" : "untranslated", rounds: 0 }));
  const notes = /* @__PURE__ */ new Set();
  const files = /* @__PURE__ */ new Map();
  const measure = async (l, tempo) => {
    const r = await synthLine(deps, l.text, opts, tempo);
    if (r.note) notes.add(r.note);
    l.dur = r.dur;
    l.tempo = tempo;
    files.set(l.id, r.file);
  };
  let pending = lines.filter((l) => l.text);
  for (let round = 0; round <= rounds && pending.length; round += 1) {
    const over = [];
    for (const [k, l] of pending.entries()) {
      if (ctx.registry?.signal.aborted) throw new CreatorHubError("CANCELLED", (0, import_i18n15.t)("\u5DF2\u53D6\u6D88"));
      onStage((0, import_i18n15.t)("\u914D\u97F3\u5E76\u6D4B\u65F6\u957F\uFF08\u7B2C {r} \u8F6E\uFF09{i}/{n}", { r: round + 1, i: k + 1, n: pending.length }), 0.1 + 0.8 * ((round + k / pending.length) / (rounds + 1)));
      await measure(l, 1);
      const verdict = judgeFit(l.dur, l.slot, speechLength(l.text, lang), rounds - round);
      if (verdict.kind === "fits") l.status = "fits";
      else if (verdict.kind === "condense") over.push({ l, budget: verdict.budget });
      else {
        await measure(l, verdict.tempo);
        l.status = verdict.kind === "tempo" ? "tempo" : "over";
      }
    }
    if (!over.length) break;
    onStage((0, import_i18n15.t)("\u7CBE\u70BC\u8D85\u957F\u7684\u53E5\u5B50"), 0.1 + 0.8 * ((round + 1) / (rounds + 1)));
    const raw = await ctx.core.llmJson(MODULE, condensePrompt(over.map((o) => ({ id: o.l.id, text: o.l.text, source: o.l.source, max: o.budget })), lang), 12e4).catch(() => null);
    const got = raw ? verifyLines(raw, over.map((o) => o.l.id)) : /* @__PURE__ */ new Map();
    for (const o of over) {
      const t = got.get(o.l.id);
      if (t && speechLength(t, lang) < speechLength(o.l.text, lang)) o.l.text = t;
      o.l.rounds += 1;
    }
    pending = over.map((o) => o.l);
  }
  for (const l of lines) if (l.text && !files.has(l.id)) await measure(l, 1);
  for (const l of lines) cues[Number(l.id.slice(3))].text2 = l.text || void 0;
  const segments = lines.filter((l) => l.text && files.get(l.id)).map((l) => {
    const c = cues[Number(l.id.slice(3))];
    return { id: l.id, start: c.start, text: l.text, file: files.get(l.id), dur: l.dur, slot: l.slot, ...l.tempo !== 1 ? { tempo: l.tempo } : {} };
  });
  const project = {
    ...p,
    subtitles: { style: { ...p.subtitles.style, enabled: true, mode: "bilingual" }, cues },
    audio: { ...p.audio, voice: { ...v, enabled: true, source: "cues", field: "text2", lang, subtitlesFollow: false, duckOriginal: Math.min(v.duckOriginal, 0.1), segments } },
    origin: p.origin || { kind: "dub", ref: lang }
  };
  return { project, lines, notes: [...notes] };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/asr.ts
var import_node_fs14 = require("node:fs");
var import_node_path15 = require("node:path");
var import_i18n16 = require("npm:@totalclaw/i18n");
var import_localAsr2 = require("host:apps/desktop-shell/src/main/services/localAsr.ts");
async function transcribeSpan(tools, file, from, to, workDir, opts) {
  const silences = await detectSilence(tools, file, opts.registry);
  const all = speechSegments(silences, to, 0.4, 12).filter((s2) => s2.end > from && s2.start < to).map((s2) => ({ start: Math.max(from, s2.start), end: Math.min(to, s2.end) }));
  const segments = [];
  let model;
  let downgradedFrom;
  for (let i = 0; i < all.length; i += 1) {
    if (opts.registry?.signal.aborted) throw new CreatorHubError("CANCELLED", (0, import_i18n16.t)("\u5DF2\u53D6\u6D88"));
    opts.onProgress?.(i, all.length);
    const g = all[i];
    const wav = (0, import_node_path15.join)(workDir, `asr-${i}.wav`);
    if (!await cutWav(tools, file, g.start, g.end - g.start, wav, opts.registry)) continue;
    const r = await (0, import_localAsr2.transcribeWavLocal)((0, import_node_fs14.readFileSync)(wav).toString("base64"), { language: opts.language || void 0, timeoutMs: 12e4 });
    (0, import_node_fs14.rmSync)(wav, { force: true });
    if (r.unavailable) throw new CreatorHubError("ASR_UNAVAILABLE", (0, import_i18n16.t)("\u672C\u673A\u8BED\u97F3\u8BC6\u522B\u4E0D\u53EF\u7528\uFF1A\u8BF7\u5148\u5728\u300C\u6587\u6848\u63D0\u53D6\u300D\u91CC\u4E0B\u8F7D\u8BED\u97F3\u6A21\u578B\uFF0C\u6216\u5BFC\u5165\u73B0\u6210\u7684 SRT / VTT \u5B57\u5E55"));
    if (!r.ok) continue;
    model = r.model || model;
    downgradedFrom = r.downgradedFrom || downgradedFrom;
    const text = String(r.text || "").trim();
    if (text) segments.push({ start: g.start, end: g.end, text });
  }
  return { segments, model, downgradedFrom };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/exports.ts
var import_node_crypto6 = require("node:crypto");
var import_node_fs15 = require("node:fs");
var import_node_os3 = require("node:os");
var import_node_path16 = require("node:path");
var import_i18n17 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/jianying.ts
var US = 1e6;
var us = (sec) => Math.max(0, Math.round(sec * US));
function timeMapper(p) {
  const { entries } = timeline(p);
  const jyStarts = [];
  let acc = 0;
  for (const e of entries) {
    jyStarts.push(acc);
    acc += e.dur;
  }
  return (t) => {
    if (!entries.length) return t;
    let k = entries.length - 1;
    for (let i = 0; i < entries.length; i += 1) {
      if (t < entries[i].start + entries[i].dur - entries[i].xfade || i === entries.length - 1) {
        k = i;
        break;
      }
    }
    return Math.max(0, jyStarts[k] + (t - entries[k].start));
  };
}
function rgb(hex) {
  const h = /^#([0-9a-f]{6})$/i.exec(hex)?.[1] || "FFFFFF";
  return [0, 2, 4].map((i) => Math.round(parseInt(h.slice(i, i + 2), 16) / 255 * 1e4) / 1e4);
}
function emptyMaterials() {
  const keys = [
    "ai_translates",
    "audio_balances",
    "audio_effects",
    "audio_fades",
    "audio_track_indexes",
    "audios",
    "beats",
    "canvases",
    "chromas",
    "color_curves",
    "digital_humans",
    "drafts",
    "effects",
    "flowers",
    "green_screens",
    "handwrites",
    "hsl",
    "images",
    "log_color_wheels",
    "loudnesses",
    "manual_deformations",
    "masks",
    "material_animations",
    "material_colors",
    "multi_language_refs",
    "placeholders",
    "plugin_effects",
    "primary_color_wheels",
    "realtime_denoises",
    "shapes",
    "smart_crops",
    "smart_relights",
    "sound_channel_mappings",
    "speeds",
    "stickers",
    "tail_leaders",
    "text_templates",
    "texts",
    "time_marks",
    "transitions",
    "video_effects",
    "video_trackings",
    "videos",
    "vocal_beautifys",
    "vocal_separations"
  ];
  return Object.fromEntries(keys.map((k) => [k, []]));
}
function segmentBase(id, materialId, start, dur, refs) {
  return {
    id,
    material_id: materialId,
    target_timerange: { start: us(start), duration: us(dur) },
    source_timerange: null,
    speed: 1,
    volume: 1,
    extra_material_refs: refs,
    visible: true,
    render_index: 0,
    track_render_index: 0,
    enable_adjust: true,
    enable_color_curves: true,
    enable_color_wheels: true,
    enable_lut: true,
    enable_adjust_mask: false,
    reverse: false,
    intensifies_audio: false,
    is_placeholder: false,
    is_tone_modify: false,
    keyframe_refs: [],
    last_nonzero_volume: 1,
    cartoon: false,
    uniform_scale: { on: true, value: 1 },
    clip: { alpha: 1, flip: { horizontal: false, vertical: false }, rotation: 0, scale: { x: 1, y: 1 }, transform: { x: 0, y: 0 } },
    hdr_settings: null,
    common_keyframes: [],
    group_id: "",
    template_id: "",
    template_scene: "default",
    track_attribute: 0,
    responsive_layout: { enable: false, horizontal_pos_layout: 0, size_layout: 0, target_follow: "", vertical_pos_layout: 0 }
  };
}
function buildJianyingDraft(input) {
  const p = input.project;
  const { w, h } = CANVAS[p.aspect];
  const { entries } = timeline(p);
  const map = timeMapper(p);
  const m = emptyMaterials();
  const videoSegs = [];
  const textSegs = [];
  const voiceSegs = [];
  const bgmSegs = [];
  const draftMaterials = [];
  const videoMatByPath = /* @__PURE__ */ new Map();
  const nowUs = input.now * 1e3;
  const addVideoMaterial = (path, kind) => {
    const key = `${kind}:${path}`;
    const hit = videoMatByPath.get(key);
    if (hit) return hit;
    const id = input.uuid();
    const pr = input.probes[path];
    const name = path.split(/[\\/]/).pop() || path;
    const dur = kind === "image" ? 10800 * US : us(pr?.duration || 0);
    m.videos.push({
      id,
      type: kind === "image" ? "photo" : "video",
      path,
      material_name: name,
      duration: dur,
      width: pr?.width || w,
      height: pr?.height || h,
      category_name: "local",
      category_id: "",
      check_flag: 63487,
      crop: { lower_left_x: 0, lower_left_y: 1, lower_right_x: 1, lower_right_y: 1, upper_left_x: 0, upper_left_y: 0, upper_right_x: 1, upper_right_y: 0 },
      crop_ratio: "free",
      crop_scale: 1,
      has_audio: !!pr?.hasAudio,
      local_material_id: "",
      media_path: "",
      source_platform: 0,
      extra_type_option: 0
    });
    draftMaterials.push({
      create_time: Math.floor(input.now / 1e3),
      duration: dur,
      extra_info: name,
      file_Path: path,
      height: pr?.height || h,
      id: input.uuid(),
      import_time: Math.floor(input.now / 1e3),
      import_time_ms: nowUs,
      item_source: 1,
      md5: "",
      metetype: kind === "image" ? "photo" : "video",
      roughcut_time_range: { duration: -1, start: -1 },
      sub_time_range: { duration: -1, start: -1 },
      type: 0,
      width: pr?.width || w
    });
    videoMatByPath.set(key, id);
    return id;
  };
  let acc = 0;
  for (const e of entries) {
    const s2 = e.shot;
    const picPath = s2.visual || s2.src;
    const picKind = s2.visual ? s2.visualKind || "video" : s2.kind;
    const matId = addVideoMaterial(picPath, picKind);
    const speedId = input.uuid();
    const sp = picKind === "video" && !s2.visual ? s2.speed : 1;
    m.speeds.push({ id: speedId, type: "speed", mode: 0, speed: sp, curve_speed: null });
    const refs = [speedId];
    if (s2.fit === "blur") {
      const canvasId = input.uuid();
      m.canvases.push({ id: canvasId, type: "canvas_blur", blur: 0.375, color: "", image: "", image_id: "", image_name: "", album_image: "", source_platform: 0, team_id: "" });
      refs.push(canvasId);
    }
    const pr = input.probes[picPath];
    let scale = s2.zoom;
    let tx = 0;
    let ty = 0;
    if (s2.fit === "crop" && pr?.width && pr?.height) {
      const fitK = Math.min(w / pr.width, h / pr.height);
      const coverK = Math.max(w / pr.width, h / pr.height);
      scale = coverK / fitK * s2.zoom;
      const sw = pr.width * fitK * scale;
      const sh = pr.height * fitK * scale;
      tx = (0.5 - s2.focusX) * (sw - w) * 2 / w;
      ty = -((0.5 - s2.focusY) * (sh - h) * 2) / h;
    }
    const srcIn = s2.visual ? s2.visualIn || 0 : s2.in;
    const seg = segmentBase(input.uuid(), matId, acc, e.dur, refs);
    seg.source_timerange = picKind === "image" ? { start: 0, duration: us(e.dur) } : { start: us(srcIn), duration: us(e.dur * sp) };
    seg.speed = sp;
    seg.volume = s2.visual || s2.mute ? 0 : Math.round(s2.volume * p.audio.originalVolume * 1e3) / 1e3;
    seg.clip = { alpha: 1, flip: { horizontal: false, vertical: false }, rotation: 0, scale: { x: scale, y: scale }, transform: { x: Math.round(tx * 1e4) / 1e4, y: Math.round(ty * 1e4) / 1e4 } };
    videoSegs.push(seg);
    acc += e.dur;
  }
  const total = acc;
  const addText = (text, start, dur, x, y, size, color2, bold = true) => {
    if (!text.trim() || dur <= 0.05) return;
    const id = input.uuid();
    const len = Array.from(text).length;
    const content2 = { text, styles: [{ range: [0, len], size, bold, fill: { alpha: 1, content: { render_type: "solid", solid: { alpha: 1, color: rgb(color2) } } }, font: { id: "", path: "" }, strokes: [{ content: { render_type: "solid", solid: { alpha: 1, color: [0, 0, 0] } }, width: 0.08 }] }] };
    m.texts.push({
      id,
      type: "text",
      content: JSON.stringify(content2),
      font_size: size,
      text_color: color2,
      alignment: 1,
      line_spacing: 0.02,
      typesetting: 0,
      check_flag: 7,
      global_alpha: 1,
      has_shadow: false,
      letter_spacing: 0,
      text_size: 30,
      border_width: 0.08,
      border_color: "#000000",
      words: { start_time: [], end_time: [], text: [] }
    });
    const seg = segmentBase(input.uuid(), id, start, dur, []);
    seg.clip = { alpha: 1, flip: { horizontal: false, vertical: false }, rotation: 0, scale: { x: 1, y: 1 }, transform: { x: Math.round((x * 2 - 1) * 1e4) / 1e4, y: Math.round((1 - y * 2) * 1e4) / 1e4 } };
    textSegs.push(seg);
  };
  const st = p.subtitles.style;
  if (st.enabled) {
    p.subtitles.cues.forEach((c) => {
      const a = map(c.start);
      const b2 = Math.min(total, map(c.end));
      const text = st.mode === "bilingual" && c.text2 ? `${c.text}
${c.text2}` : c.text;
      addText(text, a, b2 - a, st.x, st.y, Math.round(8 * st.scale), st.color);
    });
  }
  if (p.title.enabled && p.title.text.trim()) {
    const dur = p.title.durationSec > 0 ? Math.min(total, map(p.title.durationSec)) : total;
    addText([p.title.text, p.title.sub].filter(Boolean).join("\n"), 0, dur, p.title.x, p.title.y, Math.round(12 * p.title.scale), p.title.color);
  }
  for (const l of p.layers) if (l.visible && l.text.trim()) addText(l.text, 0, total, l.x, l.y, Math.round((l.kind === "text" ? 9 : 6) * l.scale), l.color);
  const addAudio = (path, start, dur, srcStart, volume, segs, name) => {
    if (dur <= 0.05) return;
    const id = input.uuid();
    m.audios.push({ id, type: "extract_music", name, path, duration: us(dur + srcStart), category_name: "local", check_flag: 1, local_material_id: "", music_id: input.uuid(), source_platform: 0, wave_points: [] });
    const speedId = input.uuid();
    m.speeds.push({ id: speedId, type: "speed", mode: 0, speed: 1, curve_speed: null });
    const seg = segmentBase(input.uuid(), id, start, dur, [speedId]);
    seg.source_timerange = { start: us(srcStart), duration: us(dur) };
    seg.volume = volume;
    seg.clip = null;
    segs.push(seg);
    draftMaterials.push({
      create_time: Math.floor(input.now / 1e3),
      duration: us(dur),
      extra_info: name,
      file_Path: path,
      height: 0,
      id: input.uuid(),
      import_time: Math.floor(input.now / 1e3),
      import_time_ms: nowUs,
      item_source: 1,
      md5: "",
      metetype: "music",
      roughcut_time_range: { duration: -1, start: -1 },
      sub_time_range: { duration: -1, start: -1 },
      type: 0,
      width: 0
    });
  };
  input.voice.forEach((v, i) => addAudio(v.file, Math.min(total, map(v.start)), Math.min(v.dur, Math.max(0, total - map(v.start))), 0, p.audio.voice.volume, voiceSegs, `voice-${i + 1}`));
  if (p.audio.bgm.path && p.audio.bgm.volume > 0) {
    const bp = input.probes[p.audio.bgm.path];
    const avail = bp?.duration ? Math.max(0, bp.duration - p.audio.bgm.offset) : total;
    addAudio(p.audio.bgm.path, 0, Math.min(total, avail || total), p.audio.bgm.offset, p.audio.bgm.volume, bgmSegs, p.audio.bgm.path.split(/[\\/]/).pop() || "bgm");
  }
  const track = (type, segments, name = "") => ({ id: input.uuid(), type, attribute: 0, flag: 0, is_default_name: !name, name, segments });
  const tracks = [track("video", videoSegs)];
  if (voiceSegs.length) tracks.push(track("audio", voiceSegs, "voice"));
  if (bgmSegs.length) tracks.push(track("audio", bgmSegs, "bgm"));
  if (textSegs.length) tracks.push(track("text", textSegs));
  const draftId = input.uuid();
  const content = {
    canvas_config: { width: w, height: h, ratio: "original" },
    color_space: 0,
    config: {
      adjust_max_index: 1,
      attachment_info: [],
      combination_max_index: 1,
      export_range: null,
      extract_audio_last_index: 1,
      lyrics_recognition_id: "",
      lyrics_sync: true,
      lyrics_taskinfo: [],
      maintrack_adsorb: true,
      material_save_mode: 0,
      original_sound_last_index: 1,
      record_audio_last_index: 1,
      sticker_max_index: 1,
      subtitle_recognition_id: "",
      subtitle_sync: true,
      subtitle_taskinfo: [],
      system_font_list: [],
      video_mute: false,
      zoom_info_params: null
    },
    cover: null,
    create_time: 0,
    duration: us(total),
    extra_info: null,
    fps: 30,
    free_render_index_mode_on: false,
    group_container: null,
    id: draftId,
    keyframe_graph_list: [],
    keyframes: { adjusts: [], audios: [], effects: [], filters: [], handwrites: [], stickers: [], texts: [], videos: [] },
    last_modified_platform: { app_id: 3704, app_source: "lv", app_version: "5.9.0", device_id: "", hard_disk_id: "", mac_address: "", os: input.os, os_version: "" },
    materials: m,
    mutable_config: null,
    name: "",
    new_version: "110.0.0",
    platform: { app_id: 3704, app_source: "lv", app_version: "5.9.0", device_id: "", hard_disk_id: "", mac_address: "", os: input.os, os_version: "" },
    relationships: [],
    render_index_track_mode_on: false,
    retouch_cover: null,
    source: "default",
    static_cover_image_path: "",
    time_marks: null,
    tracks,
    update_time: 0,
    version: 36e4
  };
  const meta = {
    cloud_package_completed_time: "",
    draft_cloud_capcut_purchase_info: "",
    draft_cloud_last_action_download: false,
    draft_cloud_materials: [],
    draft_cloud_purchase_info: "",
    draft_cloud_template_id: "",
    draft_cloud_tutorial_info: "",
    draft_cloud_videocut_purchase_info: "",
    draft_cover: "",
    draft_deeplink_url: "",
    draft_enterprise_info: { draft_enterprise_extra: "", draft_enterprise_id: "", draft_enterprise_name: "", enterprise_material: [] },
    draft_fold_path: input.draftDir,
    draft_id: draftId,
    draft_is_ai_packaging_used: false,
    draft_is_ai_shorts: false,
    draft_is_ai_translate: false,
    draft_is_article_video_draft: false,
    draft_is_from_deeplink: "false",
    draft_is_invisible: false,
    draft_materials: [{ type: 0, value: draftMaterials }, { type: 1, value: [] }, { type: 2, value: [] }, { type: 3, value: [] }, { type: 6, value: [] }, { type: 7, value: [] }, { type: 8, value: [] }],
    draft_materials_copied_info: [],
    draft_name: input.draftName,
    draft_new_version: "",
    draft_removable_storage_device: "",
    draft_root_path: input.draftRoot,
    draft_segment_extra_info: [],
    draft_timeline_materials_size_: 0,
    draft_type: "",
    tm_draft_cloud_completed: "",
    tm_draft_cloud_modified: 0,
    tm_draft_create: nowUs,
    tm_draft_modified: nowUs,
    tm_draft_removed: 0,
    tm_duration: us(total)
  };
  return { content, meta, total };
}
function jianyingDraftCandidates(platform, home, localAppData) {
  if (platform === "darwin") {
    return [
      `${home}/Movies/JianyingPro/User Data/Projects/com.lveditor.draft`,
      `${home}/Movies/CapCut/User Data/Projects/com.lveditor.draft`
    ];
  }
  if (platform === "win32") {
    const base = localAppData || `${home}\\AppData\\Local`;
    return [
      `${base}\\JianyingPro\\User Data\\Projects\\com.lveditor.draft`,
      `${base}\\CapCut\\User Data\\Projects\\com.lveditor.draft`
    ];
  }
  return [];
}
function safeDraftName(name, stamp3) {
  const clean = String(name || "").replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").replace(/\s+/g, " ").trim().replace(/^[. ]+|[. ]+$/g, "");
  return `${(clean || "Remix").slice(0, 48)}_${stamp3}`;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/exports.ts
function detectJianyingDir() {
  const list = jianyingDraftCandidates(process.platform, (0, import_node_os3.homedir)(), process.env.LOCALAPPDATA || "");
  return list.find((d) => (0, import_node_fs15.existsSync)(d)) || "";
}
function stamp(now) {
  const d = new Date(now);
  const z = (n) => String(n).padStart(2, "0");
  return `${z(d.getMonth() + 1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
}
function writeJianyingDraft(p, probes, root, now) {
  if (!root || !(0, import_node_fs15.existsSync)(root)) throw new CreatorHubError("NO_DIR", (0, import_i18n17.t)("\u526A\u6620\u8349\u7A3F\u76EE\u5F55\u4E0D\u5B58\u5728"));
  const name = safeDraftName(p.name, stamp(now));
  const dir = (0, import_node_path16.join)(root, name);
  (0, import_node_fs15.mkdirSync)((0, import_node_path16.join)(dir, "materials"), { recursive: true });
  const voice = [];
  const segs = p.audio.voice.enabled ? p.audio.voice.segments.filter((s2) => s2.file && s2.dur && (0, import_node_fs15.existsSync)(s2.file)) : [];
  segs.forEach((s2, i) => {
    const f = (0, import_node_path16.join)(dir, "materials", `voice-${String(i + 1).padStart(3, "0")}.wav`);
    (0, import_node_fs15.copyFileSync)(s2.file, f);
    voice.push({ file: f, start: s2.start, dur: s2.dur });
  });
  const { content, meta, total } = buildJianyingDraft({
    project: p,
    probes,
    voice,
    draftName: name,
    draftDir: dir,
    draftRoot: root,
    now,
    os: process.platform === "win32" ? "windows" : "mac",
    uuid: () => (0, import_node_crypto6.randomUUID)().toUpperCase()
  });
  try {
    (0, import_node_fs15.writeFileSync)((0, import_node_path16.join)(dir, "draft_content.json"), JSON.stringify(content));
    (0, import_node_fs15.writeFileSync)((0, import_node_path16.join)(dir, "draft_info.json"), JSON.stringify(content));
    (0, import_node_fs15.writeFileSync)((0, import_node_path16.join)(dir, "draft_meta_info.json"), JSON.stringify(meta));
  } catch (e) {
    (0, import_node_fs15.rmSync)(dir, { recursive: true, force: true });
    throw e;
  }
  return { dir, total };
}
async function renderCards(tools, cards, aspect, accent, badge, outRoot, now, registry) {
  if (!cards.length) throw new CreatorHubError("NO_CARDS", (0, import_i18n17.t)("\u8FD8\u6CA1\u6709\u5361\u7247"));
  const w = 1080;
  const h = aspect === "3:4" ? 1440 : 1350;
  const dir = (0, import_node_path16.join)(outRoot, `cards-${stamp(now)}`);
  (0, import_node_fs15.mkdirSync)(dir, { recursive: true });
  const files = [];
  for (const [i, c] of cards.entries()) {
    let image = c.image && (0, import_node_fs15.existsSync)(c.image) && mediaKindOf(c.image) === "image" ? c.image : "";
    if (!image && c.frame && tools && (0, import_node_fs15.existsSync)(c.frame.src)) {
      const f = (0, import_node_path16.join)(dir, `.frame-${i}.jpg`);
      if (await frameAt(tools, c.frame.src, c.frame.sec, f, 1440, registry)) image = f;
    }
    const out = (0, import_node_path16.join)(dir, `${String(i + 1).padStart(2, "0")}.png`);
    await drawCard({ image, card: { title: c.title, body: c.body }, w, h, index: i, total: cards.length, accent, badge, out });
    if (image.includes(`${dir}`) && image.includes(".frame-")) (0, import_node_fs15.rmSync)(image, { force: true });
    files.push(out);
  }
  return { dir, files };
}
function cardFramesOf(p, count) {
  const { entries } = timeline(p);
  if (!entries.length) return Array.from({ length: count }, () => ({ image: "" }));
  return Array.from({ length: count }, (_, i) => {
    const e = entries[Math.min(entries.length - 1, Math.floor(i * entries.length / count))];
    const s2 = e.shot;
    const file = s2.visual || s2.src;
    const kind = s2.visual ? s2.visualKind : s2.kind;
    if (kind === "image") return { image: file };
    return { image: "", frame: { src: file, sec: (s2.visual ? s2.visualIn || 0 : s2.in) + (s2.out - s2.in) / 2 } };
  });
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/runner.ts
var import_node_fs16 = require("node:fs");
var import_node_path18 = require("node:path");
var import_i18n18 = require("npm:@totalclaw/i18n");
var import_media5 = require("host:apps/desktop-shell/src/main/services/charityContent/media.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/plan.ts
var import_node_path17 = require("node:path");
var FPS = 30;
var AFMT = "aformat=sample_fmts=fltp:sample_rates=48000:channel_layouts=stereo";
var COMMON = ["-hide_banner", "-nostdin", "-y", "-v", "error", "-progress", "pipe:1", "-nostats"];
var even = (n) => Math.max(2, Math.round(n / 2) * 2);
var f3 = (n) => round32(n).toString();
function outputSize(aspect, preview) {
  const c = CANVAS[aspect];
  if (!preview) return { w: c.w, h: c.h };
  const k = 640 / Math.max(c.w, c.h);
  return { w: even(c.w * k), h: even(c.h * k) };
}
function atempoChain(speed) {
  const out = [];
  let s2 = speed;
  if (!Number.isFinite(s2) || s2 <= 0 || Math.abs(s2 - 1) < 1e-3) return out;
  while (s2 > 2) {
    out.push("atempo=2");
    s2 /= 2;
  }
  while (s2 < 0.5) {
    out.push("atempo=0.5");
    s2 /= 0.5;
  }
  if (Math.abs(s2 - 1) > 1e-3) out.push(`atempo=${round32(s2)}`);
  return out;
}
function colorFilter(c) {
  switch (c) {
    case "vivid":
      return "eq=saturation=1.28:contrast=1.06";
    case "warm":
      return "colorbalance=rs=0.08:gs=0.02:bs=-0.08:rm=0.05:bm=-0.05";
    case "cool":
      return "colorbalance=rs=-0.06:bs=0.08:rm=-0.04:bm=0.06";
    case "mono":
      return "hue=s=0";
    case "film":
      return "curves=preset=vintage,eq=saturation=0.9";
    case "bright":
      return "eq=brightness=0.05:contrast=1.04:saturation=1.08";
    default:
      return "";
  }
}
function motionFilter(m, w, h, frames) {
  const n = Math.max(1, frames);
  const center = "x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'";
  const tail = `d=1:s=${w}x${h}:fps=${FPS}`;
  switch (m) {
    case "zoomIn":
      return `zoompan=z='min(1+0.12*on/${n},1.12)':${center}:${tail}`;
    case "zoomOut":
      return `zoompan=z='max(1.12-0.12*on/${n},1)':${center}:${tail}`;
    case "panLeft":
      return `zoompan=z='1.12':x='(iw-iw/zoom)*(1-on/${n})':y='ih/2-(ih/zoom/2)':${tail}`;
    case "panRight":
      return `zoompan=z='1.12':x='(iw-iw/zoom)*on/${n}':y='ih/2-(ih/zoom/2)':${tail}`;
    default:
      return "";
  }
}
function fitGraph(inLabel, outLabel, s2, w, h) {
  const fx = round32(s2.focusX);
  const fy = round32(s2.focusY);
  const zw = even(w * s2.zoom);
  const zh = even(h * s2.zoom);
  if (s2.fit === "crop") {
    return `[${inLabel}]scale=${zw}:${zh}:force_original_aspect_ratio=increase,crop=${w}:${h}:(iw-${w})*${fx}:(ih-${h})*${fy},setsar=1[${outLabel}]`;
  }
  if (s2.fit === "fit") {
    const zoom = s2.zoom > 1.001 ? `,scale=${zw}:${zh},crop=${w}:${h}:(iw-${w})*${fx}:(ih-${h})*${fy}` : "";
    return `[${inLabel}]scale=${w}:${h}:force_original_aspect_ratio=decrease,pad=${w}:${h}:(ow-iw)/2:(oh-ih)/2:color=black${zoom},setsar=1[${outLabel}]`;
  }
  const r = Math.max(4, Math.round(Math.min(w, h) / 45));
  return [
    `[${inLabel}]split=2[${outLabel}_b][${outLabel}_f]`,
    `[${outLabel}_b]scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h},boxblur=luma_radius=${r}:luma_power=2,eq=brightness=-0.06[${outLabel}_bg]`,
    `[${outLabel}_f]scale=${zw}:${zh}:force_original_aspect_ratio=decrease[${outLabel}_fg]`,
    `[${outLabel}_bg][${outLabel}_fg]overlay=(W-w)*${fx}:(H-h)*${fy},setsar=1[${outLabel}]`
  ].join(";");
}
function quoteConcat(path) {
  return `file '${path.replace(/'/g, "'\\''")}'`;
}
function checkSources(p, probes) {
  const out = [];
  p.shots.forEach((s2, index) => {
    if (!s2.enabled) return;
    for (const f of [s2.src, s2.visual].filter((x) => !!x)) {
      const pr2 = probes[f];
      if (!pr2) {
        out.push({ index, problem: "missing" });
        return;
      }
      if (!pr2.hasVideo) {
        out.push({ index, problem: "no_video" });
        return;
      }
    }
    const pr = probes[s2.src];
    if (s2.kind === "video" && pr && pr.duration > 0 && s2.in >= pr.duration - 0.05) out.push({ index, problem: "in_after_end" });
  });
  return out;
}
function effectiveSpan(s2, probe2) {
  let inSec = s2.in;
  let out = s2.out;
  if (s2.kind === "video" && probe2 && probe2.duration > 0) {
    inSec = Math.min(inSec, Math.max(0, probe2.duration - 0.1));
    out = Math.min(out, probe2.duration);
    if (out - inSec < 0.1) out = inSec + 0.1;
  }
  const srcSec = Math.max(0.1, out - inSec);
  return { inSec: round32(inSec), srcSec: round32(srcSec), dur: round32(srcSec / (s2.kind === "video" ? s2.speed || 1 : 1)) };
}
function shotStep(e, probes, w, h, workDir, preview) {
  const s2 = e.shot;
  const probe2 = probes[s2.src];
  const span = effectiveSpan(s2, probe2);
  const dur = e.dur;
  const args = [...COMMON];
  const pictureIsVisual = !!s2.visual;
  const picKind = pictureIsVisual ? s2.visualKind || "video" : s2.kind;
  const picPath = pictureIsVisual ? s2.visual : s2.src;
  if (picKind === "image") {
    args.push("-loop", "1", "-framerate", String(FPS), "-t", f3(dur + 0.2), "-i", picPath);
  } else if (pictureIsVisual) {
    args.push("-ss", f3(s2.visualIn || 0), "-t", f3(dur + 0.2), "-i", picPath);
  } else {
    args.push("-ss", f3(span.inSec), "-t", f3(span.srcSec), "-i", picPath);
  }
  const srcHasAudio = s2.kind === "video" && !!probe2?.hasAudio && !s2.mute && s2.volume > 0;
  let audioIdx = -1;
  if (srcHasAudio) {
    if (pictureIsVisual) {
      args.push("-ss", f3(span.inSec), "-t", f3(span.srcSec), "-i", s2.src);
      audioIdx = 1;
    } else {
      audioIdx = 0;
    }
  }
  let silenceIdx = -1;
  if (audioIdx < 0) {
    silenceIdx = 1;
    args.push("-f", "lavfi", "-t", f3(dur), "-i", "anullsrc=r=48000:cl=stereo");
  }
  const parts = [];
  const speedPts = picKind === "video" && !pictureIsVisual && Math.abs(s2.speed - 1) > 1e-3 ? `setpts=(PTS-STARTPTS)/${round32(s2.speed)}` : "setpts=PTS-STARTPTS";
  parts.push(`[0:v]${speedPts},tpad=stop_mode=clone:stop_duration=${f3(dur + 0.5)}[p0]`);
  parts.push(fitGraph("p0", "p1", s2, w, h));
  const chain = [];
  const mo = motionFilter(s2.motion, w, h, Math.round(dur * FPS));
  if (mo) chain.push(mo);
  const cf = colorFilter(s2.color);
  if (cf) chain.push(cf);
  chain.push(`fps=${FPS}`, "format=yuv420p");
  parts.push(`[p1]${chain.join(",")}[v]`);
  if (audioIdx >= 0) {
    const a = [`asetpts=PTS-STARTPTS`, ...atempoChain(s2.speed), `volume=${round32(s2.volume)}`, "aresample=48000", "aformat=sample_fmts=fltp:channel_layouts=stereo", `apad=whole_dur=${f3(dur)}`];
    parts.push(`[${audioIdx}:a]${a.join(",")}[a]`);
  } else {
    parts.push(`[${silenceIdx}:a]aformat=sample_fmts=fltp:channel_layouts=stereo[a]`);
  }
  const out = (0, import_node_path17.join)(workDir, `shot-${String(e.index).padStart(3, "0")}.mkv`);
  args.push(
    "-filter_complex",
    parts.join(";"),
    "-map",
    "[v]",
    "-map",
    "[a]",
    "-t",
    f3(dur),
    "-c:v",
    "libx264",
    "-preset",
    preview ? "ultrafast" : "veryfast",
    "-crf",
    preview ? "28" : "16",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "pcm_s16le",
    "-ar",
    "48000",
    "-ac",
    "2",
    out
  );
  return { kind: "shot", index: e.index, args, out, sec: dur, encoder: "libx264" };
}
function joinStep(entries, clips, total, workDir, preview) {
  if (clips.length <= 1) return null;
  const out = (0, import_node_path17.join)(workDir, "body.mkv");
  const anyTransition = entries.some((e) => e.xfade > 0);
  if (!anyTransition) {
    const list = (0, import_node_path17.join)(workDir, "concat.txt");
    return {
      kind: "join",
      sec: total,
      out,
      writes: [{ file: list, content: `${clips.map(quoteConcat).join("\n")}
` }],
      args: [...COMMON, "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", out]
    };
  }
  const args = [...COMMON];
  clips.forEach((c) => args.push("-i", c));
  const g = [];
  clips.forEach((_, i) => {
    g.push(`[${i}:v]settb=AVTB,setpts=PTS-STARTPTS[v${i}]`);
    g.push(`[${i}:a]asetpts=PTS-STARTPTS[a${i}]`);
  });
  let vCur = "v0";
  let aCur = "a0";
  let len = entries[0].dur;
  for (let k = 1; k < clips.length; k += 1) {
    const prev = entries[k - 1];
    const vOut = `vj${k}`;
    const aOut = `aj${k}`;
    if (prev.xfade > 0) {
      const offset = round32(len - prev.xfade);
      g.push(`[${vCur}][v${k}]xfade=transition=${prev.shot.transition}:duration=${f3(prev.xfade)}:offset=${f3(offset)}[${vOut}]`);
      g.push(`[${aCur}][a${k}]acrossfade=d=${f3(prev.xfade)}[${aOut}]`);
      len = len + entries[k].dur - prev.xfade;
    } else {
      g.push(`[${vCur}][${aCur}][v${k}][a${k}]concat=n=2:v=1:a=1[${vOut}][${aOut}]`);
      len += entries[k].dur;
    }
    vCur = vOut;
    aCur = aOut;
  }
  args.push(
    "-filter_complex",
    g.join(";"),
    "-map",
    `[${vCur}]`,
    "-map",
    `[${aCur}]`,
    "-c:v",
    "libx264",
    "-preset",
    preview ? "ultrafast" : "veryfast",
    "-crf",
    preview ? "28" : "16",
    "-pix_fmt",
    "yuv420p",
    "-c:a",
    "pcm_s16le",
    "-ar",
    "48000",
    "-ac",
    "2",
    out
  );
  return { kind: "join", sec: total, out, args };
}
function duckRatio(keep) {
  if (keep <= 0.05) return 20;
  return Math.min(20, Math.max(2, round32(1 / keep)));
}
function composeStep(input, body, total, w, h) {
  const p = input.project;
  const args = [...COMMON, "-i", body];
  let idx2 = 1;
  const g = [];
  let v = "0:v";
  input.overlays.forEach((o, i) => {
    args.push("-i", o.file);
    const scaled = `ov${i}`;
    g.push(`[${idx2}:v]scale=${w}:${h},format=rgba[${scaled}]`);
    const to = o.to > 0 ? o.to : total + 1;
    const enable = o.from > 0 || o.to > 0 ? `:enable='between(t,${f3(o.from)},${f3(to)})'` : "";
    g.push(`[${v}][${scaled}]overlay=0:0:format=auto${enable}[vo${i}]`);
    v = `vo${i}`;
    idx2 += 1;
  });
  const vChain = [];
  if (input.assName) vChain.push(`ass=${input.assName}${input.fontsName ? `:fontsdir=${input.fontsName}` : ""}`);
  vChain.push("format=yuv420p");
  g.push(`[${v}]${vChain.join(",")}[vout]`);
  const a = p.audio;
  const orig = `[0:a]volume=${round32(a.originalVolume)},${AFMT}[orig]`;
  g.push(orig);
  let speech = "orig";
  const hasVoice = !!input.voiceTrack;
  if (hasVoice) {
    args.push("-i", input.voiceTrack);
    const vi = idx2;
    idx2 += 1;
    g.push(`[${vi}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${round32(a.voice.volume)},apad=whole_dur=${f3(total)},${AFMT},asplit=2[voice][vkey]`);
    if (a.voice.duckOriginal < 0.999 && a.originalVolume > 0) {
      g.push(`[orig][vkey]sidechaincompress=threshold=0.02:ratio=${duckRatio(a.voice.duckOriginal)}:attack=15:release=350[origd]`);
    } else {
      g.push("[vkey]anullsink");
      g.push("[orig]anull[origd]");
    }
    g.push(`[origd][voice]amix=inputs=2:duration=first:dropout_transition=0,volume=2,${AFMT}[speech]`);
    speech = "speech";
  }
  let mixed = speech;
  if (a.bgm.path && a.bgm.volume > 0) {
    args.push("-stream_loop", "-1", "-ss", f3(a.bgm.offset), "-i", a.bgm.path);
    const bi = idx2;
    idx2 += 1;
    const fades = [];
    if (a.bgm.fadeIn > 0) fades.push(`afade=t=in:st=0:d=${f3(a.bgm.fadeIn)}`);
    if (a.bgm.fadeOut > 0 && total > a.bgm.fadeOut + 1) fades.push(`afade=t=out:st=${f3(total - a.bgm.fadeOut)}:d=${f3(a.bgm.fadeOut)}`);
    g.push(`[${bi}:a]atrim=0:${f3(total)},asetpts=PTS-STARTPTS,aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,volume=${round32(a.bgm.volume)}${fades.length ? `,${fades.join(",")}` : ""},${AFMT}[bgm]`);
    if (a.bgm.duck) {
      g.push(`[${speech}]asplit=2[sp][skey]`);
      g.push("[bgm][skey]sidechaincompress=threshold=0.03:ratio=8:attack=20:release=500[bgmd]");
      g.push("[sp][bgmd]amix=inputs=2:duration=first:dropout_transition=0,volume=2[mixed]");
    } else {
      g.push(`[${speech}][bgm]amix=inputs=2:duration=first:dropout_transition=0,volume=2[mixed]`);
    }
    mixed = "mixed";
  }
  const post = a.loudnorm ? "loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000" : "alimiter=limit=0.97,aresample=48000";
  g.push(`[${mixed}]${post}[aout]`);
  args.push(
    "-filter_complex",
    g.join(";"),
    "-map",
    "[vout]",
    "-map",
    "[aout]",
    "-t",
    f3(total),
    "-r",
    String(FPS),
    ...input.encoder.args,
    "-c:a",
    "aac",
    "-b:a",
    input.preview ? "96k" : "192k",
    "-ar",
    "48000",
    "-ac",
    "2",
    "-movflags",
    "+faststart",
    input.output
  );
  return { kind: "compose", args, out: input.output, sec: total, cwd: input.workDir, encoder: input.encoder.name };
}
var PlanError = class extends Error {
  constructor(code, message) {
    super(message);
    this.code = code;
  }
};
function buildPlan(input) {
  const { entries, total } = timeline(input.project);
  if (!entries.length) throw new PlanError("NO_SHOTS", "no shots");
  if (total < 0.3) throw new PlanError("TOO_SHORT", "too short");
  const { w, h } = outputSize(input.project.aspect, input.preview);
  const steps = entries.map((e) => shotStep(e, input.probes, w, h, input.workDir, input.preview));
  const join1 = joinStep(entries, steps.map((s2) => s2.out), total, input.workDir, input.preview);
  if (join1) steps.push(join1);
  const body = join1 ? join1.out : steps[0].out;
  steps.push(composeStep(input, body, total, w, h));
  return { steps, total, width: w, height: h };
}
function layoutVoice(segs, gap = 0.12) {
  const out = [];
  let free = 0;
  for (const s2 of segs) {
    const st = Math.max(s2.start, free);
    out.push(round32(st));
    free = st + s2.dur + gap;
  }
  return out;
}
function voiceTrackArgs(files, starts, durs, out) {
  const args = [...COMMON];
  files.forEach((f) => args.push("-i", f));
  const g = [];
  const labels = [];
  let t = 0;
  files.forEach((_, i) => {
    const at = Math.max(starts[i], t);
    const gapSec = at - t;
    if (gapSec > 1e-3) {
      g.push(`aevalsrc=0|0:s=48000:d=${f3(gapSec)},aformat=sample_fmts=fltp:channel_layouts=stereo[g${i}]`);
      labels.push(`[g${i}]`);
    }
    g.push(`[${i}:a]aresample=48000,aformat=sample_fmts=fltp:channel_layouts=stereo,atrim=0:${f3(durs[i])},asetpts=PTS-STARTPTS[s${i}]`);
    labels.push(`[s${i}]`);
    t = at + durs[i];
  });
  g.push(`${labels.join("")}concat=n=${labels.length}:v=0:a=1[out]`);
  args.push("-filter_complex", g.join(";"), "-map", "[out]", "-c:a", "pcm_s16le", "-ar", "48000", "-ac", "2", out);
  return args;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/runner.ts
function createRegistry() {
  const ctrl = new AbortController();
  const kids = /* @__PURE__ */ new Set();
  return {
    add: (c) => {
      kids.add(c);
    },
    remove: (c) => {
      kids.delete(c);
    },
    signal: ctrl.signal,
    abort: () => ctrl.abort(),
    size: () => kids.size
  };
}
function requireTools() {
  const t = resolveTools();
  if (!t) throw new CreatorHubError("NO_FFMPEG", (0, import_i18n18.t)("\u672C\u673A\u6CA1\u6709\u627E\u5230 ffmpeg\uFF1A\u8BF7\u5728\u300C\u8BBE\u7F6E \u2192 \u8FD0\u884C\u73AF\u5883\u300D\u91CC\u5B89\u88C5\u591A\u5A92\u4F53\u7EC4\u4EF6\uFF0C\u6216\u628A ffmpeg \u52A0\u5230\u7CFB\u7EDF PATH"));
  return t;
}
async function probeAll(tools, p, registry) {
  const files = /* @__PURE__ */ new Set();
  for (const s2 of p.shots) {
    files.add(s2.src);
    if (s2.visual) files.add(s2.visual);
  }
  if (p.audio.bgm.path) files.add(p.audio.bgm.path);
  const out = {};
  for (const f of files) {
    const r = await probe(tools, f, registry);
    if (r) out[f] = r;
  }
  return out;
}
function sourceProblems(p, probes) {
  return checkSources(p, probes).map((x) => {
    const n = x.index + 1;
    if (x.problem === "missing") return (0, import_i18n18.t)("\u7B2C {n} \u955C\u7684\u7D20\u6750\u627E\u4E0D\u5230\u6216\u8BFB\u4E0D\u4E86", { n });
    if (x.problem === "no_video") return (0, import_i18n18.t)("\u7B2C {n} \u955C\u7684\u7D20\u6750\u6CA1\u6709\u753B\u9762", { n });
    return (0, import_i18n18.t)("\u7B2C {n} \u955C\u7684\u5165\u70B9\u8D85\u8FC7\u4E86\u7D20\u6750\u65F6\u957F", { n });
  });
}
function voiceLines(p) {
  const v = p.audio.voice;
  return v.source === "cues" ? cueVoiceLines(p.subtitles.cues, v.field) : shotVoiceLines(p);
}
async function synthVoice(store, tools, p, registry, onLine) {
  const v = p.audio.voice;
  const lines = voiceLines(p);
  if (!lines.length) throw new CreatorHubError("NO_LINES", v.source === "cues" ? (0, import_i18n18.t)("\u5B57\u5E55\u91CC\u6CA1\u6709\u53EF\u5FF5\u7684\u53E5\u5B50") : (0, import_i18n18.t)("\u5206\u955C\u91CC\u8FD8\u6CA1\u6709\u53F0\u8BCD\uFF1A\u5148\u5728\u300C\u5206\u955C\u53F0\u672C\u300D\u91CC\u7ED9\u955C\u5934\u5199\u53F0\u8BCD"));
  const prev = new Map(v.segments.map((s2) => [s2.id, s2]));
  const segs = [];
  const notes = /* @__PURE__ */ new Set();
  let synthesized = 0;
  let cached2 = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (registry?.signal.aborted) throw new CreatorHubError("CANCELLED", (0, import_i18n18.t)("\u5DF2\u53D6\u6D88"));
    onLine?.(i, lines.length);
    const l = lines[i];
    const tempo = prev.get(l.id)?.text === l.text ? prev.get(l.id)?.tempo || 1 : 1;
    const r = await synthLine({ store, tools: () => tools, registry }, l.text, { provider: v.provider, voiceId: v.voiceId, lang: v.lang, rate: v.rate, gender: v.gender }, tempo);
    if (r.note) notes.add(r.note);
    if (r.cached) cached2 += 1;
    else synthesized += 1;
    segs.push({ id: l.id, start: l.start, text: l.text, file: r.file, dur: r.dur, slot: l.slot, ...tempo !== 1 ? { tempo } : {} });
  }
  const starts = layoutVoice(segs.map((s2) => ({ start: s2.start, dur: s2.dur || 0 })));
  segs.forEach((s2, i) => {
    s2.start = starts[i];
  });
  let next = { ...p, audio: { ...p.audio, voice: { ...v, enabled: true, segments: segs.slice(0, LIMITS.segments) } } };
  if (v.subtitlesFollow && v.source === "shots") {
    const max = maxLineWidth(p.aspect, p.subtitles.style.scale);
    next = { ...next, subtitles: { ...next.subtitles, cues: cuesFromVoice(segs, max) } };
  }
  return { project: next, report: { segments: segs, notes: [...notes], synthesized, cached: cached2 } };
}
function voiceStale(p) {
  const v = p.audio.voice;
  if (!v.enabled) return false;
  const lines = voiceLines(p);
  if (!lines.length) return false;
  const byId = new Map(v.segments.map((s2) => [s2.id, s2]));
  return lines.some((l) => {
    const s2 = byId.get(l.id);
    return !s2 || s2.text !== l.text || !s2.file || !(0, import_node_fs16.existsSync)(s2.file) || !s2.dur;
  });
}
async function probeEncoders(tools, workDir, now) {
  const r = await (0, import_media5.runProc)(tools.ffmpeg, ["-hide_banner", "-encoders"], { timeoutMs: 2e4 });
  const listed = parseEncoderList(r.stdout);
  const usable = ["libx264"];
  const errors = {};
  (0, import_node_fs16.mkdirSync)(workDir, { recursive: true });
  for (const enc of gpuCandidates(listed, process.platform)) {
    const out = (0, import_node_path18.join)(workDir, `probe-${enc}.mp4`);
    const t = await (0, import_media5.runProc)(tools.ffmpeg, [...testEncodeArgs(enc), out], { timeoutMs: 3e4 });
    if (t.code === 0 && (0, import_node_fs16.existsSync)(out)) usable.push(enc);
    else errors[enc] = (t.stderr || "").trim().split("\n").slice(-1)[0]?.slice(0, 200) || `exit ${t.code}`;
    try {
      (0, import_node_fs16.unlinkSync)(out);
    } catch {
    }
  }
  return { ffmpeg: tools.ffmpeg, listed, usable, chosen: chooseEncoder(usable, "auto"), at: now, errors };
}
var PREVIEW_SEC = 5;
function stamp2(t) {
  const d = new Date(t);
  const z = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}`;
}
function safeName2(s2) {
  return (s2.replace(/[<>:"/\\|?*\u0000-\u001f]/g, "_").replace(/\s+/g, " ").trim().replace(/^[. ]+|[. ]+$/g, "") || "remix").slice(0, 40);
}
var RenderQueue = class {
  constructor(d) {
    this.d = d;
  }
  jobs = [];
  current = null;
  busyProjects() {
    return /* @__PURE__ */ new Set([...this.jobs.map((j) => j.rec.projectId), ...this.current ? [this.current.rec.projectId] : []]);
  }
  running() {
    return (this.current ? 1 : 0) + this.jobs.length;
  }
  list() {
    return [...this.current ? [this.current.rec] : [], ...this.jobs.map((j) => j.rec)];
  }
  enqueue(input, projectName) {
    const rec = { id: newId("r"), projectId: input.projectId, projectName, kind: input.kind, state: "queued", progress: 0, at: this.d.now() };
    if (input.kind === "preview") {
      this.jobs = this.jobs.filter((j) => {
        if (j.input.kind === "preview" && j.input.projectId === input.projectId) {
          j.rec.state = "cancelled";
          this.push(j.rec, true);
          return false;
        }
        return true;
      });
    }
    const job = { rec, input, registry: createRegistry() };
    if (input.kind === "preview") this.jobs.unshift(job);
    else this.jobs.push(job);
    this.push(rec, true);
    void this.pump();
    return rec;
  }
  cancel(id) {
    const q = this.jobs.findIndex((j) => j.rec.id === id);
    if (q >= 0) {
      const [j] = this.jobs.splice(q, 1);
      j.rec.state = "cancelled";
      j.rec.finishedAt = this.d.now();
      this.push(j.rec, true);
      return true;
    }
    if (this.current?.rec.id === id) {
      this.current.registry.abort();
      return true;
    }
    return false;
  }
  cancelAll() {
    for (const j of [...this.jobs]) this.cancel(j.rec.id);
    if (this.current) this.current.registry.abort();
  }
  persist = /* @__PURE__ */ new Set();
  throttles = /* @__PURE__ */ new Map();
  push(rec, force = false) {
    let ok = this.throttles.get(rec.id);
    if (!ok) {
      ok = createThrottle(400, this.d.now);
      this.throttles.set(rec.id, ok);
    }
    if (!ok(rec.progress, force)) return;
    this.d.emit("remix.progress", { ...rec });
    const key = `${rec.id}:${rec.state}`;
    if (force || !this.persist.has(key)) {
      this.persist.add(key);
      this.d.store.putRender({ ...rec });
    }
    if (rec.state === "done" || rec.state === "failed" || rec.state === "cancelled") this.throttles.delete(rec.id);
  }
  async pump() {
    if (this.current) return;
    const job = this.jobs.shift();
    if (!job) return;
    this.current = job;
    job.rec.state = "running";
    job.rec.startedAt = this.d.now();
    this.push(job.rec, true);
    try {
      const out = await this.run(job);
      job.rec.state = "done";
      job.rec.progress = 1;
      job.rec.output = out.path;
      job.rec.encoder = out.encoder;
      job.rec.sec = out.sec;
      this.d.audit("remix_render", `${job.rec.kind}:${job.rec.projectName}`);
    } catch (e) {
      const cancelled = job.registry.signal.aborted || e?.code === "CANCELLED";
      job.rec.state = cancelled ? "cancelled" : "failed";
      if (!cancelled) {
        job.rec.error = String(e?.message || e).slice(0, 600);
        if (job.rec.kind === "full") this.d.notifyFailed((0, import_i18n18.t)("\u89C6\u9891\u4E8C\u521B\u6E32\u67D3\u5931\u8D25"), `${job.rec.projectName}\uFF1A${job.rec.error}`);
      }
    } finally {
      job.rec.finishedAt = this.d.now();
      job.rec.stage = void 0;
      this.push(job.rec, true);
      this.current = null;
      void this.pump();
    }
  }
  stage(job, text, progress) {
    job.rec.stage = text;
    if (progress !== void 0) job.rec.progress = Math.max(0, Math.min(0.999, progress));
    this.push(job.rec, progress === void 0);
  }
  async run(job) {
    const { store } = this.d;
    const reg = job.registry;
    const isPreview = job.input.kind === "preview";
    const tools = requireTools();
    let p = store.get(job.input.projectId);
    if (!p) throw new CreatorHubError("NOT_FOUND", (0, import_i18n18.t)("\u5DE5\u7A0B\u4E0D\u5B58\u5728\u6216\u5DF2\u5220\u9664"));
    this.stage(job, (0, import_i18n18.t)("\u68C0\u67E5\u7D20\u6750"), 0.01);
    const probes = await probeAll(tools, p, reg);
    const problems = sourceProblems(p, probes);
    if (problems.length) throw new CreatorHubError("BAD_SOURCE", problems.slice(0, 5).join((0, import_i18n18.t)("\uFF1B")));
    if (voiceStale(p)) {
      this.stage(job, (0, import_i18n18.t)("\u5408\u6210\u914D\u97F3"), 0.02);
      const r = await synthVoice(store, tools, p, reg, (i, n) => this.stage(job, (0, import_i18n18.t)("\u5408\u6210\u914D\u97F3 {i}/{n}", { i: i + 1, n }), 0.02 + 0.08 * (i / n)));
      p = store.save(r.project);
    }
    if (reg.signal.aborted) throw new CreatorHubError("CANCELLED", (0, import_i18n18.t)("\u5DF2\u53D6\u6D88"));
    const full = p;
    if (isPreview) {
      const total = projectDuration(full);
      const at = Math.max(0, Math.min(job.input.at || 0, Math.max(0, total - PREVIEW_SEC)));
      p = sliceProject(full, at, PREVIEW_SEC);
    }
    const workDir = (0, import_node_path18.join)(store.root(), "work", p.id, isPreview ? "preview" : "full");
    (0, import_node_fs16.rmSync)(workDir, { recursive: true, force: true });
    (0, import_node_fs16.mkdirSync)(workDir, { recursive: true });
    const { w, h } = outputSize(p.aspect, isPreview);
    let assName = "";
    let fontsName = "";
    const cues = p.subtitles.cues;
    if (p.subtitles.style.enabled && cues.length) {
      const fonts = (0, import_media5.prepareSubtitleFonts)(workDir);
      const sample = cues.slice(0, 20).map((c) => c.text).join("");
      const sc = scriptOf(sample);
      const font2 = sc === "cjk" ? fonts.nameFor.zh : sc === "arabic" ? fonts.nameFor.ar : fonts.nameFor.en;
      (0, import_node_fs16.writeFileSync)((0, import_node_path18.join)(workDir, "subs.ass"), buildAss(cues, p.subtitles.style, { width: w, height: h, font: font2, safe: safeAreaFor(p.platform, p.aspect) }), "utf8");
      assName = "subs.ass";
      fontsName = "fonts";
    }
    const overlays = [];
    if (drawTitlePng(p, w, h, (0, import_node_path18.join)(workDir, "title.png"))) overlays.push({ file: (0, import_node_path18.join)(workDir, "title.png"), from: 0, to: p.title.durationSec || 0 });
    if (await drawLayersPng(p, w, h, (0, import_node_path18.join)(workDir, "layers.png"))) overlays.push({ file: (0, import_node_path18.join)(workDir, "layers.png"), from: 0, to: 0 });
    let voiceTrack = "";
    const segs = p.audio.voice.enabled ? p.audio.voice.segments.filter((s2) => s2.file && s2.dur && (0, import_node_fs16.existsSync)(s2.file)) : [];
    if (segs.length) {
      this.stage(job, (0, import_i18n18.t)("\u6392\u914D\u97F3\u8F68"));
      voiceTrack = (0, import_node_path18.join)(workDir, "voice.wav");
      const r = await (0, import_media5.runProc)(tools.ffmpeg, voiceTrackArgs(segs.map((s2) => s2.file), segs.map((s2) => s2.start), segs.map((s2) => s2.dur), voiceTrack), { registry: reg, timeoutMs: 6e5 });
      if (r.code !== 0) throw new CreatorHubError("VOICE_TRACK", (0, import_media5.describeFailure)((0, import_i18n18.t)("\u914D\u97F3\u8F68"), r));
    }
    const settings = store.index().settings;
    let enc = "libx264";
    if (!isPreview) {
      const usable = settings.probe && settings.probe.ffmpeg === tools.ffmpeg ? settings.probe.usable : ["libx264"];
      enc = chooseEncoder(usable, settings.encoder || "auto");
    }
    const output = isPreview ? (0, import_node_path18.join)(store.dir("previews"), `${p.id}-${stamp2(this.d.now())}.mp4`) : (0, import_node_path18.join)(store.outputDir(), `${safeName2(full.name)}-${stamp2(this.d.now())}.mp4`);
    const mk = (e) => buildPlan({
      project: p,
      probes,
      workDir,
      output,
      preview: isPreview,
      encoder: { name: e, args: encoderArgs(e, { preview: isPreview, width: w, height: h }) },
      assName,
      fontsName,
      overlays,
      voiceTrack
    });
    let plan;
    try {
      plan = mk(enc);
    } catch (e) {
      if (e instanceof PlanError) throw new CreatorHubError(e.code, e.code === "NO_SHOTS" ? (0, import_i18n18.t)("\u5DE5\u7A0B\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u955C\u5934") : (0, import_i18n18.t)("\u6210\u7247\u592A\u77ED"));
      throw e;
    }
    const weights = plan.steps.map((s2) => Math.max(0.2, s2.sec) * (s2.kind === "compose" ? 1.6 : s2.kind === "join" ? 0.5 : 1));
    const base = segs.length || voiceStale(full) ? 0.1 : 0.03;
    const label = (k, i, n) => k === "shot" ? (0, import_i18n18.t)("\u5904\u7406\u955C\u5934 {i}/{n}", { i: i + 1, n }) : k === "join" ? (0, import_i18n18.t)("\u62FC\u63A5\u4E0E\u8F6C\u573A") : (0, import_i18n18.t)("\u5408\u6210\u5B57\u5E55\u3001\u56FE\u5C42\u4E0E\u6DF7\u97F3");
    const shotCount = plan.steps.filter((s2) => s2.kind === "shot").length;
    for (let i = 0; i < plan.steps.length; i += 1) {
      const step = plan.steps[i];
      for (const wr of step.writes || []) (0, import_node_fs16.writeFileSync)(wr.file, wr.content, "utf8");
      const text = label(step.kind, step.index ?? i, shotCount);
      this.stage(job, text, base + (1 - base) * overallProgress(weights, i, 0));
      const onSec = (sec) => this.stage(job, text, base + (1 - base) * overallProgress(weights, i, step.sec > 0 ? sec / step.sec : 0));
      let r = await runWithProgress(tools, step.args, { registry: reg, cwd: step.cwd, onSec });
      if (r.aborted || reg.signal.aborted) throw new CreatorHubError("CANCELLED", (0, import_i18n18.t)("\u5DF2\u53D6\u6D88"));
      if (r.code !== 0 && step.kind === "compose" && enc !== "libx264") {
        this.stage(job, (0, import_i18n18.t)("\u786C\u4EF6\u7F16\u7801\u5931\u8D25\uFF0C\u6539\u7528\u8F6F\u4EF6\u7F16\u7801\u91CD\u8BD5"));
        enc = "libx264";
        const again = mk("libx264").steps[plan.steps.length - 1];
        r = await runWithProgress(tools, again.args, { registry: reg, cwd: again.cwd, onSec });
        if (r.aborted || reg.signal.aborted) throw new CreatorHubError("CANCELLED", (0, import_i18n18.t)("\u5DF2\u53D6\u6D88"));
      }
      if (r.code !== 0) {
        try {
          if ((0, import_node_fs16.existsSync)(output)) (0, import_node_fs16.unlinkSync)(output);
        } catch {
        }
        throw new CreatorHubError("FFMPEG", (0, import_media5.describeFailure)(text, r) + (tools.legacy ? (0, import_i18n18.t)("\uFF08\u672C\u673A ffmpeg \u7248\u672C\u8F83\u65E7\uFF1A{p0}\uFF0C\u5EFA\u8BAE\u5B89\u88C5\u65B0\u7248\uFF09", { p0: tools.major }) : ""));
      }
    }
    if (!isPreview) (0, import_node_fs16.rmSync)(workDir, { recursive: true, force: true });
    const latest = store.get(full.id) || full;
    const outputs = latest.outputs.filter((o) => !(isPreview && o.kind === "preview"));
    if (isPreview) {
      for (const o of latest.outputs) if (o.kind === "preview" && o.path !== output && store.owns(o.path)) {
        try {
          (0, import_node_fs16.unlinkSync)(o.path);
        } catch {
        }
      }
    }
    outputs.push({ path: output, at: this.d.now(), kind: isPreview ? "preview" : "full", sec: plan.total, encoder: enc });
    store.save({ ...latest, outputs: outputs.slice(-LIMITS.outputs) });
    return { path: output, encoder: enc, sec: plan.total };
  }
};

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/store.ts
var import_node_fs17 = require("node:fs");
var import_node_path19 = require("node:path");
var import_atomicJson = require("host:apps/desktop-shell/src/main/utils/atomicJson.ts");
var INDEX_FILE2 = "creator-hub/remix.json";
var MAX_RENDERS = 100;
var RemixStore = class {
  constructor(io, dataPath, outputRoot, sealer) {
    this.io = io;
    this.dataPath = dataPath;
    this.outputRoot = outputRoot;
    this.sealer = sealer;
  }
  // ── 目录 ──
  root() {
    return this.dataPath("creator-hub/remix");
  }
  dir(...parts) {
    const d = (0, import_node_path19.join)(this.root(), ...parts);
    (0, import_node_fs17.mkdirSync)(d, { recursive: true });
    return d;
  }
  outputDir() {
    const d = (0, import_node_path19.join)(this.outputRoot(), "remix");
    (0, import_node_fs17.mkdirSync)(d, { recursive: true });
    return d;
  }
  /** 文件在不在本区自己的目录（数据目录 / 成片目录）里：删除、清理只动这些 */
  owns(file) {
    const f = (0, import_node_path19.resolve)(file);
    return [this.root(), (0, import_node_path19.join)(this.outputRoot(), "remix")].map((r) => (0, import_node_path19.resolve)(r)).some((r) => f.startsWith(r + import_node_path19.sep));
  }
  // ── 索引 ──
  index() {
    const raw = this.io.read(INDEX_FILE2, null);
    const now = Date.now();
    return {
      v: 1,
      projects: Array.isArray(raw?.projects) ? raw.projects.filter((x) => x && typeof x.id === "string") : [],
      recipes: (Array.isArray(raw?.recipes) ? raw.recipes : []).map((r) => normalizeRecipe(r, now)).filter((x) => !!x),
      brandKits: (Array.isArray(raw?.brandKits) ? raw.brandKits : []).map(normalizeBrandKit).filter((x) => !!x),
      voices: Array.isArray(raw?.voices) ? raw.voices.filter((v) => v && v.declaredSelf === true && typeof v.sample === "string") : [],
      renders: Array.isArray(raw?.renders) ? raw.renders.slice(-MAX_RENDERS) : [],
      settings: { encoder: "auto", ...raw?.settings && typeof raw.settings === "object" ? raw.settings : {} }
    };
  }
  writeIndex(ix) {
    this.io.write(INDEX_FILE2, { ...ix, renders: ix.renders.slice(-MAX_RENDERS) });
  }
  update(fn) {
    const ix = this.index();
    fn(ix);
    this.writeIndex(ix);
    return ix;
  }
  // ── 工程 ──
  projectFile(id) {
    if (!/^[A-Za-z0-9_-]{1,40}$/.test(id)) throw new Error("bad id");
    return (0, import_node_path19.join)(this.dir("projects"), `${id}.json`);
  }
  get(id) {
    let f;
    try {
      f = this.projectFile(String(id || ""));
    } catch {
      return null;
    }
    const raw = (0, import_atomicJson.readJsonSafe)(f, null);
    return raw ? normalizeProject(raw, Date.now()) : null;
  }
  save(p) {
    const clean = normalizeProject(p, Date.now());
    (0, import_atomicJson.writeJsonAtomic)(this.projectFile(clean.id), clean);
    this.update((ix) => {
      const s2 = summarize2(clean);
      const i = ix.projects.findIndex((x) => x.id === clean.id);
      if (i >= 0) ix.projects[i] = s2;
      else ix.projects.push(s2);
    });
    return clean;
  }
  /** 删除工程；cleanOutputs 时把它渲染出的成片 / 试看一起删（只删本区目录里的文件） */
  remove(id, cleanOutputs) {
    const p = this.get(id);
    let removed = 0;
    if (p && cleanOutputs) {
      for (const o of p.outputs) {
        if (o.path && this.owns(o.path) && (0, import_node_fs17.existsSync)(o.path)) {
          try {
            (0, import_node_fs17.unlinkSync)(o.path);
            removed += 1;
          } catch {
          }
        }
      }
    }
    try {
      (0, import_node_fs17.unlinkSync)(this.projectFile(id));
    } catch {
    }
    try {
      (0, import_node_fs17.rmSync)((0, import_node_path19.join)(this.root(), "work", id), { recursive: true, force: true });
    } catch {
    }
    this.update((ix) => {
      ix.projects = ix.projects.filter((x) => x.id !== id);
      ix.renders = ix.renders.filter((r) => r.projectId !== id || r.state === "running" || r.state === "queued");
    });
    return { removedFiles: removed };
  }
  // ── 渲染记录 ──
  putRender(r) {
    this.update((ix) => {
      const i = ix.renders.findIndex((x) => x.id === r.id);
      if (i >= 0) ix.renders[i] = r;
      else ix.renders.push(r);
    });
  }
  // ── 缓存 ──
  cacheDirs() {
    return ["work", "previews", "tts-cache", "frames"].map((d) => (0, import_node_path19.join)(this.root(), d));
  }
  /** 清缓存：中间片 / 试看 / 配音缓存 / 抽帧；正在渲染的工程的工作目录不动 */
  clearCache(busyProjects) {
    let freed = 0;
    for (const d of this.cacheDirs()) {
      if (!(0, import_node_fs17.existsSync)(d)) continue;
      for (const name of (0, import_node_fs17.readdirSync)(d)) {
        if (d.endsWith(`${import_node_path19.sep}work`) && busyProjects.has(name)) continue;
        const p = (0, import_node_path19.join)(d, name);
        try {
          freed += sizeOf(p);
          (0, import_node_fs17.rmSync)(p, { recursive: true, force: true });
        } catch {
        }
      }
    }
    return freed;
  }
  // ── 密钥（第三方语音服务） ──
  secretsFile() {
    return (0, import_node_path19.join)(this.root(), "secrets.json");
  }
  setSecret(name, value) {
    if (!this.sealer) throw new Error("NO_SEAL");
    const f = this.secretsFile();
    const cur = (0, import_atomicJson.readJsonSafe)(f, {});
    if (value) cur[name] = this.sealer.seal(value);
    else delete cur[name];
    (0, import_atomicJson.writeJsonAtomic)(f, cur);
  }
  getSecret(name) {
    if (!this.sealer) return "";
    const cur = (0, import_atomicJson.readJsonSafe)(this.secretsFile(), {});
    try {
      return cur[name] ? this.sealer.open(cur[name]) : "";
    } catch {
      return "";
    }
  }
  hasSecret(name) {
    return !!(0, import_atomicJson.readJsonSafe)(this.secretsFile(), {})[name];
  }
  canSeal() {
    return !!this.sealer;
  }
};
function sizeOf(p) {
  try {
    const st = (0, import_node_fs17.statSync)(p);
    if (!st.isDirectory()) return st.size;
    return (0, import_node_fs17.readdirSync)(p).reduce((n, c) => n + sizeOf((0, import_node_path19.join)(p, c)), 0);
  } catch {
    return 0;
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/remix/index.ts
var VIDEO_EXT4 = ["mp4", "mov", "m4v", "webm", "mkv", "avi"];
var IMAGE_EXT4 = ["jpg", "jpeg", "png", "webp"];
var AUDIO_EXT3 = ["mp3", "m4a", "wav", "aac", "flac", "ogg", "opus"];
var MAX_MEDIA = 60;
var declarationText = () => (0, import_i18n19.t)("\u6211\u786E\u8BA4\u8FD9\u6BB5\u6837\u672C\u662F\u6211\u672C\u4EBA\u7684\u58F0\u97F3\uFF0C\u53EA\u7528\u4E8E\u7ED9\u6211\u81EA\u5DF1\u7684\u4F5C\u54C1\u914D\u97F3\uFF1B\u4E0D\u7528\u5B83\u6A21\u4EFF\u4EFB\u4F55\u5176\u4ED6\u4EBA\u3002");
function absList(v, max = MAX_MEDIA) {
  const arr3 = Array.isArray(v) ? v : typeof v === "string" ? v.split("\n") : [];
  return [...new Set(arr3.map((x) => String(x || "").trim()).filter((x) => x && (0, import_node_path20.isAbsolute)(x) && !/[\r\n]/.test(x)))].slice(0, max);
}
function oneAbs(v) {
  return absList(v, 1)[0] || "";
}
function idOf2(v) {
  const s2 = String(v || "");
  if (!/^[A-Za-z0-9_-]{1,40}$/.test(s2)) throw new CreatorHubError("BAD_ID", (0, import_i18n19.t)("\u53C2\u6570\u4E0D\u5BF9"));
  return s2;
}
function langOf(v, def = "auto") {
  const s2 = String(v || "").trim();
  return /^(auto|[a-z]{2,3}(-[A-Za-z0-9]{2,8})?)$/.test(s2) ? s2 : def;
}
function platformOf(v, def = "douyin") {
  return pick(v, TARGET_PLATFORMS, def);
}
function register3(core, h, env) {
  const sealer = core.sealText && core.openText ? { seal: core.sealText, open: core.openText } : void 0;
  const store = new RemixStore(core.io, env.dataPath, () => core.downloadDir(), sealer);
  const queue = new RenderQueue({
    store,
    emit: (e, p) => env.emit(e, p),
    audit: (kind, detail) => core.audit(`remix.${kind}`, detail),
    notifyFailed: (title, body) => core.notify("task_failed", title, body, `remix:${body.slice(0, 40)}`),
    now: () => core.now()
  });
  const ops = /* @__PURE__ */ new Map();
  const opStage = (opId, stage, progress) => env.emit("remix.op", { opId, stage, progress: Math.max(0, Math.min(1, progress)) });
  async function withOp(opId, fn) {
    const id = /^[A-Za-z0-9_-]{4,40}$/.test(String(opId || "")) ? String(opId) : newId("op");
    const reg = createRegistry();
    ops.set(id, reg);
    try {
      return await fn(reg, id);
    } finally {
      ops.delete(id);
    }
  }
  const ai = (reg) => ({ core, store, tools: requireTools, registry: reg });
  store.update((ix) => {
    for (const r of ix.renders) if (r.state === "running" || r.state === "queued") {
      r.state = "failed";
      r.error = (0, import_i18n19.t)("\u5E94\u7528\u5173\u95ED\u65F6\u4E2D\u65AD\uFF0C\u8BF7\u91CD\u65B0\u6E32\u67D3");
    }
  });
  env.bootPart("remix", () => ({ projects: store.index().projects.length, rendering: queue.running() }));
  const must = (id) => {
    const p = store.get(idOf2(id));
    if (!p) throw new CreatorHubError("NOT_FOUND", (0, import_i18n19.t)("\u5DE5\u7A0B\u4E0D\u5B58\u5728\u6216\u5DF2\u5220\u9664"));
    return p;
  };
  const renders = () => [...queue.list(), ...store.index().renders.filter((r) => r.state !== "running" && r.state !== "queued").reverse()].slice(0, 40);
  async function shotsFromMedia(paths) {
    const tools = requireTools();
    const shots = [];
    const skipped = [];
    for (const f of paths) {
      const kind = mediaKindOf(f);
      if (kind !== "video" && kind !== "image") {
        skipped.push((0, import_node_path20.basename)(f));
        continue;
      }
      const pr = await probe(tools, f);
      if (!pr || !pr.hasVideo) {
        skipped.push((0, import_node_path20.basename)(f));
        continue;
      }
      if (kind === "image" || pr.duration <= 0.05) shots.push(defaultShot(f, "image", 0, 3));
      else shots.push(defaultShot(f, "video", 0, round32(Math.min(pr.duration, LIMITS.maxSec))));
    }
    return { shots, skipped };
  }
  async function libraryItem(id) {
    const get = env.use("library.get");
    return get ? await get(id) : void 0;
  }
  async function transcriptOf(id) {
    const get = env.use("transcripts.get");
    return get ? await get(id) : void 0;
  }
  async function referenceText(p) {
    let text = str3(p.text, 2e4);
    if (!text.trim() && p.transcriptId) {
      const tr = await transcriptOf(String(p.transcriptId));
      text = String(tr?.polished || (tr?.raw?.segments || []).map((s2) => s2.text).join("\n") || "");
    }
    return text;
  }
  h("remix.list", (p) => {
    const ix = store.index();
    const tools = resolveTools();
    return {
      projects: searchProjects(ix.projects, str3(p.q, 80)).slice(0, 300),
      recipes: ix.recipes,
      brandKits: ix.brandKits,
      voices: ix.voices.map(({ sample: _s, ...v }) => v),
      renders: renders(),
      settings: { encoder: ix.settings.encoder, probe: ix.settings.probe, jianyingDir: ix.settings.jianyingDir || detectJianyingDir(), brollDir: ix.settings.brollDir || "" },
      tools: tools ? { ok: true, legacy: tools.legacy, major: tools.major } : { ok: false, legacy: false, major: 0 },
      tts: routerStatus(),
      keys: { elevenlabs: cloneKeys(store, "elevenlabs").source, minimax: cloneKeys(store, "minimax").source, canSeal: store.canSeal() },
      platform: process.platform,
      declaration: declarationText()
    };
  });
  h("remix.get", (p) => must(p.id));
  h("remix.create", async (p) => {
    const platform = platformOf(p.platform);
    const media = absList(p.media);
    let proj = blankProject(str3(p.name, LIMITS.name).trim() || (0, import_i18n19.t)("\u672A\u547D\u540D\u4E8C\u521B"), core.now(), platform);
    if (p.aspect) proj.aspect = pick(p.aspect, ASPECTS, proj.aspect);
    let skipped = [];
    if (media.length) {
      const r = await shotsFromMedia(media);
      proj.shots = r.shots;
      skipped = r.skipped;
    }
    const recipe = p.recipeId ? store.index().recipes.find((x) => x.id === String(p.recipeId)) : void 0;
    if (recipe) proj = applyRecipe(proj, recipe);
    proj.origin = { kind: recipe ? "recipe" : "blank" };
    const saved = store.save(proj);
    core.audit("remix.create", saved.name);
    return { project: saved, skipped };
  });
  h("remix.save", (p) => {
    const incoming = normalizeProject(p.project, core.now());
    const cur = store.get(incoming.id);
    if (cur) {
      incoming.outputs = cur.outputs;
      incoming.createdAt = cur.createdAt;
      const byId = new Map(cur.audio.voice.segments.map((s2) => [s2.id, s2]));
      incoming.audio.voice.segments = incoming.audio.voice.segments.map((s2) => {
        const old = byId.get(s2.id);
        return old && old.text === s2.text && old.file && (!s2.file || !(0, import_node_fs18.existsSync)(s2.file)) ? { ...s2, file: old.file, dur: old.dur, start: old.start, tempo: old.tempo } : s2;
      });
    }
    incoming.updatedAt = core.now();
    return store.save(incoming);
  });
  h("remix.duplicate", (p) => {
    const src = must(p.id);
    const copy = { ...JSON.parse(JSON.stringify(src)), id: newId("p"), name: `${src.name} ${(0, import_i18n19.t)("\u526F\u672C")}`.slice(0, LIMITS.name), createdAt: core.now(), updatedAt: core.now(), outputs: [] };
    return store.save(copy);
  });
  h("remix.delete", (p) => {
    const id = idOf2(p.id);
    if (queue.busyProjects().has(id)) throw new CreatorHubError("BUSY", (0, import_i18n19.t)("\u8FD9\u4E2A\u5DE5\u7A0B\u6B63\u5728\u6E32\u67D3\uFF0C\u5148\u53D6\u6D88\u518D\u5220\u9664"));
    const name = store.get(id)?.name || id;
    const r = store.remove(id, p.cleanOutputs === true);
    core.audit("remix.delete", `${name}${r.removedFiles ? ` (+${r.removedFiles})` : ""}`);
    return r;
  });
  h("remix.pick", async (p) => {
    const kind = String(p.kind || "media");
    if (kind === "folder") return { paths: [await env.pickDir((0, import_i18n19.t)("\u9009\u62E9\u6587\u4EF6\u5939"))].filter(Boolean) };
    const map = {
      media: { title: (0, import_i18n19.t)("\u9009\u62E9\u4F60\u81EA\u5DF1\u7684\u89C6\u9891\u6216\u56FE\u7247"), name: (0, import_i18n19.t)("\u89C6\u9891 / \u56FE\u7247"), ext: [...VIDEO_EXT4, ...IMAGE_EXT4], multi: true },
      video: { title: (0, import_i18n19.t)("\u9009\u62E9\u4F60\u81EA\u5DF1\u7684\u89C6\u9891"), name: (0, import_i18n19.t)("\u89C6\u9891"), ext: VIDEO_EXT4, multi: p.multi === true },
      image: { title: (0, import_i18n19.t)("\u9009\u62E9\u56FE\u7247"), name: (0, import_i18n19.t)("\u56FE\u7247"), ext: IMAGE_EXT4, multi: p.multi === true },
      audio: { title: (0, import_i18n19.t)("\u9009\u62E9\u97F3\u9891"), name: (0, import_i18n19.t)("\u97F3\u9891"), ext: AUDIO_EXT3, multi: false },
      subtitle: { title: (0, import_i18n19.t)("\u9009\u62E9\u5B57\u5E55\u6587\u4EF6"), name: "SRT / VTT", ext: ["srt", "vtt"], multi: false }
    };
    const m = map[kind] || map.media;
    return { paths: await env.pickFiles({ title: m.title, filters: [{ name: m.name, extensions: m.ext }], multi: m.multi }) };
  });
  h("remix.probe", async (p) => {
    const tools = requireTools();
    const out = {};
    for (const f of absList(p.paths, 80)) out[f] = await probe(tools, f);
    return out;
  });
  h("remix.addMedia", async (p) => {
    const proj = must(p.id);
    const r = await shotsFromMedia(absList(p.paths));
    if (proj.shots.length + r.shots.length > LIMITS.shots) throw new CreatorHubError("TOO_MANY", (0, import_i18n19.t)("\u4E00\u4E2A\u5DE5\u7A0B\u6700\u591A {n} \u4E2A\u955C\u5934", { n: LIMITS.shots }));
    const at = typeof p.at === "number" ? Math.max(0, Math.min(proj.shots.length, Math.floor(p.at))) : proj.shots.length;
    proj.shots.splice(at, 0, ...r.shots);
    return { project: store.save(proj), skipped: r.skipped };
  });
  h("remix.fromItem", async (p) => {
    const item = await libraryItem(String(p.itemId || ""));
    if (!item) return { media: [], reference: false, title: "", itemId: "", transcript: false };
    const own = item.source === "own" || item.source === "download" || item.source === "upload";
    const media = own ? [item.localPath, ...item.images || []].filter((x) => !!x && (0, import_node_fs18.existsSync)(x)) : [];
    const has = env.use("transcripts.hasFor");
    const transcript = has ? (await has([item.id]) || []).length > 0 : false;
    return { media: [...new Set(media)].slice(0, MAX_MEDIA), reference: !own, title: item.title || "", itemId: item.id, transcript };
  });
  h("remix.subs.import", async (p) => {
    const proj = must(p.id);
    const file = oneAbs(p.path) || (await env.pickFiles({ title: (0, import_i18n19.t)("\u9009\u62E9\u5B57\u5E55\u6587\u4EF6"), filters: [{ name: "SRT / VTT", extensions: ["srt", "vtt"] }] }))[0];
    if (!file) return { project: proj, count: 0 };
    const cues = parseSubtitleFile((0, import_node_fs18.readFileSync)(file, "utf8")).slice(0, LIMITS.cues);
    if (!cues.length) throw new CreatorHubError("BAD_SUBS", (0, import_i18n19.t)("\u6CA1\u6709\u8BFB\u5230\u5B57\u5E55\uFF08\u53EA\u8BA4 SRT / VTT\uFF09"));
    if (p.mode === "second") {
      if (!proj.subtitles.cues.length) throw new CreatorHubError("NO_CUES", (0, import_i18n19.t)("\u5148\u5BFC\u5165\u6216\u751F\u6210\u539F\u6587\u5B57\u5E55\uFF0C\u518D\u5BFC\u5165\u8BD1\u6587"));
      let matched = 0;
      proj.subtitles.cues = proj.subtitles.cues.map((c) => {
        let best = null;
        let bestOv = 0;
        for (const q of cues) {
          const ov = Math.min(c.end, q.end) - Math.max(c.start, q.start);
          if (ov > bestOv) {
            bestOv = ov;
            best = q;
          }
        }
        if (best && bestOv >= Math.min(c.end - c.start, best.end - best.start) * 0.3) {
          matched += 1;
          return { ...c, text2: best.text };
        }
        return c;
      });
      proj.subtitles.style.mode = "bilingual";
      return { project: store.save(proj), count: matched, total: proj.subtitles.cues.length };
    }
    proj.subtitles.cues = cues;
    proj.subtitles.style.enabled = true;
    if (cues.some((c) => c.text2)) proj.subtitles.style.mode = "bilingual";
    if (p.toShots === true) {
      const texts = alignCuesToShots(cues, timeline(proj).entries);
      proj.shots.filter((s2) => s2.enabled).forEach((s2, i) => {
        if (texts[i] && !s2.text.trim()) s2.text = texts[i];
      });
    }
    return { project: store.save(proj), count: cues.length };
  });
  h("remix.subs.export", async (p) => {
    const proj = must(p.id);
    const kind = p.kind === "vtt" ? "vtt" : "srt";
    const which = p.which === "text" || p.which === "text2" ? p.which : "both";
    if (!proj.subtitles.cues.length) throw new CreatorHubError("NO_CUES", (0, import_i18n19.t)("\u8FD8\u6CA1\u6709\u5B57\u5E55"));
    const file = await env.savePath((0, import_i18n19.t)("\u5BFC\u51FA\u5B57\u5E55"), `${proj.name}.${kind}`, kind, kind.toUpperCase());
    if (!file) return { file: "" };
    (0, import_node_fs18.writeFileSync)(file, formatSubtitleFile(proj.subtitles.cues, kind, which), "utf8");
    return { file };
  });
  h("remix.asr", (p) => withOp(p.opId, async (reg, opId) => {
    const proj = must(p.id);
    const tools = requireTools();
    const bySrc = /* @__PURE__ */ new Map();
    let fromTranscript = 0;
    const tr = p.transcriptId ? await transcriptOf(String(p.transcriptId)) : void 0;
    if (tr?.mediaPath) {
      const segs = timedSegmentsOf(tr);
      if (segs.length) {
        bySrc.set(tr.mediaPath, segs);
        fromTranscript += 1;
      }
    }
    const { entries } = timeline(proj);
    const srcs = [...new Set(entries.filter((e) => e.shot.kind === "video" && !e.shot.mute).map((e) => e.shot.src))].filter((s2) => !bySrc.has(s2));
    let model;
    let downgraded;
    const workDir = store.dir("work", proj.id, "asr");
    const language = langOf(p.language);
    try {
      for (const [k, src] of srcs.entries()) {
        const spans = entries.filter((e) => e.shot.src === src);
        const from = Math.min(...spans.map((e) => e.shot.in));
        const to = Math.max(...spans.map((e) => e.shot.out));
        const r = await transcribeSpan(tools, src, from, to, workDir, {
          language: language === "auto" ? void 0 : language,
          registry: reg,
          onProgress: (i, n) => opStage(opId, (0, import_i18n19.t)("\u8BC6\u522B {a}/{b} \xB7 \u7B2C {i}/{n} \u53E5", { a: k + 1, b: srcs.length, i: i + 1, n }), (k + i / Math.max(1, n)) / Math.max(1, srcs.length))
        });
        model = r.model || model;
        downgraded = r.downgradedFrom || downgraded;
        bySrc.set(src, r.segments);
      }
    } finally {
      (0, import_node_fs18.rmSync)(workDir, { recursive: true, force: true });
    }
    const latest = store.get(proj.id) || proj;
    const cues = segmentsToCues(latest, bySrc);
    latest.subtitles.cues = cues.slice(0, LIMITS.cues);
    latest.subtitles.style.enabled = true;
    if (p.toShots === true) {
      const texts = alignCuesToShots(cues, timeline(latest).entries);
      latest.shots.filter((s2) => s2.enabled).forEach((s2, i) => {
        if (texts[i] && !s2.text.trim()) s2.text = texts[i];
      });
    }
    return { project: store.save(latest), count: cues.length, fromTranscript, model, downgradedFrom: downgraded };
  }));
  h("remix.subs.translate", (p) => withOp(p.opId, async (reg) => {
    const proj = must(p.id);
    const r = await translateCues(ai(reg), proj.subtitles.cues, langOf(p.lang, "en"));
    const latest = store.get(proj.id) || proj;
    latest.subtitles.cues = r.cues;
    latest.subtitles.style.mode = "bilingual";
    return { project: store.save(latest), missing: r.missing };
  }));
  h("remix.voice.synth", (p) => withOp(p.opId, async (reg, opId) => {
    const proj = must(p.id);
    const r = await synthVoice(store, requireTools(), proj, reg, (i, n) => opStage(opId, (0, import_i18n19.t)("\u5408\u6210\u914D\u97F3 {i}/{n}", { i: i + 1, n }), i / n));
    const saved = store.save(r.project);
    core.audit("remix.voice", `${saved.name}: ${r.report.synthesized}/${r.report.segments.length}`);
    return { project: saved, ...r.report };
  }));
  h("remix.voice.preview", async (p) => {
    const text = str3(p.text, 300).trim() || (0, import_i18n19.t)("\u4F60\u597D\uFF0C\u8FD9\u662F\u914D\u97F3\u8BD5\u542C\u3002");
    const provider = pick(p.provider, VOICE_PROVIDERS, "auto");
    const r = await synthLine({ store, tools: requireTools }, text, {
      provider,
      voiceId: str3(p.voiceId, 120),
      lang: langOf(p.lang),
      rate: Math.max(0.5, Math.min(2, Number(p.rate) || 1)),
      gender: p.gender === "male" ? "male" : "female"
    });
    return { file: r.file, dur: r.dur, provider: r.provider, note: r.note };
  });
  h("remix.voice.localVoices", () => localVoices());
  h("remix.voice.enroll", async (p) => {
    if (p.declareSelf !== true) throw new CreatorHubError("NEED_DECLARATION", (0, import_i18n19.t)("\u8BF7\u5148\u52FE\u9009\u300C\u8FD9\u662F\u6211\u672C\u4EBA\u7684\u58F0\u97F3\u300D\u58F0\u660E\uFF1B\u53EA\u80FD\u590D\u523B\u4F60\u81EA\u5DF1\u7684\u58F0\u97F3"));
    const name = str3(p.name, 40).trim() || (0, import_i18n19.t)("\u6211\u7684\u58F0\u97F3");
    const tools = requireTools();
    const id = newId("v");
    const dir = voiceDir(store, id);
    let src = oneAbs(p.path);
    if (!src && typeof p.dataBase64 === "string") {
      const ext = ["webm", "wav", "mp3", "m4a", "ogg"].includes(String(p.ext)) ? String(p.ext) : "webm";
      const buf = Buffer.from(p.dataBase64, "base64");
      if (buf.length > 20 * 1024 * 1024) {
        (0, import_node_fs18.rmSync)(dir, { recursive: true, force: true });
        throw new CreatorHubError("TOO_BIG", (0, import_i18n19.t)("\u6837\u672C\u592A\u5927"));
      }
      src = (0, import_node_path20.join)(dir, `recorded.${ext}`);
      (0, import_node_fs18.writeFileSync)(src, buf);
    }
    if (!src || !(0, import_node_fs18.existsSync)(src)) {
      (0, import_node_fs18.rmSync)(dir, { recursive: true, force: true });
      throw new CreatorHubError("NO_SAMPLE", (0, import_i18n19.t)("\u8BF7\u9009\u62E9\u6216\u5F55\u4E00\u6BB5\u4F60\u81EA\u5DF1\u7684\u58F0\u97F3"));
    }
    const sample = (0, import_node_path20.join)(dir, "sample.wav");
    const ok = await toWav48(tools, src, sample);
    if (src.startsWith(dir)) (0, import_node_fs18.rmSync)(src, { force: true });
    const dur = ok ? wavDuration(sample) : 0;
    if (!ok || dur < 3 || dur > 15.5) {
      (0, import_node_fs18.rmSync)(dir, { recursive: true, force: true });
      throw new CreatorHubError("BAD_SAMPLE", ok ? (0, import_i18n19.t)("\u6837\u672C\u8981 3\u201315 \u79D2\uFF08\u73B0\u5728 {p0} \u79D2\uFF09", { p0: dur.toFixed(1) }) : (0, import_i18n19.t)("\u8BFB\u4E0D\u4E86\u8FD9\u4E2A\u97F3\u9891"));
    }
    const prof = { id, name, sample, durationSec: round32(dur), declaredSelf: true, declaredAt: core.now(), declaration: declarationText() };
    store.update((ix) => {
      ix.voices.push(prof);
    });
    core.audit("remix.voice.enroll", name);
    const { sample: _s, ...pub } = prof;
    return pub;
  });
  h("remix.voice.register", async (p) => {
    const id = idOf2(p.id);
    const provider = pick(p.provider, ["elevenlabs", "minimax"], "elevenlabs");
    const prof = store.index().voices.find((v) => v.id === id);
    if (!prof) throw new CreatorHubError("NOT_FOUND", (0, import_i18n19.t)("\u6CA1\u6709\u627E\u5230\u8FD9\u4E2A\u97F3\u8272"));
    let providerVoiceId = "";
    let error = "";
    try {
      providerVoiceId = await cloneRegister(store, prof, provider);
    } catch (e) {
      error = String(e?.message || e).slice(0, 300);
    }
    store.update((ix) => {
      const v = ix.voices.find((x) => x.id === id);
      if (!v) return;
      if (providerVoiceId) Object.assign(v, { provider, providerVoiceId, registeredAt: core.now(), error: void 0 });
      else v.error = error;
    });
    if (!providerVoiceId) throw new CreatorHubError("CLONE_FAILED", error);
    core.audit("remix.voice.register", `${prof.name} \u2192 ${provider}`);
    return { ok: true, provider };
  });
  h("remix.voice.remove", async (p) => {
    const id = idOf2(p.id);
    const prof = store.index().voices.find((v) => v.id === id);
    if (!prof) return { ok: true, remote: false };
    const remote = await cloneDelete(store, prof);
    (0, import_node_fs18.rmSync)(voiceDir(store, id), { recursive: true, force: true });
    store.update((ix) => {
      ix.voices = ix.voices.filter((v) => v.id !== id);
    });
    core.audit("remix.voice.remove", prof.name);
    return { ok: true, remote };
  });
  h("remix.voice.setKey", (p) => {
    const provider = pick(p.provider, ["elevenlabs", "minimax"], "elevenlabs");
    if (!store.canSeal()) throw new CreatorHubError("NO_SEAL", (0, import_i18n19.t)("\u672C\u673A\u52A0\u5BC6\u5B58\u50A8\u4E0D\u53EF\u7528\uFF0C\u65E0\u6CD5\u4FDD\u5B58\u5BC6\u94A5"));
    store.setSecret(provider, str3(p.key, 300).trim());
    if (provider === "minimax") {
      store.setSecret("minimax_group", str3(p.groupId, 80).trim());
      const base = str3(p.base, 120).trim();
      store.setSecret("minimax_base", /^https:\/\/api\.minimax(i)?\.(com|io|chat)$/.test(base) ? base : "");
    }
    core.audit("remix.voice.key", provider);
    return { ok: true, source: cloneKeys(store, provider).source };
  });
  h("remix.dub", (p) => withOp(p.opId, async (reg, opId) => {
    const proj = must(p.id);
    const target = langOf(p.lang, "en");
    if (target === "auto") throw new CreatorHubError("BAD_LANG", (0, import_i18n19.t)("\u8BF7\u9009\u62E9\u8981\u8BD1\u6210\u7684\u8BED\u8A00"));
    const r = await dub(ai(reg), proj, target, Math.max(0, Math.min(3, Math.floor(Number(p.rounds ?? 2)))), (s2, f) => opStage(opId, s2, f));
    const saved = store.save(r.project);
    core.audit("remix.dub", `${saved.name} \u2192 ${target}`);
    return { project: saved, lines: r.lines, notes: r.notes };
  }));
  h("remix.render", (p) => {
    const proj = must(p.id);
    const kind = p.kind === "preview" ? "preview" : "full";
    if (!proj.shots.some((s2) => s2.enabled)) throw new CreatorHubError("NO_SHOTS", (0, import_i18n19.t)("\u5DE5\u7A0B\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u955C\u5934"));
    requireTools();
    return queue.enqueue({ kind, projectId: proj.id, at: Math.max(0, Number(p.at) || 0) }, proj.name);
  });
  h("remix.check", async (p) => {
    const proj = must(p.id);
    const probes = await probeAll(requireTools(), proj);
    return { problems: sourceProblems(proj, probes), probes };
  });
  h("remix.cancel", (p) => {
    const id = String(p.id || "");
    const op = ops.get(id);
    if (op) {
      op.abort();
      return { ok: true };
    }
    return { ok: queue.cancel(id) };
  });
  h("remix.queue", () => ({ renders: renders() }));
  h("remix.encoders.probe", async () => {
    const tools = requireTools();
    const dir = store.dir("work", "_probe");
    const r = await probeEncoders(tools, dir, core.now());
    (0, import_node_fs18.rmSync)(dir, { recursive: true, force: true });
    store.update((ix) => {
      ix.settings.probe = r;
    });
    return r;
  });
  h("remix.settings.set", (p) => {
    const ix = store.update((x) => {
      if (p.encoder !== void 0) x.settings.encoder = p.encoder === "libx264" || GPU_ENCODERS.includes(p.encoder) ? p.encoder : "auto";
      if (p.jianyingDir !== void 0) x.settings.jianyingDir = oneAbs(p.jianyingDir);
      if (p.brollDir !== void 0) x.settings.brollDir = oneAbs(p.brollDir);
    });
    return ix.settings;
  });
  h("remix.reveal", (p) => {
    env.reveal(oneAbs(p.path));
    return { ok: true };
  });
  h("remix.open", async (p) => {
    await env.open(oneAbs(p.path));
    return { ok: true };
  });
  h("remix.cache.info", () => ({ bytes: store.cacheDirs().reduce((n, d) => n + ((0, import_node_fs18.existsSync)(d) ? dirSize(d) : 0), 0) }));
  h("remix.cache.clear", () => {
    const freed = store.clearCache(queue.busyProjects());
    for (const s2 of store.index().projects) {
      const pj = store.get(s2.id);
      if (pj && pj.outputs.some((o) => o.kind === "preview" && !(0, import_node_fs18.existsSync)(o.path))) store.save({ ...pj, outputs: pj.outputs.filter((o) => o.kind === "full" || (0, import_node_fs18.existsSync)(o.path)) });
    }
    core.audit("remix.cache", String(freed));
    return { freed };
  });
  h("remix.recipe.save", (p) => {
    const proj = must(p.id);
    const r = recipeFromProject(proj, str3(p.name, LIMITS.name), core.now());
    store.update((ix) => {
      ix.recipes = [...ix.recipes.filter((x) => x.name !== r.name), r].slice(-100);
    });
    return r;
  });
  h("remix.recipe.apply", (p) => {
    const proj = must(p.id);
    const r = store.index().recipes.find((x) => x.id === String(p.recipeId));
    if (!r) throw new CreatorHubError("NOT_FOUND", (0, import_i18n19.t)("\u914D\u65B9\u4E0D\u5B58\u5728"));
    return store.save(applyRecipe(proj, r));
  });
  h("remix.recipe.delete", (p) => {
    store.update((ix) => {
      ix.recipes = ix.recipes.filter((x) => x.id !== String(p.recipeId));
    });
    return { ok: true };
  });
  h("remix.recipe.export", async (p) => {
    const ix = store.index();
    const ids3 = Array.isArray(p.recipeIds) ? p.recipeIds.map(String) : null;
    const recipes = ids3 ? ix.recipes.filter((r) => ids3.includes(r.id)) : ix.recipes;
    const brandKits = ix.brandKits.map((k) => ({ ...k, badgeImage: "" }));
    const file = await env.savePath((0, import_i18n19.t)("\u5BFC\u51FA\u914D\u65B9"), "remix-recipes.json", "json", "JSON");
    if (!file) return { file: "", recipes: 0, brandKits: 0 };
    (0, import_node_fs18.writeFileSync)(file, JSON.stringify({ kind: "totalclaw-remix-recipes", v: 1, recipes, brandKits }, null, 2), "utf8");
    return { file, recipes: recipes.length, brandKits: brandKits.length };
  });
  h("remix.recipe.import", async (p) => {
    const file = oneAbs(p.path) || (await env.pickFiles({ title: (0, import_i18n19.t)("\u9009\u62E9\u914D\u65B9\u6587\u4EF6"), filters: [{ name: "JSON", extensions: ["json"] }] }))[0];
    if (!file) return { recipes: 0, brandKits: 0 };
    let raw;
    try {
      raw = JSON.parse((0, import_node_fs18.readFileSync)(file, "utf8"));
    } catch {
      throw new CreatorHubError("BAD_FILE", (0, import_i18n19.t)("\u4E0D\u662F\u6709\u6548\u7684\u914D\u65B9\u6587\u4EF6"));
    }
    const now = core.now();
    const recipes = (Array.isArray(raw?.recipes) ? raw.recipes : []).map((r) => normalizeRecipe(r, now)).filter((r) => !!r).map((r) => ({ ...r, id: newId("r") }));
    const kits = (Array.isArray(raw?.brandKits) ? raw.brandKits : []).map(normalizeBrandKit).filter((k) => !!k).map((k) => ({ ...k, id: newId("b"), badgeImage: "" }));
    if (!recipes.length && !kits.length) throw new CreatorHubError("BAD_FILE", (0, import_i18n19.t)("\u4E0D\u662F\u6709\u6548\u7684\u914D\u65B9\u6587\u4EF6"));
    store.update((ix) => {
      ix.recipes = [...ix.recipes, ...recipes].slice(-100);
      ix.brandKits = [...ix.brandKits, ...kits].slice(-30);
    });
    return { recipes: recipes.length, brandKits: kits.length };
  });
  h("remix.brand.save", (p) => {
    const raw = { ...p.kit || {} };
    const img = oneAbs(raw.badgeImage);
    if (img && !img.startsWith(store.root()) && (0, import_node_fs18.existsSync)(img) && mediaKindOf(img) === "image") {
      const dst = (0, import_node_path20.join)(store.dir("brand"), `${newId("img")}${(0, import_node_path20.extname)(img).toLowerCase()}`);
      (0, import_node_fs18.copyFileSync)(img, dst);
      raw.badgeImage = dst;
    }
    const kit = normalizeBrandKit(raw);
    if (!kit) throw new CreatorHubError("BAD_KIT", (0, import_i18n19.t)("\u54C1\u724C\u5957\u4EF6\u81F3\u5C11\u8981\u6709\u89D2\u6807\u6587\u5B57\u3001\u89D2\u6807\u56FE\u7247\u6216\u5F15\u5BFC\u8BED\u4E4B\u4E00"));
    store.update((ix) => {
      ix.brandKits = [...ix.brandKits.filter((k) => k.id !== kit.id), kit].slice(-30);
    });
    return kit;
  });
  h("remix.brand.delete", (p) => {
    store.update((ix) => {
      ix.brandKits = ix.brandKits.filter((k) => k.id !== String(p.kitId));
    });
    return { ok: true };
  });
  h("remix.brand.apply", (p) => {
    const proj = must(p.id);
    const kit = store.index().brandKits.find((k) => k.id === String(p.kitId));
    if (!kit) throw new CreatorHubError("NOT_FOUND", (0, import_i18n19.t)("\u54C1\u724C\u5957\u4EF6\u4E0D\u5B58\u5728"));
    const layers = brandLayers(kit, safeAreaFor(proj.platform, proj.aspect));
    proj.layers = [...proj.layers.filter((l) => l.kind !== "badge" && l.kind !== "guide"), ...layers].slice(0, LIMITS.layers);
    if (proj.title.enabled) proj.title.bg = kit.titleBg;
    return store.save(proj);
  });
  h("remix.ai.edit", async (p) => {
    const proj = must(p.id);
    const text = str3(p.instruction, 1e3).trim();
    if (!text) throw new CreatorHubError("NO_TEXT", (0, import_i18n19.t)("\u8BF7\u8BF4\u4E00\u4E0B\u60F3\u600E\u4E48\u6539"));
    return aiEdit(ai(), proj, text);
  });
  h("remix.ai.director", async (p) => ({ suggestions: await aiDirector(ai(), must(p.id)) }));
  h("remix.ai.applyOps", (p) => applyOps(must(p.id), p.ops, core.now()));
  h("remix.ai.look", (p) => withOp(p.opId, async (reg) => aiLook(ai(reg), must(p.id))));
  h("remix.ai.titles", async (p) => aiTitles(ai(), must(p.id)));
  h("remix.quick", async (p) => {
    const media = absList(p.media);
    if (!media.length) throw new CreatorHubError("NO_MEDIA", (0, import_i18n19.t)("\u8BF7\u5148\u9009\u62E9\u4F60\u81EA\u5DF1\u7684\u89C6\u9891\u6216\u56FE\u7247"));
    const platform = platformOf(p.platform);
    const proj = blankProject(str3(p.name, LIMITS.name).trim() || str3(p.title, 40).trim() || (0, import_node_path20.basename)(media[0], (0, import_node_path20.extname)(media[0])), core.now(), platform);
    proj.aspect = pick(p.aspect, ASPECTS, RECOMMENDED_ASPECT[platform]);
    const r = await shotsFromMedia(media);
    if (!r.shots.length) throw new CreatorHubError("NO_MEDIA", (0, import_i18n19.t)("\u9009\u7684\u6587\u4EF6\u90FD\u8BFB\u4E0D\u4E86\uFF1A{p0}", { p0: r.skipped.join("\u3001") }));
    const color2 = pick(p.color, COLOR_GRADES, "vivid");
    const transition = pick(p.transition, TRANSITIONS, "fade");
    proj.shots = r.shots.map((s2, i, all) => ({ ...s2, fit: "blur", color: color2, transition: i < all.length - 1 ? transition : "none", transitionSec: 0.4 }));
    const title = str3(p.title, 40).trim();
    if (title) proj.title = { ...proj.title, enabled: true, text: title, durationSec: 3, style: "bar" };
    proj.subtitles.style = { ...proj.subtitles.style, enabled: p.subtitles !== false, mode: "karaoke" };
    proj.audio.loudnorm = true;
    const bgm = oneAbs(p.bgm);
    if (bgm) proj.audio.bgm = { ...proj.audio.bgm, path: bgm, volume: 0.22, duck: true };
    if (p.kitId) {
      const kit = store.index().brandKits.find((k) => k.id === String(p.kitId));
      if (kit) proj.layers = brandLayers(kit, safeAreaFor(proj.platform, proj.aspect));
    }
    proj.origin = { kind: "quick", ...p.itemId ? { ref: str3(p.itemId, 120) } : {} };
    const saved = store.save(proj);
    core.audit("remix.quick", saved.name);
    return { project: saved, skipped: r.skipped };
  });
  h("remix.replica.analyze", (p) => withOp(p.opId, async (reg) => replicaAnalyze(ai(reg), await referenceText(p), str3(p.topic, 500), absList(p.media), Math.max(10, Math.min(180, Number(p.maxSec) || 60)))));
  h("remix.replica.create", async (p) => {
    const media = absList(p.media);
    const tools = requireTools();
    const probes = {};
    for (const f of media) {
      const r = await probe(tools, f);
      if (r) probes[f] = r;
    }
    const draft = p.draft || {};
    const shots = (Array.isArray(draft.shots) ? draft.shots : []).slice(0, 40).map((s2) => ({
      sec: Math.max(1, Math.min(30, Number(s2?.sec) || 3)),
      line: str3(s2?.line, 300),
      visual: str3(s2?.visual, 200),
      purpose: str3(s2?.purpose, 120)
    }));
    if (shots.length < 2) throw new CreatorHubError("BAD_DRAFT", (0, import_i18n19.t)("\u811A\u672C\u81F3\u5C11\u8981\u4E24\u955C"));
    const proj = replicaProject({ hook: str3(draft.hook, 200), shots }, media, probes, platformOf(p.platform), str3(p.name, LIMITS.name) || (0, import_i18n19.t)("\u7ED3\u6784\u590D\u523B"), core.now(), str3(p.ref, 120));
    const saved = store.save(proj);
    core.audit("remix.replica", saved.name);
    return saved;
  });
  h("remix.highlights.analyze", (p) => withOp(p.opId, async (reg, opId) => {
    const file = oneAbs(p.path);
    const tools = requireTools();
    const pr = file ? await probe(tools, file, reg) : null;
    if (!pr?.hasVideo || pr.duration < 30) throw new CreatorHubError("TOO_SHORT", (0, import_i18n19.t)("\u8BF7\u9009\u62E9\u4E00\u6761 30 \u79D2\u4EE5\u4E0A\u7684\u89C6\u9891"));
    let segs = [];
    let source = "none";
    let asrNote = "";
    if (p.transcriptId) {
      const tr = await transcriptOf(String(p.transcriptId));
      if (tr?.mediaPath === file) segs = timedSegmentsOf(tr);
      if (segs.length) source = "transcript";
    }
    if (!segs.length && p.asr !== false && pr.hasAudio) {
      const dir = store.dir("work", "_hl");
      try {
        segs = (await transcribeSpan(tools, file, 0, pr.duration, dir, { registry: reg, onProgress: (i, n) => opStage(opId, (0, import_i18n19.t)("\u8BC6\u522B \u7B2C {i}/{n} \u53E5", { i: i + 1, n }), i / n * 0.8) })).segments;
        source = segs.length ? "asr" : "none";
      } catch (e) {
        if (e?.code !== "ASR_UNAVAILABLE") throw e;
        asrNote = String(e.message || "");
      } finally {
        (0, import_node_fs18.rmSync)(dir, { recursive: true, force: true });
      }
    }
    opStage(opId, (0, import_i18n19.t)("\u7ED9\u7AE0\u8282\u6253\u5206"), 0.85);
    const cues = segs.map((s2) => ({ start: s2.start, end: s2.end, text: s2.text }));
    const r = await highlightScore(ai(reg), cues, pr.duration);
    return { ...r, reason: [asrNote, r.reason].filter(Boolean).join((0, import_i18n19.t)("\uFF1B")) || void 0, duration: pr.duration, cues, source };
  }));
  h("remix.highlights.create", (p) => withOp(p.opId, async (reg) => {
    const file = oneAbs(p.path);
    if (!file) throw new CreatorHubError("NO_MEDIA", (0, import_i18n19.t)("\u8BF7\u9009\u62E9\u89C6\u9891"));
    const picks = (Array.isArray(p.chapters) ? p.chapters : []).slice(0, 20).map((c) => ({
      start: Math.max(0, Number(c?.start) || 0),
      end: Math.max(0, Number(c?.end) || 0),
      title: str3(c?.title, 40).trim()
    })).filter((c) => c.end - c.start >= 3);
    if (!picks.length) throw new CreatorHubError("NO_PICK", (0, import_i18n19.t)("\u8BF7\u81F3\u5C11\u52FE\u9009\u4E00\u7AE0"));
    const cues = (Array.isArray(p.cues) ? p.cues : []).slice(0, LIMITS.cues).map((c) => ({ start: Number(c?.start) || 0, end: Number(c?.end) || 0, text: str3(c?.text, 500) })).filter((c) => c.end > c.start && c.text);
    const aspect = pick(p.aspect, ASPECTS, "9:16");
    const r = await highlightProjects(ai(reg), file, picks, cues, platformOf(p.platform), aspect);
    const saved = r.projects.map((x) => store.save(x));
    core.audit("remix.highlights", `${(0, import_node_path20.basename)(file)} \u2192 ${saved.length}`);
    return { projects: saved.map((x) => ({ id: x.id, name: x.name })), centered: r.centered };
  }));
  h("remix.narrate", (p) => withOp(p.opId, async (reg, opId) => {
    const file = oneAbs(p.path);
    const tools = requireTools();
    const pr = file ? await probe(tools, file, reg) : null;
    if (!pr?.hasVideo || pr.duration < 3) throw new CreatorHubError("BAD_SOURCE", (0, import_i18n19.t)("\u8BF7\u9009\u62E9\u4E00\u6761\u89C6\u9891"));
    opStage(opId, (0, import_i18n19.t)("\u62BD\u5E27\u5E76\u770B\u7247"), 0.2);
    const r = await narrate(ai(reg), file, pr.duration, langOf(p.lang, "zh-CN"), str3(p.style, 200), platformOf(p.platform), str3(p.name, LIMITS.name) || (0, import_node_path20.basename)(file, (0, import_node_path20.extname)(file)));
    const saved = store.save(r.project);
    core.audit("remix.narrate", saved.name);
    return { project: saved, vision: r.vision, reason: r.reason, withNumbers: r.withNumbers };
  }));
  h("remix.broll.match", (p) => withOp(p.opId, async (reg) => {
    const proj = must(p.id);
    const dir = oneAbs(p.dir) || store.index().settings.brollDir || "";
    if (dir) store.update((ix) => {
      ix.settings.brollDir = dir;
    });
    return brollMatch(ai(reg), proj, dir, p.useAi === true);
  }));
  h("remix.broll.apply", (p) => {
    const proj = must(p.id);
    const picks = (Array.isArray(p.picks) ? p.picks : []).slice(0, LIMITS.shots).map((x) => ({ shot: Math.floor(Number(x?.shot)), path: oneAbs(x?.path) })).filter((x) => x.path && x.shot >= 0);
    return store.save(applyBroll(proj, picks));
  });
  h("remix.hooks.draft", async (p) => hookVariants(ai(), must(p.id), Math.max(2, Math.min(5, Math.floor(Number(p.count) || 3)))));
  h("remix.hooks.create", (p) => {
    const proj = must(p.id);
    const hooks = (Array.isArray(p.hooks) ? p.hooks : []).slice(0, 5).map((x) => ({
      hook: str3(x?.hook, 120).trim(),
      title: str3(x?.title, 40).trim(),
      shot: Math.max(0, Math.floor(Number(x?.shot) || 0)),
      sec: Math.max(1.5, Math.min(3, Number(x?.sec) || 3))
    })).filter((x) => x.hook);
    if (!hooks.length) throw new CreatorHubError("NO_PICK", (0, import_i18n19.t)("\u8BF7\u81F3\u5C11\u4FDD\u7559\u4E00\u4E2A\u94A9\u5B50"));
    const list = hookProjects(proj, hooks, core.now()).map((x) => store.save(x));
    core.audit("remix.hooks", `${proj.name} \u2192 ${list.length}`);
    return { projects: list.map((x) => ({ id: x.id, name: x.name })) };
  });
  h("remix.cards.draft", async (p) => {
    const proj = p.id ? must(p.id) : null;
    let text = await referenceText(p);
    if (!text && proj) text = [proj.title.text, ...proj.shots.map((s2) => s2.text), ...proj.subtitles.cues.map((c) => c.text)].filter(Boolean).join("\n");
    const count = Math.max(3, Math.min(9, Math.floor(Number(p.count) || 5)));
    const aspect = p.aspect === "4:5" ? "4:5" : "3:4";
    const r = await cardsDraft(ai(), text, count, aspect === "3:4" ? (0, import_i18n19.t)("\u5C0F\u7EA2\u4E66\u79CD\u8349") : "Instagram Reels / Carousel");
    const frames = proj ? cardFramesOf(proj, r.cards.length) : [];
    return { cards: r.cards.map((c, i) => ({ ...c, image: frames[i]?.image || "", ...frames[i]?.frame ? { frame: frames[i].frame } : {} })), dropped: r.dropped };
  });
  h("remix.cards.render", async (p) => {
    const list = (Array.isArray(p.cards) ? p.cards : []).slice(0, 12).map((c) => ({
      title: str3(c?.title, 40).trim(),
      body: str3(c?.body, 300).trim(),
      image: oneAbs(c?.image),
      ...c?.frame && oneAbs(c.frame.src) ? { frame: { src: oneAbs(c.frame.src), sec: Math.max(0, Number(c.frame.sec) || 0) } } : {}
    })).filter((c) => c.title || c.body);
    const aspect = p.aspect === "4:5" ? "4:5" : "3:4";
    const accent = /^#[0-9a-f]{6}$/i.test(String(p.accent)) ? String(p.accent) : "#FF2D55";
    const r = await renderCards(resolveTools(), list, aspect, accent, str3(p.badge, 30).trim(), store.outputDir(), core.now());
    core.audit("remix.cards", `${r.files.length}`);
    return r;
  });
  h("remix.jianying", async (p) => {
    const proj = must(p.id);
    let root = oneAbs(p.dir) || store.index().settings.jianyingDir || detectJianyingDir();
    if (!root || !(0, import_node_fs18.existsSync)(root) || p.choose === true) {
      root = await env.pickDir((0, import_i18n19.t)("\u9009\u62E9\u526A\u6620\u8349\u7A3F\u76EE\u5F55\uFF08com.lveditor.draft\uFF09"));
      if (!root) return { dir: "", total: 0 };
    }
    store.update((ix) => {
      ix.settings.jianyingDir = root;
    });
    const tools = requireTools();
    const probes = await probeAll(tools, proj);
    const problems = sourceProblems(proj, probes);
    if (problems.length) throw new CreatorHubError("BAD_SOURCE", problems.slice(0, 5).join((0, import_i18n19.t)("\uFF1B")));
    const r = writeJianyingDraft(proj, probes, root, core.now());
    core.audit("remix.jianying", `${proj.name} \u2192 ${r.dir}`);
    return r;
  });
  env.provide("remix.projects", () => store.index().projects.map((x) => ({ id: x.id, name: x.name, updatedAt: x.updatedAt, lastOutput: x.lastOutput })));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/index.ts
var import_electron2 = require("electron");
var import_node_fs20 = require("node:fs");
var import_node_path23 = require("node:path");
var import_i18n22 = require("npm:@totalclaw/i18n");
var import_mediaProtocol = require("host:apps/desktop-shell/src/main/services/mediaProtocol.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/rules.ts
var PUB_KINDS = ["video", "images", "text"];
var IG_KINDS = ["reel", "image", "carousel", "video", "story"];
var FB_TARGETS = ["page", "profile", "group", "story"];
var REPLY_PERMISSIONS = ["everyone", "following", "verified", "mentioned"];
var VISIBILITY = {
  douyin: ["public", "friends", "private"],
  xiaohongshu: ["public", "private"],
  rednote: ["public", "private"],
  kuaishou: ["public", "friends", "private"],
  tiktok: ["everyone", "friends", "only_me"],
  bilibili: ["public", "self"],
  facebook: ["public", "friends", "only_me"],
  youtube: ["public", "unlisted", "private", "premiere"]
};
var FIRST_COMMENT_PLATFORMS = ["instagram", "twitter", "facebook", "youtube"];
var LIMITS2 = {
  douyin: { kinds: ["video", "images"], title: { max: 30, unit: "char", hard: false }, body: { max: 1e3, unit: "char", hard: false }, topics: { max: 5, hard: false }, images: { min: 1, max: 35, hard: false }, topicsAs: "caption" },
  xiaohongshu: { kinds: ["video", "images"], title: { max: 20, unit: "char", hard: true }, body: { max: 1e3, unit: "char", hard: true }, topics: { max: 10, hard: false }, images: { min: 1, max: 18, hard: true }, topicsAs: "caption" },
  rednote: { kinds: ["video", "images"], title: { max: 20, unit: "rednote", hard: true }, body: { max: 900, unit: "utf16", hard: true }, topics: { max: 10, hard: true }, images: { min: 1, max: 18, hard: true }, topicsAs: "caption" },
  kuaishou: { kinds: ["video", "images"], title: null, body: { max: 500, unit: "char", hard: true }, topics: { max: 5, hard: false }, images: { min: 1, max: 31, hard: false }, topicsAs: "caption" },
  wxchannels: { kinds: ["video"], title: { max: 16, min: 6, unit: "char", hard: false }, body: { max: 1e3, unit: "char", hard: false }, topicsAs: "caption" },
  tiktok: { kinds: ["video"], title: null, body: { max: 2200, unit: "char", hard: true }, topicsAs: "caption" },
  bilibili: { kinds: ["video", "images", "text"], title: { max: 80, unit: "char", hard: true, required: true }, body: { max: 2e3, unit: "char", hard: true }, topics: { max: 10, hard: true }, images: { min: 1, max: 9, hard: false }, topicsAs: "tags" },
  instagram: { kinds: ["video", "images"], title: null, body: { max: 2200, unit: "char", hard: true }, topics: { max: 30, hard: true }, images: { min: 1, max: 10, hard: true }, topicsAs: "caption" },
  twitter: { kinds: ["text", "images", "video"], title: null, body: { max: 280, unit: "xweight", hard: true }, images: { min: 1, max: 4, hard: true }, topicsAs: "caption" },
  facebook: { kinds: ["text", "images", "video"], title: null, body: { max: 63206, unit: "char", hard: true }, images: { min: 1, max: 20, hard: true }, topicsAs: "caption" },
  youtube: { kinds: ["video"], title: { max: 100, unit: "char", hard: true, required: true }, body: { max: 5e3, unit: "char", hard: true }, topicsAs: "tags" }
};
var X_PREMIUM_MAX = 4e3;
var X_URL_WEIGHT = 23;
var YT_TAGS_MAX_CHARS = 500;
var BILI_TAG_MAX = 20;
var FIRST_COMMENT_MAX = 1e3;
var BILI_SCHEDULE_MIN_MS = 2 * 36e5;
var BILI_SCHEDULE_MAX_MS = 15 * 864e5;
var IMAGE_EXTS = ["jpg", "jpeg", "png", "webp", "gif", "heic", "bmp"];
var VIDEO_EXTS = ["mp4", "mov", "m4v", "webm"];
var COVER_EXTS = ["jpg", "jpeg", "png", "webp"];
function extOf(p) {
  const base = String(p || "").split(/[\\/]/).pop() || "";
  const dot = base.lastIndexOf(".");
  return dot > 0 ? base.slice(dot + 1).toLowerCase() : "";
}
function mediaTypeOf(p) {
  const e = extOf(p);
  if (e === "gif") return "gif";
  if (VIDEO_EXTS.includes(e)) return "video";
  if (IMAGE_EXTS.includes(e)) return "image";
  return "other";
}
function charCount(s2) {
  return Array.from(String(s2 || "")).length;
}
function utf16Count(s2) {
  return String(s2 || "").length;
}
function rednoteWeight(s2) {
  let w = 0;
  for (const ch of Array.from(String(s2 || ""))) w += (ch.codePointAt(0) || 0) < 128 ? 0.5 : 1;
  return w;
}
var URL_RE = /(?:https?:\/\/|www\.)[^\s<>"'，。！？、]+/gi;
var X_LIGHT = [[0, 4351], [8192, 8205], [8208, 8223], [8242, 8247]];
var PICTO = new RegExp("\\p{Extended_Pictographic}", "u");
function graphemes(s2) {
  const Seg = Intl.Segmenter;
  if (typeof Seg === "function") {
    return Array.from(new Seg(void 0, { granularity: "grapheme" }).segment(s2), (x) => String(x.segment));
  }
  return Array.from(s2);
}
function graphemeXWeight(g) {
  if (PICTO.test(g)) return 2;
  let w = 0;
  for (const ch of Array.from(g)) {
    const cp = ch.codePointAt(0) || 0;
    if (cp === 8205 || cp >= 65024 && cp <= 65039) continue;
    w += X_LIGHT.some(([a, b2]) => cp >= a && cp <= b2) ? 1 : 2;
  }
  return w;
}
function splitUrls(s2) {
  const text = String(s2 || "");
  const out = [];
  let last = 0;
  for (const m of text.matchAll(URL_RE)) {
    const at = m.index || 0;
    if (at > last) out.push({ url: false, text: text.slice(last, at) });
    out.push({ url: true, text: m[0] });
    last = at + m[0].length;
  }
  if (last < text.length) out.push({ url: false, text: text.slice(last) });
  return out;
}
function xWeight(s2) {
  let w = 0;
  for (const part of splitUrls(s2)) {
    if (part.url) w += X_URL_WEIGHT;
    else for (const g of graphemes(part.text)) w += graphemeXWeight(g);
  }
  return w;
}
function countBy(unit, s2) {
  switch (unit) {
    case "utf16":
      return utf16Count(s2);
    case "rednote":
      return rednoteWeight(s2);
    case "xweight":
      return xWeight(s2);
    default:
      return charCount(s2);
  }
}
function truncateChars(s2, max) {
  const arr3 = Array.from(String(s2 || ""));
  return arr3.length <= max ? arr3.join("") : arr3.slice(0, Math.max(0, max)).join("");
}
function xTruncate(s2, max) {
  const text = String(s2 || "");
  if (xWeight(text) <= max) return text;
  const parts = splitUrls(text);
  let urls = parts.filter((p) => p.url).map((p) => p.text);
  while (urls.length && urls.length * (X_URL_WEIGHT + 1) + 2 > max) urls = urls.slice(0, -1);
  const keepUrls = new Set(urls);
  const urlBudget = urls.reduce((n) => n + X_URL_WEIGHT + 1, 0);
  let budget = max - urlBudget - 2;
  let head = "";
  const tailUrls = [];
  let cut2 = false;
  for (const p of parts) {
    if (p.url) {
      if (!keepUrls.has(p.text)) continue;
      if (!cut2) {
        head += p.text;
        keepUrls.delete(p.text);
      } else {
        tailUrls.push(p.text);
      }
      continue;
    }
    if (cut2) continue;
    for (const g of graphemes(p.text)) {
      const gw = graphemeXWeight(g);
      if (gw > budget) {
        cut2 = true;
        break;
      }
      budget -= gw;
      head += g;
    }
  }
  const tail = [...tailUrls, ...[...keepUrls].filter((u) => !tailUrls.includes(u))];
  let out = `${head.replace(/\s+$/, "")}\u2026`;
  if (tail.length) out += ` ${tail.join(" ")}`;
  return out;
}
function normalizeTopics(raw, max = 30) {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw || "").split(/[\s,，、;；]+/);
  const out = [];
  for (const it of list.flatMap((x) => x.split(/[#＃]+/))) {
    const t = it.replace(/[\s#＃@]+/g, "").trim().slice(0, 50);
    if (t && !out.some((x) => x.toLowerCase() === t.toLowerCase())) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}
function normalizeMentions(raw, max = 20) {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw || "").split(/[\s,，、;；]+/);
  const out = [];
  for (const it of list) {
    const t = it.replace(/^[@＠]+/, "").replace(/\s+/g, "").slice(0, 60);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}
function hashtags(topics) {
  return topics.map((t) => `#${t}`).join(" ");
}
function effective(platform, c, opts = {}) {
  const lim = LIMITS2[platform];
  let title = (opts.title ?? c.title ?? "").trim();
  const body = (opts.body ?? c.body ?? "").trim();
  const topics = c.topics || [];
  const mentions = c.mentions || [];
  let tags = [];
  const parts = [body];
  if (mentions.length && platform !== "youtube" && platform !== "bilibili") parts.push(mentions.map((m) => `@${m}`).join(" "));
  if (lim.topicsAs === "caption" && topics.length) parts.push(hashtags(topics));
  if (lim.topicsAs === "tags") tags = (opts.tags && opts.tags.length ? opts.tags : topics).slice();
  let caption = parts.filter(Boolean).join(platform === "twitter" ? " " : "\n");
  if (platform === "youtube" && opts.ytKind === "short" && !/#shorts\b/i.test(`${title} ${caption}`)) {
    if (charCount(`${title} #Shorts`) <= LIMITS2.youtube.title.max) title = `${title} #Shorts`.trim();
    else caption = `${caption}
#Shorts`.trim();
  }
  if (!lim.title) title = "";
  const out = {
    title,
    body,
    topics,
    caption,
    tags,
    titleCount: lim.title ? countBy(lim.title.unit, title) : 0,
    captionCount: countBy(lim.body.unit, caption)
  };
  if (platform === "wxchannels") out.shortTitle = truncateChars((opts.shortTitle ?? title).trim(), 16);
  return out;
}
function bodyMax(platform, opts = {}) {
  return platform === "twitter" && opts.premium ? X_PREMIUM_MAX : LIMITS2[platform].body.max;
}
function routeFor(platform, kind, opts = {}, action = "publish") {
  switch (platform) {
    case "douyin":
    case "xiaohongshu":
    case "kuaishou":
    case "wxchannels":
      return kind === "video" && action === "publish" ? "publishRun" : "manual";
    case "instagram":
      return kind === "video" && (opts.igKind || "reel") === "reel" ? "meta" : "manual";
    case "facebook":
      return kind === "video" && (opts.fbTarget || "page") === "page" ? "meta" : "manual";
    case "youtube":
      return kind === "video" ? "youtube" : "manual";
    default:
      return "manual";
  }
}
function kindSupported(platform, kind) {
  return LIMITS2[platform].kinds.includes(kind);
}
var LOOPBACK = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/;
function originOf(url) {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}
function pageUrl(def, page, extra = {}) {
  const origin = originOf(def.urls.upload);
  if (LOOPBACK.test(origin)) {
    const q = page === "intent" && extra.text ? `?text=${encodeURIComponent(extra.text)}` : "";
    return `${origin}/${def.id}/publish-${page}${q}`;
  }
  const up = def.urls.upload;
  switch (page) {
    case "upload_images":
      if (def.id === "douyin") return "https://creator.douyin.com/creator-micro/content/upload?default-tab=3";
      if (def.id === "xiaohongshu") return "https://creator.xiaohongshu.com/publish/publish?from=menu&target=image";
      if (def.id === "rednote") return "https://creator.rednote.com/publish/publish?source=official";
      return up;
    case "upload":
      if (def.id === "xiaohongshu") return "https://creator.xiaohongshu.com/publish/publish?from=menu&target=video";
      if (def.id === "rednote") return "https://creator.rednote.com/publish/publish?source=official";
      return up;
    case "dynamic":
      return "https://t.bilibili.com/";
    case "composer":
      return "https://business.facebook.com/latest/composer";
    case "feed":
      return "https://www.facebook.com/";
    case "story":
      return def.id === "instagram" ? "https://business.facebook.com/latest/composer" : "https://www.facebook.com/stories/create";
    case "channels":
      return "https://www.youtube.com/channel_switcher";
    case "intent":
      return `https://x.com/intent/post${extra.text ? `?text=${encodeURIComponent(extra.text)}` : ""}`;
    default:
      return up;
  }
}
function validGroupUrl(raw) {
  try {
    const u = new URL(String(raw || "").trim());
    const host = u.hostname.toLowerCase();
    if (u.protocol !== "https:" || !(host === "facebook.com" || host.endsWith(".facebook.com"))) return false;
    return /^\/groups\/[^/]+\/?$/.test(u.pathname);
  } catch {
    return false;
  }
}
function validate(platform, c, opts = {}, ctx = { now: Date.now() }) {
  const issues = [];
  const err = (field, code, params) => issues.push({ level: "error", field, code, ...params ? { params } : {} });
  const warn = (field, code, params) => issues.push({ level: "warn", field, code, ...params ? { params } : {} });
  const lim = LIMITS2[platform];
  if (!kindSupported(platform, c.kind)) {
    err("kind", "kind_unsupported", { kind: c.kind });
    return issues;
  }
  const media = c.media || [];
  const types = media.map(mediaTypeOf);
  if (c.kind === "video") {
    const vids = types.filter((t) => t === "video" || platform === "twitter" && t === "gif").length;
    if (!media.length || !vids) err("media", "media_missing_video");
    else if (media.length > 1) err("media", "media_one_video");
  } else if (c.kind === "images") {
    const imgs = types.filter((t) => t === "image" || t === "gif").length;
    const vids = types.filter((t) => t === "video").length;
    if (!media.length) err("media", "media_missing_images");
    if (vids && !(platform === "instagram" && opts.igKind === "carousel")) err("media", "media_images_only");
    if (types.includes("other")) err("media", "media_bad_type");
    const n = media.length;
    if (lim.images && n > lim.images.max) (lim.images.hard ? err : warn)("media", "media_too_many", { max: lim.images.max, n });
    if (platform === "twitter" && types.includes("gif") && n > 1) err("media", "x_gif_alone");
    if (n && !imgs && !vids) err("media", "media_missing_images");
  } else if (media.length) {
    err("media", "media_text_only");
  }
  if (platform === "instagram") {
    const k = opts.igKind || (c.kind === "images" ? "image" : "reel");
    const n = media.length;
    const ok = k === "reel" || k === "video" ? c.kind === "video" : k === "image" ? c.kind === "images" && n === 1 : k === "carousel" ? c.kind === "images" && n >= 2 && n <= 10 : n === 1;
    if (!ok) err("opts", "ig_kind_media", { kind: k });
  }
  if (platform === "facebook") {
    const t = opts.fbTarget || "page";
    if (t === "story" && media.length !== 1) err("opts", "fb_story_media");
    if (t === "group" && !validGroupUrl(opts.groupUrl || "")) err("opts", "fb_group_url");
    if (t !== "profile" && opts.visibility && opts.visibility !== "public") warn("opts", "fb_visibility_profile_only");
  }
  const eff = effective(platform, c, opts);
  if (lim.title) {
    if (!eff.title && lim.title.required && !(platform === "bilibili" && c.kind !== "video")) err("title", "title_required");
    if (eff.titleCount > lim.title.max) (lim.title.hard ? err : warn)("title", "title_too_long", { max: lim.title.max, n: round1(eff.titleCount), unit: lim.title.unit });
  }
  if (platform === "wxchannels") {
    const raw = (opts.shortTitle ?? eff.title).trim();
    if (charCount(raw) > 16) warn("title", "short_title_cut", { max: 16 });
    if (raw && charCount(raw) < 6) warn("title", "short_title_short", { min: 6 });
  }
  const max = bodyMax(platform, opts);
  if (eff.captionCount > max) (lim.body.hard ? err : warn)("body", "body_too_long", { max, n: eff.captionCount, unit: lim.body.unit });
  if (c.kind === "text" && !eff.caption.trim()) err("body", "body_required");
  if (lim.topicsAs === "caption" && lim.topics && eff.topics.length > lim.topics.max) (lim.topics.hard ? err : warn)("topics", "topics_too_many", { max: lim.topics.max, n: eff.topics.length });
  if (platform === "bilibili" && c.kind === "video") {
    if (!eff.tags.length) err("tags", "bili_tags_required");
    if (eff.tags.length > 10) err("tags", "topics_too_many", { max: 10, n: eff.tags.length });
    if (eff.tags.some((t) => charCount(t) > BILI_TAG_MAX)) err("tags", "bili_tag_long", { max: BILI_TAG_MAX });
    if (!(Number(opts.tid) > 0)) err("opts", "bili_tid_required");
    if (opts.copyright === "repost" && !String(opts.source || "").trim()) err("opts", "bili_source_required");
    if (opts.biliScheduleAt) {
      const base = ctx.at || ctx.now;
      const d = opts.biliScheduleAt - base;
      if (d < BILI_SCHEDULE_MIN_MS || d > BILI_SCHEDULE_MAX_MS) err("schedule", "bili_schedule_range");
    }
  }
  if (platform === "youtube") {
    const total = eff.tags.join(",").length;
    if (total > YT_TAGS_MAX_CHARS) err("tags", "yt_tags_long", { max: YT_TAGS_MAX_CHARS, n: total });
    if (opts.madeForKids === void 0) err("opts", "yt_kids_required");
    if (opts.visibility === "premiere" && opts.ytKind === "short") err("opts", "yt_premiere_short");
  }
  if (platform === "rednote" && (c.mentions || []).length > 10) warn("body", "mentions_many", { max: 10 });
  for (const f of [c.cover, c.coverStd, c.coverWide, c.thumbnail]) {
    if (f && !COVER_EXTS.includes(extOf(f))) {
      err("cover", "cover_format");
      break;
    }
  }
  if (opts.firstComment && charCount(opts.firstComment) > FIRST_COMMENT_MAX) err("firstComment", "first_comment_long", { max: FIRST_COMMENT_MAX });
  if (platform === "twitter" && opts.firstComment && xWeight(opts.firstComment) > max) err("firstComment", "first_comment_long", { max });
  if (ctx.at && ctx.at < ctx.now - 6e4) err("schedule", "schedule_past");
  return issues;
}
function round1(n) {
  return Math.round(n * 10) / 10;
}
function staggerTimes(start, platforms, gapMin) {
  const gap = Math.max(0, Math.min(24 * 60, Math.round(Number(gapMin) || 0))) * 6e4;
  const out = {};
  platforms.forEach((p, i) => {
    out[p] = start + i * gap;
  });
  return out;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/extractPub.ts
var HANDLE = /^@[\p{L}\p{N}._·-]{2,40}$/u;
function parseChannelSwitcher(page) {
  const lines = String(page.text || "").split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
  const out = [];
  for (let i = 1; i < lines.length; i += 1) {
    if (!HANDLE.test(lines[i])) continue;
    const name = lines[i - 1];
    if (!name || HANDLE.test(name) || name.length > 100) continue;
    if (!out.some((c) => c.handle === lines[i])) out.push({ name, handle: lines[i] });
    if (out.length >= 50) break;
  }
  return out;
}
function channelsPrompt(page) {
  return [
    "\u4E0B\u9762\u662F\u7528\u6237\u672C\u4EBA YouTube \u8D26\u53F7\u7684\u300C\u5207\u6362\u9891\u9053\u300D\u9875\u9762\u4E0A\u53EF\u89C1\u7684\u6587\u5B57\u3002",
    "\u8BF7\u5217\u51FA\u9875\u9762\u4E0A\u663E\u793A\u7684\u3001\u8FD9\u4E2A\u8D26\u53F7\u53EF\u4EE5\u5207\u6362\u5230\u7684\u9891\u9053\uFF08\u542B\u54C1\u724C\u9891\u9053\uFF09\u3002\u53EA\u6284\u9875\u9762\u4E0A\u539F\u6837\u51FA\u73B0\u7684\u9891\u9053\u540D\u4E0E @\u8D26\u53F7\uFF0C\u4E0D\u8981\u8865\u5145\u3001\u4E0D\u8981\u731C\u3002",
    '\u53EA\u8F93\u51FA JSON\uFF1A{"channels":[{"name":"\u9891\u9053\u540D","handle":"@\u8D26\u53F7\u6216\u7A7A"}]}',
    "",
    `\u9875\u9762\u5730\u5740\uFF1A${page.url}`,
    "\u9875\u9762\u6587\u5B57\uFF08\u539F\u6837\uFF09\uFF1A",
    "<<<",
    normalizeText(page.text).slice(0, 8e3),
    ">>>"
  ].join("\n");
}
function verifyChannels(raw, page) {
  const compact = compactText(page.text);
  const norm = normalizeText(page.text);
  const out = [];
  for (const it of Array.isArray(raw?.channels) ? raw.channels : []) {
    const name = String(it?.name || "").trim().slice(0, 100);
    if (!name || !appearsIn(compact, name) || out.some((c) => c.name === name)) continue;
    const handle = String(it?.handle || "").trim();
    out.push(HANDLE.test(handle) && norm.includes(handle) ? { name, handle } : { name });
    if (out.length >= 50) break;
  }
  return out;
}
function firstCommentPrompt(platformName, title, body) {
  return [
    `\u8BF7\u4E3A\u4E00\u6761\u521A\u5728 ${platformName} \u53D1\u51FA\u7684\u4F5C\u54C1\u8D77\u8349\u300C\u4F5C\u8005\u81EA\u5DF1\u7684\u7B2C\u4E00\u6761\u8BC4\u8BBA\u300D\uFF08\u7F6E\u9876\u8865\u5145 / \u5F15\u5BFC\u4E92\u52A8\uFF09\u3002`,
    "\u8981\u6C42\uFF1A",
    "- \u53EA\u6839\u636E\u4E0B\u9762\u4F5C\u8005\u81EA\u5DF1\u5199\u7684\u6807\u9898\u548C\u6B63\u6587\uFF1B\u4E0D\u8981\u7F16\u9020\u6570\u5B57\u3001\u4EF7\u683C\u3001\u65E5\u671F\u3001\u94FE\u63A5\u3001\u8054\u7CFB\u65B9\u5F0F\u6216\u4EFB\u4F55\u6B63\u6587\u91CC\u6CA1\u6709\u7684\u4E8B\u5B9E\uFF1B",
    "- \u8BED\u8A00\u4E0E\u6B63\u6587\u4E00\u81F4\uFF1B\u4E00\u4E24\u53E5\u8BDD\uFF0C\u81EA\u7136\u3001\u4E0D\u50CF\u5E7F\u544A\uFF1B\u4E0D\u52A0\u8BDD\u9898\u6807\u7B7E\uFF1B",
    "- \u53EA\u8F93\u51FA\u8BC4\u8BBA\u6B63\u6587\u672C\u8EAB\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    `\u6807\u9898\uFF1A${title || "\uFF08\u65E0\uFF09"}`,
    `\u6B63\u6587\uFF1A${body || "\uFF08\u65E0\uFF09"}`
  ].join("\n");
}
function tidyFirstComment(raw, source, platform) {
  const allowed = new Set(splitUrls(source).filter((p) => p.url).map((p) => p.text));
  let text = splitUrls(String(raw || "").replace(/^["“”']+|["“”']+$/g, "").trim()).map((p) => p.url && !allowed.has(p.text) ? "" : p.text).join("").replace(/[ \t]{2,}/g, " ").trim();
  if (platform === "twitter") {
    if (xWeight(text) > 280) text = xTruncate(text, 280);
  } else if (charCount(text) > 500) {
    text = truncateChars(text, 500);
  }
  return text;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/media.ts
var import_node_child_process3 = require("node:child_process");
var import_node_fs19 = require("node:fs");
var import_node_path21 = require("node:path");
var import_i18n20 = require("npm:@totalclaw/i18n");
var import_ffmpegPath2 = require("host:apps/desktop-shell/src/main/services/ffmpegPath.ts");
var COVER_ASPECTS = ["source", "4:3", "16:9"];
function aspectFilter(aspect) {
  if (aspect === "4:3") return "crop=min(iw\\,ih*4/3):min(ih\\,iw*3/4),scale=1440:1080";
  if (aspect === "16:9") return "crop=min(iw\\,ih*16/9):min(ih\\,iw*9/16),scale=1920:1080";
  return "scale=min(1920\\,iw):-2";
}
function frameArgs(input, out, aspect, atSec = 0) {
  const isVideo = mediaTypeOf(input) === "video";
  const seek = isVideo && atSec > 0 ? ["-ss", String(Math.min(600, Math.max(0, atSec)))] : [];
  return ["-v", "error", "-y", ...seek, "-i", input, "-frames:v", "1", "-vf", aspectFilter(aspect), "-q:v", "3", out];
}
function coverOutPath(dir, input, aspect, now) {
  const stem = (0, import_node_path21.basename)(input, (0, import_node_path21.extname)(input)).replace(/[^\w一-龥-]+/g, "_").slice(0, 40) || "cover";
  const tag = aspect === "source" ? "frame" : aspect.replace(":", "x");
  return (0, import_node_path21.join)(dir, `${stem}-${tag}-${now.toString(36)}.jpg`);
}
function run(bin, args, timeoutMs) {
  return new Promise((resolveRun) => {
    let stderr = "";
    let done = false;
    const child = (0, import_node_child_process3.spawn)(bin, args, { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
    const timer = setTimeout(() => {
      try {
        child.kill("SIGKILL");
      } catch {
      }
    }, timeoutMs);
    child.stderr?.setEncoding("utf8");
    child.stderr?.on("data", (d) => {
      stderr = (stderr + String(d)).slice(-2e3);
    });
    const finish = (code) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      resolveRun({ code, stderr });
    };
    child.on("error", (e) => {
      stderr = String(e?.message || e);
      finish(-1);
    });
    child.on("close", (code) => finish(code));
  });
}
async function makeCover(input, outDir, aspect, opts) {
  if (!(0, import_node_fs19.existsSync)(input) || !(0, import_node_fs19.statSync)(input).isFile()) throw new CreatorHubError("NOT_FOUND", (0, import_i18n20.t)("\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A{p0}", { p0: input }));
  const type = mediaTypeOf(input);
  if (type !== "video" && type !== "image") throw new CreatorHubError("BAD_FILE", (0, import_i18n20.t)("\u53EA\u80FD\u4ECE\u89C6\u9891\u6216\u56FE\u7247\u505A\u5C01\u9762"));
  const ffmpeg = (0, import_ffmpegPath2.resolveFfmpegBinary)(opts.resourcesDir, "ffmpeg");
  if (!ffmpeg) throw new CreatorHubError("NO_FFMPEG", (0, import_i18n20.t)("\u6CA1\u6709\u627E\u5230 ffmpeg\uFF0C\u65E0\u6CD5\u63D0\u53D6\u5C01\u9762\uFF1B\u53EF\u4EE5\u76F4\u63A5\u9009\u62E9\u4E00\u5F20\u5C01\u9762\u56FE\u7247"));
  const out = coverOutPath(outDir, input, aspect, opts.now);
  (0, import_node_fs19.mkdirSync)((0, import_node_path21.dirname)(out), { recursive: true });
  const r = await run(ffmpeg, frameArgs(input, out, aspect, opts.atSec || 0), 6e4);
  if (r.code !== 0 || !(0, import_node_fs19.existsSync)(out)) {
    throw new CreatorHubError("FFMPEG", (0, import_i18n20.t)("\u63D0\u53D6\u5C01\u9762\u5931\u8D25\uFF1A{p0}", { p0: r.stderr.trim().split("\n").pop() || String(r.code) }));
  }
  return out;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/store.ts
var import_node_crypto7 = require("node:crypto");
var import_node_path22 = require("node:path");
var import_i18n21 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/biliZones.ts
var BILI_STATEMENTS = [
  { value: -1, label: "\u5185\u5BB9\u65E0\u9700\u6807\u6CE8" },
  { value: 1, label: "\u542BAI\u751F\u6210\u5185\u5BB9" },
  { value: 2, label: "\u542B\u865A\u6784\u6F14\u7ECE\u5185\u5BB9" },
  { value: 3, label: "\u5185\u5BB9\u542B\u8425\u9500\u4FE1\u606F" },
  { value: 4, label: "\u4E2A\u4EBA\u89C2\u70B9\uFF0C\u4EC5\u4F9B\u53C2\u8003" },
  { value: -2, label: "\u5185\u5BB9\u4E3A\u8F6C\u8F7D" }
];

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/store.ts
var PUB_FILE = "creator-hub/publish.json";
var MAX_POSTS = 300;
var MAX_MEDIA2 = 35;
var DUP_WINDOW_MS = 24 * 36e5;
var PREPARING_STALE_MS = 15 * 6e4;
var MAX_HISTORY = 20;
var TARGET_STATES = ["draft", "scheduled", "ready", "preparing", "handback", "review", "published", "drafted", "failed", "cancelled"];
var DONE_STATES = ["published", "drafted", "failed", "cancelled"];
var ACTIVE_STATES = ["preparing", "handback", "review"];
var DUP_STATES = ["preparing", "handback", "review", "published"];
var NEXT = {
  draft: ["scheduled", "ready", "cancelled"],
  // 到点被拦下（内容重复）直接记未完成，不再准备
  scheduled: ["ready", "draft", "cancelled", "failed"],
  ready: ["scheduled", "draft", "cancelled", "failed"],
  preparing: ["handback", "failed", "ready", "scheduled", "review", "published"],
  handback: ["review", "drafted", "published", "failed", "cancelled", "ready"],
  review: ["published", "handback", "failed", "drafted"],
  published: [],
  drafted: ["ready", "scheduled"],
  failed: ["ready", "scheduled", "cancelled", "draft"],
  cancelled: ["ready", "scheduled", "draft"]
};
function stateLabel2(st) {
  switch (st) {
    case "draft":
      return (0, import_i18n21.t)("\u672C\u5730\u8349\u7A3F");
    case "scheduled":
      return (0, import_i18n21.t)("\u5DF2\u6392\u671F");
    case "ready":
      return (0, import_i18n21.t)("\u5F85\u51C6\u5907");
    case "preparing":
      return (0, import_i18n21.t)("\u51C6\u5907\u4E2D");
    case "handback":
      return (0, import_i18n21.t)("\u7B49\u4F60\u70B9\u53D1\u5E03");
    case "review":
      return (0, import_i18n21.t)("\u5F85\u6838\u5BF9");
    case "published":
      return (0, import_i18n21.t)("\u5DF2\u53D1\u5E03");
    case "drafted":
      return (0, import_i18n21.t)("\u5DF2\u5B58\u5E73\u53F0\u8349\u7A3F");
    case "failed":
      return (0, import_i18n21.t)("\u672A\u5B8C\u6210");
    default:
      return (0, import_i18n21.t)("\u5DF2\u53D6\u6D88");
  }
}
var PubError = class extends Error {
  constructor(code, message, detail) {
    super(message);
    this.code = code;
    this.detail = detail;
  }
};
var s = (v, max) => String(v ?? "").replace(/\u0000/g, "").slice(0, max);
var b = (v) => typeof v === "boolean" ? v : void 0;
var oneOf2 = (v, list) => list.includes(v) ? v : void 0;
function normalizeContent(raw, exists3 = () => true) {
  const r = raw && typeof raw === "object" ? raw : {};
  const kind = oneOf2(r.kind, PUB_KINDS) || "video";
  const media = [];
  for (const p of Array.isArray(r.media) ? r.media : []) {
    const f = s(p, 4096).trim();
    if (f && (0, import_node_path22.isAbsolute)(f) && !media.includes(f) && exists3(f)) media.push(f);
    if (media.length >= MAX_MEDIA2) break;
  }
  const cover = (v) => {
    const f = s(v, 4096).trim();
    return f && (0, import_node_path22.isAbsolute)(f) && COVER_EXTS.includes(extOf(f)) && exists3(f) ? f : void 0;
  };
  const c = {
    kind,
    title: s(r.title, 300).trim(),
    body: s(r.body, 7e4).replace(/\r\n/g, "\n").trim(),
    topics: normalizeTopics(r.topics, 30),
    mentions: normalizeMentions(r.mentions, 20),
    media: kind === "text" ? [] : media
  };
  for (const k of ["cover", "coverStd", "coverWide", "thumbnail"]) {
    const v = cover(r[k]);
    if (v) c[k] = v;
  }
  return c;
}
function normalizeOpts(platform, raw) {
  const r = raw && typeof raw === "object" ? raw : {};
  const o = {};
  if (typeof r.title === "string") o.title = s(r.title, 300);
  if (typeof r.body === "string") o.body = s(r.body, 7e4).replace(/\r\n/g, "\n");
  const vis = oneOf2(r.visibility, VISIBILITY[platform] || []);
  if (vis) o.visibility = vis;
  for (const k of ["allowSave", "allowComment", "allowDuet", "allowStitch", "allowDanmaku", "shareToFeed", "premium", "newPlaylist", "madeForKids", "paidPromotion", "allowEmbedding", "notifySubscribers"]) {
    const v = b(r[k]);
    if (v !== void 0) o[k] = v;
  }
  const texts = [["shortTitle", 60], ["location", 100], ["source", 500], ["groupUrl", 500], ["pageName", 100], ["channel", 100], ["playlist", 150], ["firstComment", 2e3]];
  for (const [k, max] of texts) if (typeof r[k] === "string" && String(r[k]).trim()) o[k] = s(r[k], max).trim();
  const tid = Math.round(Number(r.tid));
  if (Number.isFinite(tid) && tid > 0 && tid < 1e5) o.tid = tid;
  if (r.tags !== void 0) {
    const tags = normalizeTopics(r.tags, 30);
    if (tags.length) o.tags = tags;
  }
  const cr = oneOf2(r.copyright, ["original", "repost"]);
  if (cr) o.copyright = cr;
  const st = Number(r.statement);
  if (r.statement !== void 0 && BILI_STATEMENTS.some((x) => x.value === st)) o.statement = st;
  const at = Number(r.biliScheduleAt);
  if (Number.isFinite(at) && at > 0) o.biliScheduleAt = at;
  const ig = oneOf2(r.igKind, IG_KINDS);
  if (ig) o.igKind = ig;
  const fb = oneOf2(r.fbTarget, FB_TARGETS);
  if (fb) o.fbTarget = fb;
  const yt = oneOf2(r.ytKind, ["video", "short"]);
  if (yt) o.ytKind = yt;
  const rp = oneOf2(r.replyPermission, REPLY_PERMISSIONS);
  if (rp) o.replyPermission = rp;
  return o;
}
function contentHash(platform, c, opts) {
  const e = effective(platform, c, opts);
  const key = JSON.stringify([platform, c.kind, e.title.trim(), e.caption.replace(/\s+/g, " ").trim(), [...c.media].sort()]);
  return (0, import_node_crypto7.createHash)("sha1").update(key).digest("hex").slice(0, 16);
}
var PublishStore = class {
  constructor(d) {
    this.d = d;
  }
  file() {
    const f = this.d.read(PUB_FILE, {});
    const yt = f.yt && typeof f.yt === "object" ? f.yt : { channels: [] };
    return {
      posts: Array.isArray(f.posts) ? f.posts.filter((p) => p && typeof p.id === "string" && Array.isArray(p.targets)) : [],
      yt: { channels: Array.isArray(yt.channels) ? yt.channels : [], fetchedAt: yt.fetchedAt, current: yt.current }
    };
  }
  save(f) {
    if (f.posts.length > MAX_POSTS) {
      const finished = (p) => p.targets.every((t) => DONE_STATES.includes(t.state) || t.state === "draft");
      const order = [...f.posts].sort((a, b2) => Number(!!b2.archived) - Number(!!a.archived) || Number(finished(b2)) - Number(finished(a)) || a.updatedAt - b2.updatedAt);
      const drop = new Set(order.filter((p) => p.archived || finished(p)).slice(0, f.posts.length - MAX_POSTS).map((p) => p.id));
      f.posts = f.posts.filter((p) => !drop.has(p.id));
    }
    this.d.write(PUB_FILE, f);
  }
  find(f, id) {
    const p = f.posts.find((x) => x.id === String(id || ""));
    if (!p) throw new PubError("NOT_FOUND", (0, import_i18n21.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u53D1\u5E03"));
    return p;
  }
  target(p, platform) {
    const t = p.targets.find((x) => x.platform === platform);
    if (!t) throw new PubError("NOT_FOUND", (0, import_i18n21.t)("\u8FD9\u6761\u53D1\u5E03\u91CC\u6CA1\u6709\u8BE5\u5E73\u53F0"));
    return t;
  }
  setState(t, state, note) {
    const now = this.d.now();
    t.state = state;
    t.updatedAt = now;
    if (note !== void 0) t.note = note.slice(0, 500);
    if (state !== "scheduled") delete t.waitReason;
    t.history = [...t.history || [], { at: now, state, ...note ? { note: note.slice(0, 200) } : {} }].slice(-MAX_HISTORY);
  }
  list(archived = false) {
    this.recoverStale();
    return this.file().posts.filter((p) => !!p.archived === archived).sort((a, b2) => b2.updatedAt - a.updatedAt);
  }
  get(id) {
    return this.find(this.file(), id);
  }
  /** 按排期模式给每个平台定时间与状态 */
  schedule(targets, sched, now) {
    const ids3 = targets.map((t) => t.platform);
    if (sched.mode === "draft") {
      for (const t of targets) {
        this.setState(t, "draft");
        delete t.at;
      }
      return;
    }
    if (sched.mode === "now") {
      for (const t of targets) {
        this.setState(t, "ready");
        delete t.at;
      }
      return;
    }
    const at = Number(sched.at);
    if (!Number.isFinite(at) || at < now - 6e4) throw new PubError("BAD_TIME", (0, import_i18n21.t)("\u8BA1\u5212\u65F6\u95F4\u8981\u665A\u4E8E\u73B0\u5728"));
    if (at > now + 90 * 864e5) throw new PubError("BAD_TIME", (0, import_i18n21.t)("\u8BA1\u5212\u65F6\u95F4\u6700\u591A\u6392\u5230 90 \u5929\u540E"));
    const times = sched.mode === "stagger" ? staggerTimes(at, ids3, Number(sched.gapMin) || 0) : Object.fromEntries(ids3.map((id) => [id, at]));
    for (const t of targets) {
      this.setState(t, "scheduled");
      t.at = times[t.platform];
    }
  }
  /** 每个平台的核对结果（error 拦住不让排期 / 准备） */
  check(c, targets, action) {
    const now = this.d.now();
    return targets.map((t) => ({ platform: t.platform, issues: validate(t.platform, c, t.opts, { now, at: t.at, action }) }));
  }
  /** withTime=false：到点准备时不再核对「计划时间已过」（排期本来就是这个时刻） */
  assertValid(p, only, withTime = true) {
    const list = p.targets.filter((t) => !only || only.has(t.platform)).map((t) => ({ platform: t.platform, opts: t.opts, at: withTime ? t.at : void 0 }));
    const bad = this.check(p.content, list, p.action).filter((r) => r.issues.some((i) => i.level === "error"));
    if (bad.length) {
      throw new PubError("INVALID", (0, import_i18n21.t)("\u8FD8\u6709 {n} \u4E2A\u5E73\u53F0\u7684\u5185\u5BB9\u6CA1\u8FC7\u6838\u5BF9\uFF08{p0}\uFF09\uFF0C\u5148\u5728\u300C\u9884\u89C8\u6838\u5BF9\u300D\u91CC\u6539\u597D", { n: bad.length, p0: bad.map((r) => platformLabel(r.platform)).join("\u3001") }), bad);
    }
  }
  /** 新建 / 修改一条发布（草稿、立即、定时、错峰） */
  upsert(raw) {
    const now = this.d.now();
    const f = this.file();
    const content = normalizeContent(raw.content, this.d.exists);
    const action = raw.action === "draft" ? "draft" : "publish";
    const sched = {
      mode: oneOf2(raw.schedule?.mode, ["draft", "now", "at", "stagger"]) || "draft",
      at: Number(raw.schedule?.at) || void 0,
      gapMin: Number(raw.schedule?.gapMin) || 0
    };
    const seen = /* @__PURE__ */ new Set();
    const targets = [];
    for (const t of Array.isArray(raw.targets) ? raw.targets : []) {
      const platform = t?.platform;
      if (!isCreatorPlatformId(platform) || seen.has(platform)) continue;
      seen.add(platform);
      const opts = normalizeOpts(platform, t?.opts);
      targets.push({ platform, opts, state: "draft", route: routeFor(platform, content.kind, opts, action), updatedAt: now, history: [] });
    }
    if (!targets.length) throw new PubError("EMPTY", (0, import_i18n21.t)("\u5148\u52FE\u9009\u8981\u53D1\u5E03\u7684\u5E73\u53F0"));
    const hasText = content.title || content.body || content.media.length;
    if (!hasText) throw new PubError("EMPTY", (0, import_i18n21.t)("\u5185\u5BB9\u662F\u7A7A\u7684\uFF1A\u5148\u586B\u6807\u9898\u3001\u6B63\u6587\u6216\u9009\u62E9\u5A92\u4F53"));
    const rawSource = raw.source && typeof raw.source === "object" ? raw.source : {};
    const source = {};
    for (const k of ["item", "transcript", "url", "platform"]) if (typeof rawSource[k] === "string" && rawSource[k]) source[k] = s(rawSource[k], 500);
    let post;
    if (raw.id) {
      post = this.find(f, raw.id);
      const locked = post.targets.filter((t) => !["draft", "scheduled", "ready", "failed", "cancelled"].includes(t.state));
      if (locked.length) throw new PubError("LOCKED", (0, import_i18n21.t)("\u8FD9\u6761\u53D1\u5E03\u5DF2\u6709\u5E73\u53F0\u5728\u51C6\u5907\u6216\u5DF2\u53D1\u51FA\uFF0C\u4E0D\u80FD\u518D\u6539\u5185\u5BB9\uFF1B\u53EF\u4EE5\u300C\u590D\u5236\u4E3A\u65B0\u5185\u5BB9\u300D\u540E\u518D\u6539"));
      post.content = content;
      post.action = action;
      post.targets = targets;
      post.updatedAt = now;
      post.archived = false;
      if (Object.keys(source).length) post.source = source;
    } else {
      post = { id: `pub-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`, createdAt: now, updatedAt: now, content, action, targets, ...Object.keys(source).length ? { source } : {} };
      f.posts.unshift(post);
    }
    this.schedule(post.targets, sched, now);
    if (sched.mode !== "draft") this.assertValid(post);
    this.save(f);
    return post;
  }
  /** 复制为新的本地草稿（已发出的内容想改了再发一次） */
  duplicate(id) {
    const f = this.file();
    const src = this.find(f, id);
    const now = this.d.now();
    const post = {
      id: `pub-${now.toString(36)}-${Math.random().toString(36).slice(2, 7)}`,
      createdAt: now,
      updatedAt: now,
      content: JSON.parse(JSON.stringify(src.content)),
      action: src.action,
      targets: src.targets.map((t) => ({ platform: t.platform, opts: JSON.parse(JSON.stringify(t.opts)), state: "draft", route: t.route, updatedAt: now, history: [] })),
      ...src.source ? { source: { ...src.source } } : {}
    };
    f.posts.unshift(post);
    this.save(f);
    return post;
  }
  /** 草稿 / 失败 / 已取消的平台重新排期（N07 一键入队、N11 重新入队） */
  enqueue(id, sched, platforms) {
    const f = this.file();
    const post = this.find(f, id);
    const want = this.pick(post, platforms, ["draft", "failed", "cancelled", "drafted", "scheduled", "ready"]);
    if (!want.length) throw new PubError("EMPTY", (0, import_i18n21.t)("\u6CA1\u6709\u53EF\u4EE5\u6392\u671F\u7684\u5E73\u53F0\uFF08\u7B49\u4F60\u70B9\u53D1\u5E03\u3001\u5F85\u6838\u5BF9\u3001\u5DF2\u53D1\u51FA\u7684\u5E73\u53F0\u4E0D\u80FD\u91CD\u6392\uFF09"));
    this.schedule(want, sched.mode === "draft" ? { mode: "now" } : sched, this.d.now());
    post.archived = false;
    post.updatedAt = this.d.now();
    this.assertValid(post, new Set(want.map((t) => t.platform)));
    this.save(f);
    return post;
  }
  /** 立即发布（N11）：把这些平台改成「立即准备」 */
  publishNow(id, platforms) {
    return this.enqueue(id, { mode: "now" }, platforms);
  }
  /** 取消排期 / 放弃这次准备 */
  cancel(id, platforms) {
    const f = this.file();
    const post = this.find(f, id);
    const want = this.pick(post, platforms, ["draft", "scheduled", "ready", "handback", "failed"]);
    if (!want.length) throw new PubError("EMPTY", (0, import_i18n21.t)("\u6CA1\u6709\u53EF\u4EE5\u53D6\u6D88\u7684\u5E73\u53F0"));
    for (const t of want) {
      this.setState(t, "cancelled");
      delete t.at;
    }
    post.updatedAt = this.d.now();
    this.save(f);
    return post;
  }
  pick(post, platforms, states) {
    const only = Array.isArray(platforms) && platforms.length ? new Set(platforms.map(String)) : null;
    return post.targets.filter((t) => (!only || only.has(t.platform)) && states.includes(t.state));
  }
  /** 批量删除：还在准备 / 等你点发布 / 待核对的不删（结果没落定的记录要留着） */
  remove(ids3) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String));
    const f = this.file();
    let removed = 0;
    let kept = 0;
    f.posts = f.posts.filter((p) => {
      if (!want.has(p.id)) return true;
      if (p.targets.some((t) => ACTIVE_STATES.includes(t.state))) {
        kept += 1;
        return true;
      }
      removed += 1;
      return false;
    });
    this.save(f);
    return { removed, kept };
  }
  /** 按状态清理（软归档）：所有平台都处在所选状态的发布移到「已归档」，可恢复 */
  archiveByState(states) {
    const want = new Set((Array.isArray(states) ? states : []).filter((x) => DONE_STATES.includes(x) || x === "draft"));
    if (!want.size) throw new PubError("EMPTY", (0, import_i18n21.t)("\u5148\u9009\u8981\u6E05\u7406\u7684\u72B6\u6001"));
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      if (p.archived) continue;
      if (p.targets.every((t) => want.has(t.state))) {
        p.archived = true;
        p.updatedAt = this.d.now();
        n += 1;
      }
    }
    this.save(f);
    return n;
  }
  setArchived(ids3, archived) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String));
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      if (!want.has(p.id)) continue;
      if (archived && p.targets.some((t) => ACTIVE_STATES.includes(t.state))) continue;
      p.archived = archived;
      p.updatedAt = this.d.now();
      n += 1;
    }
    this.save(f);
    return n;
  }
  /** 清空已归档 */
  purgeArchived() {
    const f = this.file();
    const before = f.posts.length;
    f.posts = f.posts.filter((p) => !p.archived);
    this.save(f);
    return before - f.posts.length;
  }
  /** 准备了太久没回音的（界面关了 / 崩了）：标失败，不自动重来 */
  recoverStale() {
    const f = this.file();
    const now = this.d.now();
    let n = 0;
    for (const p of f.posts) {
      for (const t of p.targets) {
        if (t.state === "preparing" && now - (t.preparedAt || t.updatedAt) > PREPARING_STALE_MS) {
          this.setState(t, "failed", (0, import_i18n21.t)("\u51C6\u5907\u8FC7\u7A0B\u4E2D\u65AD\uFF08\u5E94\u7528\u88AB\u5173\u95ED\u6216\u754C\u9762\u5237\u65B0\uFF09\uFF0C\u6CA1\u6709\u63D0\u4EA4\u4EFB\u4F55\u5185\u5BB9\uFF1B\u53EF\u4EE5\u91CD\u65B0\u51C6\u5907"));
          n += 1;
        }
      }
    }
    if (n) this.save(f);
    return n;
  }
  /** 到点的排期（按时间先后） */
  due() {
    this.recoverStale();
    const now = this.d.now();
    const out = [];
    for (const p of this.file().posts) {
      if (p.archived) continue;
      for (const t of p.targets) if (t.state === "scheduled" && t.at && t.at <= now) out.push({ id: p.id, platform: t.platform, at: t.at, title: p.content.title || p.content.body.slice(0, 30) });
    }
    return out.sort((a, b2) => a.at - b2.at);
  }
  /** 同一平台、同一份内容最近准备过 / 发过（别的发布记录里；excludeId = 本条自己） */
  dupFor(content, platform, opts, excludeId) {
    const hash = contentHash(platform, content, opts);
    const now = this.d.now();
    for (const p of this.file().posts) {
      if (p.id === excludeId) continue;
      for (const x of p.targets) {
        if (x.platform !== platform || !DUP_STATES.includes(x.state) || x.hash !== hash) continue;
        const at = x.preparedAt || x.updatedAt;
        if (now - at <= DUP_WINDOW_MS) return { id: p.id, title: p.content.title || p.content.body.slice(0, 30), platform: x.platform, state: x.state, at };
      }
    }
    return null;
  }
  /**
   * 发布页被占（N15）：同一平台上另一条发布正在准备 / 等你点发布 —— 它的发布页（同一个标签 / 同一个外部 Chrome 窗口）还开着，
   * 这时再准备会把你填到一半的页面换掉。'review'（你已经点了发布）不算占用。
   */
  busyFor(id, platform) {
    for (const p of this.file().posts) {
      if (p.id === id || p.archived) continue;
      const t = p.targets.find((x) => x.platform === platform && (x.state === "preparing" || x.state === "handback"));
      if (t) return { id: p.id, title: p.content.title || p.content.body.slice(0, 30), state: t.state, route: t.route };
    }
    return null;
  }
  /**
   * 开始准备一个平台（立即 / 到点）。先防重：最近准备过 / 发过同样内容就不动，交给你确认（force）。
   * 风控冷却的判断在调用方（core.gate）先做。
   */
  claim(id, platform, force = false) {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    if (!["scheduled", "ready", "handback", "failed", "drafted"].includes(t.state)) {
      throw new PubError("BAD_STATE", (0, import_i18n21.t)("\u8FD9\u4E2A\u5E73\u53F0\u73B0\u5728\u4E0D\u80FD\u51C6\u5907\uFF08{p0}\uFF09", { p0: stateLabel2(t.state) }));
    }
    this.assertValid(post, /* @__PURE__ */ new Set([t.platform]), false);
    if (!force) {
      const dup = this.dupFor(post.content, t.platform, t.opts, post.id);
      if (dup) return { ok: false, duplicate: dup };
    }
    t.route = routeFor(t.platform, post.content.kind, t.opts, post.action);
    t.hash = contentHash(t.platform, post.content, t.opts);
    t.preparedAt = this.d.now();
    delete t.diag;
    this.setState(t, "preparing", force ? (0, import_i18n21.t)("\u4F60\u786E\u8BA4\u4E86\u8981\u518D\u51C6\u5907\u4E00\u6B21") : void 0);
    post.updatedAt = this.d.now();
    this.save(f);
    return { ok: true, post, target: t };
  }
  /** 状态推进（准备结果、你点了发布、核对结果…） */
  mark(id, platform, state, extra = {}) {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    const next = oneOf2(state, TARGET_STATES);
    if (!next || next === "preparing") throw new PubError("BAD_STATE", (0, import_i18n21.t)("\u72B6\u6001\u4E0D\u5BF9"));
    if (next !== t.state && !NEXT[t.state].includes(next)) {
      throw new PubError("BAD_STATE", (0, import_i18n21.t)("{p0} \u73B0\u5728\u662F\u300C{p1}\u300D\uFF0C\u4E0D\u80FD\u76F4\u63A5\u6539\u6210\u300C{p2}\u300D", { p0: platformLabel(t.platform), p1: stateLabel2(t.state), p2: stateLabel2(next) }));
    }
    const note = extra.note === void 0 ? void 0 : s(extra.note, 500);
    if (next !== t.state || note !== void 0) this.setState(t, next, note);
    if (typeof extra.runId === "string" && extra.runId) t.runId = s(extra.runId, 80);
    if (next === "scheduled" && typeof extra.waitReason === "string") t.waitReason = s(extra.waitReason, 300);
    post.updatedAt = this.d.now();
    this.save(f);
    return post;
  }
  /** 到点了但现在不能准备（风控冷却）：留在排期里，写明原因 */
  setWait(id, platform, reason) {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    if (t.state !== "scheduled") return;
    t.waitReason = reason.slice(0, 300);
    t.updatedAt = this.d.now();
    this.save(f);
  }
  /** 宿主发布任务（国内四平台）的平台结果同步回来：已发布 / 待核对 / 失败 */
  syncRun(runId, rows) {
    const id = String(runId || "");
    if (!id) return 0;
    const list = (Array.isArray(rows) ? rows : []).slice(0, 20);
    const f = this.file();
    let n = 0;
    for (const p of f.posts) {
      for (const t of p.targets) {
        if (t.runId !== id) continue;
        const row = list.find((r) => r && r.id === t.platform);
        if (!row) continue;
        const map = { published: "published", unconfirmed: "review", failed: "failed" };
        const next = map[String(row.state)];
        if (!next || next === t.state || !["preparing", "handback", "review"].includes(t.state)) continue;
        if (next === "failed" && t.state === "review") continue;
        if (!NEXT[t.state].includes(next)) continue;
        this.setState(t, next, typeof row.error === "string" ? s(row.error, 300) : void 0);
        p.updatedAt = this.d.now();
        n += 1;
      }
    }
    if (n) this.save(f);
    return n;
  }
  setDiag(id, platform, diag) {
    const f = this.file();
    const post = this.find(f, id);
    const t = this.target(post, platform);
    t.diag = diag;
    t.updatedAt = this.d.now();
    this.save(f);
    return post;
  }
  setMirror(id, mirrorId) {
    const f = this.file();
    const post = f.posts.find((p) => p.id === id);
    if (!post) return;
    post.mirrorId = mirrorId;
    this.save(f);
  }
  setYtChannels(channels) {
    const f = this.file();
    f.yt = { channels: channels.slice(0, 50), fetchedAt: this.d.now(), current: channels.some((c) => c.name === f.yt.current) ? f.yt.current : channels[0]?.name };
    this.save(f);
    return f.yt;
  }
  setYtCurrent(name) {
    const f = this.file();
    const n = String(name || "");
    if (!f.yt.channels.some((c) => c.name === n)) throw new PubError("NOT_FOUND", (0, import_i18n21.t)("\u9891\u9053\u5217\u8868\u91CC\u6CA1\u6709\u8FD9\u4E2A\u9891\u9053\uFF0C\u5148\u8BFB\u53D6\u4E00\u6B21\u9891\u9053\u5217\u8868"));
    f.yt.current = n;
    this.save(f);
    return f.yt;
  }
  /** 概览 / 菜单角标用的小摘要 */
  summary() {
    const groups = /* @__PURE__ */ new Map();
    let running = 0;
    let review = 0;
    for (const p of this.file().posts) {
      if (p.archived) continue;
      for (const t of p.targets) {
        if (t.state === "preparing") running += 1;
        if (t.state === "handback" || t.state === "review") review += 1;
        if (t.state === "scheduled" && t.at) {
          const key = `${p.id}:${t.at}`;
          const g = groups.get(key) || { id: key, title: p.content.title || p.content.body.slice(0, 30), at: t.at, platforms: [] };
          g.platforms.push(t.platform);
          groups.set(key, g);
        }
      }
    }
    return { scheduled: [...groups.values()].sort((a, b2) => a.at - b2.at).slice(0, 12), running, review };
  }
};

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/publish/index.ts
var DIAG_DIR = "creator-hub/publish/diag";
var COVER_DIR = "creator-hub/publish/covers";
function cleanPage(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  return {
    url: String(p.url || "").slice(0, 2e3),
    title: String(p.title || "").slice(0, 300),
    text: String(p.text || "").slice(0, 6e4),
    links: (Array.isArray(p.links) ? p.links : []).filter((l) => Array.isArray(l) && l.length >= 2).slice(0, 200).map(([t, h]) => [String(t || "").slice(0, 200), String(h || "").slice(0, 2e3)])
  };
}
var MIRROR_STATE = {
  draft: "prepared",
  scheduled: "prepared",
  ready: "prepared",
  preparing: "prepared",
  handback: "handback",
  review: "handback",
  published: "submitted",
  drafted: "prepared",
  failed: "failed",
  cancelled: "failed"
};
function wrap(fn) {
  try {
    return fn();
  } catch (e) {
    if (e instanceof PubError) throw new CreatorHubError(e.code, e.message);
    throw e;
  }
}
var platformOf2 = (v) => {
  if (!isCreatorPlatformId(v)) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n22.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(v) }));
  return v;
};
function resourcesDir() {
  try {
    return import_electron2.app.isPackaged ? process.resourcesPath : null;
  } catch {
    return null;
  }
}
function mediaInfo(path) {
  let bytes = 0;
  let exists3 = false;
  try {
    const st = (0, import_node_fs20.statSync)(path);
    exists3 = st.isFile();
    bytes = st.size;
  } catch {
  }
  return { path, exists: exists3, type: mediaTypeOf(path), bytes, url: exists3 ? (0, import_mediaProtocol.buildLocalMediaUrl)(path) : "" };
}
function register4(core, h, env) {
  const store = new PublishStore({
    read: (rel, fallback) => core.io.read(rel, fallback),
    write: (rel, value) => core.io.write(rel, value),
    now: () => core.now(),
    exists: (p) => {
      try {
        return (0, import_node_fs20.statSync)(p).isFile();
      } catch {
        return false;
      }
    }
  });
  const recorder = core;
  const mirror = (post, platform) => {
    if (typeof recorder.recordPublish !== "function" || typeof recorder.updatePublish !== "function") return;
    if (!post.targets.some((t) => !["draft", "scheduled", "ready"].includes(t.state))) return;
    try {
      let id = post.mirrorId;
      if (!id) {
        const rec = recorder.recordPublish({ title: post.content.title || post.content.body.slice(0, 60), caption: post.content.body, mediaPath: post.content.media[0] || "", platforms: post.targets.map((t) => ({ id: t.platform })) });
        id = rec.id;
        store.setMirror(post.id, id);
        post.mirrorId = id;
      }
      for (const t of post.targets) {
        if (platform && t.platform !== platform) continue;
        recorder.updatePublish(id, t.platform, MIRROR_STATE[t.state], t.note || "");
      }
    } catch {
    }
  };
  env.bootPart("publish", () => store.summary());
  h("pub.list", (p) => {
    const posts = store.list(!!p.archived);
    const f = store.file();
    return { posts, archivedCount: f.posts.filter((x) => x.archived).length, yt: f.yt, now: core.now() };
  });
  h("pub.get", (p) => wrap(() => store.get(p.id)));
  h("pub.save", (p) => wrap(() => {
    const post = store.upsert(p);
    core.audit("pub.save", `${post.content.title || post.content.body.slice(0, 40)} \u2192 ${post.targets.map((t) => `${t.platform}:${t.state}`).join(",")}`);
    return post;
  }));
  h("pub.duplicate", (p) => wrap(() => store.duplicate(p.id)));
  h("pub.enqueue", (p) => wrap(() => {
    const post = store.enqueue(p.id, { mode: p.schedule?.mode === "stagger" ? "stagger" : "at", at: Number(p.schedule?.at), gapMin: Number(p.schedule?.gapMin) || 0 }, p.platforms);
    core.audit("pub.enqueue", `${post.id} \u2192 ${post.targets.filter((t) => t.state === "scheduled").map((t) => t.platform).join(",")}`);
    return post;
  }));
  h("pub.now", (p) => wrap(() => store.publishNow(p.id, p.platforms)));
  h("pub.cancel", (p) => wrap(() => {
    const post = store.cancel(p.id, p.platforms);
    core.audit("pub.cancel", `${post.id}${Array.isArray(p.platforms) ? ` \xB7 ${p.platforms.join(",")}` : ""}`);
    for (const t of post.targets) if (t.state === "cancelled") mirror(post, t.platform);
    return post;
  }));
  h("pub.remove", (p) => wrap(() => {
    const r = store.remove(p.ids);
    if (r.removed) core.audit("pub.remove", String(r.removed));
    return r;
  }));
  h("pub.archive", (p) => wrap(() => {
    const n = Array.isArray(p.ids) ? store.setArchived(p.ids, true) : store.archiveByState(p.states);
    core.audit("pub.archive", String(n));
    return { count: n };
  }));
  h("pub.unarchive", (p) => wrap(() => ({ count: store.setArchived(p.ids, false) })));
  h("pub.purge", () => {
    const n = store.purgeArchived();
    core.audit("pub.purge", String(n));
    return { count: n };
  });
  h("pub.dupCheck", (p) => {
    const content = normalizeContent(p.content);
    const out = [];
    for (const t of Array.isArray(p.targets) ? p.targets.slice(0, 11) : []) {
      if (!isCreatorPlatformId(t?.platform)) continue;
      out.push({ platform: t.platform, dup: store.dupFor(content, t.platform, normalizeOpts(t.platform, t.opts), typeof p.id === "string" ? p.id : void 0) });
    }
    return out;
  });
  h("pub.due", () => store.due());
  h("pub.claim", (p) => wrap(() => {
    const platform = platformOf2(p.platform);
    try {
      core.gate(platform, "manual");
    } catch (e) {
      const reason = e?.message || String(e);
      store.setWait(p.id, platform, reason);
      return { ok: false, wait: reason };
    }
    const busy2 = p.ignoreBusy === true ? null : store.busyFor(p.id, platform);
    if (busy2) {
      const reason = (0, import_i18n22.t)("{p0} \u7684\u53D1\u5E03\u9875\u6B63\u88AB\u300C{p1}\u300D\u5360\u7740\uFF08{p2}\uFF09\uFF1A\u5148\u5728\u90A3\u4E00\u9875\u70B9\u5B8C\u53D1\u5E03\u6216\u5173\u6389\uFF0C\u518D\u51C6\u5907\u8FD9\u4E00\u6761", { p0: platformLabel(platform), p1: busy2.title, p2: stateLabel2(busy2.state) });
      if (p.trigger === "schedule") store.setWait(p.id, platform, reason);
      return { ok: false, busy: { ...busy2, reason } };
    }
    const r = store.claim(p.id, platform, p.force === true);
    if (!r.ok) {
      if (p.trigger === "schedule") {
        const post = store.mark(p.id, platform, "failed", { note: (0, import_i18n22.t)("24 \u5C0F\u65F6\u5185\u5DF2\u51C6\u5907\u8FC7 / \u53D1\u8FC7\u540C\u6837\u7684\u5185\u5BB9\uFF08\u300C{p0}\u300D\uFF09\uFF0C\u5DF2\u62E6\u4E0B\u6CA1\u6709\u518D\u51C6\u5907\uFF1B\u786E\u8BA4\u8981\u518D\u53D1\u8BF7\u5728\u8BB0\u5F55\u91CC\u70B9\u300C\u51C6\u5907\u53D1\u5E03\u300D", { p0: r.duplicate.title }) });
        mirror(post, platform);
        core.notify("task_failed", (0, import_i18n22.t)("{p0} \u5B9A\u65F6\u53D1\u5E03\u88AB\u62E6\u4E0B\uFF1A\u5185\u5BB9\u91CD\u590D", { p0: platformLabel(platform) }), (0, import_i18n22.t)("\u300C{p0}\u300D24 \u5C0F\u65F6\u5185\u5DF2\u51C6\u5907\u8FC7\u540C\u6837\u5185\u5BB9\uFF0C\u6CA1\u6709\u518D\u51C6\u5907", { p0: r.duplicate.title }), `${p.id}:${platform}`);
      }
      return r;
    }
    core.audit("pub.claim", `${r.post.id} \xB7 ${platform}${p.force ? " \xB7 force" : ""}${p.trigger === "schedule" ? " \xB7 schedule" : ""}`, platform);
    mirror(r.post, platform);
    return r;
  }));
  h("pub.mark", (p) => wrap(() => {
    const platform = platformOf2(p.platform);
    if (!TARGET_STATES.includes(p.state)) throw new CreatorHubError("BAD_STATE", (0, import_i18n22.t)("\u72B6\u6001\u4E0D\u5BF9"));
    const post = store.mark(p.id, platform, p.state, { note: p.note, runId: p.runId, waitReason: p.waitReason });
    core.audit("pub.mark", `${post.id} \xB7 ${platform} \u2192 ${p.state}${p.note ? ` \xB7 ${String(p.note).slice(0, 80)}` : ""}`, platform);
    mirror(post, platform);
    const title = post.content.title || post.content.body.slice(0, 30);
    if (p.notify === "ready" && p.state === "handback") {
      core.notify(
        "publish_ready",
        (0, import_i18n22.t)("{p0} \u5DF2\u51C6\u5907\u597D\uFF0C\u7B49\u4F60\u70B9\u53D1\u5E03", { p0: platformLabel(platform) }),
        (0, import_i18n22.t)("\u300C{p0}\u300D\u7684\u53D1\u5E03\u9875\u5DF2\u6253\u5F00\u5E76\u586B\u597D\u80FD\u81EA\u52A8\u586B\u7684\u90E8\u5206\uFF1B\u8BF7\u5230\u5DE5\u4F5C\u53F0\u300C\u53D1\u5E03\u300D\u9010\u9879\u6838\u5BF9\u540E\uFF0C\u7531\u4F60\u5728\u5E73\u53F0\u4E0A\u70B9\u53D1\u5E03", { p0: title }),
        `${post.id}:${platform}`
      );
    } else if (p.notify === "failed" && p.state === "failed") {
      core.notify("task_failed", (0, import_i18n22.t)("{p0} \u5B9A\u65F6\u53D1\u5E03\u6CA1\u51C6\u5907\u597D", { p0: platformLabel(platform) }), `${title}\uFF1A${String(p.note || "").slice(0, 120)}`, `${post.id}:${platform}`);
    }
    return post;
  }));
  h("pub.syncRun", (p) => {
    const n = store.syncRun(p.runId, p.platforms);
    if (n) {
      for (const post of store.list(false)) for (const t of post.targets) if (t.runId === p.runId) mirror(post, t.platform);
    }
    return { count: n };
  });
  h("pub.diagPath", (p) => {
    const platform = platformOf2(p.platform);
    core.gate(platform, "manual");
    const safe = String(p.id || "x").replace(/[^\w-]+/g, "").slice(0, 40) || "x";
    const file = env.dataPath(`${DIAG_DIR}/${safe}-${platform}-${core.now()}.png`);
    (0, import_node_fs20.mkdirSync)((0, import_node_path23.dirname)(file), { recursive: true });
    return { path: file };
  });
  h("pub.diag", (p) => wrap(() => {
    const platform = platformOf2(p.platform);
    const page = cleanPage(p.page);
    const root = (0, import_node_path23.resolve)(env.dataPath(DIAG_DIR));
    const shotRaw = typeof p.shot === "string" && p.shot ? (0, import_node_path23.resolve)(p.shot) : "";
    const shot = shotRaw && shotRaw.startsWith(root + import_node_path23.sep) && (0, import_node_fs20.existsSync)(shotRaw) ? shotRaw : void 0;
    let reason = String(p.reason || "").slice(0, 500);
    const risk = page.text || page.url ? detectRisk(page) : "";
    const join22 = (head) => `${head}${reason ? ` \xB7 ${reason}` : ""}`;
    if (risk) {
      reason = join22(core.trip(platform, risk));
    } else {
      if (page.text) core.readOk(platform);
      if (page.url && detectLogin(page).status === "logged_out") reason = join22((0, import_i18n22.t)("\u53D1\u5E03\u9875\u663E\u793A\u672A\u767B\u5F55\uFF1A\u8BF7\u5148\u5728\u6253\u5F00\u7684\u9875\u9762\u91CC\u767B\u5F55\u4F60\u7684\u8D26\u53F7"));
    }
    const diag = { at: core.now(), url: page.url, title: page.title, text: page.text.slice(0, 4e3), ...shot ? { shot } : {}, reason };
    const post = store.setDiag(p.id, platform, diag);
    core.audit("pub.diag", `${post.id} \xB7 ${platform} \xB7 ${reason.slice(0, 80)}`, platform);
    return { diag, risk: !!risk, shotUrl: shot ? (0, import_mediaProtocol.buildLocalMediaUrl)(shot) : "" };
  }));
  h("pub.pickMedia", async (p) => {
    const kind = p.kind === "images" ? "images" : p.kind === "cover" ? "cover" : "video";
    const filters = kind === "cover" ? [{ name: (0, import_i18n22.t)("\u5C01\u9762\u56FE\u7247"), extensions: COVER_EXTS }] : kind === "images" ? [{ name: (0, import_i18n22.t)("\u56FE\u7247\uFF08Instagram \u8F6E\u64AD\u53EF\u6DF7\u5165\u89C6\u9891\uFF09"), extensions: [...IMAGE_EXTS, ...VIDEO_EXTS] }] : [{ name: (0, import_i18n22.t)("\u89C6\u9891 / GIF"), extensions: [...VIDEO_EXTS, "gif"] }];
    const title = kind === "cover" ? (0, import_i18n22.t)("\u9009\u62E9\u5C01\u9762") : kind === "images" ? (0, import_i18n22.t)("\u9009\u62E9\u56FE\u7247") : (0, import_i18n22.t)("\u9009\u62E9\u8981\u53D1\u5E03\u7684\u89C6\u9891");
    const files = await env.pickFiles({ title, filters, multi: kind === "images" });
    return files.slice(0, 35).map(mediaInfo);
  });
  h("pub.mediaInfo", (p) => (Array.isArray(p.paths) ? p.paths : []).slice(0, 40).map(String).filter((x) => (0, import_node_path23.isAbsolute)(x)).map(mediaInfo));
  h("pub.cover", async (p) => {
    const input = String(p.input || "");
    if (!(0, import_node_path23.isAbsolute)(input)) throw new CreatorHubError("BAD_FILE", (0, import_i18n22.t)("\u6587\u4EF6\u8DEF\u5F84\u4E0D\u5BF9"));
    const aspect = COVER_ASPECTS.includes(p.aspect) ? p.aspect : "source";
    const at = Math.max(0, Math.min(600, Number(p.atSec) || 0));
    const out = await makeCover(input, env.dataPath(COVER_DIR), aspect, { resourcesDir: resourcesDir(), atSec: at, now: core.now() });
    return mediaInfo(out);
  });
  h("pub.source", (p) => {
    const trId = typeof p.transcript === "string" ? p.transcript.slice(0, 300) : "";
    if (trId) {
      const getTr = env.use("transcripts.get");
      const tr = getTr?.(trId);
      if (!tr) throw new CreatorHubError("NOT_FOUND", (0, import_i18n22.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u6587\u6848\u63D0\u53D6\u7ED3\u679C"));
      const text = String(tr.polished || (tr.raw?.segments || []).map((x) => x?.text || "").join("\n") || tr.textInput || "").trim().slice(0, 2e4);
      const get = env.use("library.get");
      const item = tr.itemId && get ? get(tr.itemId) : void 0;
      const others = !!item && (item.source === "collect" || item.source === "monitor");
      return { kind: "video", media: [], title: String(tr.title || "").slice(0, 200), body: text, cover: "", source: { transcript: tr.id }, notice: others ? (0, import_i18n22.t)("\u8FD9\u6BB5\u6587\u5B57\u63D0\u53D6\u81EA\u522B\u4EBA\u7684\u4F5C\u54C1\uFF0C\u53EA\u4F5C\u53C2\u8003\uFF1A\u8BF7\u6539\u5199\u6210\u4F60\u81EA\u5DF1\u7684\u5185\u5BB9\u518D\u53D1") : "" };
    }
    const itemId = typeof p.item === "string" ? p.item.slice(0, 300) : "";
    if (itemId) {
      const get = env.use("library.get");
      if (!get) throw new CreatorHubError("NOT_READY", (0, import_i18n22.t)("\u6C47\u603B\u9884\u89C8\u5E93\u8FD8\u6CA1\u5C31\u7EEA\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5"));
      const item = get(itemId);
      if (!item) throw new CreatorHubError("NOT_FOUND", (0, import_i18n22.t)("\u6C47\u603B\u5E93\u91CC\u627E\u4E0D\u5230\u8FD9\u6761\u7D20\u6750"));
      if (item.source === "collect" || item.source === "monitor") {
        throw new CreatorHubError("NOT_OWN", (0, import_i18n22.t)("\u8FD9\u6761\u6765\u81EA\u5173\u952E\u8BCD\u91C7\u96C6 / \u4E3B\u9875\u76D1\u63A7\uFF0C\u662F\u522B\u4EBA\u7684\u4F5C\u54C1\uFF0C\u4E0D\u80FD\u8F6C\u53D1\uFF1B\u53EA\u80FD\u8F6C\u53D1\u4F60\u672C\u4EBA\u7684\u4F5C\u54C1"));
      }
      const files = (item.kind === "images" ? item.images || [] : [item.localPath || ""]).filter((f) => f && (0, import_node_path23.isAbsolute)(f) && (0, import_node_fs20.existsSync)(f));
      if (item.kind !== "text" && !files.length) throw new CreatorHubError("NO_FILE", (0, import_i18n22.t)("\u8FD9\u6761\u4F5C\u54C1\u8FD8\u6CA1\u4FDD\u5B58\u5230\u672C\u673A\uFF1A\u5148\u5728\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u6216\u300C\u94FE\u63A5\u4E0B\u8F7D\u300D\u91CC\u4FDD\u5B58\uFF0C\u518D\u8F6C\u53D1"));
      const cover = item.cover && (0, import_node_path23.isAbsolute)(item.cover) && (0, import_node_fs20.existsSync)(item.cover) && COVER_EXTS.includes(extOf(item.cover)) ? item.cover : "";
      return {
        kind: item.kind,
        media: files.map(mediaInfo),
        title: item.title || "",
        cover,
        source: { item: item.id, ...item.url ? { url: item.url } : {}, ...item.platform ? { platform: item.platform } : {} }
      };
    }
    const media = (Array.isArray(p.media) ? p.media : String(p.media || "").split("\n")).map((x) => String(x || "").trim()).filter((x) => x && (0, import_node_path23.isAbsolute)(x)).slice(0, 35);
    const infos = media.map(mediaInfo).filter((m) => m.exists);
    const onlyImages = infos.length > 0 && infos.every((m) => m.type === "image" || m.type === "gif") && infos.length > 1;
    return { kind: onlyImages ? "images" : "video", media: infos, title: "", cover: "", source: {} };
  });
  h("pub.firstComment", async (p) => {
    const platform = platformOf2(p.platform);
    if (!FIRST_COMMENT_PLATFORMS.includes(platform)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n22.t)("{p0} \u4E0D\u9700\u8981\u9996\u8BC4", { p0: platformLabel(platform) }));
    const content = normalizeContent(p.content);
    const e = effective(platform, content, normalizeOpts(platform, p.opts));
    const source = `${e.title}
${e.caption}`;
    if (!source.trim()) throw new CreatorHubError("EMPTY", (0, import_i18n22.t)("\u5148\u5199\u6807\u9898\u6216\u6B63\u6587\uFF0CAI \u624D\u77E5\u9053\u8FD9\u6761\u8BB2\u4EC0\u4E48"));
    const raw = await core.llmText("publish", firstCommentPrompt(platformLabel(platform), e.title, e.caption), 6e4);
    const text = tidyFirstComment(raw, source, platform);
    if (!text) throw new CreatorHubError("LLM_FORMAT", (0, import_i18n22.t)("\u6A21\u578B\u6CA1\u7ED9\u51FA\u53EF\u7528\u7684\u9996\u8BC4\uFF0C\u8BF7\u518D\u8BD5\u4E00\u6B21\u6216\u81EA\u5DF1\u5199"));
    return { text };
  });
  h("pub.yt.begin", () => {
    const def = core.def("youtube");
    core.gate("youtube", "manual");
    return { url: pageUrl(def, "channels"), browser: def.browser };
  });
  h("pub.yt.ingest", async (p) => {
    const page = cleanPage(p.page);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError("RISK", core.trip("youtube", risk));
    if (detectLogin(page).status === "logged_out") throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n22.t)("YouTube \u8FD8\u6CA1\u767B\u5F55\uFF1A\u8BF7\u5728\u6253\u5F00\u7684 Chrome \u91CC\u767B\u5F55\u4F60\u7684\u8D26\u53F7\u540E\u518D\u8BFB"));
    let channels = parseChannelSwitcher(page);
    if (!channels.length && page.text.trim().length > 20) {
      try {
        channels = verifyChannels(await core.llmJson("publish", channelsPrompt(page), 6e4), page);
      } catch {
        channels = [];
      }
    }
    core.readOk("youtube");
    if (!channels.length) throw new CreatorHubError("EMPTY", (0, import_i18n22.t)("\u9875\u9762\u4E0A\u6CA1\u8BA4\u51FA\u9891\u9053\uFF1A\u8BF7\u786E\u8BA4\u6253\u5F00\u7684\u662F\u300C\u5207\u6362\u9891\u9053\u300D\u9875\u5E76\u5DF2\u767B\u5F55"));
    const yt = store.setYtChannels(channels);
    core.audit("pub.yt.channels", String(channels.length), "youtube");
    return yt;
  });
  h("pub.yt.current", (p) => wrap(() => store.setYtCurrent(p.name)));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/index.ts
var import_node_fs23 = require("node:fs");
var import_node_path24 = require("node:path");
var import_i18n27 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/danmaku.ts
var import_node_fs21 = require("node:fs");
var import_i18n23 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/delta.ts
var ANCHOR = 6;
var LEAD = 3;
function lineKey(line) {
  return line.normalize("NFKC").toLowerCase().replace(/\s+/g, "");
}
var ScreenDelta = class {
  seenLines = /* @__PURE__ */ new Set();
  seenLinks = /* @__PURE__ */ new Set();
  screens = 0;
  feed(page) {
    this.screens += 1;
    const lines = String(page.text || "").split(/\r?\n+/).map((l) => l.trim()).filter(Boolean);
    const out = [];
    let blocks = 0;
    let keep = this.screens === 1;
    let tail = [];
    for (const l of lines) {
      const k = lineKey(l);
      if (k.length >= ANCHOR) {
        const fresh = !this.seenLines.has(k);
        if (fresh) {
          this.seenLines.add(k);
          blocks += 1;
          if (!keep) out.push(...tail.slice(-LEAD));
        }
        keep = fresh;
        tail = [];
        if (keep) out.push(l);
        continue;
      }
      if (keep) out.push(l);
      else tail.push(l);
    }
    const links = [];
    for (const [t, h] of page.links || []) {
      if (!h || this.seenLinks.has(h)) continue;
      this.seenLinks.add(h);
      links.push([t, h]);
    }
    return { page: { url: page.url, title: page.title, text: out.join("\n"), links }, blocks };
  }
};
function chunkText(text, limit) {
  const lines = String(text || "").split("\n");
  const out = [];
  let cur = "";
  for (const l of lines) {
    if (cur && cur.length + l.length + 1 > limit) {
      out.push(cur);
      cur = "";
    }
    cur = cur ? `${cur}
${l}` : l.slice(0, limit);
  }
  if (cur.trim()) out.push(cur);
  return out;
}
function mergePages(pages) {
  const first = pages[0] || { url: "", title: "", text: "", links: [] };
  const seen = /* @__PURE__ */ new Set();
  const links = [];
  for (const p of pages) for (const [t, h] of p.links || []) {
    if (!h || seen.has(h)) continue;
    seen.add(h);
    links.push([t, h]);
  }
  return { url: first.url, title: first.title, text: pages.map((p) => p.text).filter(Boolean).join("\n"), links };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/parse.ts
var MIN = 6e4;
var HOUR = 36e5;
var DAY3 = 864e5;
var MONTHS = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  sept: 8,
  oct: 9,
  nov: 10,
  dec: 11
};
function dayOf(year, month, day, now) {
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  const n = new Date(now);
  let y = year ?? n.getFullYear();
  let t = new Date(y, month, day, 12).getTime();
  if (year === null && t > now + DAY3) {
    y -= 1;
    t = new Date(y, month, day, 12).getTime();
  }
  return Number.isFinite(t) ? t : null;
}
var REL_ZH = /(\d+)\s*(秒|分钟|分|小时|天|日|周|星期|个月|月|年)\s*前/;
var REL_EN = /(\d+)\s*(s|sec|secs|seconds?|m|min|mins|minutes?|h|hr|hrs|hours?|d|days?|w|wk|wks|weeks?|mo|mos|months?|y|yr|yrs|years?)(?:\s+ago)?\b/i;
function parseLooseDate(raw, now) {
  const s2 = String(raw ?? "").normalize("NFKC").trim().toLowerCase();
  if (!s2) return null;
  if (/刚刚|just now|^now$/.test(s2)) return now;
  if (/今天|today/.test(s2)) return now;
  if (/前天/.test(s2)) return now - 2 * DAY3;
  if (/昨天|yesterday/.test(s2)) return now - DAY3;
  let m = REL_ZH.exec(s2);
  if (m) {
    const n = Number(m[1]);
    const u = m[2];
    const ms = u === "\u79D2" ? 1e3 : u === "\u5206\u949F" || u === "\u5206" ? MIN : u === "\u5C0F\u65F6" ? HOUR : u === "\u5929" || u === "\u65E5" ? DAY3 : u === "\u5468" || u === "\u661F\u671F" ? 7 * DAY3 : u === "\u4E2A\u6708" || u === "\u6708" ? 30 * DAY3 : 365 * DAY3;
    return now - n * ms;
  }
  m = /(\d{4})\s*[-/.年]\s*(\d{1,2})\s*[-/.月]\s*(\d{1,2})/.exec(s2);
  if (m) return dayOf(Number(m[1]), Number(m[2]) - 1, Number(m[3]), now);
  m = /(?<![\d:])(\d{1,2})\s*[-/月]\s*(\d{1,2})\s*日?(?![\d:])/.exec(s2);
  if (m) return dayOf(null, Number(m[1]) - 1, Number(m[2]), now);
  m = /\b([a-z]{3,5})\.?\s+(\d{1,2})(?:st|nd|rd|th)?(?:,?\s+(\d{4}))?\b/.exec(s2);
  if (m && MONTHS[m[1]] !== void 0) return dayOf(m[3] ? Number(m[3]) : null, MONTHS[m[1]], Number(m[2]), now);
  m = /\b(\d{1,2})\s+([a-z]{3,5})\.?(?:\s+(\d{4}))?\b/.exec(s2);
  if (m && MONTHS[m[2]] !== void 0) return dayOf(m[3] ? Number(m[3]) : null, MONTHS[m[2]], Number(m[1]), now);
  m = REL_EN.exec(s2);
  if (m) {
    const n = Number(m[1]);
    const u = m[2].toLowerCase();
    const ms = /^s/.test(u) ? 1e3 : /^(m|min|mins|minutes?)$/.test(u) ? MIN : /^h/.test(u) ? HOUR : /^d/.test(u) ? DAY3 : /^w/.test(u) ? 7 * DAY3 : /^mo/.test(u) ? 30 * DAY3 : 365 * DAY3;
    return now - n * ms;
  }
  return null;
}
function parseVideoTime(raw) {
  const s2 = String(raw ?? "").normalize("NFKC").trim();
  const m = /^(?:(\d{1,2}):)?(\d{1,3}):(\d{2})(?:\.\d+)?$/.exec(s2);
  if (!m) return null;
  const h = m[1] ? Number(m[1]) : 0;
  const mi = Number(m[2]);
  const sec = Number(m[3]);
  if (sec >= 60 || m[1] && mi >= 60) return null;
  return h * 3600 + mi * 60 + sec;
}
function fmtVideoTime(sec) {
  if (sec === null || sec === void 0 || !Number.isFinite(sec) || sec < 0) return "";
  const h = Math.floor(sec / 3600);
  const m = Math.floor(sec % 3600 / 60);
  const s2 = Math.floor(sec % 60);
  const p = (n) => String(n).padStart(2, "0");
  return h ? `${h}:${p(m)}:${p(s2)}` : `${p(m)}:${p(s2)}`;
}
function extractUrls2(text) {
  const out = [];
  const re = /https?:\/\/[^\s"'<>，。！？、；：（）【】《》“”‘’　]+/gi;
  let m;
  while (m = re.exec(String(text || ""))) {
    const u = m[0].replace(/[),.;:!?\]}>]+$/, "");
    if (!out.includes(u)) out.push(u);
  }
  return out;
}
var SHORT_HOSTS2 = ["v.douyin.com", "xhslink.com", "b23.tv", "vm.tiktok.com", "vt.tiktok.com", "t.co", "youtu.be", "fb.watch", "v.kuaishou.com", "instagr.am"];
function isShortLink2(raw) {
  try {
    const h = new URL(raw).hostname.toLowerCase();
    return SHORT_HOSTS2.some((d) => h === d || h.endsWith(`.${d}`));
  } catch {
    return false;
  }
}
var TRACKING = /^(utm_[a-z]+|spm_id_from|share_[a-z_]+|from_spmid|vd_source|is_from_webapp|sender_device|timestamp|unique_k|bbid|ts|mid_?from|igsh|igshid|si|feature|ref_src|ref_url|s|t|_r|xsec_source)$/i;
function cleanShareUrl(raw) {
  try {
    const u = new URL(String(raw || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    u.hash = "";
    for (const k of [...u.searchParams.keys()]) if (TRACKING.test(k) && k !== "xsec_token") u.searchParams.delete(k);
    return u.toString();
  } catch {
    return "";
  }
}
function platformOfUrl(defs, raw) {
  let host = "";
  try {
    host = new URL(raw).hostname.toLowerCase();
  } catch {
    return "";
  }
  if (host === "127.0.0.1" || host === "localhost") return "";
  const hit = defs.find((d) => d.domains.some((x) => host === x || host.endsWith(`.${x}`)));
  return hit ? hit.id : "";
}
function classifyTarget(platform, raw) {
  let u;
  try {
    u = new URL(raw);
  } catch {
    return { kind: "work" };
  }
  const path = u.pathname;
  const origin = u.origin;
  switch (platform) {
    case "douyin":
      return /^\/(video|note)\//.test(path) ? { kind: "work" } : { kind: "profile" };
    case "xiaohongshu":
    case "rednote":
      return /^\/(explore|discovery\/item)\//.test(path) ? { kind: "work" } : { kind: "profile" };
    case "kuaishou":
      return /^\/(short-video|photo)\//.test(path) ? { kind: "work" } : { kind: "profile" };
    case "tiktok": {
      const m = /^\/(@[^/]+)\/(video|photo)\//.exec(path);
      return m ? { kind: "work", profile: `${origin}/${m[1]}` } : { kind: "profile" };
    }
    case "bilibili":
      return /^\/(video|bangumi|read)\//.test(path) ? { kind: "work" } : { kind: "profile" };
    case "instagram":
      return /^\/(p|reel|reels|tv|stories)\//.test(path) ? { kind: "work" } : { kind: "profile" };
    case "twitter": {
      const m = /^\/([A-Za-z0-9_]{1,15})\/status\//.exec(path);
      return m ? { kind: "work", profile: `${origin}/${m[1]}` } : { kind: "profile" };
    }
    case "facebook":
      return /\/(posts|videos|photos|reel|reels)\/[^/]+/.test(path) || /^\/(watch|story\.php|permalink\.php|photo)\b/.test(path) ? { kind: "work" } : { kind: "profile" };
    case "youtube":
      return /^\/(watch|shorts|live)\b/.test(path) || u.hostname === "youtu.be" ? { kind: "work" } : { kind: "profile" };
    default:
      return { kind: "profile" };
  }
}
function handleToProfile(def, raw) {
  const m = /^@([A-Za-z0-9_.-]{1,60})$/.exec(String(raw || "").trim());
  if (!m) return "";
  let origin = "";
  try {
    origin = new URL(def.urls.search).origin;
  } catch {
    return "";
  }
  const h = m[1];
  switch (def.id) {
    case "tiktok":
      return `${origin}/@${h}`;
    case "youtube":
      return `${origin}/@${h}`;
    case "instagram":
      return `${origin}/${h}/`;
    case "twitter":
      return /^[A-Za-z0-9_]{1,15}$/.test(h) ? `${origin}/${h}` : "";
    default:
      return "";
  }
}
function detectKind(platform, url, around) {
  let path = "";
  try {
    path = url ? new URL(url).pathname : "";
  } catch {
    path = "";
  }
  if (path) {
    if (/\/(note|photo|photos)\b/.test(path)) return "images";
    if (/\/(video|videos|reel|reels|shorts|watch|short-video|tv)\b/.test(path)) return platform === "xiaohongshu" || platform === "rednote" ? "unknown" : "video";
  }
  const a = String(around || "");
  if (/图文|图集|多图|carousel|photo mode|album/i.test(a)) return "images";
  if (/(?<![\d:])\d{1,2}:\d{2}(?::\d{2})?(?![\d:])/.test(a)) return "video";
  return "unknown";
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/extractItems.ts
var BATCH_TEXT_LIMIT = 12e3;
var LINK_LIMIT = 150;
var MAX_ITEMS_PER_CALL = 40;
var MAX_DANMAKU_PER_CALL = 80;
function promptBlock(page) {
  const text = normalizeText(page.text).slice(0, BATCH_TEXT_LIMIT);
  const links = (page.links || []).filter(([t, h]) => /^https?:/i.test(h) && String(t || "").trim()).slice(0, LINK_LIMIT).map(([t, h], i) => `${i + 1}. ${normalizeText(t).slice(0, 80)} | ${h}`).join("\n");
  return `\u9875\u9762\u5730\u5740\uFF1A${page.url}

\u9875\u9762\u6587\u5B57\uFF08\u539F\u6837\uFF09\uFF1A
<<<
${text}
>>>

\u9875\u9762\u94FE\u63A5\u6E05\u5355\uFF08\u6587\u5B57 | \u5730\u5740\uFF09\uFF1A
${links || "\uFF08\u65E0\uFF09"}`;
}
function feedPrompt(platformName, what, page) {
  return [
    `\u4E0B\u9762\u662F${platformName}${what}\u4E0A\u6B63\u5E38\u53EF\u89C1\u7684\u4E00\u6BB5\u6587\u5B57\uFF08\u5F80\u4E0B\u7FFB\u9875\u65B0\u52A0\u8F7D\u7684\u90E8\u5206\uFF09\u3002\u8BF7\u628A\u5176\u4E2D\u7684\u5185\u5BB9\u6761\u76EE\uFF08\u89C6\u9891 / \u7B14\u8BB0 / \u5E16\u5B50\uFF09\u5217\u51FA\u6765\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u6807\u9898\u7167\u6284\u539F\u6587\uFF0C\u4E0D\u8981\u7F16\u9020\u3001\u4E0D\u8981\u4F30\u7B97\u3001\u4E0D\u8981\u6362\u7B97\u5355\u4F4D\uFF1B\u9875\u9762\u4E0A\u6CA1\u6709\u7684\u5B57\u6BB5\u7559\u7A7A\u5B57\u7B26\u4E32\u3002",
    '\u8F93\u51FA JSON\uFF1A{"items":[{"title":"\u6807\u9898\u6216\u63CF\u8FF0\u5F00\u5934\uFF08\u539F\u6587\uFF09","author":"\u4F5C\u8005\u6635\u79F0\u539F\u6587","authorId":"\u4F5C\u8005 ID / @\u7528\u6237\u540D\u539F\u6587\uFF08\u9875\u9762\u4E0A\u770B\u5F97\u5230\u624D\u586B\uFF09","likes":"\u70B9\u8D5E\u6570\u539F\u6587","comments":"\u8BC4\u8BBA\u6570\u539F\u6587","plays":"\u64AD\u653E / \u89C2\u770B\u6570\u539F\u6587","publishedAt":"\u53D1\u5E03\u65F6\u95F4\u539F\u6587","url":"\u6761\u76EE\u94FE\u63A5\uFF0C\u53EA\u80FD\u4ECE\u94FE\u63A5\u6E05\u5355\u91CC\u539F\u6837\u9009\uFF0C\u6CA1\u6709\u5C31\u7A7A"}]}',
    `\u6700\u591A ${MAX_ITEMS_PER_CALL} \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002`,
    "",
    promptBlock(page)
  ].join("\n");
}
function danmakuPrompt(platformName, page) {
  return [
    `\u4E0B\u9762\u662F\u4E00\u4F4D\u521B\u4F5C\u8005\u5728${platformName}\u521B\u4F5C\u4E2D\u5FC3\u300C\u5F39\u5E55\u7BA1\u7406\u300D\u9875\u9762\u4E0A\u80FD\u770B\u5230\u7684\u6587\u5B57\uFF0C\u5F39\u5E55\u90FD\u662F\u53D1\u5728\u300C\u4ED6\u81EA\u5DF1\u4F5C\u54C1\u300D\u4E0A\u7684\u3002\u8BF7\u628A\u5F39\u5E55\u5217\u51FA\u6765\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u5F39\u5E55\u5185\u5BB9\u9010\u5B57\u7167\u6284\u539F\u6587\uFF08\u4E0D\u8981\u6539\u5199\u3001\u4E0D\u8981\u7FFB\u8BD1\u3001\u4E0D\u8981\u5408\u5E76\uFF09\uFF1B\u4E0D\u8981\u8F93\u51FA\u53D1\u9001\u8005\u7684\u6635\u79F0\u3001\u5934\u50CF\u6216\u7528\u6237 ID\u3002",
    '\u8F93\u51FA JSON\uFF1A{"items":[{"text":"\u5F39\u5E55\u539F\u6587","videoTime":"\u5F39\u5E55\u5728\u89C6\u9891\u91CC\u7684\u65F6\u95F4\u70B9\u539F\u6587\uFF0C\u5982 01:23","sentAt":"\u53D1\u9001\u65F6\u95F4\u539F\u6587","likes":"\u70B9\u8D5E\u6570\u539F\u6587","videoTitle":"\u6240\u5C5E\u89C6\u9891\u6807\u9898\u539F\u6587\uFF0C\u770B\u4E0D\u51FA\u5C31\u7A7A"}]}',
    `\u6700\u591A ${MAX_DANMAKU_PER_CALL} \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002`,
    "",
    promptBlock(page)
  ].join("\n");
}
function stripHash2(href) {
  try {
    const u = new URL(String(href || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    u.hash = "";
    return u.toString();
  } catch {
    return "";
  }
}
function verifiedAuthorId(raw, normalized, hrefs) {
  const v = tidyText(String(raw || "")).replace(/^(id|uid)[:：]\s*/i, "").slice(0, 80);
  if (!/^@?[\w.\-]{2,80}$/.test(v)) return "";
  const bare = v.replace(/^@/, "");
  const lower = normalized.toLowerCase();
  if (lower.includes(v.toLowerCase()) || lower.includes(bare.toLowerCase())) return v;
  const inLink = hrefs.some((h) => {
    try {
      return decodeURIComponent(h).toLowerCase().includes(bare.toLowerCase());
    } catch {
      return h.toLowerCase().includes(bare.toLowerCase());
    }
  });
  return inLink ? v : "";
}
function verifyFeedItems(platform, rawItems, delta, full) {
  const forms = pageForms(delta);
  const fullLinks = pageForms(full).links;
  const hrefs = [...(full.links || []).map(([, h]) => h)];
  const list = Array.isArray(rawItems) ? rawItems.slice(0, MAX_ITEMS_PER_CALL) : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const title = tidyText(String(row.title || "")).slice(0, 200);
    if (!title || !appearsIn(forms.compact, title)) {
      dropped += 1;
      continue;
    }
    const k0 = stripHash2(String(row.url || ""));
    const url = k0 && fullLinks.has(k0) ? k0 : "";
    const titleKey = `t:${compactText(title).slice(0, 60)}`;
    const key = url ? `u:${url}` : titleKey;
    if (seen.has(key) || seen.has(titleKey)) continue;
    seen.add(key);
    seen.add(titleKey);
    const around = rowWindow(forms.normalized, title);
    const nums = {};
    const raw = {};
    const unverified = [];
    for (const f of ["likes", "comments", "plays"]) {
      const v = tidyText(String(row[f] ?? "")).slice(0, 30);
      if (!v) continue;
      if (numberToken(v) && around && numberAppearsIn(around, v)) {
        nums[f] = parseCount(v);
        raw[f] = v;
      } else {
        nums[f] = null;
        unverified.push(f);
      }
    }
    const author = tidyText(String(row.author || "")).slice(0, 80);
    const authorId = verifiedAuthorId(row.authorId, forms.normalized, hrefs);
    const publishedAt = tidyText(String(row.publishedAt || "")).slice(0, 40);
    if (row.authorId && !authorId) unverified.push("authorId");
    const kind = detectKind(platform, url, around);
    out.push({
      id: stableId(platform, key),
      key,
      platform,
      title,
      ...author && appearsIn(forms.compact, author) ? { author } : {},
      ...authorId ? { authorId } : {},
      ...url ? { url } : {},
      ...nums,
      raw,
      ...publishedAt && appearsIn(forms.compact, publishedAt) ? { publishedAt } : {},
      kind,
      unverified
    });
  }
  return { items: out, dropped };
}
function verifyDanmaku(platform, rawItems, page) {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, MAX_DANMAKU_PER_CALL) : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const text = tidyText(String(row.text || "")).slice(0, 300);
    if (!text || !appearsIn(forms.compact, text)) {
      dropped += 1;
      continue;
    }
    const vt = tidyText(String(row.videoTime || "")).slice(0, 12);
    const around = rowWindow(forms.normalized, text);
    const sec = vt && around.includes(normalizeText(vt)) ? parseVideoTime(vt) : null;
    const likesRaw = tidyText(String(row.likes ?? "")).slice(0, 20);
    const likes = likesRaw && numberToken(likesRaw) && around && numberAppearsIn(around, likesRaw) ? parseCount(likesRaw) : void 0;
    const videoTitle = tidyText(String(row.videoTitle || "")).slice(0, 200);
    const sentAt = tidyText(String(row.sentAt || "")).slice(0, 40);
    const vtitle = videoTitle && appearsIn(forms.compact, videoTitle) ? videoTitle : "";
    const id = stableId(platform, compactText(vtitle).slice(0, 40), String(sec ?? ""), compactText(text));
    if (seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      platform,
      text,
      videoSec: sec,
      ...sec !== null ? { videoTime: vt } : {},
      ...sentAt && appearsIn(forms.compact, sentAt) ? { sentAt } : {},
      ...likes !== void 0 ? { likes } : {},
      ...vtitle ? { videoTitle: vtitle } : {}
    });
  }
  return { items: out, dropped };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/searchUrls.ts
var DAY4 = 864e5;
var PERIOD_DAYS = { day: 1, week: 7, halfyear: 180 };
var L = { sort: "none", period: "local", video: "local", images: "local", minLikes: "local" };
var FILTER_CAPS = {
  douyin: { sort: "url", period: "url", video: "local", images: "local", minLikes: "local" },
  xiaohongshu: { ...L },
  rednote: { ...L },
  kuaishou: { ...L, images: "none" },
  tiktok: { ...L, video: "url" },
  bilibili: { sort: "url", period: "url", video: "url", images: "none", minLikes: "local", likesSortAlt: "plays" },
  instagram: { ...L, hashtag: true },
  twitter: { sort: "url", period: "url", video: "url", images: "url", minLikes: "url", likesSortAlt: "top", operators: true },
  facebook: { ...L, video: "url", images: "url" },
  youtube: { sort: "url", period: "url", video: "url", images: "none", minLikes: "local", likesSortAlt: "views", halfyearAlt: true, duration: true }
};
function filterCaps(platform) {
  return FILTER_CAPS[platform] || null;
}
function kindSupported2(platform, kind) {
  const c = filterCaps(platform);
  if (!c) return false;
  if (kind === "any") return true;
  return (kind === "video" ? c.video : c.images) !== "none";
}
function hashtagOf(keyword) {
  return String(keyword || "").normalize("NFKC").replace(/^[#＃]+/, "").replace(/[\s#＃.,，。!！?？:：;；'"“”‘’()（）[\]【】/\\|@&*+=~`^%$<>{}-]+/g, "").slice(0, 80);
}
function ymd(ts5) {
  const d = new Date(ts5);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()}-${p(d.getUTCMonth() + 1)}-${p(d.getUTCDate())}`;
}
function xQuery(keyword, o, now) {
  const q = String(keyword || "").trim();
  const parts = [q];
  if (o.period !== "any" && !/\bsince:/i.test(q)) parts.push(`since:${ymd(now - PERIOD_DAYS[o.period] * DAY4)}`);
  if (o.kind !== "any" && !/\bfilter:(videos|images|media|native_video)\b/i.test(q)) parts.push(o.kind === "video" ? "filter:videos" : "filter:images");
  if (o.minLikes > 0 && !/\bmin_faves:/i.test(q)) parts.push(`min_faves:${Math.floor(o.minLikes)}`);
  return parts.join(" ");
}
function varint(n) {
  const out = [];
  let v = Math.max(0, Math.floor(n));
  do {
    let b2 = v & 127;
    v = Math.floor(v / 128);
    if (v > 0) b2 |= 128;
    out.push(b2);
  } while (v > 0);
  return out;
}
function b64(bytes) {
  const A = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  let s2 = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const [a, b2 = 0, c = 0] = [bytes[i], bytes[i + 1], bytes[i + 2]];
    const n = a << 16 | b2 << 8 | c;
    s2 += A[n >> 18 & 63] + A[n >> 12 & 63] + (i + 1 < bytes.length ? A[n >> 6 & 63] : "=") + (i + 2 < bytes.length ? A[n & 63] : "=");
  }
  return s2;
}
function youtubeSp(o) {
  const sort = o.sort === "latest" ? 2 : o.sort === "likes" ? 3 : 0;
  const filter = [];
  const upload = o.period === "day" ? 2 : o.period === "week" ? 3 : o.period === "halfyear" ? 5 : 0;
  if (upload) filter.push(8, ...varint(upload));
  if (o.kind === "video") filter.push(16, ...varint(1));
  const dur = o.ytDuration === "short" ? 1 : o.ytDuration === "long" ? 2 : o.ytDuration === "medium" ? 3 : 0;
  if (dur) filter.push(24, ...varint(dur));
  const bytes = [];
  if (sort) bytes.push(8, ...varint(sort));
  if (filter.length) bytes.push(18, ...varint(filter.length), ...filter);
  return bytes.length ? b64(bytes) : "";
}
function withPath(u, from, to) {
  if (from.test(u.pathname)) u.pathname = u.pathname.replace(from, to);
}
function buildSearchUrl(def, keyword, o, now) {
  const caps = filterCaps(def.id);
  const kw = String(keyword || "").trim();
  if (!caps || !def.urls.search || !kw) return "";
  if (!kindSupported2(def.id, o.kind)) return "";
  if (def.id === "instagram") {
    const tag = hashtagOf(kw);
    return tag ? def.urls.search.replace("{q}", encodeURIComponent(tag)) : "";
  }
  const raw = searchUrl(def, def.id === "twitter" ? xQuery(kw, o, now) : kw);
  if (!raw) return "";
  let u;
  try {
    u = new URL(raw);
  } catch {
    return raw;
  }
  const sp = u.searchParams;
  switch (def.id) {
    case "douyin":
      if (o.sort !== "default") sp.set("sort_type", o.sort === "likes" ? "1" : "2");
      if (o.period !== "any") sp.set("publish_time", String(PERIOD_DAYS[o.period]));
      break;
    case "bilibili":
      if (o.kind === "video") withPath(u, /\/all\/?$/, "/video");
      if (o.sort !== "default") sp.set("order", o.sort === "latest" ? "pubdate" : "click");
      if (o.period !== "any") {
        const end = Math.floor(now / 1e3);
        sp.set("pubtime_begin_s", String(end - PERIOD_DAYS[o.period] * 86400));
        sp.set("pubtime_end_s", String(end));
      }
      break;
    case "twitter":
      if (o.sort === "latest") sp.set("f", "live");
      else if (o.sort === "likes") sp.set("f", "top");
      else sp.delete("f");
      break;
    case "youtube": {
      const v = youtubeSp(o);
      if (v) sp.set("sp", v);
      break;
    }
    case "facebook":
      if (o.kind === "video") withPath(u, /\/search\/posts\/?$/, "/search/videos");
      else if (o.kind === "images") withPath(u, /\/search\/posts\/?$/, "/search/photos");
      break;
    case "tiktok":
      if (o.kind === "video") withPath(u, /\/search\/?$/, "/search/video");
      break;
    default:
      break;
  }
  return u.toString();
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/filters.ts
var DAY5 = 864e5;
function splitWords(raw, max = 20) {
  const list = Array.isArray(raw) ? raw.map(String) : String(raw ?? "").split(/[,，、;；\n]+/);
  const out = [];
  for (const w of list) {
    const t = w.trim().slice(0, 40);
    if (t && !out.includes(t)) out.push(t);
    if (out.length >= max) break;
  }
  return out;
}
function haystack(it) {
  return `${it.title} ${it.author || ""}`.toLowerCase();
}
function collectPasses(it, o, caps, now) {
  if (o.minLikes > 0) {
    if (typeof it.likes === "number") {
      if (it.likes < o.minLikes) return "likes";
    } else if (caps.minLikes !== "url") {
      return "likes";
    }
  }
  if (o.kind !== "any") {
    const how = o.kind === "video" ? caps.video : caps.images;
    if (it.kind !== "unknown") {
      if (it.kind !== o.kind) return "kind";
    } else if (how !== "url") {
      return "kind";
    }
  }
  if (o.period !== "any") {
    const ts5 = it.publishedAt ? parseLooseDate(it.publishedAt, now) : null;
    const since = now - PERIOD_DAYS[o.period] * DAY5;
    if (ts5 !== null) {
      if (ts5 < since - DAY5 / 2) return "date";
    } else if (caps.period !== "url") {
      return "date";
    }
  }
  return null;
}
function monitorPasses(it, f, now) {
  if (f.minLikes && f.minLikes > 0 && !(typeof it.likes === "number" && it.likes >= f.minLikes)) return "likes";
  if (f.minComments && f.minComments > 0 && !(typeof it.comments === "number" && it.comments >= f.minComments)) return "comments";
  if (f.days && f.days > 0) {
    const ts5 = it.publishedAt ? parseLooseDate(it.publishedAt, now) : null;
    if (ts5 === null || ts5 < now - f.days * DAY5 - DAY5 / 2) return "date";
  }
  if (f.media && f.media !== "any" && it.kind !== f.media) return "kind";
  const hay = haystack(it);
  if (f.include?.length && !f.include.some((w) => hay.includes(w.toLowerCase()))) return "include";
  if (f.exclude?.length && f.exclude.some((w) => hay.includes(w.toLowerCase()))) return "exclude";
  return null;
}
function normalizeMonitorFilters(raw) {
  const f = raw && typeof raw === "object" ? raw : {};
  const int = (v, max) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? Math.min(max, n) : void 0;
  };
  const media = ["video", "images"].includes(String(f.media)) ? f.media : void 0;
  const out = {};
  const minLikes = int(f.minLikes, 1e9);
  const minComments = int(f.minComments, 1e9);
  const days = int(f.days, 3650);
  const include = splitWords(f.include);
  const exclude = splitWords(f.exclude);
  const perRunCap = int(f.perRunCap, 1e3);
  if (minLikes) out.minLikes = minLikes;
  if (minComments) out.minComments = minComments;
  if (days) out.days = days;
  if (include.length) out.include = include;
  if (exclude.length) out.exclude = exclude;
  if (media) out.media = media;
  if (perRunCap) out.perRunCap = perRunCap;
  return out;
}
var DANMAKU_DEFAULTS = { perRunCap: 300, totalCap: 3e3 };
function normalizeDanmakuFilters(raw) {
  const f = raw && typeof raw === "object" ? raw : {};
  const int = (v, max) => {
    const n = Math.floor(Number(v));
    return Number.isFinite(n) && n > 0 ? Math.min(max, n) : void 0;
  };
  const out = {
    perRunCap: int(f.perRunCap, 1e3) || DANMAKU_DEFAULTS.perRunCap,
    totalCap: int(f.totalCap, 2e4) || DANMAKU_DEFAULTS.totalCap
  };
  const fromSec = int(f.fromSec, 86400);
  const toSec = int(f.toSec, 86400);
  if (fromSec) out.fromSec = fromSec;
  if (toSec && (!fromSec || toSec > fromSec)) out.toSec = toSec;
  const include = splitWords(f.include);
  const exclude = splitWords(f.exclude);
  if (include.length) out.include = include;
  if (exclude.length) out.exclude = exclude;
  const minLen = int(f.minLen, 300);
  const maxLen = int(f.maxLen, 300);
  if (minLen) out.minLen = minLen;
  if (maxLen && (!minLen || maxLen >= minLen)) out.maxLen = maxLen;
  const minLikes = int(f.minLikes, 1e9);
  if (minLikes) out.minLikes = minLikes;
  return out;
}
function danmakuPasses(d, f) {
  if (f.fromSec || f.toSec) {
    if (d.videoSec === null) return "time";
    if (f.fromSec && d.videoSec < f.fromSec) return "time";
    if (f.toSec && d.videoSec > f.toSec) return "time";
  }
  const len = [...d.text].length;
  if (f.minLen && len < f.minLen || f.maxLen && len > f.maxLen) return "length";
  if (f.minLikes && !(typeof d.likes === "number" && d.likes >= f.minLikes)) return "likes";
  const hay = d.text.toLowerCase();
  if (f.include?.length && !f.include.some((w) => hay.includes(w.toLowerCase()))) return "include";
  if (f.exclude?.length && f.exclude.some((w) => hay.includes(w.toLowerCase()))) return "exclude";
  return null;
}
function sortDanmaku(list) {
  return [...list].sort((a, b2) => {
    const ta = a.videoTitle || "";
    const tb = b2.videoTitle || "";
    if (ta !== tb) return ta < tb ? -1 : 1;
    if (a.videoSec === null && b2.videoSec !== null) return 1;
    if (b2.videoSec === null && a.videoSec !== null) return -1;
    if (a.videoSec !== null && b2.videoSec !== null && a.videoSec !== b2.videoSec) return a.videoSec - b2.videoSec;
    return a.at - b2.at;
  });
}
function matchesAllWords(hay, q) {
  const words = String(q || "").toLowerCase().split(/\s+/).filter(Boolean);
  const h = hay.toLowerCase();
  return words.every((w) => w.startsWith("-") && w.length > 1 ? !h.includes(w.slice(1)) : h.includes(w));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/danmaku.ts
var F_DANMAKU = `${DATA_DIR}/danmaku.json`;
var danmakuFile = (id) => `${DATA_DIR}/danmaku/${id.replace(/[^a-z0-9_-]/gi, "")}.json`;
var DANMAKU_PLATFORMS = ["douyin", "bilibili"];
var MAX_TARGETS = 30;
var MAX_DANMAKU_SCREENS = 5;
var DANMAKU_MANUAL_GAP_MIN = 10;
var FLUSH_AT = 8e3;
var INTERVALS = [0, 1, 3, 6, 12, 24];
var DANMAKU_PAGE = /弹幕|danmaku|danmu|bullet comment/i;
function isDanmakuPlatform(v) {
  return DANMAKU_PLATFORMS.includes(v);
}
function inCreatorConsole(def, url) {
  return !!def.consolePrefix && urlHasPrefix(url, def.consolePrefix);
}
var DanmakuService = class {
  constructor(core) {
    this.core = core;
  }
  runs = /* @__PURE__ */ new Map();
  load() {
    const f = this.core.io.read(F_DANMAKU, {});
    return { targets: Array.isArray(f.targets) ? f.targets : [] };
  }
  store(f) {
    this.core.io.write(F_DANMAKU, f);
  }
  list() {
    return this.load().targets;
  }
  target(id) {
    const t = this.load().targets.find((x) => x.id === String(id));
    if (!t) throw new CreatorHubError("NOT_FOUND", (0, import_i18n23.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7"));
    return t;
  }
  patch(id, fn) {
    const f = this.load();
    const t = f.targets.find((x) => x.id === id);
    if (!t) throw new CreatorHubError("NOT_FOUND", (0, import_i18n23.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7"));
    fn(t);
    this.store(f);
    return t;
  }
  records(targetId) {
    const ids3 = targetId ? [String(targetId)] : this.load().targets.map((t) => t.id);
    const out = [];
    for (const id of ids3) {
      const f = this.core.io.read(danmakuFile(id), {});
      if (Array.isArray(f.items)) out.push(...f.items);
    }
    return sortDanmaku(out);
  }
  writeRecords(id, items) {
    this.core.io.write(danmakuFile(id), { items });
  }
  /** 新弹幕（还没看过的）条数：菜单角标 */
  fresh() {
    return this.records().filter((r) => r.isNew && !r.acked).length;
  }
  ack() {
    let n = 0;
    for (const t of this.load().targets) {
      const f = this.core.io.read(danmakuFile(t.id), {});
      const items = Array.isArray(f.items) ? f.items : [];
      let changed = false;
      for (const r of items) if (r.isNew && !r.acked) {
        r.acked = true;
        changed = true;
        n += 1;
      }
      if (changed) this.writeRecords(t.id, items);
    }
    return n;
  }
  /** 打开哪一页让你自己点进「弹幕管理」：创作中心的互动 / 评论管理（弹幕管理就在旁边的菜单里） */
  entry(platform) {
    if (!isDanmakuPlatform(platform)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n23.t)("\u5F39\u5E55\u53EA\u652F\u6301\u6296\u97F3\u3001B \u7AD9"));
    const def = this.core.def(platform);
    return { url: def.urls.comments, browser: def.browser, contextId: danmakuContext(def.id) };
  }
  /** 读「当前停着的页面」之前领许可（风控闸门）；返回要读的标签 */
  peek(platform) {
    if (!isDanmakuPlatform(platform)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n23.t)("\u5F39\u5E55\u53EA\u652F\u6301\u6296\u97F3\u3001B \u7AD9"));
    const def = this.core.def(platform);
    this.core.gate(def.id, "manual");
    return { browser: def.browser, contextId: danmakuContext(def.id) };
  }
  /** 「用当前页」：页面要在你本人的创作中心里、看起来是弹幕管理页 */
  checkPage(platform, page) {
    if (!isDanmakuPlatform(platform)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n23.t)("\u5F39\u5E55\u53EA\u652F\u6301\u6296\u97F3\u3001B \u7AD9"));
    const def = this.core.def(platform);
    const risk = detectRisk(page);
    if (risk) return { ok: false, url: page.url, reason: this.core.trip(def.id, risk) };
    if (!inCreatorConsole(def, page.url)) return { ok: false, url: page.url, reason: (0, import_i18n23.t)("\u8FD9\u4E0D\u662F\u4F60\u672C\u4EBA {p0} \u521B\u4F5C\u4E2D\u5FC3\u91CC\u7684\u9875\u9762", { p0: platformLabel(def.id) }) };
    if (!DANMAKU_PAGE.test(normalizeText(page.text))) return { ok: false, url: page.url, reason: (0, import_i18n23.t)("\u5F53\u524D\u9875\u9762\u4E0D\u50CF\u5F39\u5E55\u7BA1\u7406\u9875\uFF1A\u8BF7\u5728\u521B\u4F5C\u4E2D\u5FC3\u5DE6\u4FA7\u83DC\u5355\u70B9\u8FDB\u300C\u5F39\u5E55\u7BA1\u7406\u300D\uFF0C\u9009\u5230\u4F60\u7684\u89C6\u9891\u540E\u518D\u8BD5") };
    this.core.readOk(def.id);
    return { ok: true, url: page.url };
  }
  save(input) {
    if (!isDanmakuPlatform(input.platform)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n23.t)("\u5F39\u5E55\u53EA\u652F\u6301\u6296\u97F3\u3001B \u7AD9"));
    const def = this.core.def(input.platform);
    const pageUrl2 = tidyText(String(input.pageUrl || "")).slice(0, 1e3);
    if (!inCreatorConsole(def, pageUrl2)) {
      throw new CreatorHubError("BAD_URL", (0, import_i18n23.t)("\u5F39\u5E55\u9875\u5730\u5740\u8981\u662F\u4F60\u672C\u4EBA {p0} \u521B\u4F5C\u4E2D\u5FC3\u91CC\u7684\u9875\u9762\uFF08\u4E0D\u8BFB\u516C\u5F00\u89C6\u9891\u7684\u5F39\u5E55\uFF09", { p0: platformLabel(def.id) }));
    }
    let intervalHours = INTERVALS.includes(Number(input.intervalHours)) ? Number(input.intervalHours) : 0;
    const min = SCENARIOS[scenarioOf(this.core.settings().scenario)].minIntervalHours;
    if (intervalHours > 0 && intervalHours < min) intervalHours = INTERVALS.find((x) => x >= min) ?? 24;
    const f = this.load();
    const id = input.id ? String(input.id) : "";
    const existing = id ? f.targets.find((x) => x.id === id) : void 0;
    if (id && !existing) throw new CreatorHubError("NOT_FOUND", (0, import_i18n23.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7"));
    if (!existing && f.targets.length >= MAX_TARGETS) throw new CreatorHubError("TOO_MANY", (0, import_i18n23.t)("\u6700\u591A {n} \u4E2A\u5F39\u5E55\u76D1\u63A7\uFF0C\u5148\u5220\u6389\u4E0D\u7528\u7684", { n: MAX_TARGETS }));
    const now = this.core.now();
    const videoTitle = tidyText(String(input.videoTitle || "")).slice(0, 200);
    const note = tidyText(String(input.note || "")).slice(0, 60);
    const t = {
      ...existing || { id: stableId("danmaku", def.id, pageUrl2, String(now)), createdAt: now, runs: 0, total: 0 },
      platform: def.id,
      pageUrl: pageUrl2,
      filters: normalizeDanmakuFilters(input.filters),
      intervalHours,
      screens: Math.min(MAX_DANMAKU_SCREENS, Math.max(1, Math.floor(Number(input.screens)) || 2)),
      enabled: input.enabled === void 0 ? existing?.enabled ?? true : !!input.enabled,
      muted: input.muted === void 0 ? existing?.muted ?? false : !!input.muted
    };
    if (videoTitle) t.videoTitle = videoTitle;
    else delete t.videoTitle;
    if (note) t.note = note;
    else delete t.note;
    f.targets = existing ? f.targets.map((x) => x.id === t.id ? t : x) : [t, ...f.targets];
    this.store(f);
    this.core.audit("danmaku.save", `${videoTitle || pageUrl2.slice(0, 60)}`, def.id);
    return t;
  }
  remove(ids3, withRecords) {
    const want = new Set((Array.isArray(ids3) ? ids3 : [ids3]).map(String));
    for (const id of want) if (this.runs.has(id)) throw new CreatorHubError("BUSY", (0, import_i18n23.t)("\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7\u6B63\u5728\u8BFB\u53D6\uFF0C\u7B49\u5B83\u7ED3\u675F\u518D\u5220"));
    const f = this.load();
    const before = f.targets.length;
    f.targets = f.targets.filter((t) => !want.has(t.id));
    this.store(f);
    if (withRecords) for (const id of want) {
      try {
        (0, import_node_fs21.unlinkSync)(this.core.io.dataPath(danmakuFile(id)));
      } catch {
      }
    }
    const n = before - f.targets.length;
    if (n) this.core.audit("danmaku.remove", `${n}${withRecords ? " +records" : ""}`);
    return n;
  }
  setEnabled(ids3, enabled) {
    const want = new Set((Array.isArray(ids3) ? ids3 : [ids3]).map(String));
    const f = this.load();
    let n = 0;
    for (const t of f.targets) if (want.has(t.id) && t.enabled !== enabled) {
      t.enabled = enabled;
      n += 1;
    }
    this.store(f);
    return n;
  }
  removeRecords(ids3) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String));
    let n = 0;
    for (const t of this.load().targets) {
      const f = this.core.io.read(danmakuFile(t.id), {});
      const items = Array.isArray(f.items) ? f.items : [];
      const keep = items.filter((r) => !want.has(`${t.id}:${r.id}`) && !want.has(r.id));
      if (keep.length !== items.length) {
        n += items.length - keep.length;
        this.writeRecords(t.id, keep);
        this.patch(t.id, (x) => {
          x.total = keep.length;
        });
      }
    }
    if (n) this.core.audit("danmaku.records.remove", String(n));
    return n;
  }
  due() {
    const now = this.core.now();
    return this.load().targets.filter((t) => t.enabled && !t.pausedReason && t.intervalHours > 0 && (!t.lastRunAt || now - t.lastRunAt >= t.intervalHours * 36e5)).sort((a, b2) => (a.lastRunAt || 0) - (b2.lastRunAt || 0)).map((t) => t.id);
  }
  /** 读之前领许可：风控闸门 + 频率；返回要打开的页面 */
  begin(id, trigger) {
    const t = this.target(id);
    if (this.runs.has(t.id)) throw new CreatorHubError("BUSY", (0, import_i18n23.t)("\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7\u6B63\u5728\u8BFB\u53D6"));
    if (t.pausedReason) throw new CreatorHubError("PAUSED", (0, import_i18n23.t)("\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7\u5DF2\u6682\u505C\uFF1A{p0}\u3002\u5904\u7406\u597D\u540E\u70B9\u300C\u6062\u590D\u300D", { p0: t.pausedReason }));
    const def = this.core.def(t.platform);
    const now = this.core.now();
    const auto = trigger === "schedule";
    this.core.gate(def.id, auto ? "auto" : "manual");
    if (auto) {
      if (!t.enabled || !(t.intervalHours > 0) || t.lastRunAt && now - t.lastRunAt < t.intervalHours * 36e5) {
        throw new CreatorHubError("NOT_DUE", (0, import_i18n23.t)("\u8FD8\u6CA1\u5230\u8FD9\u4E2A\u5F39\u5E55\u76D1\u63A7\u7684\u68C0\u67E5\u65F6\u95F4"));
      }
    } else if (t.lastRunAt && now - t.lastRunAt < DANMAKU_MANUAL_GAP_MIN * 6e4) {
      const wait = Math.ceil((t.lastRunAt + DANMAKU_MANUAL_GAP_MIN * 6e4 - now) / 6e4);
      throw new CreatorHubError("TOO_SOON", (0, import_i18n23.t)("\u540C\u4E00\u4E2A\u5F39\u5E55\u76D1\u63A7 {p0} \u5206\u949F\u5185\u53EA\u8BFB\u4E00\u6B21\uFF0C\u8FD8\u8981\u7B49 {p1} \u5206\u949F", { p0: DANMAKU_MANUAL_GAP_MIN, p1: wait }));
    }
    const first = t.runs === 0 && !t.total;
    this.patch(t.id, (x) => {
      x.lastRunAt = now;
    });
    this.runs.set(t.id, { delta: new ScreenDelta(), pending: [], stagnant: 0, screens: 0, plan: t.screens, read: 0, recorded: 0, fresh: 0, filtered: 0, first });
    return { url: t.pageUrl, browser: def.browser, contextId: danmakuContext(def.id), screens: t.screens, gapMs: 3e3 };
  }
  async ingest(id, screen, page) {
    const t = this.target(id);
    const run2 = this.runs.get(t.id);
    if (!run2) throw new CreatorHubError("BAD_STATE", (0, import_i18n23.t)("\u8FD9\u4E00\u8F6E\u5DF2\u7ECF\u7ED3\u675F"));
    const def = this.core.def(t.platform);
    const risk = detectRisk(page);
    if (risk) {
      run2.stop = "risk";
      run2.message = this.core.trip(def.id, risk);
      return { recorded: run2.recorded, fresh: run2.fresh, stop: "risk", message: run2.message };
    }
    if (!inCreatorConsole(def, page.url)) {
      run2.stop = "error";
      run2.message = (0, import_i18n23.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u5728\u4F60\u672C\u4EBA\u7684\u521B\u4F5C\u4E2D\u5FC3\u91CC\uFF08\u53EF\u80FD\u767B\u5F55\u5931\u6548\u4E86\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6");
      return { recorded: run2.recorded, fresh: run2.fresh, stop: "error", message: run2.message };
    }
    const s2 = Math.max(1, Math.floor(Number(screen)) || 1);
    run2.screens = Math.max(run2.screens, s2);
    const d = run2.delta.feed(page);
    if (d.blocks === 0) run2.stagnant += 1;
    else {
      run2.stagnant = 0;
      run2.pending.push(d.page);
    }
    const last = s2 >= run2.plan || run2.stagnant >= 2;
    if (last || run2.pending.reduce((n, p) => n + p.text.length, 0) >= FLUSH_AT) {
      try {
        await this.flush(t, run2, def);
      } catch (e) {
        run2.stop = "error";
        run2.message = e?.message || String(e);
        return { recorded: run2.recorded, fresh: run2.fresh, stop: "error", message: run2.message };
      }
    }
    this.core.readOk(def.id);
    if (run2.recorded >= t.filters.perRunCap) run2.stop = "cap";
    else if (run2.stagnant >= 2) run2.stop = "stagnant";
    return { recorded: run2.recorded, fresh: run2.fresh, ...run2.stop ? { stop: run2.stop } : {} };
  }
  async flush(t, run2, def) {
    if (!run2.pending.length) return;
    const merged = mergePages(run2.pending);
    run2.pending = [];
    const found = [];
    for (const text of chunkText(merged.text, BATCH_TEXT_LIMIT)) {
      const part = { ...merged, text };
      const json = await this.core.llmJson("danmaku", danmakuPrompt(platformLabel(def.id), part));
      found.push(...verifyDanmaku(t.platform, json?.items, part).items);
    }
    this.consider(t, run2, found);
  }
  consider(t, run2, items) {
    if (!items.length) return;
    const f = this.core.io.read(danmakuFile(t.id), {});
    const all = Array.isArray(f.items) ? f.items : [];
    const ids3 = new Set(all.map((r) => r.id));
    const want = t.videoTitle ? compactText(t.videoTitle) : "";
    const now = this.core.now();
    const filters = { ...DANMAKU_DEFAULTS, ...t.filters };
    for (const it of items) {
      run2.read += 1;
      if (ids3.has(it.id)) continue;
      if (want && it.videoTitle) {
        const got = compactText(it.videoTitle);
        if (!got.includes(want) && !want.includes(got)) {
          run2.filtered += 1;
          continue;
        }
      }
      if (danmakuPasses(it, filters)) {
        run2.filtered += 1;
        continue;
      }
      if (run2.recorded >= filters.perRunCap) break;
      all.push({ ...it, targetId: t.id, isNew: !run2.first, at: now });
      ids3.add(it.id);
      run2.recorded += 1;
      if (!run2.first) run2.fresh += 1;
    }
    const keep = all.length > filters.totalCap ? [...all].sort((a, b2) => b2.at - a.at).slice(0, filters.totalCap) : all;
    this.writeRecords(t.id, keep);
  }
  async finish(id, error) {
    const tid = String(id);
    const run2 = this.runs.get(tid);
    if (!run2) return null;
    let t;
    try {
      t = this.target(tid);
      if (run2.pending.length && run2.stop !== "risk") {
        try {
          await this.flush(t, run2, this.core.def(t.platform));
        } catch (e) {
          run2.message = run2.message || e?.message || String(e);
        }
      }
    } catch {
      this.runs.delete(tid);
      return null;
    } finally {
      this.runs.delete(tid);
    }
    const err = error ? tidyText(String(error)).slice(0, 200) : "";
    const now = this.core.now();
    const total = this.records(tid).length;
    const updated = this.patch(tid, (x) => {
      x.runs += 1;
      x.total = total;
      x.lastSummary = { at: now, read: run2.read, recorded: run2.recorded, fresh: run2.fresh, filtered: run2.filtered };
      if (err && run2.stop !== "risk") x.pausedReason = (0, import_i18n23.t)("\u8BFB\u53D6\u51FA\u9519\uFF1A{p0}", { p0: err });
      else if (run2.stop === "error" && run2.message) x.pausedReason = (0, import_i18n23.t)("\u8BFB\u53D6\u51FA\u9519\uFF1A{p0}", { p0: run2.message.slice(0, 160) });
    });
    if (run2.fresh > 0 && !updated.muted) {
      const latest = this.records(tid).filter((r) => r.isNew).sort((a, b2) => b2.at - a.at).slice(0, 3);
      this.core.notify(
        "comment_new",
        (0, import_i18n23.t)("{p0} \u4F5C\u54C1\u300C{p1}\u300D\u6709 {n} \u6761\u65B0\u5F39\u5E55", { p0: platformLabel(t.platform), p1: (t.videoTitle || t.note || "").slice(0, 30), n: run2.fresh }),
        latest.map((x) => `\xB7 ${x.text.slice(0, 40)}`).join("\n"),
        `danmaku:${tid}:${now}`
      );
    }
    this.core.audit("danmaku.run", `${(t.videoTitle || "").slice(0, 40)} \xB7 ${run2.recorded} / ${run2.fresh}`, t.platform);
    return { read: run2.read, recorded: run2.recorded, fresh: run2.fresh, filtered: run2.filtered, ...run2.stop ? { stop: run2.stop } : {}, ...run2.message || err ? { message: run2.message || err } : {} };
  }
  resume(id) {
    const t = this.patch(String(id), (x) => {
      delete x.pausedReason;
    });
    this.core.audit("danmaku.resume", (t.videoTitle || "").slice(0, 40), t.platform);
    return t;
  }
};
function danmakuContext(platform) {
  return `creator-hub-${platform}-danmaku`;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/excel.ts
var XLSX4 = __toESM(require("npm:xlsx"));
var import_i18n24 = require("npm:@totalclaw/i18n");
function ts4(n) {
  if (!n) return "";
  const d = new Date(n);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function kindLabel(k) {
  return k === "video" ? (0, import_i18n24.t)("\u89C6\u9891") : k === "images" ? (0, import_i18n24.t)("\u56FE\u96C6") : (0, import_i18n24.t)("\u672A\u786E\u8BA4");
}
var num3 = (v) => typeof v === "number" ? v : "";
function collectRows(items) {
  const rows = [[
    (0, import_i18n24.t)("\u5E73\u53F0"),
    (0, import_i18n24.t)("\u5173\u952E\u8BCD"),
    (0, import_i18n24.t)("\u6807\u9898"),
    (0, import_i18n24.t)("\u4F5C\u8005"),
    (0, import_i18n24.t)("\u4F5C\u8005 ID"),
    (0, import_i18n24.t)("\u70B9\u8D5E"),
    (0, import_i18n24.t)("\u8BC4\u8BBA"),
    (0, import_i18n24.t)("\u64AD\u653E"),
    (0, import_i18n24.t)("\u53D1\u5E03\u65F6\u95F4"),
    (0, import_i18n24.t)("\u7C7B\u578B"),
    (0, import_i18n24.t)("\u94FE\u63A5"),
    (0, import_i18n24.t)("\u672A\u6838\u5B9E"),
    (0, import_i18n24.t)("\u91C7\u96C6\u65F6\u95F4")
  ]];
  for (const it of items) {
    rows.push([
      platformLabel(it.platform),
      it.keyword,
      it.title,
      it.author || "",
      it.authorId || "",
      num3(it.likes),
      num3(it.comments),
      num3(it.plays),
      it.publishedAt || "",
      kindLabel(it.kind),
      it.url || "",
      it.unverified.join(" "),
      ts4(it.at)
    ]);
  }
  return rows;
}
function monitorRows(items) {
  const rows = [[
    (0, import_i18n24.t)("\u5E73\u53F0"),
    (0, import_i18n24.t)("\u76D1\u63A7\u5BF9\u8C61"),
    (0, import_i18n24.t)("\u6807\u9898"),
    (0, import_i18n24.t)("\u4F5C\u8005"),
    (0, import_i18n24.t)("\u4F5C\u8005 ID"),
    (0, import_i18n24.t)("\u70B9\u8D5E"),
    (0, import_i18n24.t)("\u8BC4\u8BBA"),
    (0, import_i18n24.t)("\u64AD\u653E"),
    (0, import_i18n24.t)("\u53D1\u5E03\u65F6\u95F4"),
    (0, import_i18n24.t)("\u7C7B\u578B"),
    (0, import_i18n24.t)("\u65B0 / \u5386\u53F2"),
    (0, import_i18n24.t)("\u94FE\u63A5"),
    (0, import_i18n24.t)("\u53D1\u73B0\u65F6\u95F4")
  ]];
  for (const r of items) {
    rows.push([
      platformLabel(r.platform),
      r.query,
      r.title,
      r.author || "",
      r.authorId || "",
      num3(r.likes),
      num3(r.comments),
      num3(r.plays),
      r.publishedAt || "",
      kindLabel(r.media),
      r.isNew ? (0, import_i18n24.t)("\u65B0") : (0, import_i18n24.t)("\u5386\u53F2"),
      r.url || "",
      ts4(r.at)
    ]);
  }
  return rows;
}
function danmakuRows(items) {
  const rows = [[(0, import_i18n24.t)("\u5E73\u53F0"), (0, import_i18n24.t)("\u89C6\u9891"), (0, import_i18n24.t)("\u89C6\u9891\u5185\u65F6\u95F4"), (0, import_i18n24.t)("\u5F39\u5E55"), (0, import_i18n24.t)("\u70B9\u8D5E"), (0, import_i18n24.t)("\u53D1\u9001\u65F6\u95F4"), (0, import_i18n24.t)("\u65B0\u5F39\u5E55"), (0, import_i18n24.t)("\u8BB0\u5F55\u65F6\u95F4")]];
  for (const d of items) {
    rows.push([platformLabel(d.platform), d.videoTitle || "", fmtVideoTime(d.videoSec), d.text, num3(d.likes), d.sentAt || "", d.isNew ? (0, import_i18n24.t)("\u662F") : "", ts4(d.at)]);
  }
  return rows;
}
function writeSheet(file, sheetName2, rows) {
  const safe = rows.map((r) => r.map((c) => safeCell(c)));
  const wb = XLSX4.utils.book_new();
  const ws = XLSX4.utils.aoa_to_sheet(safe);
  ws["!cols"] = (safe[0] || []).map((_, i) => ({ wch: Math.min(60, Math.max(8, ...safe.slice(0, 200).map((r) => String(r[i] ?? "").length + 2))) }));
  XLSX4.utils.book_append_sheet(wb, ws, sheetName2.slice(0, 31) || "Sheet1");
  XLSX4.writeFile(wb, file);
  return Math.max(0, rows.length - 1);
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/jobs.ts
var import_node_fs22 = require("node:fs");
var import_i18n25 = require("npm:@totalclaw/i18n");
var F_JOBS = `${DATA_DIR}/collect.json`;
var itemsFile = (id) => `${DATA_DIR}/collect/${id.replace(/[^a-z0-9_-]/gi, "")}.json`;
var MAX_JOBS = 50;
var MAX_KEYWORDS = 20;
var MAX_KEYWORD_LEN = 80;
var MAX_PER_KEYWORD = 100;
var MAX_SCREENS = 10;
var MAX_ITEMS_PER_JOB = 5e3;
var FLUSH_AT2 = 8e3;
var COLLECT_CONTEXT = "creator-hub-collect";
var HOUR2 = 36e5;
var MAX_INLINE_WAIT = 10 * 6e4;
var STALE_MS = 5 * 6e4;
var PACE = {
  manual: { openGapSec: 30, screenGapSec: 4, opensPerHour: 30 },
  light: { openGapSec: 20, screenGapSec: 3, opensPerHour: 40 },
  steady: { openGapSec: 30, screenGapSec: 4, opensPerHour: 30 },
  strict: { openGapSec: 90, screenGapSec: 8, opensPerHour: 12 }
};
var SORTS = ["default", "latest", "likes"];
var PERIODS = ["any", "day", "week", "halfyear"];
var KINDS2 = ["any", "video", "images"];
var DURATIONS = ["any", "short", "medium", "long"];
var pick2 = (v, list, dflt) => list.includes(v) ? v : dflt;
var clampInt = (v, lo, hi, dflt) => {
  const n = Math.floor(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : dflt;
};
function parseKeywords(raw) {
  const list = Array.isArray(raw) ? raw.map((x) => String(x ?? "")) : String(raw ?? "").split(/[\n,，;；]+/);
  const out = [];
  for (const k of list) {
    const t = tidyText(k);
    if (t && !out.includes(t)) out.push(t);
  }
  return out;
}
var CollectService = class {
  constructor(core) {
    this.core = core;
    this.recoverInterrupted();
  }
  mem = /* @__PURE__ */ new Map();
  /** 采集标签当前停在哪个「任务:词」上（同一个才能接着往下读） */
  tabUnit = "";
  active = null;
  opens = /* @__PURE__ */ new Map();
  lastScreen = /* @__PURE__ */ new Map();
  sortCache = null;
  version = 0;
  // ── 存储 ──
  load() {
    const f = this.core.io.read(F_JOBS, {});
    return { jobs: Array.isArray(f.jobs) ? f.jobs : [] };
  }
  save(f) {
    this.core.io.write(F_JOBS, f);
    this.version += 1;
  }
  patch(id, fn) {
    const f = this.load();
    const j = f.jobs.find((x) => x.id === id);
    if (!j) throw new CreatorHubError("NOT_FOUND", (0, import_i18n25.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u91C7\u96C6\u4EFB\u52A1"));
    fn(j);
    j.updatedAt = this.core.now();
    this.save(f);
    return j;
  }
  job(id) {
    const j = this.load().jobs.find((x) => x.id === String(id));
    if (!j) throw new CreatorHubError("NOT_FOUND", (0, import_i18n25.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u91C7\u96C6\u4EFB\u52A1"));
    return j;
  }
  list() {
    return this.load().jobs;
  }
  items(id) {
    const f = this.core.io.read(itemsFile(String(id)), {});
    return Array.isArray(f.items) ? f.items : [];
  }
  writeItems(id, items) {
    this.core.io.write(itemsFile(id), { items });
    this.version += 1;
  }
  pace() {
    return PACE[scenarioOf(this.core.settings().scenario)];
  }
  /** 应用重启时还在「运行中」的任务：标成中断，保留进度 */
  recoverInterrupted() {
    const f = this.load();
    let changed = false;
    for (const j of f.jobs) {
      if (j.state !== "running") continue;
      j.state = "stopped";
      j.stopReason = "interrupted";
      j.message = (0, import_i18n25.t)("\u5E94\u7528\u4E0A\u6B21\u9000\u51FA\u65F6\u4EFB\u52A1\u8FD8\u6CA1\u8DD1\u5B8C\uFF0C\u8FDB\u5EA6\u5DF2\u4FDD\u5B58\uFF0C\u53EF\u4EE5\u63A5\u7740\u91C7");
      for (const u of j.units) if (u.state === "running") u.state = "todo";
      changed = true;
    }
    if (changed) this.save(f);
  }
  // ── 配置 ──
  /** 新建 / 编辑任务（编辑时保留已有结果；筛选变了的词重新采、结果去重） */
  saveJob(input) {
    const raw = Array.isArray(input.platforms) ? input.platforms : [];
    const platforms = [];
    const unsupported = [];
    for (const p of raw) {
      if (!isCreatorPlatformId(p) || platforms.includes(p)) continue;
      const d = this.core.def(p);
      if (d.urls.search && d.monitor.keyword && filterCaps(p)) platforms.push(p);
      else unsupported.push(platformLabel(p));
    }
    if (!platforms.length) {
      throw new CreatorHubError("EMPTY", unsupported.length ? (0, import_i18n25.t)("{p0} \u6CA1\u6709\u7F51\u9875\u7248\u516C\u5F00\u641C\u7D22\uFF0C\u4E0D\u80FD\u91C7\u96C6\uFF1B\u8BF7\u9009\u522B\u7684\u5E73\u53F0", { p0: unsupported.join("\u3001") }) : (0, import_i18n25.t)("\u8BF7\u81F3\u5C11\u9009\u4E00\u4E2A\u5E73\u53F0"));
    }
    const keywords = parseKeywords(input.keywords);
    if (!keywords.length) throw new CreatorHubError("EMPTY", (0, import_i18n25.t)("\u8BF7\u81F3\u5C11\u586B\u5199\u4E00\u4E2A\u5173\u952E\u8BCD"));
    if (keywords.length > MAX_KEYWORDS) throw new CreatorHubError("TOO_MANY", (0, import_i18n25.t)("\u4E00\u4E2A\u4EFB\u52A1\u6700\u591A {n} \u4E2A\u5173\u952E\u8BCD", { n: MAX_KEYWORDS }));
    const long = keywords.find((k) => [...k].length > MAX_KEYWORD_LEN);
    if (long) throw new CreatorHubError("TOO_LONG", (0, import_i18n25.t)("\u5173\u952E\u8BCD\u4E0D\u80FD\u8D85\u8FC7 {n} \u4E2A\u5B57\uFF1A{p0}", { n: MAX_KEYWORD_LEN, p0: long.slice(0, 20) }));
    const sort = pick2(input.sort, SORTS, "default");
    const period = pick2(input.period, PERIODS, "any");
    const kind = pick2(input.kind, KINDS2, "any");
    const ytDuration = pick2(input.ytDuration, DURATIONS, "any");
    const minLikes = clampInt(input.minLikes, 0, 1e9, 0);
    const screens = clampInt(input.screens, 1, MAX_SCREENS, 3);
    const perKeyword = clampInt(input.perKeyword, 1, MAX_PER_KEYWORD, 30);
    const now = this.core.now();
    const f = this.load();
    const id = input.id ? String(input.id) : "";
    const existing = id ? f.jobs.find((x) => x.id === id) : void 0;
    if (id && !existing) throw new CreatorHubError("NOT_FOUND", (0, import_i18n25.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u91C7\u96C6\u4EFB\u52A1"));
    if (existing?.state === "running") throw new CreatorHubError("BUSY", (0, import_i18n25.t)("\u4EFB\u52A1\u6B63\u5728\u91C7\u96C6\uFF0C\u5148\u505C\u6B62\u518D\u4FEE\u6539"));
    if (!existing && f.jobs.length >= MAX_JOBS) throw new CreatorHubError("TOO_MANY", (0, import_i18n25.t)("\u6700\u591A\u4FDD\u7559 {n} \u4E2A\u91C7\u96C6\u4EFB\u52A1\uFF0C\u5148\u5220\u6389\u4E0D\u7528\u7684", { n: MAX_JOBS }));
    const filtersChanged = !!existing && (existing.sort !== sort || existing.period !== period || existing.kind !== kind || existing.minLikes !== minLikes || existing.screens !== screens || existing.perKeyword !== perKeyword || existing.ytDuration !== ytDuration);
    const jobId = existing?.id || stableId("collect", keywords.join("|"), platforms.join("|"), String(now));
    const items = existing ? this.items(jobId) : [];
    const countOf = (p, k) => items.filter((x) => x.platform === p && x.keyword === k).length;
    const units = [];
    for (const k of keywords) {
      for (const p of platforms) {
        const prev = existing?.units.find((u) => u.platform === p && u.keyword === k);
        if (!kindSupported2(p, kind)) {
          units.push({ platform: p, keyword: k, state: "skipped", screensDone: 0, found: countOf(p, k), note: "kind" });
        } else if (prev && prev.state !== "skipped" && !filtersChanged) {
          units.push({ ...prev, state: prev.state === "running" ? "todo" : prev.state, found: countOf(p, k) });
        } else {
          units.push({ platform: p, keyword: k, state: "todo", screensDone: 0, found: countOf(p, k) });
        }
      }
    }
    const name = tidyText(String(input.name || "")).slice(0, 60) || keywords.slice(0, 3).join(" / ").slice(0, 60);
    const job = {
      id: jobId,
      name,
      platforms,
      keywords,
      sort,
      period,
      kind,
      minLikes,
      screens,
      perKeyword,
      ytDuration,
      autoResume: input.autoResume === void 0 ? existing?.autoResume ?? true : !!input.autoResume,
      state: existing && units.some((u) => u.state === "todo") ? existing.state === "done" ? "idle" : existing.state : existing?.state || "idle",
      ...existing?.stopReason ? { stopReason: existing.stopReason } : {},
      ...existing?.message ? { message: existing.message } : {},
      units,
      items: items.length,
      skipped: filtersChanged ? {} : existing?.skipped || {},
      runs: existing?.runs || 0,
      createdAt: existing?.createdAt || now,
      updatedAt: now,
      ...existing?.startedAt ? { startedAt: existing.startedAt } : {},
      ...existing?.finishedAt ? { finishedAt: existing.finishedAt } : {}
    };
    f.jobs = existing ? f.jobs.map((x) => x.id === jobId ? job : x) : [job, ...f.jobs];
    this.save(f);
    this.core.audit("collect.save", `${name} \xB7 ${keywords.length} \xD7 ${platforms.length}`);
    return job;
  }
  removeJobs(ids3) {
    const want = new Set((Array.isArray(ids3) ? ids3 : [ids3]).map(String));
    const f = this.load();
    const running = f.jobs.find((j) => want.has(j.id) && j.state === "running" && this.isActive(j.id));
    if (running) throw new CreatorHubError("BUSY", (0, import_i18n25.t)("\u300C{p0}\u300D\u6B63\u5728\u91C7\u96C6\uFF0C\u5148\u505C\u6B62\u518D\u5220\u9664", { p0: running.name }));
    const keep = f.jobs.filter((j) => !want.has(j.id));
    const n = f.jobs.length - keep.length;
    for (const id of want) {
      try {
        (0, import_node_fs22.unlinkSync)(this.core.io.dataPath(itemsFile(id)));
      } catch {
      }
      for (const k of [...this.mem.keys()]) if (k.startsWith(`${id}:`)) this.mem.delete(k);
    }
    f.jobs = keep;
    this.save(f);
    if (n) this.core.audit("collect.remove", String(n));
    return n;
  }
  removeItems(id, ids3) {
    const job = this.job(id);
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String));
    const items = this.items(job.id);
    const keep = items.filter((x) => !want.has(x.id));
    this.writeItems(job.id, keep);
    this.patch(job.id, (j) => {
      j.items = keep.length;
      for (const u of j.units) u.found = keep.filter((x) => x.platform === u.platform && x.keyword === u.keyword).length;
    });
    return items.length - keep.length;
  }
  // ── 运行 ──
  isActive(id) {
    return !!this.active && this.active.id === id && this.core.now() - this.active.beat < STALE_MS;
  }
  beat(id) {
    this.active = { id, beat: this.core.now() };
  }
  /** 开始 / 接着采：resume = 从断点继续；retry = 失败的词重采；restart = 全部重采（保留已有结果去重） */
  start(id, mode) {
    const job = this.job(id);
    if (this.active && this.active.id !== job.id && this.core.now() - this.active.beat < STALE_MS) {
      const other = this.load().jobs.find((j2) => j2.id === this.active.id);
      throw new CreatorHubError("BUSY", (0, import_i18n25.t)("\u53E6\u4E00\u4E2A\u91C7\u96C6\u4EFB\u52A1\u6B63\u5728\u8FD0\u884C\uFF08{p0}\uFF09\uFF0C\u4E00\u6B21\u53EA\u8DD1\u4E00\u4E2A\uFF0C\u7B49\u5B83\u7ED3\u675F\u6216\u5148\u505C\u6B62\u5B83", { p0: other?.name || "" }));
    }
    const m = mode === "retry" || mode === "restart" ? mode : "resume";
    const now = this.core.now();
    const j = this.patch(job.id, (x) => {
      for (const u of x.units) {
        if (u.state === "running") u.state = "todo";
        if (m === "retry" && u.state === "failed") Object.assign(u, { state: "todo", screensDone: 0, error: void 0, note: void 0 });
        if (m === "restart" && u.state !== "skipped") Object.assign(u, { state: "todo", screensDone: 0, error: void 0, note: void 0 });
      }
      if (m === "restart") x.skipped = {};
      if (!x.units.some((u) => u.state === "todo")) {
        x.state = "done";
        x.message = x.units.some((u) => u.state === "failed") ? (0, import_i18n25.t)("\u6CA1\u6709\u5F85\u91C7\u7684\u8BCD\u4E86\uFF1B\u6709\u5931\u8D25\u7684\u8BCD\u53EF\u4EE5\u70B9\u300C\u91CD\u8BD5\u5931\u8D25\u7684\u300D") : (0, import_i18n25.t)("\u5168\u90E8\u91C7\u5B8C\u4E86");
        return;
      }
      x.state = "running";
      delete x.stopReason;
      delete x.message;
      x.startedAt = now;
      x.runs += 1;
    });
    for (const k of [...this.mem.keys()]) if (k.startsWith(`${j.id}:`)) this.mem.delete(k);
    this.tabUnit = "";
    if (j.state === "running") {
      this.beat(j.id);
      this.core.audit("collect.start", `${j.name} \xB7 ${m}`);
    }
    return j;
  }
  stop(id, reason, message) {
    const r = ["cancel", "risk", "error", "interrupted", "wait"].includes(reason) ? reason : "cancel";
    const job = this.patch(String(id), (j) => {
      if (j.state !== "running") return;
      j.state = "stopped";
      j.stopReason = r;
      j.message = tidyText(String(message || "")).slice(0, 300) || (r === "cancel" ? (0, import_i18n25.t)("\u5DF2\u53D6\u6D88\uFF0C\u5DF2\u91C7\u5230\u7684\u7ED3\u679C\u90FD\u4FDD\u7559\u7740\uFF0C\u53EF\u4EE5\u63A5\u7740\u91C7") : "");
      for (const u of j.units) if (u.state === "running") u.state = "todo";
    });
    for (const k of [...this.mem.keys()]) if (k.startsWith(`${job.id}:`)) this.mem.delete(k);
    this.tabUnit = "";
    if (this.active?.id === job.id) this.active = null;
    this.core.audit("collect.stop", `${job.name} \xB7 ${r}`);
    return job;
  }
  openWait(p, now) {
    const pace = this.pace();
    const log = (this.opens.get(p) || []).filter((t) => now - t < HOUR2);
    this.opens.set(p, log);
    let w = log.length ? Math.max(0, log[log.length - 1] + pace.openGapSec * 1e3 - now) : 0;
    if (log.length >= pace.opensPerHour) w = Math.max(w, log[0] + HOUR2 - now);
    return w;
  }
  screenWait(p, now) {
    const last = this.lastScreen.get(p) || 0;
    return Math.max(0, last + this.pace().screenGapSec * 1e3 - now);
  }
  waitOrStop(id, ms, platform) {
    if (ms <= MAX_INLINE_WAIT) return { kind: "wait", ms, reason: (0, import_i18n25.t)("{p0} \u9650\u901F\uFF1A{n} \u79D2\u540E\u8BFB\u4E0B\u4E00\u9875", { p0: platformLabel(platform), n: Math.ceil(ms / 1e3) }) };
    const msg = (0, import_i18n25.t)("{p0} \u8FD9\u4E2A\u5C0F\u65F6\u7684\u641C\u7D22\u9875\u6B21\u6570\u7528\u5B8C\u4E86\uFF0C\u7EA6 {n} \u5206\u949F\u540E\u63A5\u7740\u91C7\uFF08\u5F00\u7740\u5E94\u7528\u4F1A\u81EA\u52A8\u7EE7\u7EED\uFF09", { p0: platformLabel(platform), n: Math.ceil(ms / 6e4) });
    this.stop(id, "wait", msg);
    return { kind: "stop", reason: "wait", message: msg };
  }
  /** 下一步读什么（先过风控闸门，再按限速；不放行就告诉渲染层等多久或停下） */
  next(id, trigger) {
    const job = this.job(id);
    if (job.state !== "running") return { kind: "stop", reason: job.stopReason || "cancel", message: job.message || (0, import_i18n25.t)("\u4EFB\u52A1\u6CA1\u6709\u5728\u8FD0\u884C") };
    this.beat(job.id);
    const now = this.core.now();
    let idx2 = job.units.findIndex((u) => u.state === "running");
    if (idx2 < 0) {
      const todo = job.units.map((u, i) => u.state === "todo" ? i : -1).filter((i) => i >= 0);
      if (!todo.length) {
        const j = this.patch(job.id, (x) => {
          x.state = "done";
          x.finishedAt = now;
          const failed = x.units.filter((u) => u.state === "failed").length;
          x.message = failed ? (0, import_i18n25.t)("\u91C7\u5B8C\u4E86\uFF1A\u6536\u4E0B {n} \u6761\uFF0C{k} \u4E2A\u8BCD\u5931\u8D25\uFF08\u53EF\u4EE5\u91CD\u8BD5\uFF09", { n: x.items, k: failed }) : (0, import_i18n25.t)("\u91C7\u5B8C\u4E86\uFF1A\u6536\u4E0B {n} \u6761", { n: x.items });
        });
        if (this.active?.id === j.id) this.active = null;
        this.core.audit("collect.done", `${j.name} \xB7 ${j.items}`);
        return { kind: "done" };
      }
      let best = -1;
      let bestWait = Infinity;
      let bestPlatform = "";
      for (const i of todo) {
        const w2 = this.openWait(job.units[i].platform, now);
        if (w2 === 0) {
          best = i;
          break;
        }
        if (w2 < bestWait) {
          bestWait = w2;
          bestPlatform = job.units[i].platform;
        }
      }
      if (best < 0) return this.waitOrStop(job.id, bestWait, bestPlatform);
      idx2 = best;
    }
    const unit = job.units[idx2];
    const def = this.core.def(unit.platform);
    try {
      this.core.gate(def.id, trigger === "auto" ? "auto" : "manual");
    } catch (e) {
      const msg = e?.message || String(e);
      this.stop(job.id, e?.code === "RISK_MANUAL" ? "risk" : "wait", msg);
      return { kind: "stop", reason: e?.code === "RISK_MANUAL" ? "risk" : "wait", message: msg };
    }
    const key = `${job.id}:${idx2}`;
    const opening = this.tabUnit !== key || !this.mem.has(key);
    const screen = unit.screensDone + 1;
    const w = opening ? this.openWait(def.id, now) : this.screenWait(def.id, now);
    if (w > 0) return opening ? this.waitOrStop(job.id, w, def.id) : { kind: "wait", ms: w, reason: (0, import_i18n25.t)("\u8BFB\u4E0B\u4E00\u5C4F\u524D\u7A0D\u7B49 {n} \u79D2", { n: Math.ceil(w / 1e3) }) };
    let url;
    if (opening) {
      url = buildSearchUrl(def, unit.keyword, job, now);
      if (!url) {
        this.patch(job.id, (x) => {
          Object.assign(x.units[idx2], { state: "skipped", note: "kind", at: now });
        });
        return this.next(job.id, trigger);
      }
      this.opens.set(def.id, [...this.opens.get(def.id) || [], now]);
      this.mem.set(key, { delta: new ScreenDelta(), pending: [], links: /* @__PURE__ */ new Map(), stagnant: 0 });
      this.tabUnit = key;
    }
    this.lastScreen.set(def.id, now);
    if (unit.state !== "running") this.patch(job.id, (x) => {
      Object.assign(x.units[idx2], { state: "running", at: now });
    });
    const done = job.units.filter((u) => u.state === "done" || u.state === "failed" || u.state === "skipped").length;
    return {
      kind: "read",
      unit: idx2,
      platform: def.id,
      keyword: unit.keyword,
      screen,
      ...url ? { url } : {},
      scrolls: opening ? Math.min(MAX_SCREENS, screen) : 1,
      browser: def.monitorBrowser,
      contextId: COLLECT_CONTEXT,
      done,
      total: job.units.length
    };
  }
  /** 读页面失败（浏览器打不开、超时）：这个词标失败，任务接着跑别的词 */
  fail(id, unit, error) {
    const idx2 = Math.floor(Number(unit));
    const msg = tidyText(String(error || "")).slice(0, 200) || (0, import_i18n25.t)("\u672A\u77E5\u9519\u8BEF");
    const job = this.patch(String(id), (j) => {
      const u = j.units[idx2];
      if (!u || u.state !== "running") return;
      Object.assign(u, { state: "failed", error: msg, at: this.core.now() });
    });
    this.mem.delete(`${job.id}:${idx2}`);
    this.tabUnit = "";
    this.core.audit("collect.fail", `${job.units[idx2]?.keyword || ""} \xB7 ${msg}`, job.units[idx2]?.platform);
    return job;
  }
  async extract(def, keyword, delta, full) {
    const out = [];
    let dropped = 0;
    for (const text of chunkText(delta.text, BATCH_TEXT_LIMIT)) {
      const part = { ...delta, text };
      const json = await this.core.llmJson("collect", feedPrompt(platformLabel(def.id), searchWhat(keyword), part));
      const r = verifyFeedItems(def.id, json?.items, part, full);
      out.push(...r.items);
      dropped += r.dropped;
    }
    return { items: out, dropped };
  }
  /** 交回一屏页面：核对、筛选、去重、记进度；返回这一词是否结束 */
  async ingest(id, unit, screen, page) {
    const job = this.job(id);
    const idx2 = Math.floor(Number(unit));
    const u = job.units[idx2];
    const s2 = Math.floor(Number(screen));
    if (!u || job.state !== "running" || u.state !== "running" || s2 !== u.screensDone + 1) {
      throw new CreatorHubError("BAD_STATE", (0, import_i18n25.t)("\u8FD9\u4E00\u6B65\u5DF2\u7ECF\u7ED3\u675F\u6216\u4EFB\u52A1\u5DF2\u505C\u6B62"));
    }
    this.beat(job.id);
    const def = this.core.def(u.platform);
    const key = `${job.id}:${idx2}`;
    const risk = detectRisk(page);
    if (risk) {
      const why = this.core.trip(def.id, risk);
      this.stop(job.id, "risk", why);
      return { added: 0, found: u.found, unitDone: false, stop: "risk", message: why };
    }
    if (!urlBelongsToPlatform(def, page.url)) {
      const msg = detectLogin(page).status === "logged_out" ? (0, import_i18n25.t)("{p0} \u7684\u641C\u7D22\u9875\u8981\u6C42\u767B\u5F55\uFF1A\u8BF7\u5148\u5728\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u91CC\u767B\u5F55\u4F60\u672C\u4EBA\u7684\u8D26\u53F7", { p0: platformLabel(def.id) }) : (0, import_i18n25.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F {p0} \u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 80) });
      this.fail(job.id, idx2, msg);
      return { added: 0, found: u.found, unitDone: true, why: "failed", message: msg };
    }
    let m = this.mem.get(key);
    if (!m) {
      m = { delta: new ScreenDelta(), pending: [], links: /* @__PURE__ */ new Map(), stagnant: 0 };
      this.mem.set(key, m);
    }
    const d = m.delta.feed(page);
    for (const [t, h] of page.links || []) if (h && !m.links.has(h)) m.links.set(h, t);
    if (d.blocks === 0) m.stagnant += 1;
    else {
      m.stagnant = 0;
      m.pending.push(d.page);
    }
    const endScreens = s2 >= job.screens;
    const endStagnant = m.stagnant >= 2;
    const pendingLen = m.pending.reduce((n, p) => n + p.text.length, 0);
    let added = 0;
    const skipped = {};
    let failedMsg = "";
    if ((endScreens || endStagnant || pendingLen >= FLUSH_AT2) && m.pending.length) {
      const merged = mergePages(m.pending);
      m.pending = [];
      const full = { url: page.url, title: page.title, text: "", links: [...m.links].map(([h, t]) => [t, h]) };
      try {
        const r = await this.extract(def, u.keyword, merged, full);
        const res = this.addItems(job.id, idx2, s2, r.items);
        added = res.added;
        Object.assign(skipped, res.skipped);
      } catch (e) {
        const code = e?.code;
        const msg = e?.message || String(e);
        if (code === "LLM_ERROR") {
          this.patch(job.id, (j) => {
            Object.assign(j.units[idx2], { state: "todo", screensDone: 0 });
          });
          this.stop(job.id, "error", (0, import_i18n25.t)("\u6A21\u578B\u8C03\u7528\u5931\u8D25\uFF0C\u5DF2\u505C\u4E0B\uFF1A{p0}", { p0: msg.slice(0, 160) }));
          return { added: 0, found: u.found, unitDone: false, stop: "error", message: msg };
        }
        failedMsg = msg;
      }
    }
    this.core.readOk(def.id);
    let result = { added, found: 0, unitDone: false };
    const after = this.patch(job.id, (j) => {
      const x = j.units[idx2];
      const items = this.items(j.id);
      x.screensDone = s2;
      x.found = items.filter((it) => it.platform === x.platform && it.keyword === x.keyword).length;
      j.items = items.length;
      for (const [k, n] of Object.entries(skipped)) j.skipped[k] = (j.skipped[k] || 0) + n;
      const capped = x.found >= j.perKeyword || items.length >= MAX_ITEMS_PER_JOB;
      const done = endScreens || endStagnant || capped;
      if (done && failedMsg && x.found === 0) {
        Object.assign(x, { state: "failed", error: failedMsg.slice(0, 200), note: "format", at: this.core.now() });
      } else if (done) {
        x.state = "done";
        x.note = capped ? "cap" : endStagnant ? "stagnant" : failedMsg ? "format" : "screens";
        x.at = this.core.now();
      } else if (j.state !== "running") {
        x.state = "todo";
      }
      result = { added, found: x.found, unitDone: done, ...done ? { why: x.note } : {} };
    });
    if (result.unitDone || after.state !== "running") this.mem.delete(key);
    return result;
  }
  addItems(id, idx2, screen, list) {
    const job = this.job(id);
    const u = job.units[idx2];
    const caps = filterCaps(u.platform);
    const items = this.items(id);
    const ids3 = new Set(items.map((x) => x.id));
    let count = items.filter((x) => x.platform === u.platform && x.keyword === u.keyword).length;
    const skipped = {};
    const now = this.core.now();
    let added = 0;
    for (const v of list) {
      if (ids3.has(v.id)) continue;
      if (caps) {
        const why = collectPasses(v, job, caps, now);
        if (why) {
          skipped[why] = (skipped[why] || 0) + 1;
          continue;
        }
      }
      if (count >= job.perKeyword || items.length >= MAX_ITEMS_PER_JOB) break;
      const { key: _key, ...rest } = v;
      items.push({ ...rest, keyword: u.keyword, screen, at: now });
      ids3.add(v.id);
      count += 1;
      added += 1;
    }
    if (added) this.writeItems(id, items);
    return { added, skipped };
  }
  /** 后台计划：因限速 / 夜间 / 冷却 / 重启停下、且允许自动继续、现在又放行了的任务 */
  autoDue() {
    for (const j of this.load().jobs) {
      if (j.state !== "stopped" || !j.autoResume || j.stopReason !== "wait" && j.stopReason !== "interrupted") continue;
      const plats = [...new Set(j.units.filter((u) => u.state === "todo").map((u) => u.platform))];
      const now = this.core.now();
      const ok = plats.some((p) => {
        try {
          this.core.gate(p, "auto");
        } catch {
          return false;
        }
        return this.openWait(p, now) <= MAX_INLINE_WAIT;
      });
      if (ok) return j.id;
    }
    return "";
  }
  // ── 给别的功能区 / 概览的摘要 ──
  /** 全部任务的结果按时间倒序（按写入版本缓存，概览 / 汇总库反复取不重读文件） */
  sorted() {
    if (this.sortCache && this.sortCache.v === this.version) return this.sortCache.items;
    const out = [];
    for (const j of this.load().jobs) out.push(...this.items(j.id));
    out.sort((a, b2) => b2.at - a.at);
    this.sortCache = { v: this.version, items: out };
    return out;
  }
  libraryItems() {
    return this.sorted().slice(0, 3e3).map((it) => toLibrary(it));
  }
  recent(n) {
    return this.sorted().slice(0, n);
  }
};
function searchWhat(keyword) {
  return `\u5173\u952E\u8BCD\u300C${keyword}\u300D\u7684\u516C\u5F00\u641C\u7D22\u7ED3\u679C\u9875`;
}
function libraryKind(it) {
  if (it.kind === "video" || it.kind === "images") return it.kind;
  if (it.platform === "twitter" || it.platform === "facebook") return "text";
  if (it.platform === "xiaohongshu" || it.platform === "rednote" || it.platform === "instagram") return "images";
  return "video";
}
function toLibrary(it) {
  return {
    id: `collect:${it.id}`,
    source: "collect",
    platform: it.platform,
    title: it.title,
    ...it.author ? { author: it.author } : {},
    ...it.url ? { url: it.url } : {},
    kind: libraryKind(it),
    ...it.raw.likes ? { metric: it.raw.likes } : {},
    likes: typeof it.likes === "number" ? it.likes : null,
    ...it.publishedAt ? { publishedAt: it.publishedAt } : {},
    at: it.at
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/monx.ts
var import_i18n26 = require("npm:@totalclaw/i18n");
var F_MONX = `${DATA_DIR}/monx.json`;
var F_RECORDS = `${DATA_DIR}/monx-records.json`;
var F_CORE_MONITORS = `${DATA_DIR}/monitors.json`;
var F_CORE_WORKS = `${DATA_DIR}/works.json`;
var MAX_SCREENS2 = 100;
var MAX_BACKFILL = 200;
var DEEP_SCREENS = 30;
var DEEP_MIN_HOURS = 6;
var SCREEN_GAP_MS = 4e3;
var FLUSH_AT3 = 8e3;
var MAX_SEEN = 3e3;
var MAX_RECORDS = 8e3;
var MAX_RECORDS_PER_MONITOR = 2e3;
var INTERVALS2 = [0, 1, 3, 6, 12, 24];
function defaultExtra(id) {
  return { id, screens: 1, backfill: 0, filters: {}, active: true, muted: false, runs: 0 };
}
var MonitorPlus = class {
  constructor(core, fetchUrl) {
    this.core = core;
    this.fetchUrl = fetchUrl;
  }
  runs = /* @__PURE__ */ new Map();
  suppressed = /* @__PURE__ */ new Map();
  // ── 存储 ──
  load() {
    const f = this.core.io.read(F_MONX, {});
    return { extras: f.extras && typeof f.extras === "object" ? f.extras : {}, seen: f.seen && typeof f.seen === "object" ? f.seen : {} };
  }
  store(f) {
    this.core.io.write(F_MONX, f);
  }
  records() {
    const f = this.core.io.read(F_RECORDS, {});
    return Array.isArray(f.items) ? f.items : [];
  }
  writeRecords(items) {
    this.core.io.write(F_RECORDS, { items });
  }
  monitors() {
    const f = this.core.io.read(F_CORE_MONITORS, {});
    return Array.isArray(f.items) ? f.items : [];
  }
  monitor(id) {
    const m = this.monitors().find((x) => x.id === String(id));
    if (!m) throw new CreatorHubError("NOT_FOUND", (0, import_i18n26.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u76D1\u63A7"));
    return m;
  }
  extra(id) {
    return { ...defaultExtra(id), ...this.load().extras[id] || {} };
  }
  extras() {
    const f = this.load();
    const out = {};
    for (const m of this.monitors()) out[m.id] = { ...defaultExtra(m.id), ...f.extras[m.id] || {} };
    return out;
  }
  api() {
    if (typeof this.core.saveMonitor !== "function" || typeof this.core.removeMonitor !== "function") {
      throw new CreatorHubError("UNAVAILABLE", (0, import_i18n26.t)("\u76D1\u63A7\u5E95\u5EA7\u4E0D\u53EF\u7528\uFF0C\u8BF7\u5347\u7EA7\u5DE5\u4F5C\u53F0"));
    }
    return this.core;
  }
  /**
   * 公共底座的「新内容」提醒：附加流程正在跑这条监控时先压住（结束时按筛选后的结果由这里发）；静音的监控不发。
   * 底座的去重键是「监控 id:时刻」，按它认是哪条监控；认不出就照常发（宁可多一条提醒）。
   */
  installNotifyGuard() {
    const core = this.core;
    const original = core.notify.bind(core);
    core.notify = (event, title, body, key) => {
      if (event === "monitor_new" && key) {
        const mid = String(key).split(":")[0];
        if (this.runs.has(mid)) {
          this.suppressed.set(mid, { title, body, key });
          return;
        }
        if (this.load().extras[mid]?.muted) return;
      }
      original(event, title, body, key);
    };
  }
  // ── 配置 ──
  /** 新建 / 编辑监控（公共底座存监控本身，这里存附加设置） */
  save(input) {
    const api = this.api();
    const id = input.id ? String(input.id) : "";
    const f = this.load();
    const prev = id ? { ...defaultExtra(id), ...f.extras[id] || {} } : null;
    const requested = INTERVALS2.includes(Number(input.intervalHours)) ? Number(input.intervalHours) : 0;
    const active2 = input.active === void 0 ? prev?.active ?? true : !!input.active;
    const screens = Math.min(MAX_SCREENS2, Math.max(1, Math.floor(Number(input.screens)) || prev?.screens || 1));
    if (screens > DEEP_SCREENS && requested > 0 && requested < DEEP_MIN_HOURS) {
      throw new CreatorHubError("TOO_DEEP", (0, import_i18n26.t)("\u6BCF\u8F6E\u8BFB {n} \u5C4F\u4EE5\u4E0A\u7684\u76D1\u63A7\uFF0C\u81EA\u52A8\u68C0\u67E5\u95F4\u9694\u81F3\u5C11 {h} \u5C0F\u65F6\uFF08\u7FFB\u5F97\u6DF1\u5C31\u67E5\u5F97\u7A00\uFF09", { n: DEEP_SCREENS, h: DEEP_MIN_HOURS }));
    }
    const t = api.saveMonitor({ id: id || void 0, platform: input.platform, kind: input.kind, query: input.query, intervalHours: active2 ? requested : 0 });
    const tags = splitWords(input.tags, 8).map((x) => x.slice(0, 20));
    const extra = {
      ...prev || defaultExtra(t.id),
      id: t.id,
      screens,
      backfill: Math.min(MAX_BACKFILL, Math.max(0, Math.floor(Number(input.backfill)) || 0)),
      filters: normalizeMonitorFilters(input.filters),
      active: active2,
      muted: input.muted === void 0 ? prev?.muted ?? false : !!input.muted
    };
    const note = tidyText(String(input.note ?? "")).slice(0, 120);
    const group = tidyText(String(input.group ?? "")).slice(0, 30);
    if (note) extra.note = note;
    else delete extra.note;
    if (group) extra.group = group;
    else delete extra.group;
    if (tags.length) extra.tags = tags;
    else delete extra.tags;
    if (active2) delete extra.pausedInterval;
    else extra.pausedInterval = requested;
    f.extras[t.id] = extra;
    this.store(f);
    this.core.audit("monx.save", `${t.query.slice(0, 60)} \xB7 ${screens}`, t.platform);
    return { monitor: t, extra };
  }
  /** 暂停 / 启用（E09）：暂停 = 公共监控改只手动，原间隔记下来；启用 = 还原 */
  setActive(ids3, active2) {
    const api = this.api();
    const list = (Array.isArray(ids3) ? ids3 : [ids3]).map(String);
    const f = this.load();
    let n = 0;
    for (const id of list) {
      const m = this.monitors().find((x) => x.id === id);
      if (!m) continue;
      const ex = { ...defaultExtra(id), ...f.extras[id] || {} };
      if (ex.active === active2) continue;
      if (!active2) {
        ex.pausedInterval = m.intervalHours;
        api.saveMonitor({ id, platform: m.platform, kind: m.kind, query: m.query, intervalHours: 0 });
      } else {
        api.saveMonitor({ id, platform: m.platform, kind: m.kind, query: m.query, intervalHours: ex.pausedInterval ?? m.intervalHours });
        delete ex.pausedInterval;
      }
      ex.active = active2;
      f.extras[id] = ex;
      n += 1;
    }
    this.store(f);
    if (n) this.core.audit(active2 ? "monx.enable" : "monx.pause", String(n));
    return n;
  }
  setMuted(id, muted) {
    const m = this.monitor(id);
    const f = this.load();
    const ex = { ...defaultExtra(m.id), ...f.extras[m.id] || {}, muted };
    f.extras[m.id] = ex;
    this.store(f);
    this.core.audit("monx.mute", `${m.query.slice(0, 60)} \xB7 ${muted ? "on" : "off"}`, m.platform);
    return ex;
  }
  /** 批量删除（E09）；withRecords = 连同作品记录一起删 */
  remove(ids3, withRecords) {
    const api = this.api();
    const list = new Set((Array.isArray(ids3) ? ids3 : [ids3]).map(String));
    let n = 0;
    for (const id of list) {
      if (this.runs.has(id)) throw new CreatorHubError("BUSY", (0, import_i18n26.t)("\u8FD9\u6761\u76D1\u63A7\u6B63\u5728\u8BFB\u53D6\uFF0C\u7B49\u5B83\u7ED3\u675F\u518D\u5220"));
      api.removeMonitor(id);
      n += 1;
    }
    const f = this.load();
    for (const id of list) {
      delete f.extras[id];
      delete f.seen[id];
    }
    this.store(f);
    if (withRecords) this.writeRecords(this.records().filter((r) => !list.has(r.monitorId)));
    this.core.audit("monx.remove", `${n}${withRecords ? " +records" : ""}`);
    return n;
  }
  // ── 一轮运行（渲染层驱动：monitor.begin → 读第一屏 → monitor.ingest → 这里 prepare/ingest/screen/finish） ──
  prepare(id) {
    const m = this.monitor(id);
    const ex = this.extra(m.id);
    const f = this.load();
    let seen = f.seen[m.id] || [];
    if (!seen.length && Array.isArray(m.runs) && m.runs.length) {
      seen = legacySeen(m);
      f.seen[m.id] = seen;
      this.store(f);
    }
    const first = seen.length === 0 && ex.runs === 0;
    const plan = first && ex.backfill > 0 ? Math.max(ex.screens, Math.min(20, Math.ceil(ex.backfill / 8))) : ex.screens;
    this.runs.set(m.id, {
      id: m.id,
      delta: new ScreenDelta(),
      pending: [],
      links: /* @__PURE__ */ new Map(),
      stagnant: 0,
      screens: 0,
      read: 0,
      recorded: 0,
      fresh: 0,
      filtered: 0,
      backfilled: 0,
      first,
      plan,
      lastScreenAt: 0
    });
    this.suppressed.delete(m.id);
    return { screens: plan, gapMs: SCREEN_GAP_MS, first };
  }
  /** 往下读下一屏之前：过风控闸门 + 屏间隔 */
  screen(id, trigger) {
    const run2 = this.runs.get(String(id));
    if (!run2) throw new CreatorHubError("BAD_STATE", (0, import_i18n26.t)("\u8FD9\u8F6E\u76D1\u63A7\u5DF2\u7ECF\u7ED3\u675F"));
    const m = this.monitor(id);
    this.core.gate(m.platform, trigger === "schedule" ? "auto" : "manual");
    const wait = run2.lastScreenAt + SCREEN_GAP_MS - this.core.now();
    return wait > 0 ? { waitMs: wait } : { ok: true };
  }
  async ingest(id, page, screen) {
    const run2 = this.runs.get(String(id));
    if (!run2) throw new CreatorHubError("BAD_STATE", (0, import_i18n26.t)("\u8FD9\u8F6E\u76D1\u63A7\u5DF2\u7ECF\u7ED3\u675F"));
    const m = this.monitor(id);
    const def = this.core.def(m.platform);
    const ex = this.extra(m.id);
    const risk = detectRisk(page);
    if (risk) {
      const why = this.core.trip(def.id, risk);
      run2.stop = "risk";
      run2.message = why;
      return { recorded: run2.recorded, fresh: run2.fresh, stop: "risk", message: why };
    }
    if (!urlBelongsToPlatform(def, page.url)) {
      run2.stop = "error";
      run2.message = (0, import_i18n26.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F {p0} \u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: platformLabel(def.id), p1: String(page.url || "").slice(0, 80) });
      return { recorded: run2.recorded, fresh: run2.fresh, stop: "error", message: run2.message };
    }
    const s2 = Math.max(1, Math.floor(Number(screen)) || 1);
    run2.screens = Math.max(run2.screens, s2);
    run2.lastScreenAt = this.core.now();
    const d = run2.delta.feed(page);
    for (const [t, h] of page.links || []) if (h && !run2.links.has(h)) run2.links.set(h, t);
    if (d.blocks === 0) run2.stagnant += 1;
    else {
      run2.stagnant = 0;
      run2.pending.push(d.page);
    }
    const last = s2 >= run2.plan || run2.stagnant >= 2;
    const pendingLen = run2.pending.reduce((n, p) => n + p.text.length, 0);
    if (last || pendingLen >= FLUSH_AT3) {
      try {
        await this.flush(run2, m, def, page);
      } catch (e) {
        if (s2 === 1) run2.failed = true;
        run2.stop = "error";
        run2.message = e?.message || String(e);
        return { recorded: run2.recorded, fresh: run2.fresh, stop: "error", message: run2.message };
      }
    }
    this.core.readOk(def.id);
    const cap = ex.filters.perRunCap || 1e3;
    if (run2.recorded >= cap) run2.stop = "cap";
    else if (run2.stagnant >= 2) run2.stop = "stagnant";
    return { recorded: run2.recorded, fresh: run2.fresh, ...run2.stop ? { stop: run2.stop } : {} };
  }
  async flush(run2, m, def, page) {
    if (!run2.pending.length) return;
    const merged = mergePages(run2.pending);
    run2.pending = [];
    const full = { url: page.url, title: page.title, text: "", links: [...run2.links].map(([h, t]) => [t, h]) };
    const found = [];
    for (const text of chunkText(merged.text, BATCH_TEXT_LIMIT)) {
      const part = { ...merged, text };
      const json = await this.core.llmJson("monitor", feedPrompt(platformLabel(def.id), monitorWhat(m), part));
      found.push(...verifyFeedItems(def.id, json?.items, part, full).items);
    }
    this.consider(run2, m, found);
  }
  /** 新旧判断 + 回填 + 筛选 + 每轮上限，落盘 */
  consider(run2, m, items) {
    if (!items.length) return;
    const f = this.load();
    const ex = { ...defaultExtra(m.id), ...f.extras[m.id] || {} };
    const seen = new Set(f.seen[m.id] || []);
    const cap = ex.filters.perRunCap || 1e3;
    const now = this.core.now();
    const add = [];
    for (const it of items) {
      run2.read += 1;
      const tid = titleSeenId(m.platform, it.title);
      if (seen.has(it.id) || seen.has(tid)) continue;
      seen.add(it.id);
      seen.add(tid);
      const why = monitorPasses(it, ex.filters, now);
      if (run2.first) {
        if (run2.backfilled >= ex.backfill) continue;
        if (why) {
          run2.filtered += 1;
          continue;
        }
        run2.backfilled += 1;
      } else if (why) {
        run2.filtered += 1;
        continue;
      }
      if (run2.recorded >= cap) continue;
      add.push(toRecord(m, it, !run2.first, now));
      run2.recorded += 1;
      if (!run2.first) run2.fresh += 1;
    }
    f.seen[m.id] = [...seen].slice(-MAX_SEEN);
    this.store(f);
    if (add.length) {
      const all = [...add, ...this.records()];
      const per = /* @__PURE__ */ new Map();
      const keep = [];
      for (const r of all) {
        const n = (per.get(r.monitorId) || 0) + 1;
        per.set(r.monitorId, n);
        if (n <= MAX_RECORDS_PER_MONITOR && keep.length < MAX_RECORDS) keep.push(r);
      }
      this.writeRecords(keep);
    }
  }
  /** 一轮结束：把攒着的交模型、记小结、按筛选后的结果提醒（静音不发） */
  async finish(id, error) {
    const mid = String(id);
    const run2 = this.runs.get(mid);
    if (!run2) return null;
    const m = this.monitors().find((x) => x.id === mid);
    try {
      if (m && run2.pending.length && run2.stop !== "risk") {
        try {
          await this.flush(run2, m, this.core.def(m.platform), { url: "", title: "", text: "", links: [] });
        } catch (e) {
          run2.message = run2.message || e?.message || String(e);
        }
      }
    } finally {
      this.runs.delete(mid);
    }
    const err = error ? tidyText(String(error)).slice(0, 200) : "";
    const summary = {
      at: this.core.now(),
      screens: run2.screens,
      read: run2.read,
      recorded: run2.recorded,
      fresh: run2.fresh,
      filtered: run2.filtered,
      first: run2.first,
      ...run2.stop ? { stop: run2.stop } : err ? { stop: "error" } : {},
      ...run2.message || err ? { message: (run2.message || err).slice(0, 300) } : {}
    };
    if (!m) return summary;
    const f = this.load();
    const ex = { ...defaultExtra(mid), ...f.extras[mid] || {} };
    ex.runs += 1;
    ex.lastSummary = summary;
    f.extras[mid] = ex;
    this.store(f);
    const held = this.suppressed.get(mid);
    this.suppressed.delete(mid);
    if (!ex.muted) {
      if (run2.fresh > 0) {
        const fresh = this.records().filter((r) => r.monitorId === mid && r.isNew).slice(0, 3);
        this.core.notify(
          "monitor_new",
          (0, import_i18n26.t)("{p0}\u300C{p1}\u300D\u51FA\u73B0 {n} \u6761\u65B0\u4F5C\u54C1", { p0: platformLabel(m.platform), p1: m.query.slice(0, 30), n: run2.fresh }),
          fresh.map((x) => `\xB7 ${x.title.slice(0, 40)}`).join("\n"),
          `monx:${mid}:${summary.at}`
        );
      } else if (held && (run2.failed || run2.read === 0) && run2.stop !== "risk") {
        this.core.notify("monitor_new", held.title, held.body, `monx:${held.key}`);
      }
    }
    this.core.audit("monx.run", `${m.query.slice(0, 60)} \xB7 ${summary.screens} / ${summary.recorded} / ${summary.fresh}`, m.platform);
    return summary;
  }
  // ── 作品记录（E10） ──
  removeRecords(ids3) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String));
    const all = this.records();
    const keep = all.filter((r) => !want.has(r.id));
    this.writeRecords(keep);
    if (all.length !== keep.length) this.core.audit("monx.records.remove", String(all.length - keep.length));
    return all.length - keep.length;
  }
  /**
   * 带去发布：只认你本人的作品 —— 这条在「本账号作品」列表里（链接相同；没有链接才比标题），
   * 或这条监控的就是你在「平台账号」里填的本人主页。别人的作品一律不能转发。
   */
  forward(id) {
    const r = this.records().find((x) => x.id === String(id));
    if (!r) throw new CreatorHubError("NOT_FOUND", (0, import_i18n26.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u8BB0\u5F55"));
    if (!this.isOwn(r)) {
      throw new CreatorHubError("NOT_OWN", (0, import_i18n26.t)("\u53EA\u80FD\u5E26\u53BB\u53D1\u5E03\u4F60\u672C\u4EBA\u8D26\u53F7\u7684\u4F5C\u54C1\uFF1A\u8FD9\u6761\u4E0D\u5728\u4F60\u7684\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u91CC\uFF0C\u4E5F\u4E0D\u662F\u4F60\u672C\u4EBA\u4E3B\u9875\u4E0A\u7684\u3002\u522B\u4EBA\u7684\u4F5C\u54C1\u4E0D\u80FD\u8F6C\u53D1\u3001\u4E0D\u80FD\u4E0B\u8F7D\u3002"));
    }
    this.core.audit("monx.forward", r.title.slice(0, 60), r.platform);
    return { platform: r.platform, ...r.url ? { url: r.url } : {}, title: r.title };
  }
  isOwn(r) {
    const m = this.monitors().find((x) => x.id === r.monitorId);
    const profileUrl = this.core.account(r.platform)?.profileUrl;
    if (m?.kind === "profile" && profileUrl && (samePage(m.query, profileUrl) || urlHasPrefix(m.query, profileUrl))) return true;
    const works = this.core.io.read(F_CORE_WORKS, {}).byPlatform?.[r.platform]?.items || [];
    return works.some((w) => r.url ? !!w.url && samePage(w.url, r.url) : compactText(w.title) === compactText(r.title));
  }
  // ── 识别目标（E11） ──
  async detect(text, platformHint) {
    const raw = String(text || "").trim().slice(0, 2e3);
    if (!raw) throw new CreatorHubError("EMPTY", (0, import_i18n26.t)("\u8BF7\u7C98\u8D34\u4E3B\u9875\u94FE\u63A5\u3001\u5206\u4EAB\u6587\u6848\u6216 @\u7528\u6237\u540D"));
    const defs = this.core.platforms();
    const hint = isCreatorPlatformId(platformHint) ? this.core.def(platformHint) : null;
    if (/^@[A-Za-z0-9_.-]{1,60}$/.test(raw)) {
      if (!hint) throw new CreatorHubError("NEED_PLATFORM", (0, import_i18n26.t)("@\u7528\u6237\u540D\u8981\u5148\u9009\u5E73\u53F0"));
      const url = handleToProfile(hint, raw);
      if (!url) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n26.t)("{p0} \u4E0D\u80FD\u6309 @\u7528\u6237\u540D\u76F4\u8FBE\u4E3B\u9875\uFF0C\u8BF7\u7C98\u8D34\u4E3B\u9875\u94FE\u63A5", { p0: platformLabel(hint.id) }));
      return { platform: hint.id, url, kind: "profile", via: "handle" };
    }
    const urls = extractUrls2(raw);
    if (!urls.length) throw new CreatorHubError("NO_URL", (0, import_i18n26.t)("\u6CA1\u8BA4\u51FA\u94FE\u63A5\uFF1A\u8BF7\u7C98\u8D34\u4E3B\u9875\u94FE\u63A5\u3001\u5206\u4EAB\u6587\u6848\uFF0C\u6216 @\u7528\u6237\u540D\uFF08TikTok / Instagram / X / YouTube\uFF09"));
    let target = urls.find((u) => !isShortLink2(u) && platformOfUrl(defs, u)) || urls[0];
    let via = "link";
    if (isShortLink2(target)) {
      target = await this.follow(target);
      via = "short";
    }
    const clean = cleanShareUrl(target);
    if (!clean) throw new CreatorHubError("BAD_URL", (0, import_i18n26.t)("\u94FE\u63A5\u65E0\u6548"));
    const platform = platformOfUrl(defs, clean) || hint?.id || "";
    if (!platform) throw new CreatorHubError("BAD_URL", (0, import_i18n26.t)("\u8BA4\u4E0D\u51FA\u662F\u54EA\u4E2A\u5E73\u53F0\u7684\u94FE\u63A5"));
    const def = this.core.def(platform);
    if (!urlBelongsToPlatform(def, clean)) throw new CreatorHubError("BAD_URL", (0, import_i18n26.t)("\u8FD9\u4E0D\u662F {p0} \u7684\u94FE\u63A5", { p0: platformLabel(def.id) }));
    if (!def.monitor.profile) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n26.t)("{p0} \u6682\u4E0D\u652F\u6301\u4E3B\u9875\u76D1\u63A7", { p0: platformLabel(def.id) }));
    const c = classifyTarget(def.id, clean);
    if (c.kind === "work" && c.profile && urlBelongsToPlatform(def, c.profile)) return { platform: def.id, url: c.profile, kind: "profile", via, derived: true };
    return { platform: def.id, url: clean, kind: c.kind, via };
  }
  /** 短链：只跟跳转、看落到哪（不读内容） */
  async follow(url) {
    if (!this.fetchUrl) throw new CreatorHubError("UNAVAILABLE", (0, import_i18n26.t)("\u5F53\u524D\u7248\u672C\u4E0D\u80FD\u89E3\u6790\u77ED\u94FE\uFF0C\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u6253\u5F00\u540E\u590D\u5236\u5B8C\u6574\u5730\u5740"));
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 8e3);
    try {
      const res = await this.fetchUrl(url, { method: "GET", signal: ctl.signal });
      try {
        void res.body?.cancel?.();
      } catch {
      }
      const final = String(res.url || "");
      if (!/^https?:\/\//i.test(final)) throw new Error("no url");
      return final;
    } catch {
      throw new CreatorHubError("SHORT_LINK", (0, import_i18n26.t)("\u77ED\u94FE\u6CA1\u89E3\u6790\u51FA\u6765\uFF1A\u8BF7\u5728\u6D4F\u89C8\u5668\u91CC\u6253\u5F00\u5B83\uFF0C\u518D\u590D\u5236\u5730\u5740\u680F\u91CC\u7684\u5B8C\u6574\u5730\u5740"));
    } finally {
      clearTimeout(timer);
    }
  }
  // ── 给别的功能区的摘要 ──
  libraryItems() {
    return this.records().slice(0, 3e3).map((r) => ({
      id: `monitor:${r.id}`,
      source: "monitor",
      platform: r.platform,
      title: r.title,
      ...r.author ? { author: r.author } : {},
      ...r.url ? { url: r.url } : {},
      kind: libraryKind({ platform: r.platform, kind: r.media }),
      ...r.raw.likes ? { metric: r.raw.likes } : {},
      likes: typeof r.likes === "number" ? r.likes : null,
      ...r.publishedAt ? { publishedAt: r.publishedAt } : {},
      at: r.at
    }));
  }
  /** 当前方案允许的最短自动间隔（界面置灰低于它的档位） */
  minInterval() {
    return SCENARIOS[scenarioOf(this.core.settings().scenario)].minIntervalHours;
  }
};
function monitorWhat(m) {
  return m.kind === "keyword" ? `\u5173\u952E\u8BCD\u300C${m.query}\u300D\u7684\u516C\u5F00\u641C\u7D22\u7ED3\u679C\u9875` : `\u516C\u5F00\u4E3B\u9875 ${m.query}`;
}
function titleSeenId(platform, title) {
  return stableId(platform, `t:${compactText(title).slice(0, 60)}`);
}
function legacySeen(m) {
  const out = /* @__PURE__ */ new Set();
  for (const r of m.runs || []) {
    for (const x of r.items || []) {
      const key = String(x.key || "");
      if (key) out.add(stableId(m.platform, key.startsWith("t:") ? key : `u:${key}`));
      if (x.title) out.add(titleSeenId(m.platform, x.title));
    }
  }
  return [...out].slice(-MAX_SEEN);
}
function toRecord(m, it, isNew, now) {
  return {
    id: `${m.id}:${it.id}`,
    monitorId: m.id,
    platform: m.platform,
    kind: m.kind,
    query: m.query,
    title: it.title,
    ...it.author ? { author: it.author } : {},
    ...it.authorId ? { authorId: it.authorId } : {},
    ...it.url ? { url: it.url } : {},
    ...it.likes !== void 0 ? { likes: it.likes } : {},
    ...it.comments !== void 0 ? { comments: it.comments } : {},
    ...it.plays !== void 0 ? { plays: it.plays } : {},
    raw: it.raw,
    ...it.publishedAt ? { publishedAt: it.publishedAt } : {},
    media: it.kind,
    isNew,
    at: now
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/page.ts
var TEXT_LIMIT2 = 6e4;
var LINK_LIMIT2 = 400;
function cleanPage2(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || "").slice(0, 2e3),
    title: String(p.title || "").slice(0, 300),
    text: String(p.text || "").slice(0, TEXT_LIMIT2),
    links: links.filter((l) => Array.isArray(l) && l.length >= 2).slice(0, LINK_LIMIT2).map(([t, h]) => [String(t || "").slice(0, 200), String(h || "").slice(0, 2e3)]),
    media: []
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/collect/index.ts
var ids2 = (v) => (Array.isArray(v) ? v : v === void 0 || v === null || v === "" ? [] : [v]).map(String).slice(0, 2e3);
function register5(core, h, env) {
  const collect = new CollectService(core);
  const fetchUrl = typeof env.sessionFetch === "function" ? (url, init) => env.sessionFetch(url, init) : void 0;
  const monx = new MonitorPlus(core, fetchUrl);
  const danmaku = new DanmakuService(core);
  monx.installNotifyGuard();
  const exportRows2 = async (p, title, base, sheet, rows) => {
    const name = `${base}-${localDate(core.now())}-${core.now() % 1e5}.xlsx`;
    const file = p.pick === false ? (0, import_node_path24.join)(core.downloadDir(), name) : await env.savePath(title, name, "xlsx", "Excel");
    if (!file) return { file: "", rows: 0 };
    (0, import_node_fs23.mkdirSync)((0, import_node_path24.dirname)(file), { recursive: true });
    return { file, rows: writeSheet(file, sheet, rows) };
  };
  h("collect.caps", () => ({
    caps: FILTER_CAPS,
    platforms: core.platforms().filter((d) => d.urls.search && d.monitor.keyword && FILTER_CAPS[d.id]).map((d) => d.id),
    limits: { keywords: MAX_KEYWORDS, perKeyword: MAX_PER_KEYWORD, screens: MAX_SCREENS }
  }));
  h("collect.preview", (p) => {
    const def = core.def(p.platform);
    const o = { sort: p.sort, period: p.period, kind: p.kind, minLikes: Math.max(0, Number(p.minLikes) || 0), ytDuration: p.ytDuration };
    return { url: buildSearchUrl(def, String(p.keyword || "").slice(0, 200), o, core.now()) };
  });
  h("collect.job.save", (p) => collect.saveJob(p || {}));
  h("collect.job.list", () => ({ jobs: collect.list() }));
  h("collect.job.get", (p) => ({ job: collect.job(p.id) }));
  h("collect.job.remove", (p) => ({ removed: collect.removeJobs(ids2(p.ids ?? p.id)) }));
  h("collect.job.start", (p) => collect.start(p.id, p.mode));
  h("collect.job.next", (p) => collect.next(p.id, p.trigger));
  h("collect.job.ingest", (p) => collect.ingest(p.id, p.unit, p.screen, cleanPage2(p.page)));
  h("collect.job.fail", (p) => collect.fail(p.id, p.unit, p.error));
  h("collect.job.stop", (p) => collect.stop(p.id, p.reason, p.message));
  h("collect.job.autoDue", () => ({ id: collect.autoDue() }));
  h("collect.items", (p) => {
    const job = collect.job(p.id);
    let items = collect.items(job.id);
    if (p.platform) items = items.filter((x) => x.platform === p.platform);
    if (p.keyword) items = items.filter((x) => x.keyword === p.keyword);
    if (p.q) items = items.filter((x) => matchesAllWords(`${x.title} ${x.author || ""} ${x.authorId || ""} ${x.keyword}`, String(p.q)));
    return { items, total: job.items };
  });
  h("collect.items.remove", (p) => ({ removed: collect.removeItems(p.id, ids2(p.ids)) }));
  h("collect.export", async (p) => {
    const job = collect.job(p.id);
    const want = new Set(ids2(p.ids));
    const list = collect.items(job.id).filter((x) => !want.size || want.has(x.id));
    if (!list.length) throw new CreatorHubError("EMPTY", (0, import_i18n27.t)("\u8FD8\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u7ED3\u679C"));
    const base = `${(0, import_i18n27.t)("\u5173\u952E\u8BCD\u91C7\u96C6")}-${job.name.replace(/[\\/:*?"<>|\s]+/g, "_").slice(0, 30)}`;
    const r = await exportRows2(p, (0, import_i18n27.t)("\u5BFC\u51FA\u91C7\u96C6\u7ED3\u679C"), base, (0, import_i18n27.t)("\u91C7\u96C6\u7ED3\u679C"), collectRows(list));
    if (r.file) core.audit("collect.export", `${job.name} \xB7 ${r.rows}`);
    return r;
  });
  h("monx.list", () => ({
    extras: monx.extras(),
    minIntervalHours: monx.minInterval(),
    limits: { screens: MAX_SCREENS2, backfill: MAX_BACKFILL, deepScreens: DEEP_SCREENS, deepMinHours: DEEP_MIN_HOURS },
    counts: monx.records().reduce((acc, r) => {
      const c = acc[r.monitorId] || (acc[r.monitorId] = { total: 0, fresh: 0 });
      c.total += 1;
      if (r.isNew) c.fresh += 1;
      return acc;
    }, {})
  }));
  h("monx.save", (p) => monx.save(p || {}));
  h("monx.active", (p) => ({ changed: monx.setActive(ids2(p.ids ?? p.id), !!p.active) }));
  h("monx.mute", (p) => monx.setMuted(p.id, !!p.muted));
  h("monx.remove", (p) => ({ removed: monx.remove(ids2(p.ids ?? p.id), !!p.withRecords) }));
  h("monx.prepare", (p) => monx.prepare(p.id));
  h("monx.screen", (p) => monx.screen(p.id, p.trigger));
  h("monx.ingest", (p) => monx.ingest(p.id, cleanPage2(p.page), p.screen));
  h("monx.finish", (p) => monx.finish(p.id, p.error));
  const filterRecords = (p) => {
    let list = monx.records();
    const mids = new Set(ids2(p.monitorIds ?? p.monitorId));
    if (mids.size) list = list.filter((r) => mids.has(r.monitorId));
    if (p.platform) list = list.filter((r) => r.platform === p.platform);
    if (p.onlyNew) list = list.filter((r) => r.isNew);
    if (p.q) list = list.filter((r) => matchesAllWords(`${r.title} ${r.author || ""} ${r.authorId || ""} ${r.query}`, String(p.q)));
    const want = new Set(ids2(p.ids));
    if (want.size) list = list.filter((r) => want.has(r.id));
    return list;
  };
  h("monx.records", (p) => {
    const list = filterRecords(p || {});
    const limit = Math.min(2e3, Math.max(1, Math.floor(Number(p?.limit)) || 500));
    const own = new Set(list.slice(0, limit).filter((r) => monx.isOwn(r)).map((r) => r.id));
    return { items: list.slice(0, limit).map((r) => ({ ...r, own: own.has(r.id) })), total: list.length };
  });
  h("monx.records.remove", (p) => ({ removed: monx.removeRecords(ids2(p.ids)) }));
  h("monx.export", async (p) => {
    const list = filterRecords(p || {});
    if (!list.length) throw new CreatorHubError("EMPTY", (0, import_i18n27.t)("\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u4F5C\u54C1\u8BB0\u5F55"));
    const r = await exportRows2(p, (0, import_i18n27.t)("\u5BFC\u51FA\u4F5C\u54C1\u8BB0\u5F55"), (0, import_i18n27.t)("\u76D1\u63A7\u4F5C\u54C1\u8BB0\u5F55"), (0, import_i18n27.t)("\u4F5C\u54C1\u8BB0\u5F55"), monitorRows(list));
    if (r.file) core.audit("monx.export", String(r.rows));
    return r;
  });
  h("monx.forward", (p) => monx.forward(p.id));
  h("monx.detect", (p) => monx.detect(p.text, p.platform));
  h("danmaku.list", () => ({ targets: danmaku.list(), fresh: danmaku.fresh(), platforms: DANMAKU_PLATFORMS }));
  h("danmaku.entry", (p) => danmaku.entry(p.platform));
  h("danmaku.peek", (p) => danmaku.peek(p.platform));
  h("danmaku.check", (p) => danmaku.checkPage(p.platform, cleanPage2(p.page)));
  h("danmaku.target.save", (p) => danmaku.save(p || {}));
  h("danmaku.target.remove", (p) => ({ removed: danmaku.remove(ids2(p.ids ?? p.id), !!p.withRecords) }));
  h("danmaku.target.enable", (p) => ({ changed: danmaku.setEnabled(ids2(p.ids ?? p.id), !!p.enabled) }));
  h("danmaku.due", () => ({ ids: danmaku.due() }));
  h("danmaku.begin", (p) => danmaku.begin(p.id, p.trigger));
  h("danmaku.screen", (p) => danmaku.ingest(p.id, p.screen, cleanPage2(p.page)));
  h("danmaku.finish", (p) => danmaku.finish(p.id, p.error));
  h("danmaku.resume", (p) => danmaku.resume(p.id));
  h("danmaku.records", (p) => {
    let list = danmaku.records(p?.targetId || void 0);
    if (p?.q) list = list.filter((r) => matchesAllWords(`${r.text} ${r.videoTitle || ""}`, String(p.q)));
    if (p?.onlyNew) list = list.filter((r) => r.isNew && !r.acked);
    const limit = Math.min(5e3, Math.max(1, Math.floor(Number(p?.limit)) || 1e3));
    return { items: list.slice(0, limit), total: list.length };
  });
  h("danmaku.records.remove", (p) => ({ removed: danmaku.removeRecords(ids2(p.ids)) }));
  h("danmaku.ack", () => ({ acked: danmaku.ack() }));
  h("danmaku.export", async (p) => {
    let list = danmaku.records(p?.targetId || void 0);
    const want = new Set(ids2(p?.ids));
    if (want.size) list = list.filter((r2) => want.has(`${r2.targetId}:${r2.id}`) || want.has(r2.id));
    if (!list.length) throw new CreatorHubError("EMPTY", (0, import_i18n27.t)("\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u5F39\u5E55"));
    const r = await exportRows2(p || {}, (0, import_i18n27.t)("\u5BFC\u51FA\u5F39\u5E55"), (0, import_i18n27.t)("\u4F5C\u54C1\u5F39\u5E55"), (0, import_i18n27.t)("\u5F39\u5E55"), danmakuRows(list));
    if (r.file) core.audit("danmaku.export", String(r.rows));
    return r;
  });
  env.provide("collect.libraryItems", () => collect.libraryItems());
  env.provide("monx.libraryItems", () => monx.libraryItems());
  env.bootPart("collect", () => {
    const fromCollect = collect.recent(12).map((it) => ({
      platform: it.platform,
      title: it.title,
      ...it.author ? { author: it.author } : {},
      ...it.raw.likes ? { metric: it.raw.likes } : {},
      ...it.url ? { url: it.url } : {},
      at: it.at,
      source: "collect"
    }));
    const fromMonitor = monx.records().filter((r) => r.isNew).slice(0, 12).map((r) => ({
      platform: r.platform,
      title: r.title,
      ...r.author ? { author: r.author } : {},
      ...r.raw.likes ? { metric: r.raw.likes } : {},
      ...r.url ? { url: r.url } : {},
      at: r.at,
      source: "monitor"
    }));
    return { jobs: collect.list().length, recent: [...fromCollect, ...fromMonitor].sort((a, b2) => b2.at - a.at).slice(0, 12) };
  });
  env.bootPart("danmaku", () => ({ targets: danmaku.list().length, fresh: danmaku.fresh() }));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/index.ts
var import_node_path25 = require("node:path");
var import_node_fs24 = require("node:fs");
var import_i18n33 = require("npm:@totalclaw/i18n");
var import_workbenchLlm = require("host:apps/desktop-shell/src/main/services/workbenchLlm.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/service.ts
var XLSX5 = __toESM(require("npm:xlsx"));
var import_i18n32 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/interact/types.ts
var SYNC_INTERVALS = [0, 1, 3, 6, 12, 24];
var DM_PLATFORMS = ["douyin", "xiaohongshu", "bilibili", "instagram", "twitter", "facebook"];
var DM_RULE_PLATFORMS = ["xiaohongshu", "bilibili"];
var COMMENT_RULE_PLATFORMS = ["douyin", "xiaohongshu", "kuaishou", "bilibili", "instagram", "twitter", "facebook", "youtube"];
var DM_PIN_PLATFORMS = ["twitter", "facebook", "instagram"];

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/comments.ts
var import_i18n28 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/text.ts
var MIN2 = 6e4;
var HOUR3 = 60 * MIN2;
var DAY6 = 24 * HOUR3;
var REL_UNITS = [
  [/^(\d+)\s*(?:秒|s|sec|secs|seconds?)(?:钟)?\s*(?:前|ago)?$/i, 1e3],
  [/^(\d+)\s*(?:分钟|分|m|min|mins|minutes?)\s*(?:前|ago)?$/i, MIN2],
  [/^(\d+)\s*(?:小时|個小時|个小时|h|hr|hrs|hours?)\s*(?:前|ago)?$/i, HOUR3],
  [/^(\d+)\s*(?:天|日|d|days?)\s*(?:前|ago)$/i, DAY6],
  [/^(\d+)\s*(?:d)$/i, DAY6],
  [/^(\d+)\s*(?:周|週|星期|w|wk|weeks?)\s*(?:前|ago)?$/i, 7 * DAY6],
  [/^(\d+)\s*(?:个月|個月|月|mo|months?)\s*(?:前|ago)$/i, 30 * DAY6],
  [/^(\d+)\s*(?:年|y|yr|years?)\s*(?:前|ago)$/i, 365 * DAY6]
];
function atClock(base, dayOffset, hh, mm) {
  const d = new Date(base);
  d.setDate(d.getDate() + dayOffset);
  d.setHours(hh !== void 0 ? Number(hh) : 12, mm !== void 0 ? Number(mm) : 0, 0, 0);
  return d.getTime();
}
function parseRelativeTime(raw, base) {
  const s2 = normalizeText(String(raw ?? "")).replace(/^(?:发布于|编辑于|posted|edited)\s*/i, "").replace(/\s*·.*$/, "").trim();
  if (!s2) return null;
  if (/^(?:刚刚|刚才|just now|now|a moment ago)$/i.test(s2)) return base;
  for (const [re, unit] of REL_UNITS) {
    const m2 = re.exec(s2);
    if (m2) return base - Number(m2[1]) * unit;
  }
  let m = /^(昨天|yesterday|前天)\s*(?:(\d{1,2}):(\d{2}))?$/i.exec(s2);
  if (m) return atClock(base, m[1] === "\u524D\u5929" ? -2 : -1, m[2], m[3]);
  m = /^(?:今天|today)?\s*(\d{1,2}):(\d{2})$/i.exec(s2);
  if (m) {
    const t = atClock(base, 0, m[1], m[2]);
    return t > base + 5 * MIN2 ? t - DAY6 : t;
  }
  m = /^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?$/.exec(s2);
  if (m) {
    const t = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), m[4] ? Number(m[4]) : 12, m[5] ? Number(m[5]) : 0).getTime();
    return Number.isFinite(t) ? t : null;
  }
  m = /^(\d{1,2})[-/.月](\d{1,2})日?(?:\s+(\d{1,2}):(\d{2}))?$/.exec(s2);
  if (m) {
    const y = new Date(base).getFullYear();
    let t = new Date(y, Number(m[1]) - 1, Number(m[2]), m[3] ? Number(m[3]) : 12, m[4] ? Number(m[4]) : 0).getTime();
    if (t > base + DAY6) t = new Date(y - 1, Number(m[1]) - 1, Number(m[2]), m[3] ? Number(m[3]) : 12, m[4] ? Number(m[4]) : 0).getTime();
    return Number.isFinite(t) ? t : null;
  }
  return null;
}
function windowAround(normalized, anchor, before, after) {
  const a = normalizeText(anchor);
  const probe2 = a.slice(0, Math.min(a.length, 24));
  if (probe2.length < 1) return "";
  const at = normalized.indexOf(probe2);
  if (at < 0) return "";
  return normalized.slice(Math.max(0, at - before), at + a.length + after);
}
function textBefore(normalized, anchor, before) {
  const a = normalizeText(anchor);
  const probe2 = a.slice(0, Math.min(a.length, 24));
  if (!probe2) return null;
  const at = normalized.indexOf(probe2);
  if (at < 0) return null;
  return normalized.slice(Math.max(0, at - before), at);
}
function pageBlock(page) {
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
function linkOnPage(page, raw) {
  const want = stripHash3(String(raw || "").trim());
  if (!want) return "";
  for (const [, href] of page.links || []) if (stripHash3(href) === want) return want;
  return "";
}
function stripHash3(href) {
  try {
    const u = new URL(String(href || ""));
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    u.hash = "";
    return u.toString();
  } catch {
    return "";
  }
}
function compactLength(s2) {
  return [...compactText(s2)].length;
}
function charLength(s2) {
  return [...String(s2 || "")].length;
}
function sanitizeLayout(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const row of raw.slice(0, 800)) {
    if (!Array.isArray(row) || row.length < 2) continue;
    const x = Number(row[0]);
    const t = String(row[1] ?? "").slice(0, 300);
    if (!Number.isFinite(x) || x < -1e4 || x > 1e5 || !t.trim()) continue;
    out.push([Math.round(x), t]);
  }
  return out;
}
var TEXT_LIMIT3 = 6e4;
function cleanPage3(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || "").slice(0, 2e3),
    title: String(p.title || "").slice(0, 300),
    text: String(p.text || "").slice(0, TEXT_LIMIT3),
    links: links.filter((l) => Array.isArray(l) && l.length >= 2).slice(0, 200).map(([t, h]) => [String(t || "").slice(0, 200), String(h || "").slice(0, 2e3)])
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/comments.ts
var MAX_COMMENTS2 = 600;
var MAX_PER_PAGE = 60;
var DEFAULT_SYNC = { recentWorks: 5, lastDays: 7, pageDepth: 1, intervalHours: 0, includeList: true };
function normalizeSyncParams(raw, minIntervalHours) {
  const clamp = (v, lo, hi, d) => {
    const n = Math.round(Number(v));
    return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d;
  };
  let interval = Number(raw?.intervalHours);
  if (!SYNC_INTERVALS.includes(interval)) interval = DEFAULT_SYNC.intervalHours;
  if (interval > 0 && interval < minIntervalHours) interval = SYNC_INTERVALS.find((x) => x >= minIntervalHours) ?? 24;
  return {
    // 0 = 不逐条打开作品页，只读评论列表页（界面输入框本来就允许 0；以前这里夹到 1，存进去的和你填的不一样）
    recentWorks: clamp(raw?.recentWorks, 0, 20, DEFAULT_SYNC.recentWorks),
    lastDays: clamp(raw?.lastDays, 0, 365, DEFAULT_SYNC.lastDays),
    pageDepth: clamp(raw?.pageDepth, 0, 5, DEFAULT_SYNC.pageDepth),
    intervalHours: interval,
    includeList: raw?.includeList === void 0 ? DEFAULT_SYNC.includeList : !!raw.includeList
  };
}
function workTime(w) {
  return w.publishedAt ? parseRelativeTime(w.publishedAt, w.fetchedAt) : null;
}
function syncPlan(works, params, now) {
  const withUrl = works.map((w, i) => ({ w, i, at: workTime(w) })).filter((x) => !!x.w.url);
  const inRange = withUrl.filter((x) => !params.lastDays || x.at === null || now - x.at <= params.lastDays * 864e5);
  inRange.sort((a, b2) => a.at === null && b2.at === null ? a.i - b2.i : a.at === null ? 1 : b2.at === null ? -1 : b2.at - a.at || a.i - b2.i);
  return inRange.slice(0, params.recentWorks).map(({ w }) => ({ workId: w.id, title: w.title, url: w.url, ...w.publishedAt ? { publishedAt: w.publishedAt } : {} }));
}
function recentWorks(works) {
  const list = works.map((w, i) => ({ w, i, at: workTime(w) }));
  list.sort((a, b2) => a.at === null && b2.at === null ? a.i - b2.i : a.at === null ? 1 : b2.at === null ? -1 : b2.at - a.at || a.i - b2.i);
  return list.map(({ w }) => ({ id: w.id, title: w.title }));
}
function isWorkPage(def, workUrl, pageUrl2) {
  if (!workUrl || !pageUrl2) return false;
  if (samePage(workUrl, pageUrl2)) return true;
  if (!urlBelongsToPlatform(def, pageUrl2)) return false;
  try {
    const seg = new URL(workUrl).pathname.split("/").filter(Boolean).pop() || "";
    return seg.length >= 6 && new URL(pageUrl2).pathname.includes(seg);
  } catch {
    return false;
  }
}
function isOwnCommentsPage(def, pageUrl2, profileUrl) {
  if (def.worksOnProfile && profileUrl && urlHasPrefix(pageUrl2, profileUrl)) return true;
  return urlHasPrefix(pageUrl2, def.consolePrefix) || urlHasPrefix(pageUrl2, commentsPrefix(def));
}
function commentsReadPrompt(platformName, page, work) {
  return [
    work ? `\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u6574\u7406\u300C\u4ED6\u81EA\u5DF1\u7684\u4F5C\u54C1\u300D\u300A${work.title}\u300B\u5728${platformName}\u4F5C\u54C1\u9875\u8BC4\u8BBA\u533A\u91CC\u80FD\u770B\u5230\u7684\u8BC4\u8BBA\u3002` : `\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u6574\u7406\u300C\u4ED6\u81EA\u5DF1\u4F5C\u54C1\u300D\u5728${platformName}\u6536\u5230\u7684\u8BC4\u8BBA\u3002\u4E0B\u9762\u662F\u8BC4\u8BBA\u7BA1\u7406 / \u901A\u77E5\u9875\u9762\u4E0A\u80FD\u770B\u5230\u7684\u6587\u5B57\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u8BC4\u8BBA\u5185\u5BB9\u5FC5\u987B\u9010\u5B57\u7167\u6284\u539F\u6587\uFF08\u4E0D\u8981\u6539\u5199\u3001\u4E0D\u8981\u7FFB\u8BD1\u3001\u4E0D\u8981\u5408\u5E76\uFF09\uFF0C\u770B\u4E0D\u51FA\u662F\u8BC4\u8BBA\u7684\u5185\u5BB9\u4E0D\u8981\u6536\uFF08\u4F5C\u54C1\u7B80\u4ECB\u3001\u6309\u94AE\u6587\u5B57\u3001\u63A8\u8350\u5185\u5BB9\u90FD\u4E0D\u662F\u8BC4\u8BBA\uFF09\u3002",
    "level\uFF1A\u4E3B\u8BC4\uFF08\u76F4\u63A5\u8BC4\u8BBA\u4F5C\u54C1\uFF09\u5199 top\uFF1B\u697C\u4E2D\u697C\uFF08\u56DE\u590D\u522B\u4EBA\u8BC4\u8BBA\u7684\uFF0C\u901A\u5E38\u524D\u9762\u6709\u300C\u56DE\u590D @\u67D0\u67D0\u300D\u6216\u5728\u67D0\u6761\u8BC4\u8BBA\u4E0B\u9762\u7F29\u8FDB\u5C55\u793A\uFF09\u5199 reply\uFF1B\u770B\u4E0D\u51FA\u5199\u7A7A\u3002",
    "replyTo\uFF1A\u697C\u4E2D\u697C\u56DE\u590D\u7684\u5BF9\u8C61\u6635\u79F0\u539F\u6587\uFF0C\u770B\u4E0D\u51FA\u5C31\u7A7A\u3002region\uFF1A\u8BC4\u8BBA\u65C1\u8FB9\u663E\u793A\u7684\u5730\u533A\uFF08\u5982\u300CIP\u5C5E\u5730\uFF1A\u5E7F\u4E1C\u300D\u91CC\u7684\u300C\u5E7F\u4E1C\u300D\uFF09\uFF0C\u6CA1\u6709\u5C31\u7A7A\u3002",
    `\u8F93\u51FA JSON\uFF1A{"items":[{"author":"\u8BC4\u8BBA\u4EBA\u6635\u79F0\u539F\u6587","text":"\u8BC4\u8BBA\u539F\u6587","time":"\u65F6\u95F4\u539F\u6587","level":"top|reply|","replyTo":"","region":""${work ? "" : ',"workTitle":"\u8BC4\u8BBA\u6240\u5728\u4F5C\u54C1\u7684\u6807\u9898\u539F\u6587\uFF0C\u770B\u4E0D\u51FA\u5C31\u7A7A"'}}]}`,
    `\u6700\u591A ${MAX_PER_PAGE} \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002`,
    "",
    pageBlock(page)
  ].join("\n");
}
var REPLY_PREFIX = /(?:回复|回覆|replying to|reply to|in reply to)\s*@?\s*[^\s:：]{1,40}\s*[:：]?\s*$/i;
var REPLY_HEAD = /^(?:回复|回覆|replying to)\s*@?\s*[^\s:：]{1,40}\s*[:：]|^@[^\s@]{1,40}\s/i;
var REGION_LABEL = /(?:ip\s*属地|ip属地|属地|来自|地区|location)\s*[:：]?\s*$/i;
function verifyLevel(input) {
  if (typeof input.layoutX === "number" && typeof input.topX === "number") {
    if (input.layoutX - input.topX >= 16) return "reply";
  }
  const t = normalizeText(input.text);
  if (REPLY_HEAD.test(t)) return "reply";
  const before = textBefore(input.normalized, t, 60);
  if (before && REPLY_PREFIX.test(before)) return "reply";
  if (typeof input.layoutX === "number" && typeof input.topX === "number") return "top";
  return input.modelLevel === "top" ? "top" : void 0;
}
function layoutXOf(layout, text) {
  const head = compactText(text).slice(0, 12);
  if (head.length < 2) return null;
  for (const [x, line] of layout) if (compactText(line).includes(head)) return x;
  return null;
}
function verifyCommentItems(rawItems, page, layout, work) {
  const forms = pageForms(page);
  const list = Array.isArray(rawItems) ? rawItems.slice(0, MAX_PER_PAGE) : [];
  const accepted = [];
  let dropped = 0;
  const seen = /* @__PURE__ */ new Set();
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const text = tidyText(String(row.text || "")).slice(0, 1e3);
    if (!text || !appearsIn(forms.compact, text)) {
      dropped += 1;
      continue;
    }
    const key = compactText(text);
    if (seen.has(key)) continue;
    seen.add(key);
    accepted.push({ row, text });
  }
  const xs = accepted.map((a) => layoutXOf(layout, a.text)).filter((x) => typeof x === "number");
  const topX = xs.length >= 2 ? Math.min(...xs) : null;
  const items = accepted.map(({ row, text }) => {
    const author = tidyText(String(row.author || "")).slice(0, 80);
    const time = tidyText(String(row.time || "")).slice(0, 40);
    const workTitle = tidyText(String(row.workTitle || "")).slice(0, 120);
    const level = verifyLevel({ text, modelLevel: row.level, normalized: forms.normalized, layoutX: topX === null ? null : layoutXOf(layout, text), topX });
    const around = windowAround(forms.normalized, text, 160, 160);
    const replyToRaw = tidyText(String(row.replyTo || "")).slice(0, 60);
    const replyTo = level === "reply" && replyToRaw && around && appearsIn(compactText(around), replyToRaw) ? replyToRaw : "";
    const regionRaw = tidyText(String(row.region || "")).slice(0, 20);
    const region = regionRaw && around && regionNear(around, regionRaw) ? regionRaw : "";
    return {
      author: author && appearsIn(forms.compact, author) ? author : "",
      text,
      ...time && appearsIn(forms.compact, time) ? { time } : {},
      ...work ? { workTitle: work.title } : workTitle && appearsIn(forms.compact, workTitle) ? { workTitle } : {},
      ...level ? { level } : {},
      ...replyTo ? { replyTo } : {},
      ...region ? { region } : {}
    };
  });
  return { items, dropped };
}
function regionNear(around, region) {
  const r = normalizeText(region);
  let from = 0;
  for (; ; ) {
    const at = around.indexOf(r, from);
    if (at < 0) return false;
    const before = around.slice(Math.max(0, at - 12), at);
    if (REGION_LABEL.test(before) || /[·・|]\s*$/.test(before)) return true;
    from = at + 1;
  }
}
function commentId(platform, author, text) {
  return stableId(platform, compactText(author), compactText(text));
}
function mergeComments(items, incoming, meta, tombstones) {
  const byId = new Map(items.map((x) => [x.id, x]));
  const res = { added: 0, updated: 0, dropped: 0, tombstoned: 0, addedIds: [] };
  for (const it of incoming) {
    const id = commentId(meta.platform, it.author, it.text);
    if (tombstones.has(id)) {
      res.tombstoned += 1;
      continue;
    }
    const prev = byId.get(id);
    const extra = {
      ...it.level ? { level: it.level } : {},
      ...it.replyTo ? { replyTo: it.replyTo } : {},
      ...it.region ? { region: it.region } : {},
      ...meta.workId ? { workId: meta.workId } : {},
      ...meta.workUrl ? { workUrl: meta.workUrl } : {}
    };
    if (prev) {
      let changed = false;
      for (const [k, v] of Object.entries(extra)) {
        if (prev[k] === void 0) {
          prev[k] = v;
          changed = true;
        }
      }
      if (!prev.workTitle && it.workTitle) {
        prev.workTitle = it.workTitle;
        changed = true;
      }
      if (!prev.time && it.time) {
        prev.time = it.time;
        changed = true;
      }
      if (changed) res.updated += 1;
      continue;
    }
    const c = {
      id,
      platform: meta.platform,
      author: it.author,
      text: it.text,
      ...it.time ? { time: it.time } : {},
      ...it.workTitle ? { workTitle: it.workTitle } : {},
      fetchedAt: meta.now,
      status: "new",
      via: meta.via,
      ...extra
    };
    items.push(c);
    byId.set(id, c);
    res.added += 1;
    res.addedIds.push(id);
  }
  return res;
}
function trimComments2(items) {
  if (items.length <= MAX_COMMENTS2) return items;
  const done = items.filter((x) => x.status === "sent" || x.status === "skipped").sort((a, b2) => a.fetchedAt - b2.fetchedAt);
  const drop = new Set(done.slice(0, items.length - MAX_COMMENTS2).map((x) => x.id));
  const kept = items.filter((x) => !drop.has(x.id));
  return kept.length <= MAX_COMMENTS2 ? kept : kept.slice(kept.length - MAX_COMMENTS2);
}
function filterComments(items, f) {
  const q = compactText(String(f.q || ""));
  return items.filter((c) => {
    if (f.platform && f.platform !== "all" && c.platform !== f.platform) return false;
    if (f.status && f.status !== "all") {
      if (f.status === "todo" ? !(c.status === "new" || c.status === "drafted") : c.status !== f.status) return false;
    }
    if (f.level && f.level !== "all" && (f.level === "unknown" ? !!c.level : c.level !== f.level)) return false;
    if (f.region && f.region !== "all" && c.region !== f.region) return false;
    if (f.work && f.work !== "all" && (c.workTitle || "") !== f.work) return false;
    if (f.ruleOnly && !c.ruleId) return false;
    if (q && !compactText(`${c.author} ${c.text} ${c.workTitle || ""}`).includes(q)) return false;
    return true;
  });
}
var CLEARABLE = ["new", "drafted", "approved", "sent", "skipped"];
function removeComments(items, pick3) {
  const ids3 = new Set((pick3.ids || []).map(String));
  const status = CLEARABLE.includes(pick3.status) ? pick3.status : null;
  if (!ids3.size && !status) return { kept: items, removed: [] };
  const removed = [];
  const kept = items.filter((c) => {
    const hit = ids3.size ? ids3.has(c.id) : c.status === status && (!pick3.platform || pick3.platform === "all" || c.platform === pick3.platform);
    if (!hit) return true;
    if (c.status === "approved" && !pick3.includeApproved) return true;
    removed.push(c.id);
    return false;
  });
  return { kept, removed };
}
function levelLabel(l) {
  return l === "top" ? (0, import_i18n28.t)("\u4E3B\u8BC4") : l === "reply" ? (0, import_i18n28.t)("\u697C\u4E2D\u697C") : "";
}
function statusText(s2) {
  switch (s2) {
    case "new":
      return (0, import_i18n28.t)("\u5F85\u5904\u7406");
    case "drafted":
      return (0, import_i18n28.t)("AI \u5DF2\u8D77\u8349");
    case "approved":
      return (0, import_i18n28.t)("\u5DF2\u786E\u8BA4\uFF0C\u5F85\u4F60\u53D1\u51FA");
    case "sent":
      return (0, import_i18n28.t)("\u5DF2\u53D1\u51FA");
    default:
      return (0, import_i18n28.t)("\u5DF2\u8DF3\u8FC7");
  }
}
function exportRows(items, label, fmt) {
  const rows = [[
    (0, import_i18n28.t)("\u5E73\u53F0"),
    (0, import_i18n28.t)("\u4F5C\u54C1"),
    (0, import_i18n28.t)("\u8BC4\u8BBA\u4EBA"),
    (0, import_i18n28.t)("\u5C42\u7EA7"),
    (0, import_i18n28.t)("\u56DE\u590D\u5BF9\u8C61"),
    (0, import_i18n28.t)("\u5730\u533A"),
    (0, import_i18n28.t)("\u8BC4\u8BBA"),
    (0, import_i18n28.t)("\u65F6\u95F4"),
    (0, import_i18n28.t)("\u72B6\u6001"),
    (0, import_i18n28.t)("\u56DE\u590D"),
    (0, import_i18n28.t)("\u89C4\u5219"),
    (0, import_i18n28.t)("\u8BFB\u53D6\u65F6\u95F4"),
    (0, import_i18n28.t)("\u53D1\u51FA\u65F6\u95F4")
  ]];
  for (const c of items) {
    rows.push([
      label(c.platform),
      c.workTitle || "",
      c.author,
      levelLabel(c.level),
      c.replyTo || "",
      c.region || "",
      c.text,
      c.time || "",
      statusText(c.status),
      c.final || c.draft || "",
      c.ruleName || "",
      fmt(c.fetchedAt),
      fmt(c.sentAt)
    ]);
  }
  return rows;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/dm.ts
var import_i18n29 = require("npm:@totalclaw/i18n");
var DM_URLS = {
  douyin: "https://creator.douyin.com/creator-micro/data/following/chat",
  xiaohongshu: "https://www.xiaohongshu.com/chat",
  bilibili: "https://message.bilibili.com/#/whisper",
  instagram: "https://www.instagram.com/direct/inbox/",
  twitter: "https://x.com/messages",
  facebook: "https://www.facebook.com/messages/t/"
};
var DM_PREFIXES = {
  douyin: ["https://creator.douyin.com/creator-micro/data/following/chat", "https://creator.douyin.com/creator-micro/interactive/", "https://www.douyin.com/chat"],
  xiaohongshu: ["https://www.xiaohongshu.com/chat", "https://www.xiaohongshu.com/im", "https://pro.xiaohongshu.com/im"],
  bilibili: ["https://message.bilibili.com/"],
  instagram: ["https://www.instagram.com/direct/"],
  twitter: ["https://x.com/messages", "https://twitter.com/messages", "https://x.com/i/chat", "https://x.com/i/messages"],
  facebook: ["https://www.facebook.com/messages/", "https://www.messenger.com/", "https://business.facebook.com/latest/inbox"]
};
function isDmPage(platform, url, localBase) {
  if (localBase && urlHasPrefix(url, `${localBase}/${platform}/dm`)) return true;
  const u = String(url || "");
  if (platform === "bilibili") return urlHasPrefix(u, "https://message.bilibili.com/") && /#\/whisper/i.test(u);
  return (DM_PREFIXES[platform] || []).some((p) => urlHasPrefix(u, p));
}
var PIN_TEXT = /(enter (?:your )?(?:passcode|pin)|create (?:a )?passcode|verify (?:your )?(?:passcode|pin)|restore (?:your )?chat history|your chats? (?:are|is) (?:locked|end-to-end encrypted)|enter the pin|输入.{0,8}(?:pin|passcode|密码)|恢复聊天记录|加密聊天|加密私信|端到端加密)/i;
function detectPinPrompt(page, conversationsFound) {
  const text = normalizeText(page.text);
  if (!PIN_TEXT.test(text)) return false;
  return conversationsFound === 0 || text.length < 1500;
}
function pinGuidance(platform) {
  if (platform === "twitter") {
    return (0, import_i18n29.t)("X \u7684\u52A0\u5BC6\u79C1\u4FE1\u8981\u5148\u8F93\u5165\u4F60\u81EA\u5DF1\u8BBE\u7F6E\u7684 4 \u4F4D Passcode \u624D\u80FD\u770B\u5230\u4F1A\u8BDD\uFF1A\u8BF7\u4F60\u672C\u4EBA\u5728\u53F3\u4FA7\u9875\u9762\u8F93\u5165\uFF08\u5DE5\u4F5C\u53F0\u4E0D\u4F1A\u4EE3\u586B\u3001\u4E0D\u4F1A\u4FDD\u5B58 PIN\uFF09\uFF0C\u80FD\u770B\u5230\u4F1A\u8BDD\u5217\u8868\u540E\u518D\u70B9\u300C\u8BFB\u53D6\u79C1\u4FE1\u300D\u3002\u5FD8\u4E86 Passcode \u53EF\u4EE5\u5728 X \u7684\u300C\u8BBE\u7F6E \u2192 \u79C1\u4FE1\u300D\u91CC\u91CD\u7F6E\uFF0C\u91CD\u7F6E\u4F1A\u6E05\u6389\u52A0\u5BC6\u79C1\u4FE1\u7684\u5386\u53F2\u3002");
  }
  if (platform === "facebook") {
    return (0, import_i18n29.t)("Messenger \u7684\u7AEF\u5230\u7AEF\u52A0\u5BC6\u804A\u5929\u8981\u8F93\u5165 PIN \u624D\u80FD\u6062\u590D\u804A\u5929\u8BB0\u5F55\uFF1A\u8BF7\u4F60\u672C\u4EBA\u5728\u53F3\u4FA7\u9875\u9762\u8F93\u5165\uFF08\u5DE5\u4F5C\u53F0\u4E0D\u4F1A\u4EE3\u586B\u3001\u4E0D\u4F1A\u4FDD\u5B58 PIN\uFF09\uFF0C\u804A\u5929\u8BB0\u5F55\u51FA\u6765\u540E\u518D\u70B9\u300C\u8BFB\u53D6\u79C1\u4FE1\u300D\u3002\u6CA1\u8BBE\u8FC7 PIN \u7684\uFF0C\u6309\u9875\u9762\u63D0\u793A\u7531\u4F60\u81EA\u5DF1\u8BBE\u7F6E\u3002");
  }
  return (0, import_i18n29.t)("Instagram \u7684\u52A0\u5BC6\u804A\u5929\u9700\u8981\u4F60\u5728\u9875\u9762\u4E0A\u9A8C\u8BC1\u540E\u624D\u663E\u793A\uFF1A\u8BF7\u4F60\u672C\u4EBA\u5728\u53F3\u4FA7\u9875\u9762\u5B8C\u6210\uFF0C\u4F1A\u8BDD\u51FA\u6765\u540E\u518D\u70B9\u300C\u8BFB\u53D6\u79C1\u4FE1\u300D\u3002\u5DE5\u4F5C\u53F0\u4E0D\u4F1A\u4EE3\u586B\u3001\u4E0D\u4F1A\u4FDD\u5B58\u4EFB\u4F55\u5BC6\u7801\u3002");
}
function inboxPrompt(platformName, page) {
  return [
    `\u4E0B\u9762\u662F\u4E00\u4F4D\u521B\u4F5C\u8005\u5728${platformName}\u300C\u4ED6\u81EA\u5DF1\u7684\u79C1\u4FE1\u9875\u300D\u4E0A\u80FD\u770B\u5230\u7684\u6587\u5B57\u3002\u8BF7\u628A\u5DE6\u4FA7\uFF08\u6216\u4E0A\u65B9\uFF09\u7684\u4F1A\u8BDD\u5217\u8868\u8BA4\u51FA\u6765\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u7167\u6284\u539F\u6587\uFF0C\u4E0D\u8981\u7F16\u9020\u3002\u6B63\u5728\u6253\u5F00\u7684\u5BF9\u8BDD\u6846\u91CC\u7684\u5355\u6761\u6D88\u606F\u4E0D\u662F\u4F1A\u8BDD\uFF0C\u4E0D\u8981\u6536\u3002",
    "unread\uFF1A\u4F1A\u8BDD\u65C1\u8FB9\u9875\u9762\u4E0A\u663E\u793A\u7684\u672A\u8BFB\u6570\u5B57\u6216\u672A\u8BFB\u6807\u8BB0\u539F\u6587\uFF08\u5982\u300C3\u300D\u300C99+\u300D\u300C\u672A\u8BFB\u300D\u300CNew\u300D\uFF09\uFF0C\u6CA1\u6709\u5C31\u7A7A\u3002",
    '\u8F93\u51FA JSON\uFF1A{"conversations":[{"name":"\u4F1A\u8BDD\u540D / \u5BF9\u65B9\u6635\u79F0\u539F\u6587","lastMessage":"\u6700\u540E\u4E00\u6761\u6D88\u606F\u9884\u89C8\u539F\u6587\uFF0C\u6CA1\u6709\u5C31\u7A7A","time":"\u65F6\u95F4\u539F\u6587","unread":"\u672A\u8BFB\u6807\u8BB0\u539F\u6587","url":"\u4F1A\u8BDD\u94FE\u63A5\uFF0C\u53EA\u80FD\u4ECE\u94FE\u63A5\u6E05\u5355\u91CC\u539F\u6837\u9009\uFF0C\u6CA1\u6709\u5C31\u7A7A"}]}',
    "\u6700\u591A 50 \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    pageBlock(page)
  ].join("\n");
}
var UNREAD_WORD = /(未读|新消息|条新|unread|\bnew\b)/i;
function verifyInbox(platform, raw, page, isDm) {
  const forms = pageForms(page);
  const list = Array.isArray(raw) ? raw.slice(0, 50) : [];
  const items = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const name = tidyText(String(row.name || "")).slice(0, 80);
    if (!name || compactText(name).length < 1 || !appearsIn(forms.compact, name)) {
      dropped += 1;
      continue;
    }
    const lastRaw = tidyText(String(row.lastMessage || "")).slice(0, 300);
    const lastMessage = lastRaw && appearsIn(forms.compact, lastRaw) ? lastRaw : "";
    const timeRaw = tidyText(String(row.time || "")).slice(0, 40);
    const time = timeRaw && appearsIn(forms.compact, timeRaw) ? timeRaw : "";
    const around = windowAround(forms.normalized, name, 20, lastMessage.length + time.length + 60);
    const unreadRaw = tidyText(String(row.unread || "")).slice(0, 12);
    let unread = 0;
    if (unreadRaw && around) {
      const n = parseCount(unreadRaw);
      if (n !== null && n > 0 && numberAppearsIn(stripKnown(around, [name, lastMessage, time]), unreadRaw)) unread = Math.min(n, 999);
      else if (UNREAD_WORD.test(unreadRaw) && UNREAD_WORD.test(around)) unread = 1;
    }
    const link = linkOnPage(page, row.url);
    const url = link && isDm(link) ? link : "";
    const id = stableId("dm", platform, url || `n:${compactText(name)}`);
    if (seen.has(id)) continue;
    seen.add(id);
    items.push({ id, name, ...lastMessage ? { lastMessage } : {}, ...time ? { time } : {}, unread, ...url ? { url } : {} });
  }
  return { items, dropped };
}
function stripKnown(window, parts) {
  let w = window;
  for (const p of parts) {
    const n = normalizeText(p);
    if (n) w = w.split(n).join(" ");
  }
  return w;
}
function mergeInbox(prev, platform, items, now) {
  const byId = new Map(prev.map((c) => [c.id, c]));
  let added = 0;
  let changed = 0;
  for (const it of items) {
    const old = byId.get(it.id);
    if (!old) {
      byId.set(it.id, {
        id: it.id,
        platform,
        name: it.name,
        ...it.lastMessage ? { lastMessage: it.lastMessage } : {},
        ...it.time ? { lastTime: it.time } : {},
        unread: it.unread,
        ...it.url ? { url: it.url } : {},
        seenAt: now,
        firstSeenAt: now,
        changedAt: now
      });
      added += 1;
      continue;
    }
    const msgChanged = !!it.lastMessage && it.lastMessage !== old.lastMessage;
    if (msgChanged) changed += 1;
    byId.set(it.id, {
      ...old,
      name: it.name,
      ...it.lastMessage ? { lastMessage: it.lastMessage } : {},
      ...it.time ? { lastTime: it.time } : {},
      unread: it.unread,
      ...it.url ? { url: it.url } : {},
      seenAt: now,
      changedAt: msgChanged ? now : old.changedAt
    });
  }
  return { list: [...byId.values()], added, changed };
}
function inboxSummary(list, reads) {
  const byPlatform = {};
  let unread = 0;
  let conversations = 0;
  for (const c of list) {
    const at = reads[c.platform]?.at;
    if (!at || c.seenAt !== at) continue;
    const b2 = byPlatform[c.platform] || (byPlatform[c.platform] = { unread: 0, conversations: 0 });
    b2.conversations += 1;
    b2.unread += c.unread;
    unread += c.unread;
    conversations += 1;
  }
  return { unread, conversations, byPlatform };
}
function threadPrompt(platformName, name, page) {
  return [
    `\u4E0B\u9762\u662F\u4E00\u4F4D\u521B\u4F5C\u8005\u5728${platformName}\u548C\u300C${name}\u300D\u7684\u79C1\u4FE1\u5BF9\u8BDD\u9875\u9762\u4E0A\u80FD\u770B\u5230\u7684\u6587\u5B57\u3002\u8BF7\u628A\u5BF9\u8BDD\u6846\u91CC\u7684\u6D88\u606F\u6309\u5148\u540E\u8BA4\u51FA\u6765\u3002`,
    "\u53EA\u4F9D\u636E\u9875\u9762\u6587\u5B57\uFF0C\u6D88\u606F\u5185\u5BB9\u9010\u5B57\u7167\u6284\u539F\u6587\uFF0C\u4E0D\u8981\u6539\u5199\u3001\u4E0D\u8981\u7FFB\u8BD1\u3002from\uFF1A\u521B\u4F5C\u8005\u672C\u4EBA\u53D1\u7684\u5199 me\uFF0C\u5BF9\u65B9\u53D1\u7684\u5199 them\uFF0C\u770B\u4E0D\u51FA\u5199 unknown\u3002",
    '\u8F93\u51FA JSON\uFF1A{"messages":[{"from":"me|them|unknown","text":"\u6D88\u606F\u539F\u6587","time":"\u65F6\u95F4\u539F\u6587\uFF0C\u6CA1\u6709\u5C31\u7A7A"}]}',
    "\u6700\u591A 40 \u6761\uFF0C\u6309\u9875\u9762\u987A\u5E8F\u3002\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
    "",
    pageBlock(page)
  ].join("\n");
}
function verifyThread(raw, page, layout, now) {
  const forms = pageForms(page);
  const list = Array.isArray(raw) ? raw.slice(0, 40) : [];
  const xs = layout.map(([x]) => x);
  const mid = xs.length >= 4 ? (Math.min(...xs) + Math.max(...xs)) / 2 : null;
  const messages = [];
  let dropped = 0;
  for (const r of list) {
    const row = r && typeof r === "object" ? r : {};
    const text = tidyText(String(row.text || "")).slice(0, 1e3);
    if (!text || !appearsIn(forms.compact, text)) {
      dropped += 1;
      continue;
    }
    const time = tidyText(String(row.time || "")).slice(0, 40);
    let from = row.from === "me" || row.from === "them" ? row.from : "unknown";
    if (mid !== null) {
      const head = compactText(text).slice(0, 12);
      const line = layout.find(([, t]) => head.length >= 2 && compactText(t).includes(head));
      if (line) from = line[0] > mid ? "me" : "them";
    }
    messages.push({ from, text, ...time && appearsIn(forms.compact, time) ? { time } : {}, seenAt: now });
  }
  return { messages, dropped };
}
function incomingOf(c) {
  const msgs = c.messages || [];
  for (let i = msgs.length - 1; i >= 0; i -= 1) if (msgs[i].from === "them") return msgs[i].text;
  return c.lastMessage || "";
}
function dmReplyPrompt(input) {
  return [
    `\u4F60\u662F${input.platformName}\u8D26\u53F7\u7684\u672C\u4EBA\uFF0C\u6B63\u5728\u56DE\u590D\u7C89\u4E1D\u300C${input.name}\u300D\u53D1\u6765\u7684\u79C1\u4FE1\u3002\u53EA\u8D77\u8349\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u53D1\u9001\uFF0C\u8D26\u53F7\u672C\u4EBA\u4F1A\u770B\u8FC7\u3001\u6539\u8FC7\u518D\u4EB2\u81EA\u53D1\u51FA\u3002`,
    `\u8BED\u6C14\u8981\u6C42\uFF1A${input.style}`,
    `\u89C4\u5219\uFF1A\u4E0D\u8D85\u8FC7 ${input.maxChars} \u5B57\uFF1B\u53EA\u56DE\u5E94\u5BF9\u65B9\u8BF4\u7684\u5185\u5BB9\uFF1B\u4E0D\u627F\u8BFA\u4EF7\u683C / \u4F18\u60E0 / \u6548\u679C\uFF1B\u4E0D\u7559\u5FAE\u4FE1\u3001\u7535\u8BDD\u3001\u94FE\u63A5\u6216\u4EFB\u4F55\u7AD9\u5916\u8054\u7CFB\u65B9\u5F0F\uFF1B\u4E0D\u8BF1\u5BFC\u5173\u6CE8\u3001\u70B9\u8D5E\u3001\u62BD\u5956\uFF1B`,
    "\u5BF9\u65B9\u5728\u6295\u8BC9\u5C31\u5148\u81F4\u6B49\u5E76\u8BF7\u5BF9\u65B9\u8BF4\u660E\u5177\u4F53\u60C5\u51B5\uFF1B\u5BF9\u65B9\u5728\u8FB1\u9A82\u3001\u53D1\u5E7F\u544A\u6216\u5185\u5BB9\u4E0E\u8D26\u53F7\u65E0\u5173\uFF0Cskip \u5199 true\u3001reply \u5199\u7A7A\u3002",
    input.lang === "zh" ? "\u7528\u4E2D\u6587\u56DE\u590D\u3002" : input.lang === "en" ? "Reply in English." : "\u56DE\u590D\u8BED\u8A00\u4E0E\u5BF9\u65B9\u6D88\u606F\u7684\u8BED\u8A00\u4E00\u81F4\u3002",
    input.hint ? `\u672C\u4EBA\u8865\u5145\u8981\u6C42\uFF1A${input.hint}` : "",
    '\u8F93\u51FA JSON\uFF1A{"reply":"\u56DE\u590D\u5185\u5BB9","skip":false}\u3002\u53EA\u8F93\u51FA JSON\u3002',
    "",
    "\u6700\u8FD1\u7684\u5BF9\u8BDD\uFF08me = \u672C\u4EBA\uFF0Cthem = \u5BF9\u65B9\uFF09\uFF1A",
    ...input.history.length ? input.history.slice(-10).map((m) => `- ${m.from}: ${m.text}`) : ["\uFF08\u6CA1\u6709\u8BFB\u8FC7\u8FD9\u6BB5\u5BF9\u8BDD\u7684\u5386\u53F2\uFF09"],
    "",
    `\u8981\u56DE\u590D\u7684\u6D88\u606F\uFF1A${input.incoming}`
  ].filter((x) => x !== "").join("\n");
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/drafts.ts
var import_i18n30 = require("npm:@totalclaw/i18n");
var REPLY_LIMIT = {
  douyin: 100,
  xiaohongshu: 200,
  rednote: 200,
  kuaishou: 100,
  wxchannels: 100,
  tiktok: 150,
  bilibili: 300,
  instagram: 300,
  twitter: 280,
  facebook: 500,
  youtube: 500
};
var DM_LIMIT = 500;
var PRICE = [
  /\d+(?:\.\d+)?\s*(?:元|块钱|rmb|cny|usd|美元|美金|港币|日元|円|€|£)/i,
  /[¥￥$€£]\s*\d/,
  /包邮|优惠券|领券|折扣|打\s*\d+(?:\.\d)?\s*折|\d+(?:\.\d)?\s*折(?:优惠)?|特价|秒杀|最低价|全网最低|保价|返现|满减|免费送|白送|立减|降价/,
  /保证(?:有效|见效|效果|治好|瘦)|包治|根治|100\s*%\s*(?:有效|保证)|无效退款|零风险|稳赚|包过/,
  /\b(?:\d+\s*%\s*off|discount|coupon|promo code|free shipping|lowest price|guaranteed (?:results?|refund)|money[- ]back)\b/i
];
var CONTACT = [
  /微信|威信|薇信|v信|vx|wx号|weixin|wechat|加v|加微|➕v|\+v\b/i,
  /\bqq\b|扣扣|企鹅号/i,
  /whats\s*app|telegram|\btg\b|\bline\s*id\b|kakao|signal\b|discord/i,
  /手机号|电话号|联系电话|打电话|拨打/,
  /(?<!\d)1[3-9]\d{9}(?!\d)/,
  /\+\d[\d\s-]{7,}\d/,
  /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  /https?:\/\/|www\.|\b[\w-]+\.(?:com|cn|net|top|xyz|io|me|cc|vip|shop)\b/i,
  /私聊我|加我|找我拿|主页(?:有)?(?:联系|微信)|看主页联系|link in (?:my )?bio/i
];
var BAIT = [
  /求关注|求点赞|求赞|求转发|关注我|关注一下|点个关注|点关注|点个赞|点赞抽|抽奖|转发抽|评论区抽|互粉|互关|回关|互赞|一键三连|三连支持/,
  /\b(?:follow (?:me|back|for follow)|f4f|l4l|like for like|sub4sub|subscribe to my|smash (?:that|the) like|like and subscribe|tag \d+ friends|giveaway)\b/i
];
function checkDraft(text, opts) {
  const t = tidyText(text);
  const base = opts.dm ? DM_LIMIT : REPLY_LIMIT[opts.platform] ?? 200;
  const limit = opts.maxChars && opts.maxChars > 0 ? Math.min(base, opts.maxChars) : base;
  const issues = [];
  const length = charLength(t);
  if (!t) return { issues: ["empty"], limit, length };
  if (length > limit) issues.push("too_long");
  const n = normalizeText(t);
  if (PRICE.some((re) => re.test(n))) issues.push("price");
  if (CONTACT.some((re) => re.test(n))) issues.push("contact");
  if (BAIT.some((re) => re.test(n))) issues.push("bait");
  return { issues, limit, length };
}
function issueLabel(i) {
  switch (i) {
    case "empty":
      return (0, import_i18n30.t)("\u5185\u5BB9\u662F\u7A7A\u7684");
    case "too_long":
      return (0, import_i18n30.t)("\u8D85\u8FC7\u8FD9\u4E2A\u5E73\u53F0\u5355\u6761\u56DE\u590D\u7684\u5EFA\u8BAE\u5B57\u6570");
    case "price":
      return (0, import_i18n30.t)("\u50CF\u662F\u5728\u627F\u8BFA\u4EF7\u683C / \u4F18\u60E0 / \u6548\u679C");
    case "contact":
      return (0, import_i18n30.t)("\u50CF\u662F\u5728\u5F15\u5BFC\u5230\u7AD9\u5916\u8054\u7CFB\uFF08\u5FAE\u4FE1\u3001\u7535\u8BDD\u3001\u94FE\u63A5\u7B49\uFF09");
    default:
      return (0, import_i18n30.t)("\u50CF\u662F\u5728\u8BF1\u5BFC\u5173\u6CE8 / \u70B9\u8D5E / \u62BD\u5956");
  }
}
function renderTemplate(tpl, vars) {
  return tidyText(String(tpl || "").replace(/\{author\}/g, vars.author || "").replace(/\{work\}/g, vars.work || "")).replace(/^[，,、\s]+/, "");
}
function pickTemplate(templates, targetId) {
  const list = templates.filter((x) => tidyText(x));
  if (!list.length) return "";
  const h = parseInt(stableId(targetId).slice(0, 8), 16);
  return list[h % list.length];
}
function builtinPersonas() {
  return [
    {
      id: "natural",
      builtin: true,
      maxChars: 45,
      lang: "auto",
      name: (0, import_i18n30.t)("\u81EA\u7136\u53E3\u8BED\u4E92\u52A8"),
      description: (0, import_i18n30.t)("\u50CF\u672C\u4EBA\u968F\u624B\u56DE\u590D\uFF1A\u77ED\u3001\u771F\u8BDA\u3001\u63A5\u4F4F\u5BF9\u65B9\u8BF4\u7684\u5177\u4F53\u5185\u5BB9"),
      style: STYLE.natural
    },
    {
      id: "service",
      builtin: true,
      maxChars: 75,
      lang: "auto",
      name: (0, import_i18n30.t)("\u4EB2\u5207\u5BA2\u670D\u7B54\u7591"),
      description: (0, import_i18n30.t)("\u56DE\u7B54\u63D0\u95EE\u3001\u54A8\u8BE2\uFF1A\u5148\u56DE\u5E94\u95EE\u9898\u518D\u81F4\u8C22\uFF0C\u8BF4\u4E0D\u6E05\u7684\u8BF7\u5BF9\u65B9\u79C1\u4FE1\u7EC6\u8282"),
      style: STYLE.service
    },
    {
      id: "xhs",
      builtin: true,
      maxChars: 55,
      lang: "zh",
      name: (0, import_i18n30.t)("\u5C0F\u7EA2\u4E66\u79CD\u8349\u5171\u9E23"),
      description: (0, import_i18n30.t)("\u8F7B\u677E\u5206\u4EAB\u611F\u53D7\u3001\u627E\u5171\u9E23\uFF0C\u6700\u591A\u4E00\u4E2A\u8868\u60C5\uFF0C\u4E0D\u5806\u8BDD\u9898\u6807\u7B7E"),
      style: STYLE.xhs
    },
    {
      id: "bili",
      builtin: true,
      maxChars: 55,
      lang: "zh",
      name: (0, import_i18n30.t)("B \u7AD9\u8F7B\u677E\u73A9\u6897"),
      description: (0, import_i18n30.t)("\u8BC4\u8BBA\u533A\u63A5\u8BDD\u3001\u5E26\u70B9\u5E7D\u9ED8\uFF0C\u4E0D\u5192\u72AF\u3001\u4E0D\u8BF4\u6559"),
      style: STYLE.bili
    },
    {
      id: "global",
      builtin: true,
      maxChars: 120,
      lang: "auto",
      name: (0, import_i18n30.t)("\u6D77\u5916\u793E\u5A92\u81EA\u7136\u4E92\u52A8"),
      description: (0, import_i18n30.t)("Instagram / X / Facebook / YouTube\uFF1A\u8DDF\u968F\u539F\u6587\u8BED\u8A00\uFF0C\u53E3\u8BED\u3001\u7B80\u77ED"),
      style: STYLE.global
    }
  ];
}
var STYLE = {
  natural: "\u4EE5\u8D26\u53F7\u672C\u4EBA\u7684\u53E3\u543B\u968F\u624B\u56DE\u590D\uFF0C\u50CF\u65E5\u5E38\u804A\u5929\uFF1A\u7B80\u77ED\u3001\u5177\u4F53\u3001\u771F\u8BDA\uFF1B\u63A5\u4F4F\u5BF9\u65B9\u63D0\u5230\u7684\u7EC6\u8282\uFF0C\u4E0D\u8BF4\u4E07\u80FD\u5BA2\u5957\u8BDD\uFF0C\u4E0D\u7528\u8425\u9500\u8154\u3002",
  service: "\u4EE5\u8D26\u53F7\u672C\u4EBA\u8EAB\u4EFD\u8010\u5FC3\u7B54\u7591\uFF1A\u5148\u76F4\u63A5\u56DE\u5E94\u5BF9\u65B9\u7684\u95EE\u9898\u6216\u611F\u8C22\u5BF9\u65B9\u7684\u8BA4\u53EF\uFF1B\u4FE1\u606F\u4E0D\u786E\u5B9A\u65F6\u4E0D\u8981\u7F16\uFF0C\u793C\u8C8C\u5730\u8BF7\u5BF9\u65B9\u79C1\u4FE1\u8BF4\u660E\u5177\u4F53\u60C5\u51B5\u3002\u8BED\u6C14\u4EB2\u5207\u3001\u6761\u7406\u6E05\u695A\u3002",
  xhs: "\u5C0F\u7EA2\u4E66\u793E\u533A\u7684\u5206\u4EAB\u53E3\u543B\uFF1A\u4ECE\u81EA\u5DF1\u7684\u771F\u5B9E\u611F\u53D7\u6216\u5171\u9E23\u70B9\u5207\u5165\uFF0C\u8F7B\u677E\u81EA\u7136\uFF1B\u6700\u591A\u4E00\u4E2A\u8868\u60C5\uFF1B\u4E0D\u8981\u5806\u8BDD\u9898\u6807\u7B7E\uFF0C\u4E0D\u8981\u5938\u5F20\u7684\u63A8\u9500\u8BCD\u3002",
  bili: "B \u7AD9\u8BC4\u8BBA\u533A\u7684\u63A5\u8BDD\u53E3\u543B\uFF1A\u8F7B\u677E\u53CB\u597D\u3001\u53EF\u4EE5\u6709\u4E00\u70B9\u5E7D\u9ED8\u6216\u73A9\u6897\uFF0C\u4F46\u4E0D\u5192\u72AF\u4EFB\u4F55\u4EBA\u3001\u4E0D\u9634\u9633\u602A\u6C14\u3001\u4E0D\u8BF4\u6559\u3002",
  global: "Reply like a real person on international social media: short, warm, conversational. Use the same language as the comment (English if unclear). No hashtags, no links, no corporate tone."
};
function defaultPersonaFor(platform) {
  if (platform === "xiaohongshu" || platform === "rednote") return "xhs";
  if (platform === "bilibili") return "bili";
  if (["instagram", "twitter", "facebook", "youtube", "tiktok"].includes(platform)) return "global";
  return "natural";
}
function normalizePersona(raw, now) {
  const name = tidyText(String(raw?.name || "")).slice(0, 30);
  if (!name) throw new CreatorHubError("BAD_PERSONA", (0, import_i18n30.t)("\u4EBA\u8BBE\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A"));
  const style = tidyText(String(raw?.style || "")).slice(0, 600);
  if (!style) throw new CreatorHubError("BAD_PERSONA", (0, import_i18n30.t)("\u8BF7\u5199\u4E00\u53E5\u8FD9\u4E2A\u4EBA\u8BBE\u7684\u8BED\u6C14\u8981\u6C42"));
  const idRaw = String(raw?.id || "").trim();
  const id = /^c-[a-z0-9-]{4,40}$/.test(idRaw) ? idRaw : `c-${stableId("persona", name, String(now))}`;
  const maxChars = Math.min(300, Math.max(15, Math.round(Number(raw?.maxChars) || 60)));
  const lang = raw?.lang === "zh" || raw?.lang === "en" ? raw.lang : "auto";
  return { id, name, description: tidyText(String(raw?.description || "")).slice(0, 80), style, maxChars, lang, builtin: false };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/rules.ts
var import_i18n31 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/safeRegex.ts
var REGEX_MAX_LEN = 120;
var REGEX_MAX_QUANTIFIERS = 16;
var REGEX_INPUT_LIMIT = 1e3;
var PROBE_BUDGET_MS = 25;
function structure(p) {
  let out = "";
  let inClass = false;
  for (let i = 0; i < p.length; i += 1) {
    const c = p[i];
    if (c === "\\") {
      out += inClass ? "" : "e";
      i += 1;
      continue;
    }
    if (inClass) {
      if (c === "]") {
        inClass = false;
        out += "c";
      }
      continue;
    }
    if (c === "[") {
      inClass = true;
      continue;
    }
    out += c;
  }
  return out;
}
function hasNestedQuantifier(s2) {
  const stack = [];
  for (let i = 0; i < s2.length; i += 1) {
    const c = s2[i];
    if (c === "(") {
      stack.push({ quant: false });
      continue;
    }
    if (c === ")") {
      const g = stack.pop();
      const next = s2[i + 1] || "";
      const quantified = next === "*" || next === "+" || next === "{" || next === "?" && s2[i + 2] !== ":";
      if (g?.quant && quantified && next !== "?") return true;
      if (stack.length && (g?.quant || quantified)) stack[stack.length - 1].quant = true;
      continue;
    }
    if ((c === "*" || c === "+" || c === "{") && stack.length) stack[stack.length - 1].quant = true;
  }
  return false;
}
function countQuantifiers(s2) {
  return (s2.match(/[*+?]|\{\d+(?:,\d*)?\}/g) || []).length;
}
var PROBE_SIZES = [8, 12, 16, 20, 24, 28, 32, 40, 48, 64, 96, 128, 256, 512, 1e3];
function probeUnits(pattern) {
  const literal = [...new Set(pattern.replace(/\\./g, " ").match(/[\p{L}\p{N}]/gu) || [])].slice(0, 6);
  const units = [...literal, "a", "1", " "];
  if (literal.length >= 2) units.push(literal[0] + literal[1]);
  return [...new Set(units)];
}
function compileSafeRegex(raw, now = defaultNow) {
  const pattern = String(raw ?? "").trim();
  if (!pattern) return { error: "empty" };
  if (pattern.length > REGEX_MAX_LEN) return { error: "too_long" };
  if (/\\[1-9]|\\k</.test(pattern)) return { error: "backref" };
  let re;
  try {
    re = new RegExp(pattern, "i");
  } catch {
    return { error: "syntax" };
  }
  const s2 = structure(pattern);
  if (countQuantifiers(s2) > REGEX_MAX_QUANTIFIERS) return { error: "too_many" };
  if (hasNestedQuantifier(s2)) return { error: "nested" };
  for (const unit of probeUnits(pattern)) {
    for (const size of PROBE_SIZES) {
      const probe2 = unit.repeat(Math.max(1, Math.ceil(size / unit.length))) + "";
      const t0 = now();
      re.test(probe2);
      if (now() - t0 > PROBE_BUDGET_MS) return { error: "slow" };
    }
  }
  return { re };
}
function defaultNow() {
  return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
}
function safeTest(re, text) {
  re.lastIndex = 0;
  return re.test(String(text || "").slice(0, REGEX_INPUT_LIMIT));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/rules.ts
var MAX_RULES = 40;
var MAX_TERMS = 30;
var MAX_TEMPLATES = 12;
var MATCH_MODES = ["any", "all", "regex"];
var LEVELS = ["all", "top", "reply"];
var TEXT_MODES = ["template", "ai_fallback", "ai_draft", "ai_skip"];
function terms(raw, itemLimit, regex = false) {
  const list = Array.isArray(raw) ? raw : String(raw ?? "").split(regex ? /\n/ : /\n|[,，、;；]/);
  return [...new Set(list.map((x) => tidyText(String(x ?? "")).slice(0, itemLimit)).filter(Boolean))].slice(0, MAX_TERMS);
}
function regexErrorLabel(e) {
  switch (e) {
    case "too_long":
      return (0, import_i18n31.t)("\u6B63\u5219\u592A\u957F\uFF08\u6700\u591A 120 \u4E2A\u5B57\u7B26\uFF09");
    case "syntax":
      return (0, import_i18n31.t)("\u6B63\u5219\u5199\u6CD5\u6709\u8BEF");
    case "backref":
      return (0, import_i18n31.t)("\u6B63\u5219\u91CC\u4E0D\u80FD\u7528\u53CD\u5411\u5F15\u7528");
    case "nested":
      return (0, import_i18n31.t)("\u6B63\u5219\u91CC\u6709\u300C\u91CF\u8BCD\u5957\u91CF\u8BCD\u300D\uFF0C\u53EF\u80FD\u5361\u4F4F\uFF0C\u6362\u4E2A\u5199\u6CD5");
    case "too_many":
      return (0, import_i18n31.t)("\u6B63\u5219\u91CC\u7684\u91CF\u8BCD\u592A\u591A");
    case "slow":
      return (0, import_i18n31.t)("\u8FD9\u4E2A\u6B63\u5219\u5339\u914D\u592A\u6162\uFF0C\u6362\u4E2A\u66F4\u7B80\u5355\u7684\u5199\u6CD5");
    default:
      return (0, import_i18n31.t)("\u6B63\u5219\u662F\u7A7A\u7684");
  }
}
function normalizeRule(raw, ctx) {
  const platform = raw?.platform;
  if (!isCreatorPlatformId(platform)) throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n31.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(platform) }));
  const source = raw?.source === "dm" ? "dm" : "comments";
  const allowed = source === "dm" ? DM_RULE_PLATFORMS : COMMENT_RULE_PLATFORMS;
  if (!allowed.includes(platform)) {
    throw new CreatorHubError("UNSUPPORTED", source === "dm" ? (0, import_i18n31.t)("\u79C1\u4FE1\u89C4\u5219\u76EE\u524D\u53EA\u652F\u6301\u5C0F\u7EA2\u4E66\u548C\u54D4\u54E9\u54D4\u54E9") : (0, import_i18n31.t)("\u8FD9\u4E2A\u5E73\u53F0\u6CA1\u6709\u8BC4\u8BBA\u56DE\u590D\u89C4\u5219\uFF08\u89C6\u9891\u53F7\u3001TikTok\u3001\u6D77\u5916\u5C0F\u7EA2\u4E66\u8BF7\u5728\u8BC4\u8BBA\u76D1\u63A7\u91CC\u9010\u6761\u5904\u7406\uFF09"));
  }
  const match = MATCH_MODES.includes(raw?.match) ? raw.match : "any";
  const include = terms(raw?.include, match === "regex" ? 120 : 40, match === "regex");
  const exclude = terms(raw?.exclude, 40);
  if (match === "regex") {
    if (!include.length) throw new CreatorHubError("BAD_RULE", (0, import_i18n31.t)("\u6B63\u5219\u6A21\u5F0F\u81F3\u5C11\u8981\u5199\u4E00\u6761\u6B63\u5219"));
    for (const p of include) {
      const r = compileSafeRegex(p);
      if ("error" in r) throw new CreatorHubError("BAD_REGEX", (0, import_i18n31.t)("\u6B63\u5219\u300C{p0}\u300D\u4E0D\u80FD\u7528\uFF1A{p1}", { p0: p.slice(0, 40), p1: regexErrorLabel(r.error) }));
    }
  }
  if (match === "all" && !include.length) throw new CreatorHubError("BAD_RULE", (0, import_i18n31.t)("\u300C\u5168\u90E8\u8BCD\u90FD\u8981\u51FA\u73B0\u300D\u81F3\u5C11\u8981\u5199\u4E00\u4E2A\u5173\u952E\u8BCD"));
  const textMode = TEXT_MODES.includes(raw?.textMode) ? raw.textMode : "ai_fallback";
  const templates = (Array.isArray(raw?.templates) ? raw.templates : String(raw?.templates ?? "").split("\n")).map((x) => tidyText(String(x ?? "")).slice(0, 300)).filter(Boolean).slice(0, MAX_TEMPLATES);
  if ((textMode === "template" || textMode === "ai_fallback") && !templates.length) {
    throw new CreatorHubError("BAD_RULE", (0, import_i18n31.t)("\u300C\u4EC5\u6A21\u677F\u300D\u548C\u300CAI \u4F18\u5148\u3001\u5931\u8D25\u7528\u6A21\u677F\u300D\u90FD\u8981\u81F3\u5C11\u5199\u4E00\u6761\u6A21\u677F"));
  }
  const maxChars = Math.min(300, Math.max(0, Math.round(Number(raw?.maxChars) || 0)));
  for (const tpl of templates) {
    const c = checkDraft(tpl.replace(/\{author\}|\{work\}/g, ""), { platform, maxChars: maxChars || void 0, dm: source === "dm" });
    const bad = c.issues.filter((x) => x !== "empty");
    if (bad.length) throw new CreatorHubError("BAD_TEMPLATE", (0, import_i18n31.t)("\u6A21\u677F\u300C{p0}\u300D\u6CA1\u8FC7\u8349\u7A3F\u68C0\u67E5\uFF1A{p1}", { p0: tpl.slice(0, 30), p1: bad.map(issueLabel).join("\u3001") }));
  }
  const scope = source === "comments" && raw?.scope === "works" ? "works" : "recent";
  const works = [];
  if (scope === "works") {
    for (const w of Array.isArray(raw?.works) ? raw.works.slice(0, 50) : []) {
      const id2 = String(w?.id ?? w ?? "").slice(0, 40);
      const title = ctx.workTitleOf(platform, id2);
      if (title && !works.some((x) => x.id === id2)) works.push({ id: id2, title });
    }
    if (!works.length) throw new CreatorHubError("BAD_RULE", (0, import_i18n31.t)("\u300C\u6307\u5B9A\u4F5C\u54C1\u300D\u81F3\u5C11\u9009\u4E00\u6761\u672C\u8D26\u53F7\u4F5C\u54C1\uFF08\u5148\u5728\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u91CC\u8BFB\u53D6\u4F5C\u54C1\u5217\u8868\uFF09"));
  }
  const personaId = ctx.personaIds.includes(String(raw?.personaId)) ? String(raw.personaId) : raw?.personaId === "custom" ? "custom" : ctx.personaIds[0] || "natural";
  const personaText = personaId === "custom" ? tidyText(String(raw?.personaText || "")).slice(0, 300) : void 0;
  if (personaId === "custom" && !personaText && textMode !== "template") throw new CreatorHubError("BAD_RULE", (0, import_i18n31.t)("\u9009\u4E86\u300C\u81EA\u5B9A\u4E49\u4EBA\u8BBE\u300D\u5C31\u8981\u5199\u4E00\u53E5\u8BED\u6C14\u8981\u6C42"));
  const model = tidyText(String(raw?.model || "")).slice(0, 160);
  if (model && !/^[\w.:@-]+\/[\w.:@/+-]+$/.test(model)) throw new CreatorHubError("BAD_RULE", (0, import_i18n31.t)("\u6A21\u578B\u5199\u6CD5\u4E0D\u5BF9"));
  const id = /^r-[a-f0-9]{12}$/.test(String(raw?.id || "")) ? String(raw.id) : `r-${stableId("rule", platform, String(ctx.now), String(Math.random()))}`;
  const name = tidyText(String(raw?.name || "")).slice(0, 40) || (source === "dm" ? (0, import_i18n31.t)("\u79C1\u4FE1\u81EA\u52A8\u8D77\u8349") : (0, import_i18n31.t)("\u8BC4\u8BBA\u81EA\u52A8\u8D77\u8349"));
  return {
    id,
    name,
    platform,
    source,
    enabled: raw?.enabled !== false,
    scope,
    recentWorks: Math.min(50, Math.max(0, Math.round(Number(raw?.recentWorks) || 0))),
    works,
    match,
    include,
    exclude,
    level: source === "dm" ? "all" : LEVELS.includes(raw?.level) ? raw.level : "all",
    minLength: Math.min(200, Math.max(0, Math.round(Number(raw?.minLength) || 0))),
    maxAgeHours: Math.min(24 * 90, Math.max(0, Math.round(Number(raw?.maxAgeHours) || 0))),
    textMode,
    templates,
    personaId,
    ...personaText ? { personaText } : {},
    ...model ? { model } : {},
    maxChars,
    cooldownMin: source === "dm" ? Math.min(7 * 24 * 60, Math.max(0, Math.round(Number(raw?.cooldownMin ?? 60)))) : 0,
    createdAt: Number(raw?.createdAt) > 0 ? Number(raw.createdAt) : ctx.now,
    updatedAt: ctx.now
  };
}
function compileRule(rule) {
  const regexes = [];
  if (rule.match === "regex") {
    for (const p of rule.include) {
      const r = compileSafeRegex(p);
      if ("re" in r) regexes.push(r.re);
    }
  }
  return { rule, regexes };
}
function hasTerm(haystack2, term) {
  const t = normalizeText(term).toLowerCase();
  return !!t && haystack2.includes(t);
}
function sameTitle(a, b2) {
  if (!a) return false;
  const x = compactText(a);
  const y = compactText(b2);
  if (!x || !y) return false;
  return x === y || x.length >= 6 && y.startsWith(x.slice(0, 20)) || y.length >= 6 && x.startsWith(y.slice(0, 20));
}
function matchRule(c, item, ctx) {
  const r = c.rule;
  if (item.platform !== r.platform) return { ok: false, reason: "platform" };
  if (r.source === "dm" !== (item.kind === "dm")) return { ok: false, reason: "source" };
  if (r.source === "comments") {
    const pool = r.scope === "works" ? r.works : r.recentWorks > 0 ? ctx.recentWorks.slice(0, r.recentWorks) : null;
    if (pool && !pool.some((w) => item.workId && w.id === item.workId || sameTitle(item.workTitle, w.title))) return { ok: false, reason: "work" };
    if (r.level !== "all" && item.level !== r.level) return { ok: false, reason: "level" };
  }
  if (r.source === "dm" && r.cooldownMin > 0 && item.lastDraftAt && ctx.now - item.lastDraftAt < r.cooldownMin * 6e4) return { ok: false, reason: "cooldown" };
  if (r.minLength > 0 && compactLength(item.text) < r.minLength) return { ok: false, reason: "length" };
  if (r.maxAgeHours > 0) {
    const at = parseRelativeTime(item.time, item.fetchedAt) ?? item.fetchedAt;
    if (ctx.now - at > r.maxAgeHours * 36e5) return { ok: false, reason: "age" };
  }
  const hay = normalizeText(item.text).toLowerCase();
  if (r.exclude.some((t) => hasTerm(hay, t))) return { ok: false, reason: "exclude" };
  if (r.match === "regex") {
    if (!c.regexes.some((re) => safeTest(re, item.text))) return { ok: false, reason: "include" };
  } else if (r.include.length) {
    const ok = r.match === "all" ? r.include.every((t) => hasTerm(hay, t)) : r.include.some((t) => hasTerm(hay, t));
    if (!ok) return { ok: false, reason: "include" };
  }
  return { ok: true };
}
function missLabel(r) {
  switch (r) {
    case "platform":
      return (0, import_i18n31.t)("\u4E0D\u662F\u8FD9\u4E2A\u5E73\u53F0");
    case "source":
      return (0, import_i18n31.t)("\u6765\u6E90\u4E0D\u5BF9\uFF08\u8BC4\u8BBA / \u79C1\u4FE1\uFF09");
    case "work":
      return (0, import_i18n31.t)("\u4E0D\u5728\u89C4\u5219\u6307\u5B9A\u7684\u4F5C\u54C1\u91CC");
    case "level":
      return (0, import_i18n31.t)("\u5C42\u7EA7\u4E0D\u7B26\uFF08\u4E3B\u8BC4 / \u56DE\u590D\uFF09");
    case "length":
      return (0, import_i18n31.t)("\u539F\u6587\u592A\u77ED");
    case "age":
      return (0, import_i18n31.t)("\u8D85\u8FC7\u6700\u5927\u65F6\u6548");
    case "exclude":
      return (0, import_i18n31.t)("\u542B\u6392\u9664\u8BCD");
    case "include":
      return (0, import_i18n31.t)("\u6CA1\u547D\u4E2D\u5173\u952E\u8BCD / \u6B63\u5219");
    case "cooldown":
      return (0, import_i18n31.t)("\u8FD9\u4E2A\u4F1A\u8BDD\u8FD8\u5728\u51B7\u5374\u65F6\u95F4\u5185");
    default:
      return (0, import_i18n31.t)("\u5DF2\u7ECF\u5904\u7406\u8FC7");
  }
}
function decideOutcome(mode, ai, template, check) {
  if (mode === "template") {
    return { kind: template ? "draft" : "manual", text: template, origin: "template", issues: template ? check(template) : ["empty"] };
  }
  if (ai?.skip) return { kind: mode === "ai_skip" ? "skip" : "manual", text: "", issues: [], note: (0, import_i18n31.t)("AI \u5224\u65AD\u8FD9\u6761\u4E0D\u5B9C\u81EA\u52A8\u56DE\u590D\uFF08\u8FB1\u9A82 / \u5E7F\u544A / \u65E0\u5173\uFF09\uFF0C\u4EA4\u7ED9\u4F60\u51B3\u5B9A") };
  const aiText = tidyText(ai?.text || "");
  const aiIssues = aiText ? check(aiText) : ["empty"];
  if (aiText && !aiIssues.length) return { kind: "draft", text: aiText, origin: "ai", issues: [] };
  const why = ai?.error ? (0, import_i18n31.t)("AI \u6CA1\u5199\u51FA\u6765\uFF1A{p0}", { p0: ai.error.slice(0, 80) }) : aiText ? (0, import_i18n31.t)("AI \u8349\u7A3F\u6CA1\u8FC7\u68C0\u67E5\uFF1A{p0}", { p0: aiIssues.join(", ") }) : (0, import_i18n31.t)("AI \u6CA1\u7ED9\u51FA\u56DE\u590D");
  if (mode === "ai_fallback" && template) return { kind: "draft", text: template, origin: "template", issues: check(template), note: why };
  if (mode === "ai_skip") return { kind: "skip", text: "", issues: [], note: why };
  return { kind: "manual", text: "", issues: [], note: why };
}
function commentQueueState(c) {
  if (c.status === "sent") return "sent";
  if (c.status === "approved") return "approved";
  if (c.status === "skipped") return "cancelled";
  return (c.final || c.draft || "").trim() ? "pending" : "manual";
}
function dmQueueState(r) {
  if (r.state === "sent") return "sent";
  if (r.state === "approved") return "approved";
  if (r.state === "skipped") return "cancelled";
  return (r.final ?? r.draft).trim() ? "pending" : "manual";
}
function buildQueue(comments, replies) {
  const out = [];
  for (const c of comments) {
    if (!c.ruleId) continue;
    out.push({
      kind: "comment",
      id: c.id,
      platform: c.platform,
      ruleId: c.ruleId,
      ruleName: c.ruleName || "",
      author: c.author,
      source: c.text,
      ...c.workTitle ? { workTitle: c.workTitle } : {},
      text: c.final ?? c.draft ?? "",
      ...c.draftOrigin ? { origin: c.draftOrigin } : {},
      issues: c.draftIssues || [],
      ...c.draftNote ? { note: c.draftNote } : {},
      state: commentQueueState(c),
      at: c.draftedAt || c.fetchedAt,
      ...c.sentAt ? { sentAt: c.sentAt } : {}
    });
  }
  for (const r of replies) {
    if (!r.ruleId) continue;
    out.push({
      kind: "dm",
      id: r.id,
      platform: r.platform,
      ruleId: r.ruleId,
      ruleName: r.ruleName || "",
      author: r.name,
      source: r.source,
      text: r.final ?? r.draft,
      origin: r.origin,
      issues: r.issues,
      ...r.note ? { note: r.note } : {},
      state: dmQueueState(r),
      at: r.createdAt,
      ...r.sentAt ? { sentAt: r.sentAt } : {}
    });
  }
  return out.sort((a, b2) => b2.at - a.at);
}
function queueStats(items) {
  const s2 = { manual: 0, pending: 0, approved: 0, sent: 0, cancelled: 0, total: items.length };
  for (const it of items) s2[it.state] += 1;
  return s2;
}
function copyRuleTo(rule, platform, now) {
  return {
    ...rule,
    id: "",
    platform,
    name: `${rule.name}`.slice(0, 40),
    scope: "recent",
    works: [],
    enabled: false,
    createdAt: now
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/service.ts
var FILES = {
  comments: `${DATA_DIR}/comments.json`,
  works: `${DATA_DIR}/works.json`,
  sync: `${DATA_DIR}/interact-sync.json`,
  rules: `${DATA_DIR}/interact-rules.json`,
  dm: `${DATA_DIR}/interact-dm.json`
};
function pageGapSec(readGapSec) {
  return Math.max(10, Math.round(readGapSec / 6));
}
var PAGES_PER_HOUR = 40;
var MAX_TOMBSTONES = 3e3;
var MAX_HANDLED = 5e3;
var MAX_RUNS = 40;
var MAX_CONVERSATIONS = 400;
var MAX_REPLIES = 400;
var MAX_PERSONAS = 20;
var AI_BATCH = 10;
var InteractService = class {
  constructor(d) {
    this.d = d;
  }
  get core() {
    return this.d.core;
  }
  now() {
    return this.core.now();
  }
  // ── 存储 ──────────────────────────────────────────────
  comments() {
    const c = this.core.io.read(FILES.comments, {});
    return Array.isArray(c.items) ? c.items : [];
  }
  saveComments(items) {
    this.core.io.write(FILES.comments, { items: trimComments2(items) });
  }
  works(platform) {
    const w = this.core.io.read(FILES.works, {});
    const items = w.byPlatform?.[platform]?.items;
    return Array.isArray(items) ? items : [];
  }
  sync() {
    const s2 = this.core.io.read(FILES.sync, {});
    return {
      params: s2.params && typeof s2.params === "object" ? s2.params : {},
      lastSyncAt: s2.lastSyncAt && typeof s2.lastSyncAt === "object" ? s2.lastSyncAt : {},
      pageLog: s2.pageLog && typeof s2.pageLog === "object" ? s2.pageLog : {},
      tombstones: Array.isArray(s2.tombstones) ? s2.tombstones : [],
      runs: Array.isArray(s2.runs) ? s2.runs : []
    };
  }
  saveSync(s2) {
    s2.tombstones = s2.tombstones.slice(-MAX_TOMBSTONES);
    s2.runs = s2.runs.slice(-MAX_RUNS);
    this.core.io.write(FILES.sync, s2);
  }
  rulesFile() {
    const r = this.core.io.read(FILES.rules, {});
    return {
      rules: Array.isArray(r.rules) ? r.rules : [],
      personas: Array.isArray(r.personas) ? r.personas : [],
      handled: Array.isArray(r.handled) ? r.handled : [],
      runs: r.runs && typeof r.runs === "object" ? r.runs : {}
    };
  }
  saveRules(r) {
    r.handled = r.handled.slice(-MAX_HANDLED);
    this.core.io.write(FILES.rules, r);
  }
  dm() {
    const d = this.core.io.read(FILES.dm, {});
    const st = d.settings && typeof d.settings === "object" ? d.settings : { intervalHours: 0, platforms: [] };
    return {
      conversations: Array.isArray(d.conversations) ? d.conversations : [],
      replies: Array.isArray(d.replies) ? d.replies : [],
      reads: d.reads && typeof d.reads === "object" ? d.reads : {},
      settings: {
        intervalHours: SYNC_INTERVALS.includes(Number(st.intervalHours)) ? Number(st.intervalHours) : 0,
        platforms: (Array.isArray(st.platforms) ? st.platforms : []).filter((p) => DM_PLATFORMS.includes(p))
      }
    };
  }
  saveDm(d) {
    d.conversations = d.conversations.sort((a, b2) => b2.seenAt - a.seenAt).slice(0, MAX_CONVERSATIONS);
    const live = d.replies.filter((r) => r.state === "drafted" || r.state === "approved");
    const done = d.replies.filter((r) => !live.includes(r)).sort((a, b2) => a.createdAt - b2.createdAt);
    d.replies = [...done.slice(-Math.max(0, MAX_REPLIES - live.length)), ...live];
    this.core.io.write(FILES.dm, d);
  }
  scenario() {
    return SCENARIOS[scenarioOf(this.core.settings().scenario)];
  }
  requireLogin(platform) {
    if (this.core.account(platform)?.status !== "logged_in") {
      throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n32.t)("{p0} \u8FD8\u6CA1\u6709\u786E\u8BA4\u767B\u5F55\uFF1A\u8BF7\u5148\u5728\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u91CC\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7\u5E76\u68C0\u6D4B\u767B\u5F55\u6001", { p0: platformLabel(platform) }));
    }
  }
  /** 读页面节奏：两页之间的最短间隔 + 每小时上限（评论与私信合计）。不放行抛 TOO_SOON / HOURLY_CAP */
  takePage(platform) {
    const s2 = this.sync();
    const now = this.now();
    const log = (s2.pageLog[platform] || []).filter((t) => now - t < 36e5);
    const gap = pageGapSec(this.scenario().readGapSec);
    const last = log[log.length - 1] || 0;
    const wait = Math.ceil((last + gap * 1e3 - now) / 1e3);
    if (wait > 0) throw Object.assign(new CreatorHubError("TOO_SOON", (0, import_i18n32.t)("\u4E3A\u907F\u514D\u9891\u7E41\u8BBF\u95EE\u5E73\u53F0\uFF0C\u4E24\u6B21\u8BFB\u9875\u9762\u81F3\u5C11\u95F4\u9694 {p0} \u79D2\uFF0C\u8BF7 {p1} \u79D2\u540E\u518D\u8BD5", { p0: gap, p1: wait })), { waitSec: wait });
    if (log.length >= PAGES_PER_HOUR) {
      const mins = Math.max(1, Math.ceil((log[0] + 36e5 - now) / 6e4));
      throw new CreatorHubError("HOURLY_CAP", (0, import_i18n32.t)("{p0} \u8FD9\u4E00\u5C0F\u65F6\u5DF2\u8BFB\u4E86 {p1} \u9875\uFF08\u4E0A\u9650\uFF09\uFF0C{p2} \u5206\u949F\u540E\u518D\u7EE7\u7EED", { p0: platformLabel(platform), p1: log.length, p2: mins }));
    }
    s2.pageLog[platform] = [...log, now];
    this.saveSync(s2);
  }
  /** 页面出现验证就停；停在登录页就报未登录 */
  assertPageOk(platform, page) {
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError("PLATFORM_CHALLENGE", this.core.trip(platform, risk));
    if (detectLogin(page).status === "logged_out") {
      throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n32.t)("\u9875\u9762\u505C\u5728\u767B\u5F55\u9875\uFF1A\u8BF7\u5728\u53F3\u4FA7\u6D4F\u89C8\u5668\u91CC\u767B\u5F55\u4F60\u81EA\u5DF1\u7684 {p0} \u8D26\u53F7\u540E\u518D\u8BFB", { p0: platformLabel(platform) }));
    }
    if (compactText(page.text).length < 20) throw new CreatorHubError("EMPTY_PAGE", (0, import_i18n32.t)("\u9875\u9762\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u5185\u5BB9\uFF0C\u8BF7\u7B49\u9875\u9762\u663E\u793A\u51FA\u6765\u540E\u518D\u8BFB"));
  }
  // ── 逐作品读取（F02 / F03 / F04） ─────────────────────
  syncParams() {
    const s2 = this.sync();
    const sc = this.scenario();
    const params = {};
    for (const p of this.core.platforms()) params[p.id] = normalizeSyncParams(s2.params[p.id] || DEFAULT_SYNC, sc.minIntervalHours);
    return { params, defaults: DEFAULT_SYNC, minIntervalHours: sc.minIntervalHours, gapSec: pageGapSec(sc.readGapSec), lastSyncAt: s2.lastSyncAt, runs: s2.runs.slice(-20).reverse() };
  }
  saveSyncParams(platform, raw) {
    const def = this.core.def(platform);
    const next = normalizeSyncParams(raw, this.scenario().minIntervalHours);
    if (!next.includeList && next.recentWorks === 0) {
      throw new CreatorHubError("NOTHING_TO_READ", (0, import_i18n32.t)("\u8BC4\u8BBA\u5217\u8868\u9875\u548C\u4F5C\u54C1\u9875\u81F3\u5C11\u8981\u8BFB\u4E00\u79CD\uFF1A\u52FE\u4E0A\u300C\u8BFB\u8BC4\u8BBA\u5217\u8868\u9875\u300D\uFF0C\u6216\u628A\u300C\u6700\u8FD1\u51E0\u6761\u4F5C\u54C1\u300D\u8BBE\u6210 1 \u4EE5\u4E0A"));
    }
    const s2 = this.sync();
    s2.params[def.id] = next;
    this.saveSync(s2);
    this.core.audit("comments.params", JSON.stringify(s2.params[def.id]), def.id);
    return s2.params[def.id];
  }
  plan(platform) {
    const def = this.core.def(platform);
    const params = normalizeSyncParams(this.sync().params[def.id] || DEFAULT_SYNC, this.scenario().minIntervalHours);
    const works = this.works(def.id);
    return {
      params,
      items: syncPlan(works, params, this.now()),
      worksTotal: works.length,
      withUrl: works.filter((w) => !!w.url).length,
      listUrl: def.urls.comments,
      browser: def.browser,
      gapSec: pageGapSec(this.scenario().readGapSec)
    };
  }
  /** 读一页评论之前领许可：登录、风控闸门、读页面节奏；返回要打开的地址 */
  beginRead(platform, target, trigger) {
    const def = this.core.def(platform);
    this.requireLogin(def.id);
    const t = String(target || "list");
    let url = def.urls.comments;
    let title;
    if (t !== "list") {
      const w = this.works(def.id).find((x) => x.id === t);
      if (!w?.url) throw new CreatorHubError("NO_WORK", (0, import_i18n32.t)("\u672C\u8D26\u53F7\u4F5C\u54C1\u5217\u8868\u91CC\u6CA1\u6709\u8FD9\u6761\u4F5C\u54C1\u6216\u5B83\u6CA1\u6709\u4F5C\u54C1\u9875\u94FE\u63A5\uFF1A\u5148\u5728\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u91CC\u91CD\u65B0\u8BFB\u53D6"));
      url = w.url;
      title = w.title;
    }
    this.core.gate(def.id, trigger === "auto" ? "auto" : "manual");
    this.takePage(def.id);
    const params = normalizeSyncParams(this.sync().params[def.id] || DEFAULT_SYNC, this.scenario().minIntervalHours);
    return { url, browser: def.browser, scrolls: params.pageDepth, target: t, ...title ? { title } : {} };
  }
  /** 收一页评论（列表页或某条本账号作品的作品页）：原文核对、层级 / 地区核对、并入记录、提醒 */
  async ingest(platform, target, rawPage, rawLayout) {
    const def = this.core.def(platform);
    const page = cleanPage3(rawPage);
    const layout = sanitizeLayout(rawLayout);
    const t = String(target || "list");
    this.assertPageOk(def.id, page);
    let work;
    if (t === "list") {
      if (!isOwnCommentsPage(def, page.url, this.core.account(def.id)?.profileUrl)) {
        throw new CreatorHubError("NOT_OWN_PAGE", (0, import_i18n32.t)("\u8FD9\u4E0D\u662F\u4F60\u672C\u8D26\u53F7\u7684\u8BC4\u8BBA\u9875\uFF08{p0}\uFF09\uFF1A\u8BC4\u8BBA\u53EA\u4ECE\u521B\u4F5C\u8005\u540E\u53F0\u3001\u8BC4\u8BBA / \u901A\u77E5\u9875\u6216\u4F60\u586B\u5199\u7684\u672C\u4EBA\u4E3B\u9875\u8BFB\u53D6\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: page.url.slice(0, 80) }));
      }
    } else {
      work = this.works(def.id).find((x) => x.id === t);
      if (!work?.url) throw new CreatorHubError("NO_WORK", (0, import_i18n32.t)("\u672C\u8D26\u53F7\u4F5C\u54C1\u5217\u8868\u91CC\u6CA1\u6709\u8FD9\u6761\u4F5C\u54C1\u6216\u5B83\u6CA1\u6709\u4F5C\u54C1\u9875\u94FE\u63A5\uFF1A\u5148\u5728\u300C\u672C\u8D26\u53F7\u4F5C\u54C1\u300D\u91CC\u91CD\u65B0\u8BFB\u53D6"));
      if (!isWorkPage(def, work.url, page.url)) {
        throw new CreatorHubError("NOT_OWN_PAGE", (0, import_i18n32.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F\u8FD9\u6761\u4F5C\u54C1\u7684\u4F5C\u54C1\u9875\uFF08{p0}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: page.url.slice(0, 80) }));
      }
    }
    const json = await this.core.llmJson("comments", commentsReadPrompt(platformLabel(def.id), page, work ? { title: work.title } : void 0));
    const verified = verifyCommentItems(json?.items, page, layout, work ? { title: work.title } : void 0);
    const items = this.comments();
    const tomb = new Set(this.sync().tombstones);
    const now = this.now();
    const r = mergeComments(items, verified.items, { platform: def.id, now, via: work ? "work" : "list", ...work ? { workId: work.id, workUrl: work.url } : {} }, tomb);
    this.saveComments(items);
    const levels = { top: 0, reply: 0, unknown: 0 };
    for (const v of verified.items) levels[v.level || "unknown"] += 1;
    this.core.audit("comments.read", (0, import_i18n32.t)("{p0}\uFF1A\u65B0\u589E {p1} \u6761\u8BC4\u8BBA\uFF0C\u8865\u5168 {p2} \u6761\uFF08\u4E22\u5F03 {p3} \u6761\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF09", { p0: work ? work.title.slice(0, 30) : (0, import_i18n32.t)("\u8BC4\u8BBA\u5217\u8868"), p1: r.added, p2: r.updated, p3: verified.dropped }), def.id);
    this.core.readOk(def.id);
    if (r.added > 0) {
      this.core.notify("comment_new", (0, import_i18n32.t)("{p0} \u65B0\u589E {p1} \u6761\u8BC4\u8BBA", { p0: platformLabel(def.id), p1: r.added }), (0, import_i18n32.t)("\u5728\u5DE5\u4F5C\u53F0\u300C\u8BC4\u8BBA\u76D1\u63A7\u300D\u91CC\u8D77\u8349\u56DE\u590D\uFF0C\u786E\u8BA4\u540E\u7531\u4F60\u5728\u5E73\u53F0\u4E0A\u53D1\u51FA"), `${def.id}:${work?.id || "list"}:${localDate(now)}:${r.addedIds[0] || ""}`);
    }
    return { added: r.added, updated: r.updated, dropped: verified.dropped, total: this.comments().filter((x) => x.platform === def.id).length, levels };
  }
  /** 一次读取（含多页）结束：记下时间（自动检查的间隔从这里算）与结果 */
  finishSync(platform, raw) {
    const def = this.core.def(platform);
    const s2 = this.sync();
    const run2 = {
      at: this.now(),
      platform: def.id,
      trigger: raw?.trigger === "auto" ? "auto" : "manual",
      pages: Math.max(0, Math.min(100, Math.round(Number(raw?.pages) || 0))),
      added: Math.max(0, Math.round(Number(raw?.added) || 0)),
      dropped: Math.max(0, Math.round(Number(raw?.dropped) || 0)),
      ...raw?.error ? { error: tidyText(String(raw.error)).slice(0, 200) } : {}
    };
    s2.runs.push(run2);
    if (run2.pages > 0) s2.lastSyncAt[def.id] = run2.at;
    this.saveSync(s2);
    return run2;
  }
  /** 到点该自动读取的平台（只算已登录、设了间隔的；风控与夜间休眠由 gate 再拦） */
  dueSync() {
    const s2 = this.sync();
    const now = this.now();
    const min = this.scenario().minIntervalHours;
    return this.core.platforms().filter((p) => this.core.account(p.id)?.status === "logged_in").map((p) => ({ p: p.id, params: normalizeSyncParams(s2.params[p.id] || DEFAULT_SYNC, min), last: s2.lastSyncAt[p.id] || 0 })).filter((x) => x.params.intervalHours > 0 && now - x.last >= x.params.intervalHours * 36e5).sort((a, b2) => a.last - b2.last).map((x) => x.p);
  }
  // ── 评论起草与确认（含人设预设、草稿检查） ────────────
  personas() {
    return [...builtinPersonas(), ...this.rulesFile().personas];
  }
  resolvePersona(id, text, platform, maxChars) {
    const custom = tidyText(String(text || "")).slice(0, 300);
    if (id === "custom" || !id && custom) return { style: custom || (0, import_i18n32.t)("\u771F\u8BDA\u3001\u7B80\u77ED\u3001\u793C\u8C8C"), maxChars: maxChars || 60, lang: "auto" };
    const list = this.personas();
    const p = list.find((x) => x.id === id) || list.find((x) => x.id === defaultPersonaFor(platform)) || list[0];
    return { style: p.style, maxChars: maxChars || p.maxChars, lang: p.lang };
  }
  /** 给一批评论起草（≤10 条一次）；返回 id → AI 结果 */
  async aiReplies(platform, persona, items, model, hint) {
    const out = /* @__PURE__ */ new Map();
    for (let i = 0; i < items.length; i += AI_BATCH) {
      const batch = items.slice(i, i + AI_BATCH);
      let json;
      try {
        json = parseJsonLoose(await this.d.llm("reply", ruleReplyPrompt(platformLabel(platform), persona, batch, hint), model));
      } catch (e) {
        const msg = e?.message || String(e);
        for (const b2 of batch) out.set(b2.id, { error: msg });
        continue;
      }
      const ok = new Set(batch.map((b2) => b2.id));
      for (const r of Array.isArray(json?.replies) ? json.replies : []) {
        if (!r || typeof r.id !== "string" || !ok.has(r.id)) continue;
        out.set(r.id, { text: tidyText(String(r.reply ?? "")).slice(0, 600), skip: r.skip === true });
      }
    }
    return out;
  }
  /** 人工勾选的评论 AI 起草（不经规则）：人设预设 + 草稿检查；只给仍在待处理的填草稿 */
  async draft(ids3, personaId, personaText, hint) {
    const want = [...new Set((Array.isArray(ids3) ? ids3 : []).map(String))].slice(0, 20);
    if (!want.length) throw new CreatorHubError("NO_SELECTION", (0, import_i18n32.t)("\u5148\u52FE\u9009\u8981\u8D77\u8349\u56DE\u590D\u7684\u8BC4\u8BBA\uFF08\u4E00\u6B21\u6700\u591A 20 \u6761\uFF09"));
    const picked = this.comments().filter((c) => want.includes(c.id) && (c.status === "new" || c.status === "drafted"));
    if (!picked.length) throw new CreatorHubError("NO_SELECTION", (0, import_i18n32.t)("\u52FE\u9009\u7684\u8BC4\u8BBA\u90FD\u5DF2\u5904\u7406\u8FC7"));
    const results = /* @__PURE__ */ new Map();
    const byPlatform = /* @__PURE__ */ new Map();
    for (const c of picked) byPlatform.set(c.platform, [...byPlatform.get(c.platform) || [], c]);
    for (const [pid, list] of byPlatform) {
      const persona = this.resolvePersona(personaId, personaText, pid);
      const ai = await this.aiReplies(pid, persona, list.map((c) => ({ id: c.id, author: c.author, text: c.text, workTitle: c.workTitle, level: c.level })), void 0, tidyText(String(hint || "")).slice(0, 200));
      for (const c of list) {
        const r = ai.get(c.id);
        const text = r?.skip ? "" : tidyText(r?.text || "");
        const issues = text ? checkDraft(text, { platform: pid, maxChars: persona.maxChars }).issues : [];
        results.set(c.id, { text, issues, ...r?.skip ? { note: (0, import_i18n32.t)("AI \u5224\u65AD\u8FD9\u6761\u4E0D\u5B9C\u81EA\u52A8\u56DE\u590D\uFF08\u8FB1\u9A82 / \u5E7F\u544A / \u65E0\u5173\uFF09\uFF0C\u4EA4\u7ED9\u4F60\u51B3\u5B9A") } : r?.error ? { note: (0, import_i18n32.t)("AI \u6CA1\u5199\u51FA\u6765\uFF1A{p0}", { p0: r.error.slice(0, 80) }) } : {} });
      }
    }
    const fresh = this.comments();
    const now = this.now();
    let drafted = 0;
    let flagged = 0;
    for (const c of fresh) {
      const r = results.get(c.id);
      if (!r || c.status !== "new" && c.status !== "drafted") continue;
      c.draft = r.text;
      delete c.final;
      c.draftedAt = now;
      c.status = "drafted";
      c.draftOrigin = "ai";
      c.draftIssues = r.issues;
      if (r.note) c.draftNote = r.note;
      else delete c.draftNote;
      drafted += 1;
      if (r.issues.length) flagged += 1;
    }
    this.saveComments(fresh);
    this.core.audit("comments.draft", (0, import_i18n32.t)("AI \u8D77\u8349 {p0} \u6761\u56DE\u590D\uFF08\u672A\u53D1\u9001\uFF1B{p1} \u6761\u6CA1\u8FC7\u8349\u7A3F\u68C0\u67E5\uFF09", { p0: drafted, p1: flagged }));
    return { drafted, flagged, items: fresh.filter((c) => want.includes(c.id)) };
  }
  /**
   * 确认流（与核心服务同一状态机）：new/drafted →（人确认文字，过草稿检查或人坚持）approved →（人在平台上发出后点「我已发出」）sent；
   * 任何时候可 skipped。没经过 approved 不许标 sent；发出的必须是确认过的那段文字。
   */
  updateComment(id, patch) {
    const items = this.comments();
    const it = items.find((x) => x.id === String(id));
    if (!it) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u8BC4\u8BBA"));
    const r = applyUpdate(it, patch, this.now(), (text) => checkDraft(text, { platform: it.platform }).issues);
    if (!r.ok) return r;
    this.saveComments(items);
    const next = String(patch.status || "");
    if (next === "approved" || next === "sent" || next === "skipped") {
      this.core.audit(`comment.${next}`, `${it.author}: ${it.text.slice(0, 40)}${it.final && next !== "skipped" ? ` \u2192 ${it.final.slice(0, 60)}` : ""}`, it.platform);
    }
    return { ok: true, item: it };
  }
  /** 批量确认：只确认有文字、过了草稿检查的；其余原样留着并说明原因 */
  batchApprove(ids3) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String).slice(0, 200));
    const items = this.comments();
    let approved = 0;
    const held = [];
    for (const it of items) {
      if (!want.has(it.id) || it.status !== "new" && it.status !== "drafted") continue;
      const r = applyUpdate(it, { status: "approved" }, this.now(), (text) => checkDraft(text, { platform: it.platform }).issues);
      if (r.ok) approved += 1;
      else held.push({ id: it.id, issues: r.issues });
    }
    this.saveComments(items);
    if (approved) this.core.audit("comment.approved", (0, import_i18n32.t)("\u6279\u91CF\u786E\u8BA4 {p0} \u6761\u56DE\u590D\uFF08\u672A\u53D1\u9001\uFF09", { p0: approved }));
    return { approved, held };
  }
  /** 单条 AI 重写（Q09）：规则起草的用规则的人设与模型 */
  async rewrite(id, opts) {
    const c = this.comments().find((x) => x.id === String(id));
    if (!c) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u8BC4\u8BBA"));
    if (c.status !== "new" && c.status !== "drafted") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u786E\u8BA4\u8FC7\u7684\u56DE\u590D\u8981\u5148\u70B9\u300C\u6539\u56DE\u590D\u300D\u518D\u91CD\u5199"));
    const rule = c.ruleId ? this.rulesFile().rules.find((r2) => r2.id === c.ruleId) : void 0;
    const persona = rule && opts.personaId === void 0 ? this.rulePersona(rule) : this.resolvePersona(opts.personaId, opts.personaText, c.platform);
    const ai = await this.aiReplies(c.platform, persona, [{ id: c.id, author: c.author, text: c.text, workTitle: c.workTitle, level: c.level }], rule?.model, tidyText(String(opts.hint || "")).slice(0, 200));
    const r = ai.get(c.id);
    if (r?.error) throw new CreatorHubError("LLM_ERROR", (0, import_i18n32.t)("\u8C03\u7528\u6A21\u578B\u5931\u8D25\uFF1A{p0}", { p0: r.error }));
    const text = r?.skip ? "" : tidyText(r?.text || "");
    const fresh = this.comments();
    const it = fresh.find((x) => x.id === c.id);
    if (!it || it.status !== "new" && it.status !== "drafted") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u8FD9\u6761\u8BC4\u8BBA\u521A\u88AB\u5904\u7406\u8FC7\uFF0C\u6CA1\u6709\u6539\u52A8"));
    it.draft = text;
    delete it.final;
    it.status = "drafted";
    it.draftOrigin = "ai";
    it.draftedAt = this.now();
    it.draftIssues = text ? checkDraft(text, { platform: it.platform, maxChars: persona.maxChars }).issues : [];
    if (r?.skip) it.draftNote = (0, import_i18n32.t)("AI \u5224\u65AD\u8FD9\u6761\u4E0D\u5B9C\u81EA\u52A8\u56DE\u590D\uFF08\u8FB1\u9A82 / \u5E7F\u544A / \u65E0\u5173\uFF09\uFF0C\u4EA4\u7ED9\u4F60\u51B3\u5B9A");
    else delete it.draftNote;
    this.saveComments(fresh);
    this.core.audit("comments.rewrite", `${it.author}: ${it.text.slice(0, 40)}`, it.platform);
    return it;
  }
  // ── 评论记录管理（F05） ──────────────────────────────
  deleteComments(pick3) {
    const ids3 = Array.isArray(pick3.ids) ? pick3.ids.map(String).slice(0, 1e3) : void 0;
    const status = pick3.status === void 0 ? void 0 : String(pick3.status);
    if (!ids3?.length && !status) throw new CreatorHubError("NO_SELECTION", (0, import_i18n32.t)("\u5148\u52FE\u9009\u8981\u5220\u9664\u7684\u8BC4\u8BBA\uFF0C\u6216\u9009\u4E00\u4E2A\u72B6\u6001"));
    const platform = pick3.platform ? String(pick3.platform) : void 0;
    const r = removeComments(this.comments(), { ids: ids3, status, platform, includeApproved: !!pick3.includeApproved });
    if (!r.removed.length) return { removed: 0 };
    this.saveComments(r.kept);
    const s2 = this.sync();
    s2.tombstones = [.../* @__PURE__ */ new Set([...s2.tombstones, ...r.removed])];
    this.saveSync(s2);
    this.core.audit("comments.delete", (0, import_i18n32.t)("\u5220\u9664 {p0} \u6761\u8BC4\u8BBA\u8BB0\u5F55\uFF08\u53EA\u5220\u672C\u673A\u8BB0\u5F55\uFF0C\u4E0D\u5F71\u54CD\u5E73\u53F0\uFF09", { p0: r.removed.length }));
    return { removed: r.removed.length };
  }
  /** 清空墓碑：删过的评论下次读到会重新出现 */
  clearTombstones() {
    const s2 = this.sync();
    const n = s2.tombstones.length;
    s2.tombstones = [];
    this.saveSync(s2);
    return { cleared: n };
  }
  exportComments(file, filter) {
    const f = filter && typeof filter === "object" ? filter : {};
    const ids3 = Array.isArray(f.ids) ? new Set(f.ids.map(String)) : null;
    const list = filterComments(this.comments(), {
      platform: f.platform ? String(f.platform) : void 0,
      status: f.status ? String(f.status) : void 0,
      level: f.level ? String(f.level) : void 0,
      region: f.region ? String(f.region) : void 0,
      work: f.work ? String(f.work) : void 0,
      q: f.q ? String(f.q) : void 0
    }).filter((c) => !ids3 || ids3.has(c.id));
    if (!list.length) throw new CreatorHubError("NO_DATA", (0, import_i18n32.t)("\u6CA1\u6709\u53EF\u5BFC\u51FA\u7684\u8BC4\u8BBA"));
    const rows = exportRows(list, (p) => platformLabel(p), fmtTs).map((r) => r.map(safeCell));
    const wb = XLSX5.utils.book_new();
    const ws = XLSX5.utils.aoa_to_sheet(rows);
    ws["!cols"] = rows[0].map((_, i) => ({ wch: Math.min(60, Math.max(8, ...rows.slice(0, 200).map((r) => String(r[i] ?? "").length + 2))) }));
    XLSX5.utils.book_append_sheet(wb, ws, (0, import_i18n32.t)("\u8BC4\u8BBA").slice(0, 31));
    XLSX5.writeFile(wb, file);
    this.core.audit("comments.export", `${list.length} \u2192 ${file}`);
    return { file, rows: list.length };
  }
  // ── 规则（Q01 / Q03 / Q04 / Q05 / Q06 / Q12） ────────
  workTitleOf = (platform, id) => this.works(platform).find((w) => w.id === id)?.title;
  ruleCtx() {
    return { now: this.now(), workTitleOf: this.workTitleOf, personaIds: this.personas().map((p) => p.id) };
  }
  rulePersona(rule) {
    return this.resolvePersona(rule.personaId, rule.personaText, rule.platform, rule.maxChars || void 0);
  }
  listRules() {
    const r = this.rulesFile();
    return { rules: r.rules, personas: this.personas(), runs: r.runs, supported: { comments: COMMENT_RULE_PLATFORMS, dm: DM_RULE_PLATFORMS }, stats: queueStats(this.queue().items) };
  }
  saveRule(raw) {
    const rule = normalizeRule(raw, this.ruleCtx());
    const f = this.rulesFile();
    const at = f.rules.findIndex((x) => x.id === rule.id);
    if (at >= 0) f.rules[at] = { ...rule, createdAt: f.rules[at].createdAt };
    else {
      if (f.rules.length >= MAX_RULES) throw new CreatorHubError("TOO_MANY", (0, import_i18n32.t)("\u89C4\u5219\u6700\u591A {p0} \u6761", { p0: MAX_RULES }));
      f.rules.push(rule);
    }
    this.saveRules(f);
    this.core.audit("rules.save", `${rule.name} \xB7 ${rule.source} \xB7 ${rule.match} \xB7 ${rule.textMode}`, rule.platform);
    return rule;
  }
  removeRule(id) {
    const f = this.rulesFile();
    const r = f.rules.find((x) => x.id === String(id));
    if (!r) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u89C4\u5219"));
    f.rules = f.rules.filter((x) => x.id !== r.id);
    delete f.runs[r.id];
    this.saveRules(f);
    this.core.audit("rules.remove", r.name, r.platform);
    return { ok: true };
  }
  toggleRule(id, enabled) {
    const f = this.rulesFile();
    const r = f.rules.find((x) => x.id === String(id));
    if (!r) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u89C4\u5219"));
    r.enabled = !!enabled;
    r.updatedAt = this.now();
    this.saveRules(f);
    this.core.audit("rules.toggle", `${r.name} \u2192 ${r.enabled ? "on" : "off"}`, r.platform);
    return r;
  }
  /** 复制到别的平台（每个平台一个账号）：逐个平台校验，不支持的平台说明原因 */
  copyRule(id, platforms) {
    const src = this.rulesFile().rules.find((x) => x.id === String(id));
    if (!src) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u89C4\u5219"));
    const out = [];
    for (const p of [...new Set((Array.isArray(platforms) ? platforms : []).map(String))].slice(0, 11)) {
      if (p === src.platform) continue;
      try {
        const r = this.saveRule(copyRuleTo(src, p, this.now()));
        out.push({ platform: p, ok: true, id: r.id });
      } catch (e) {
        out.push({ platform: p, ok: false, error: e?.message || String(e) });
      }
    }
    return out;
  }
  savePersona(raw) {
    const p = normalizePersona(raw, this.now());
    const f = this.rulesFile();
    const at = f.personas.findIndex((x) => x.id === p.id);
    if (at >= 0) f.personas[at] = p;
    else {
      if (f.personas.length >= MAX_PERSONAS) throw new CreatorHubError("TOO_MANY", (0, import_i18n32.t)("\u81EA\u5B9A\u4E49\u4EBA\u8BBE\u6700\u591A {p0} \u4E2A", { p0: MAX_PERSONAS }));
      f.personas.push(p);
    }
    this.saveRules(f);
    return p;
  }
  removePersona(id) {
    const f = this.rulesFile();
    const pid = String(id);
    f.personas = f.personas.filter((x) => x.id !== pid);
    let n = 0;
    for (const r of f.rules) if (r.personaId === pid) {
      r.personaId = defaultPersonaFor(r.platform);
      n += 1;
    }
    this.saveRules(f);
    return { ok: true, rulesReset: n };
  }
  /** 规则的候选：评论 = 待处理、没起草过、没被规则处理过；私信 = 最近一次看到的、有未读、没有待处理回复的会话 */
  candidates(rule, handled) {
    if (rule.source === "comments") {
      return this.comments().filter((c) => c.platform === rule.platform && c.status === "new" && !c.ruleId && c.draft === void 0 && !handled.has(`comment:${c.id}`)).map((c) => ({ key: `comment:${c.id}`, id: c.id, platform: c.platform, kind: "comment", author: c.author, text: c.text, ...c.time ? { time: c.time } : {}, fetchedAt: c.fetchedAt, ...c.level ? { level: c.level } : {}, ...c.workId ? { workId: c.workId } : {}, ...c.workTitle ? { workTitle: c.workTitle } : {} }));
    }
    const d = this.dm();
    const readAt = d.reads[rule.platform]?.at;
    return d.conversations.filter((c) => c.platform === rule.platform && c.unread > 0 && c.seenAt === readAt).filter((c) => !d.replies.some((r) => r.convId === c.id && (r.state === "drafted" || r.state === "approved"))).map((c) => {
      const incoming = incomingOf(c);
      const last = d.replies.filter((r) => r.convId === c.id).reduce((m, r) => Math.max(m, r.createdAt), 0);
      return { key: `dm:${c.id}:${stableId(incoming)}`, id: c.id, platform: c.platform, kind: "dm", author: c.name, text: incoming, ...c.lastTime ? { time: c.lastTime } : {}, fetchedAt: c.changedAt, ...last ? { lastDraftAt: last } : {} };
    }).filter((x) => x.text && !handled.has(x.key));
  }
  /** 按规则给匹配上的条目生成结果（不落库）；withAi=false 时 AI 模式只给匹配结果不起草 */
  async compose(rule, items, withAi) {
    const persona = this.rulePersona(rule);
    const check = (text) => checkDraft(text, { platform: rule.platform, maxChars: persona.maxChars, dm: rule.source === "dm" }).issues;
    const tplFor = (it) => renderTemplate(pickTemplate(rule.templates, it.id), { author: it.author, work: it.workTitle });
    let ai = /* @__PURE__ */ new Map();
    if (rule.textMode !== "template" && withAi && items.length) {
      ai = await this.aiReplies(rule.platform, persona, items.map((x) => ({ id: x.id, author: x.author, text: x.text, workTitle: x.workTitle, level: x.level })), rule.model);
    }
    const out = /* @__PURE__ */ new Map();
    for (const it of items) {
      if (rule.textMode !== "template" && !withAi) continue;
      out.set(it.id, decideOutcome(rule.textMode, ai.get(it.id) || (rule.textMode === "template" ? void 0 : { error: (0, import_i18n32.t)("\u6A21\u578B\u6CA1\u6709\u8FD4\u56DE\u8FD9\u4E00\u6761") }), tplFor(it), check));
    }
    return out;
  }
  /** 试跑预览（Q05）：不落库、不发送；规则可以是还没保存的 */
  async preview(raw, withAi, limit) {
    const src = raw && typeof raw === "object" && raw.id && !raw.platform ? this.rulesFile().rules.find((x) => x.id === String(raw.id)) : raw;
    if (!src) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u89C4\u5219"));
    const rule = normalizeRule(src, this.ruleCtx());
    const compiled = compileRule(rule);
    const handled = new Set(this.rulesFile().handled);
    const recent = recentWorks(this.works(rule.platform));
    const all = this.candidates(rule, /* @__PURE__ */ new Set());
    const max = Math.min(8, Math.max(1, Math.round(Number(limit) || 5)));
    const rows = [];
    const hits = [];
    for (const it of all.slice(0, 60)) {
      const m = matchRule(compiled, it, { now: this.now(), recentWorks: recent });
      const row = { id: it.id, author: it.author, text: it.text, ...it.workTitle ? { workTitle: it.workTitle } : {}, matched: m.ok };
      if (!m.ok) row.reason = missLabel(m.reason);
      else if (handled.has(it.key)) {
        row.matched = false;
        row.reason = missLabel("handled");
      } else if (hits.length < max) hits.push(it);
      rows.push(row);
    }
    const out = await this.compose(rule, hits, !!withAi);
    for (const row of rows) {
      const o = out.get(row.id);
      if (!o) continue;
      row.outcome = o.kind;
      if (o.text) row.draft = o.text;
      if (o.origin) row.origin = o.origin;
      if (o.issues.length) row.issues = o.issues;
      if (o.note) row.note = o.note;
    }
    rows.sort((a, b2) => Number(b2.matched) - Number(a.matched));
    return { rule, rows, matched: rows.filter((r) => r.matched).length, scanned: rows.length };
  }
  /** 跑规则（Q01）：只起草，进审核队列；返回汇总 */
  async runRules(opts) {
    const f = this.rulesFile();
    const id = opts.id ? String(opts.id) : "";
    const list = f.rules.filter((r) => (id ? r.id === id : r.enabled) && (!opts.platform || r.platform === opts.platform) && (!opts.source || r.source === opts.source));
    if (id && !list.length) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u89C4\u5219"));
    const total = { rules: list.length, matched: 0, drafted: 0, manual: 0, skipped: 0, failed: 0 };
    const trigger = opts.trigger === "auto" ? "auto" : "manual";
    for (const rule of list) {
      const compiled = compileRule(rule);
      const handled = new Set(this.rulesFile().handled);
      const recent = recentWorks(this.works(rule.platform));
      const hits = this.candidates(rule, handled).filter((it) => matchRule(compiled, it, { now: this.now(), recentWorks: recent }).ok).slice(0, 30);
      const outcomes = await this.compose(rule, hits, true);
      const stat = { at: this.now(), matched: hits.length, drafted: 0, manual: 0, skipped: 0, failed: 0, trigger };
      if (rule.source === "comments") this.applyCommentOutcomes(rule, hits, outcomes, stat);
      else this.applyDmOutcomes(rule, hits, outcomes, stat);
      const fresh = this.rulesFile();
      fresh.runs[rule.id] = stat;
      fresh.handled = [.../* @__PURE__ */ new Set([...fresh.handled, ...hits.filter((h) => outcomes.has(h.id)).map((h) => h.key)])];
      this.saveRules(fresh);
      total.matched += stat.matched;
      total.drafted += stat.drafted;
      total.manual += stat.manual;
      total.skipped += stat.skipped;
      total.failed += stat.failed;
      if (hits.length) this.core.audit("rules.run", (0, import_i18n32.t)("\u89C4\u5219\u300C{p0}\u300D\uFF1A\u5339\u914D {p1} \u6761\uFF0C\u8D77\u8349 {p2} \u6761\uFF0C\u4EA4\u7ED9\u4F60\u5199 {p3} \u6761\uFF0C\u8DF3\u8FC7 {p4} \u6761\uFF08\u90FD\u672A\u53D1\u9001\uFF09", { p0: rule.name, p1: stat.matched, p2: stat.drafted, p3: stat.manual, p4: stat.skipped }), rule.platform);
    }
    return total;
  }
  applyCommentOutcomes(rule, hits, outcomes, stat) {
    const items = this.comments();
    const now = this.now();
    for (const h of hits) {
      const o = outcomes.get(h.id);
      const c = items.find((x) => x.id === h.id);
      if (!o || !c || c.status !== "new" || c.ruleId || c.draft !== void 0) {
        stat.failed += o ? 1 : 0;
        continue;
      }
      if (o.kind === "skip") {
        stat.skipped += 1;
        continue;
      }
      c.ruleId = rule.id;
      c.ruleName = rule.name;
      if (o.note) c.draftNote = o.note;
      if (o.kind === "draft") {
        c.draft = o.text;
        c.status = "drafted";
        c.draftedAt = now;
        c.draftOrigin = o.origin;
        c.draftIssues = o.issues;
        stat.drafted += 1;
      } else {
        c.draftIssues = [];
        stat.manual += 1;
      }
    }
    this.saveComments(items);
  }
  applyDmOutcomes(rule, hits, outcomes, stat) {
    const d = this.dm();
    const now = this.now();
    for (const h of hits) {
      const o = outcomes.get(h.id);
      const c = d.conversations.find((x) => x.id === h.id);
      if (!o || !c || d.replies.some((r) => r.convId === c.id && (r.state === "drafted" || r.state === "approved"))) {
        stat.failed += o ? 1 : 0;
        continue;
      }
      if (o.kind === "skip") {
        stat.skipped += 1;
        continue;
      }
      d.replies.push({
        id: `dr-${stableId("dmr", c.id, String(now), h.key)}`,
        convId: c.id,
        platform: c.platform,
        name: c.name,
        source: h.text,
        draft: o.kind === "draft" ? o.text : "",
        state: "drafted",
        ruleId: rule.id,
        ruleName: rule.name,
        origin: o.origin || "manual",
        issues: o.kind === "draft" ? o.issues : [],
        ...o.note ? { note: o.note } : {},
        createdAt: now
      });
      if (o.kind === "draft") stat.drafted += 1;
      else stat.manual += 1;
    }
    this.saveDm(d);
  }
  // ── 审核队列（Q09） ─────────────────────────────────
  queue(platform) {
    const items = buildQueue(this.comments(), this.dm().replies).filter((x) => !platform || platform === "all" || x.platform === platform);
    return { items, stats: queueStats(items) };
  }
  /**
   * 队列操作：approve（单条可 force；批量只确认过了检查的）/ cancel / restore / edit / delete。
   * delete = 把这条移出队列（草稿丢掉，评论回到待处理），规则不会再给它起草。
   */
  queueAct(op, targets, extra) {
    const list = (Array.isArray(targets) ? targets : []).slice(0, 200).map((t) => ({ kind: t?.kind === "dm" ? "dm" : "comment", id: String(t?.id || "") })).filter((t) => t.id);
    if (!list.length) throw new CreatorHubError("NO_SELECTION", (0, import_i18n32.t)("\u5148\u9009\u8981\u5904\u7406\u7684\u6761\u76EE"));
    const action = String(op);
    const single = list.length === 1;
    const held = [];
    let done = 0;
    const commentIds = list.filter((t) => t.kind === "comment").map((t) => t.id);
    const dmIds = list.filter((t) => t.kind === "dm").map((t) => t.id);
    if (commentIds.length) {
      const items = this.comments();
      for (const it of items) {
        if (!commentIds.includes(it.id) || !it.ruleId) continue;
        let r = null;
        const check = (text) => checkDraft(text, { platform: it.platform }).issues;
        if (action === "approve") r = applyUpdate(it, { status: "approved", ...single && extra.text !== void 0 ? { final: extra.text } : {}, force: single && !!extra.force }, this.now(), check);
        else if (action === "cancel") r = applyUpdate(it, { status: "skipped" }, this.now(), check);
        else if (action === "restore") r = applyUpdate(it, { status: "new" }, this.now(), check);
        else if (action === "edit" && single) r = applyUpdate(it, { final: extra.text }, this.now(), check);
        else if (action === "delete") {
          if (it.status === "new" || it.status === "drafted") {
            delete it.draft;
            delete it.final;
            delete it.draftedAt;
            it.status = "new";
          }
          for (const k of ["ruleId", "ruleName", "draftOrigin", "draftIssues", "draftNote"]) delete it[k];
          r = { ok: true, item: it };
        }
        if (!r) continue;
        if (r.ok) done += 1;
        else held.push({ id: it.id, issues: r.issues });
      }
      this.saveComments(items);
    }
    if (dmIds.length) {
      const d = this.dm();
      for (const rep of [...d.replies]) {
        if (!dmIds.includes(rep.id) || !rep.ruleId) continue;
        if (action === "delete") {
          d.replies = d.replies.filter((x) => x.id !== rep.id);
          done += 1;
          continue;
        }
        const status = action === "approve" ? "approved" : action === "cancel" ? "skipped" : action === "restore" ? "drafted" : "";
        const r = applyDmUpdate(rep, { ...status ? { status } : {}, ...(action === "edit" || action === "approve" && single) && extra.text !== void 0 ? { final: extra.text } : {}, force: single && !!extra.force }, this.now());
        if (r.ok) done += 1;
        else held.push({ id: rep.id, issues: r.issues });
      }
      this.saveDm(d);
    }
    if (done) this.core.audit(`rules.queue.${action}`, (0, import_i18n32.t)("\u5BA1\u6838\u961F\u5217\uFF1A{p0} \u6761", { p0: done }));
    return { done, held };
  }
  /** 按状态清理队列：已发出 / 已取消 = 只移出队列（记录保留）；待审 / 待你写 = 丢掉草稿 */
  queueClean(state, platform) {
    const st = String(state);
    if (!["manual", "pending", "approved", "sent", "cancelled"].includes(st)) throw new CreatorHubError("BAD_STATE", (0, import_i18n32.t)("\u9009\u4E00\u4E2A\u8981\u6E05\u7406\u7684\u72B6\u6001"));
    const targets = this.queue(platform).items.filter((x) => x.state === st).map((x) => ({ kind: x.kind, id: x.id }));
    if (!targets.length) return { cleaned: 0 };
    return { cleaned: this.queueAct("delete", targets, {}).done };
  }
  // ── 私信（H01 / H02 / H04 / H05 / H06 / H08） ────────
  dmUrl(platform) {
    if (this.d.localBase) return `${this.d.localBase}/${platform}/dm`;
    return DM_URLS[platform] || "";
  }
  isDm = (platform) => (url) => isDmPage(platform, url, this.d.localBase);
  dmState() {
    const d = this.dm();
    const dmUrls = {};
    for (const p of DM_PLATFORMS) dmUrls[p] = this.dmUrl(p);
    const pinHelp = {};
    for (const p of DM_PIN_PLATFORMS) pinHelp[p] = pinGuidance(p);
    return {
      pinHelp,
      conversations: [...d.conversations].sort((a, b2) => b2.unread - a.unread || b2.seenAt - a.seenAt),
      replies: [...d.replies].sort((a, b2) => b2.createdAt - a.createdAt),
      reads: d.reads,
      settings: d.settings,
      dmUrls
    };
  }
  dmSummary() {
    const d = this.dm();
    const s2 = inboxSummary(d.conversations, d.reads);
    return { unread: s2.unread, conversations: s2.conversations };
  }
  saveDmSettings(raw) {
    const d = this.dm();
    let iv = Number(raw?.intervalHours);
    if (!SYNC_INTERVALS.includes(iv)) iv = 0;
    const min = this.scenario().minIntervalHours;
    if (iv > 0 && iv < min) iv = SYNC_INTERVALS.find((x) => x >= min) ?? 24;
    d.settings = {
      intervalHours: iv,
      platforms: [...new Set((Array.isArray(raw?.platforms) ? raw.platforms : []).map(String))].filter((p) => DM_PLATFORMS.includes(p))
    };
    this.saveDm(d);
    return d.settings;
  }
  dueDm() {
    const d = this.dm();
    if (!d.settings.intervalHours) return [];
    const now = this.now();
    return d.settings.platforms.filter((p) => this.core.account(p)?.status === "logged_in").filter((p) => now - (d.reads[p]?.at || 0) >= d.settings.intervalHours * 36e5).sort((a, b2) => (d.reads[a]?.at || 0) - (d.reads[b2]?.at || 0));
  }
  /** 读私信页之前领许可；convId 给了就打开那个会话（只认核对过的会话链接，没有就打开收件箱） */
  beginDm(platform, convId, trigger) {
    const def = this.core.def(platform);
    if (!DM_PLATFORMS.includes(def.id)) throw new CreatorHubError("UNSUPPORTED", (0, import_i18n32.t)("{p0} \u7684\u79C1\u4FE1\u4E0D\u80FD\u5728\u7F51\u9875\u7248\u67E5\u770B", { p0: platformLabel(def.id) }));
    this.requireLogin(def.id);
    let url = this.dmUrl(def.id);
    let conv;
    if (convId) {
      conv = this.dm().conversations.find((c) => c.id === String(convId) && c.platform === def.id);
      if (!conv) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u4F1A\u8BDD\uFF0C\u8BF7\u5148\u8BFB\u53D6\u6536\u4EF6\u7BB1"));
      if (conv.url && this.isDm(def.id)(conv.url)) url = conv.url;
    }
    this.core.gate(def.id, trigger === "auto" ? "auto" : "manual");
    this.takePage(def.id);
    return { url, browser: def.browser, ...conv ? { conv: conv.id, name: conv.name } : {} };
  }
  /** 收件箱（H01 / H02）：会话名、最后一条、未读逐项核对；停在 PIN 输入处就停下并说明（H08） */
  async ingestInbox(platform, rawPage) {
    const def = this.core.def(platform);
    const page = cleanPage3(rawPage);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError("PLATFORM_CHALLENGE", this.core.trip(def.id, risk));
    if (!this.isDm(def.id)(page.url)) {
      throw new CreatorHubError("NOT_DM_PAGE", (0, import_i18n32.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F\u4F60\u672C\u4EBA\u7684\u79C1\u4FE1\u9875\uFF08{p0}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: page.url.slice(0, 80) }));
    }
    if (detectLogin(page).status === "logged_out") {
      throw new CreatorHubError("NOT_LOGGED_IN", (0, import_i18n32.t)("\u9875\u9762\u505C\u5728\u767B\u5F55\u9875\uFF1A\u8BF7\u5728\u53F3\u4FA7\u6D4F\u89C8\u5668\u91CC\u767B\u5F55\u4F60\u81EA\u5DF1\u7684 {p0} \u8D26\u53F7\u540E\u518D\u8BFB", { p0: platformLabel(def.id) }));
    }
    const now = this.now();
    const pinCheck = () => {
      if (!detectPinPrompt(page, 0)) return;
      const d2 = this.dm();
      const prev = d2.reads[def.id];
      const mark = { at: prev?.at || 0, url: page.url, count: prev?.count || 0, unread: prev?.unread || 0, pin: true, error: "pin" };
      d2.reads[def.id] = mark;
      this.saveDm(d2);
      this.core.audit("dm.pin", (0, import_i18n32.t)("\u79C1\u4FE1\u9875\u505C\u5728\u52A0\u5BC6 PIN \u8F93\u5165\u5904\uFF0C\u5DF2\u505C\u4E0B\u7B49\u4F60\u672C\u4EBA\u5904\u7406"), def.id);
      throw new CreatorHubError("DM_PIN", pinGuidance(def.id));
    };
    if (compactText(page.text).length < 10) {
      pinCheck();
      throw new CreatorHubError("EMPTY_PAGE", (0, import_i18n32.t)("\u9875\u9762\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u5185\u5BB9\uFF0C\u8BF7\u7B49\u9875\u9762\u663E\u793A\u51FA\u6765\u540E\u518D\u8BFB"));
    }
    const json = await this.core.llmJson("dm", inboxPrompt(platformLabel(def.id), page));
    const v = verifyInbox(def.id, json?.conversations, page, this.isDm(def.id));
    if (!v.items.length) pinCheck();
    const d = this.dm();
    const m = mergeInbox(d.conversations, def.id, v.items, now);
    d.conversations = m.list;
    const unread = v.items.reduce((s2, c) => s2 + c.unread, 0);
    const prevUnread = d.reads[def.id]?.unread ?? 0;
    d.reads[def.id] = { at: now, url: page.url, count: v.items.length, unread };
    this.saveDm(d);
    if (unread > prevUnread) {
      this.core.notify(
        "dm_new",
        (0, import_i18n32.t)("{p0} \u6709 {p1} \u6761\u672A\u8BFB\u79C1\u4FE1", { p0: platformLabel(def.id), p1: unread }),
        (0, import_i18n32.t)("\u5230\u5DE5\u4F5C\u53F0\u300C\u79C1\u4FE1\u300D\u67E5\u770B\uFF1B\u56DE\u590D\u5148\u8D77\u8349\uFF0C\u7531\u4F60\u786E\u8BA4\u540E\u5728\u5E73\u53F0\u4E0A\u4EB2\u81EA\u53D1\u51FA"),
        `${def.id}:${unread}`
      );
    }
    this.core.audit("dm.read", (0, import_i18n32.t)("\u8BFB\u53D6\u79C1\u4FE1\uFF1A{p0} \u4E2A\u4F1A\u8BDD\uFF0C{p1} \u6761\u672A\u8BFB\uFF08\u4E22\u5F03 {p2} \u4E2A\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF09", { p0: v.items.length, p1: unread, p2: v.dropped }), def.id);
    this.core.readOk(def.id);
    return { conversations: v.items.length, added: m.added, changed: m.changed, unread, dropped: v.dropped };
  }
  /** 读一个会话里看得到的消息（H01 历史，只读可见部分） */
  async ingestThread(platform, convId, rawPage, rawLayout) {
    const def = this.core.def(platform);
    const page = cleanPage3(rawPage);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError("PLATFORM_CHALLENGE", this.core.trip(def.id, risk));
    if (!this.isDm(def.id)(page.url)) throw new CreatorHubError("NOT_DM_PAGE", (0, import_i18n32.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F\u4F60\u672C\u4EBA\u7684\u79C1\u4FE1\u9875\uFF08{p0}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6", { p0: page.url.slice(0, 80) }));
    const conv = this.dm().conversations.find((c2) => c2.id === String(convId) && c2.platform === def.id);
    if (!conv) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u4F1A\u8BDD\uFF0C\u8BF7\u5148\u8BFB\u53D6\u6536\u4EF6\u7BB1"));
    if (detectPinPrompt(page, 1) && compactText(page.text).length < 400) throw new CreatorHubError("DM_PIN", pinGuidance(def.id));
    const json = await this.core.llmJson("dm", threadPrompt(platformLabel(def.id), conv.name, page));
    const v = verifyThread(json?.messages, page, sanitizeLayout(rawLayout), this.now());
    if (!v.messages.length) throw new CreatorHubError("EMPTY_THREAD", (0, import_i18n32.t)("\u6CA1\u5728\u9875\u9762\u4E0A\u8BA4\u51FA\u8FD9\u4E2A\u4F1A\u8BDD\u7684\u6D88\u606F\uFF1A\u8BF7\u786E\u8BA4\u53F3\u4FA7\u9875\u9762\u6253\u5F00\u7684\u662F\u548C\u300C{p0}\u300D\u7684\u5BF9\u8BDD", { p0: conv.name }));
    const d = this.dm();
    const c = d.conversations.find((x) => x.id === conv.id);
    c.messages = v.messages.slice(-40);
    c.threadAt = this.now();
    this.saveDm(d);
    this.core.audit("dm.thread", (0, import_i18n32.t)("\u8BFB\u53D6\u4F1A\u8BDD\u300C{p0}\u300D\uFF1A{p1} \u6761\u6D88\u606F", { p0: conv.name.slice(0, 30), p1: v.messages.length }), def.id);
    this.core.readOk(def.id);
    return c;
  }
  /** 回复已有会话（H04）：AI 起草（只起草，人确认后亲自发出） */
  async draftDm(convId, opts) {
    const d0 = this.dm();
    const conv = d0.conversations.find((c) => c.id === String(convId));
    if (!conv) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u4F1A\u8BDD\uFF0C\u8BF7\u5148\u8BFB\u53D6\u6536\u4EF6\u7BB1"));
    const incoming = incomingOf(conv);
    const persona = this.resolvePersona(opts.personaId, opts.personaText, conv.platform);
    let text = "";
    let origin = "manual";
    let note;
    if (opts.text !== void 0) {
      text = tidyText(String(opts.text)).slice(0, 1e3);
    } else {
      if (!incoming) throw new CreatorHubError("NO_MESSAGE", (0, import_i18n32.t)("\u8FD8\u6CA1\u770B\u5230\u5BF9\u65B9\u53D1\u6765\u7684\u6D88\u606F\uFF1A\u5148\u8BFB\u4E00\u4E0B\u8FD9\u4E2A\u4F1A\u8BDD"));
      const raw = await this.d.llm("dm", dmReplyPrompt({ platformName: platformLabel(conv.platform), name: conv.name, style: persona.style, maxChars: persona.maxChars, lang: persona.lang, history: conv.messages || [], incoming, hint: tidyText(String(opts.hint || "")).slice(0, 200) }));
      let json;
      try {
        json = parseJsonLoose(raw);
      } catch {
        throw new CreatorHubError("LLM_FORMAT", (0, import_i18n32.t)("\u6A21\u578B\u6CA1\u6709\u6309\u8981\u6C42\u8FD4\u56DE\u7ED3\u6784\u5316\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5"));
      }
      origin = "ai";
      if (json?.skip === true) note = (0, import_i18n32.t)("AI \u5224\u65AD\u8FD9\u6761\u4E0D\u5B9C\u81EA\u52A8\u56DE\u590D\uFF08\u8FB1\u9A82 / \u5E7F\u544A / \u65E0\u5173\uFF09\uFF0C\u4EA4\u7ED9\u4F60\u51B3\u5B9A");
      else text = tidyText(String(json?.reply || "")).slice(0, 1e3);
    }
    const d = this.dm();
    const now = this.now();
    let rep = d.replies.find((r) => r.convId === conv.id && r.state === "drafted");
    if (!rep) {
      rep = { id: `dr-${stableId("dmr", conv.id, String(now))}`, convId: conv.id, platform: conv.platform, name: conv.name, source: incoming, draft: "", state: "drafted", origin, issues: [], createdAt: now };
      d.replies.push(rep);
    }
    rep.draft = text;
    delete rep.final;
    rep.origin = origin;
    rep.source = incoming || rep.source;
    rep.issues = text ? checkDraft(text, { platform: conv.platform, maxChars: persona.maxChars, dm: true }).issues : [];
    if (note) rep.note = note;
    else delete rep.note;
    this.saveDm(d);
    this.core.audit("dm.draft", (0, import_i18n32.t)("\u8D77\u8349\u79C1\u4FE1\u56DE\u590D\uFF08\u672A\u53D1\u9001\uFF09\uFF1A{p0}", { p0: conv.name.slice(0, 30) }), conv.platform);
    return rep;
  }
  /** 审核队列里单条 AI 重写（Q09）：评论走 rewrite；私信用规则的人设与模型重写这条回复 */
  async rewriteQueueItem(kind, id, hint) {
    if (kind !== "dm") {
      const c = await this.rewrite(id, { hint });
      return { text: c.draft || "", issues: c.draftIssues || [] };
    }
    const d0 = this.dm();
    const rep = d0.replies.find((r) => r.id === String(id));
    if (!rep) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u56DE\u590D"));
    if (rep.state !== "drafted") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u786E\u8BA4\u8FC7\u7684\u56DE\u590D\u8981\u5148\u70B9\u300C\u6539\u56DE\u590D\u300D\u518D\u91CD\u5199"));
    const conv = d0.conversations.find((c) => c.id === rep.convId);
    const rule = rep.ruleId ? this.rulesFile().rules.find((r) => r.id === rep.ruleId) : void 0;
    const persona = rule ? this.rulePersona(rule) : this.resolvePersona("", "", rep.platform);
    const raw = await this.d.llm("dm", dmReplyPrompt({ platformName: platformLabel(rep.platform), name: rep.name, style: persona.style, maxChars: persona.maxChars, lang: persona.lang, history: conv?.messages || [], incoming: rep.source, hint: tidyText(String(hint || "")).slice(0, 200) }), rule?.model);
    let json;
    try {
      json = parseJsonLoose(raw);
    } catch {
      throw new CreatorHubError("LLM_FORMAT", (0, import_i18n32.t)("\u6A21\u578B\u6CA1\u6709\u6309\u8981\u6C42\u8FD4\u56DE\u7ED3\u6784\u5316\u7ED3\u679C\uFF0C\u8BF7\u91CD\u8BD5"));
    }
    const text = json?.skip === true ? "" : tidyText(String(json?.reply || "")).slice(0, 1e3);
    const d = this.dm();
    const it = d.replies.find((r) => r.id === rep.id);
    if (!it || it.state !== "drafted") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u8FD9\u6761\u56DE\u590D\u521A\u88AB\u5904\u7406\u8FC7\uFF0C\u6CA1\u6709\u6539\u52A8"));
    it.draft = text;
    delete it.final;
    it.origin = "ai";
    it.issues = text ? checkDraft(text, { platform: it.platform, maxChars: persona.maxChars, dm: true }).issues : [];
    if (json?.skip === true) it.note = (0, import_i18n32.t)("AI \u5224\u65AD\u8FD9\u6761\u4E0D\u5B9C\u81EA\u52A8\u56DE\u590D\uFF08\u8FB1\u9A82 / \u5E7F\u544A / \u65E0\u5173\uFF09\uFF0C\u4EA4\u7ED9\u4F60\u51B3\u5B9A");
    else delete it.note;
    this.saveDm(d);
    return { text, issues: it.issues };
  }
  updateDm(id, patch) {
    const d = this.dm();
    const rep = d.replies.find((r2) => r2.id === String(id));
    if (!rep) throw new CreatorHubError("NOT_FOUND", (0, import_i18n32.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u56DE\u590D"));
    const r = applyDmUpdate(rep, patch, this.now());
    if (!r.ok) return r;
    if (rep.state === "sent") {
      const c = d.conversations.find((x) => x.id === rep.convId);
      if (c) c.unread = 0;
    }
    this.saveDm(d);
    const st = String(patch.status || "");
    if (st === "approved" || st === "sent" || st === "skipped") this.core.audit(`dm.${st}`, `${rep.name}: ${(rep.final || rep.draft).slice(0, 60)}`, rep.platform);
    return { ok: true, item: rep };
  }
  removeConversations(ids3) {
    const want = new Set((Array.isArray(ids3) ? ids3 : []).map(String));
    const d = this.dm();
    const before = d.conversations.length;
    d.conversations = d.conversations.filter((c) => !want.has(c.id));
    d.replies = d.replies.filter((r) => !want.has(r.convId) || r.state === "sent");
    this.saveDm(d);
    return { removed: before - d.conversations.length };
  }
};
function applyUpdate(it, patch, now, check) {
  const next = String(patch.status || "");
  const editable = it.status === "new" || it.status === "drafted";
  if (it.status === "sent") throw new CreatorHubError("ALREADY_SENT", (0, import_i18n32.t)("\u8FD9\u6761\u56DE\u590D\u5DF2\u7ECF\u53D1\u51FA\uFF0C\u4E0D\u80FD\u518D\u4FEE\u6539"));
  if (next === "sent") {
    const incoming = patch.final === void 0 ? it.final : tidyText(String(patch.final)).slice(0, 500);
    if (it.status !== "approved" || !it.final || incoming !== it.final) throw new CreatorHubError("NOT_APPROVED", (0, import_i18n32.t)("\u5148\u786E\u8BA4\u56DE\u590D\u6587\u5B57\uFF0C\u518D\u5230\u5E73\u53F0\u9875\u9762\u53D1\u51FA"));
    it.status = "sent";
    it.sentAt = now;
  } else if (next === "approved") {
    if (!editable && it.status !== "approved") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u8FD9\u6761\u8BC4\u8BBA\u5DF2\u8DF3\u8FC7\uFF0C\u5148\u6539\u56DE\u5F85\u5904\u7406\u518D\u786E\u8BA4"));
    const text = patch.final === void 0 ? it.final || it.draft || "" : tidyText(String(patch.final)).slice(0, 500);
    if (!text) throw new CreatorHubError("EMPTY_REPLY", (0, import_i18n32.t)("\u56DE\u590D\u5185\u5BB9\u662F\u7A7A\u7684\uFF0C\u5199\u597D\u518D\u786E\u8BA4"));
    const issues = check(text).filter((x) => x !== "empty");
    if (issues.length && !patch.force) return { ok: false, issues, labels: issues.map(issueLabel) };
    it.final = text;
    it.draftIssues = issues;
    it.status = "approved";
  } else if (next === "skipped") {
    it.status = "skipped";
  } else if (next === "new") {
    it.status = it.draft !== void 0 ? "drafted" : "new";
  } else if (patch.final !== void 0) {
    if (!editable) throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u786E\u8BA4\u8FC7\u7684\u56DE\u590D\u8981\u5148\u70B9\u300C\u6539\u56DE\u590D\u300D\u518D\u4FEE\u6539"));
    it.final = tidyText(String(patch.final)).slice(0, 500);
    it.draftIssues = it.final ? check(it.final) : [];
  }
  return { ok: true, item: it };
}
function applyDmUpdate(rep, patch, now) {
  const next = String(patch.status || "");
  if (rep.state === "sent") throw new CreatorHubError("ALREADY_SENT", (0, import_i18n32.t)("\u8FD9\u6761\u56DE\u590D\u5DF2\u7ECF\u53D1\u51FA\uFF0C\u4E0D\u80FD\u518D\u4FEE\u6539"));
  const check = (text) => checkDraft(text, { platform: rep.platform, dm: true }).issues.filter((x) => x !== "empty");
  if (next === "sent") {
    const incoming = patch.final === void 0 ? rep.final : tidyText(String(patch.final)).slice(0, 1e3);
    if (rep.state !== "approved" || !rep.final || incoming !== rep.final) throw new CreatorHubError("NOT_APPROVED", (0, import_i18n32.t)("\u5148\u786E\u8BA4\u56DE\u590D\u6587\u5B57\uFF0C\u518D\u5230\u5E73\u53F0\u9875\u9762\u53D1\u51FA"));
    rep.state = "sent";
    rep.sentAt = now;
  } else if (next === "approved") {
    if (rep.state === "skipped") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u8FD9\u6761\u5DF2\u8DF3\u8FC7\uFF0C\u5148\u6539\u56DE\u5F85\u5904\u7406\u518D\u786E\u8BA4"));
    const text = patch.final === void 0 ? rep.final || rep.draft : tidyText(String(patch.final)).slice(0, 1e3);
    if (!text) throw new CreatorHubError("EMPTY_REPLY", (0, import_i18n32.t)("\u56DE\u590D\u5185\u5BB9\u662F\u7A7A\u7684\uFF0C\u5199\u597D\u518D\u786E\u8BA4"));
    const issues = check(text);
    if (issues.length && !patch.force) return { ok: false, issues, labels: issues.map(issueLabel) };
    rep.final = text;
    rep.issues = issues;
    rep.state = "approved";
  } else if (next === "skipped") {
    rep.state = "skipped";
  } else if (next === "drafted" || next === "new") {
    rep.state = "drafted";
  } else if (patch.final !== void 0) {
    if (rep.state !== "drafted") throw new CreatorHubError("NOT_EDITABLE", (0, import_i18n32.t)("\u786E\u8BA4\u8FC7\u7684\u56DE\u590D\u8981\u5148\u70B9\u300C\u6539\u56DE\u590D\u300D\u518D\u4FEE\u6539"));
    rep.draft = tidyText(String(patch.final)).slice(0, 1e3);
    delete rep.final;
    rep.issues = rep.draft ? check(rep.draft) : [];
  }
  return { ok: true, item: rep };
}
function fmtTs(n) {
  if (!n) return "";
  const d = new Date(n);
  const p = (x) => String(x).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function ruleReplyPrompt(platformName, persona, items, hint) {
  return [
    `\u4F60\u662F${platformName}\u8D26\u53F7\u7684\u672C\u4EBA\uFF0C\u66FF\u81EA\u5DF1\u8D77\u8349\u5BF9\u8BC4\u8BBA / \u79C1\u4FE1\u7684\u56DE\u590D\u3002\u53EA\u8D77\u8349\uFF0C\u4E0D\u4F1A\u81EA\u52A8\u53D1\u9001\uFF1A\u8D26\u53F7\u672C\u4EBA\u4F1A\u9010\u6761\u770B\u8FC7\u3001\u6539\u8FC7\uFF0C\u518D\u4EB2\u81EA\u53D1\u51FA\u3002`,
    `\u8BED\u6C14\u8981\u6C42\uFF1A${persona.style}`,
    `\u89C4\u5219\uFF1A\u6BCF\u6761\u4E0D\u8D85\u8FC7 ${persona.maxChars} \u5B57\uFF1B\u53EA\u56DE\u5E94\u539F\u6587\u672C\u8EAB\uFF1B\u4E0D\u627F\u8BFA\u4EF7\u683C / \u4F18\u60E0 / \u6548\u679C\uFF1B\u4E0D\u7559\u5FAE\u4FE1\u3001\u7535\u8BDD\u3001\u94FE\u63A5\u6216\u4EFB\u4F55\u7AD9\u5916\u8054\u7CFB\u65B9\u5F0F\uFF1B\u4E0D\u4F7F\u7528\u300C\u6C42\u5173\u6CE8\u300D\u300C\u70B9\u8D5E\u62BD\u5956\u300D\u300C\u4E92\u7C89\u300D\u4E4B\u7C7B\u8BF1\u5BFC\u4E92\u52A8\u7684\u8BDD\uFF1B`,
    "\u9047\u5230\u6295\u8BC9\u5148\u81F4\u6B49\u5E76\u8BF7\u5BF9\u65B9\u79C1\u4FE1\u8BF4\u660E\u5177\u4F53\u60C5\u51B5\uFF1B\u9047\u5230\u8FB1\u9A82\u3001\u5E7F\u544A\u6216\u4E0E\u8D26\u53F7\u65E0\u5173\u7684\u5185\u5BB9\uFF0Cskip \u5199 true\u3001reply \u5199\u7A7A\u3002",
    persona.lang === "zh" ? "\u7528\u4E2D\u6587\u56DE\u590D\u3002" : persona.lang === "en" ? "Reply in English." : "\u56DE\u590D\u8BED\u8A00\u4E0E\u539F\u6587\u8BED\u8A00\u4E00\u81F4\u3002",
    hint ? `\u672C\u4EBA\u8865\u5145\u8981\u6C42\uFF1A${hint}` : "",
    '\u8F93\u51FA JSON\uFF1A{"replies":[{"id":"\u539F\u6837\u5E26\u56DE","reply":"\u56DE\u590D\u5185\u5BB9","skip":false}]}\u3002\u53EA\u8F93\u51FA JSON\u3002',
    "",
    "\u539F\u6587\uFF1A",
    ...items.map((c) => `- id=${c.id} | \u4F5C\u8005\uFF1A${c.author || "\uFF08\u672A\u77E5\uFF09"} | \u4F5C\u54C1\uFF1A${c.workTitle || "\uFF08\u672A\u77E5\uFF09"}${c.level === "reply" ? " | \u697C\u4E2D\u697C\u56DE\u590D" : ""} | \u5185\u5BB9\uFF1A${c.text}`)
  ].filter((x) => x !== "").join("\n");
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/interact/index.ts
var SOFT = /* @__PURE__ */ new Set(["NOT_OWN_PAGE", "EMPTY_PAGE", "LLM_FORMAT", "TOO_SOON", "NO_WORK", "EMPTY_THREAD"]);
async function soft(fn) {
  try {
    return await fn();
  } catch (e) {
    if (e instanceof CreatorHubError && SOFT.has(e.code)) {
      const waitSec = Number(e.waitSec) || 0;
      return { ok: false, code: e.code, message: e.message, ...waitSec ? { waitSec } : {} };
    }
    throw e;
  }
}
var MODEL_MODULE = "creator-hub-rule:";
function localBaseOf(core) {
  try {
    const login = core.platforms()[0]?.urls.login || "";
    const m = /^(http:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?)\/[^/]+\/home$/.exec(login);
    return m ? m[1] : "";
  } catch {
    return "";
  }
}
function register6(core, h, env) {
  let wl = null;
  const llmHost = () => wl ||= (0, import_workbenchLlm.createWorkbenchLlm)(env.deps, {
    logTag: "creator-hub",
    moduleModel: (m) => m.startsWith(MODEL_MODULE) ? m.slice(MODEL_MODULE.length) : ""
  });
  const svc = new InteractService({
    core,
    llm: async (module2, prompt, model) => {
      if (!model) return core.llmText(module2, prompt);
      try {
        return (await llmHost().llm(`${MODEL_MODULE}${model}`, prompt)).text;
      } catch (e) {
        throw new CreatorHubError("LLM_ERROR", (0, import_i18n33.t)("\u8C03\u7528\u6A21\u578B\u5931\u8D25\uFF1A{p0}", { p0: e?.message || String(e) }));
      }
    },
    localBase: env.isE2E ? localBaseOf(core) : ""
  });
  env.bootPart("rules", () => {
    const r = svc.listRules();
    return { rules: r.rules.filter((x) => x.enabled).length, pending: r.stats.pending + r.stats.manual };
  });
  env.bootPart("dm", () => svc.dmSummary());
  h("cm.params", () => svc.syncParams());
  h("cm.params.save", (p) => svc.saveSyncParams(p.platform, p.params));
  h("cm.plan", (p) => svc.plan(p.platform));
  h("cm.begin", (p) => soft(() => svc.beginRead(p.platform, p.target, p.trigger)));
  h("cm.ingest", (p) => soft(() => svc.ingest(p.platform, p.target, p.page, p.layout)));
  h("cm.finish", (p) => svc.finishSync(p.platform, p));
  h("cm.due", () => svc.dueSync());
  h("cm.draft", (p) => svc.draft(p.ids, p.personaId, p.personaText, p.hint));
  h("cm.update", (p) => svc.updateComment(p.id, { status: p.status, final: p.final, force: p.force }));
  h("cm.approveBatch", (p) => svc.batchApprove(p.ids));
  h("cm.rewrite", (p) => svc.rewrite(p.id, { personaId: p.personaId, personaText: p.personaText, hint: p.hint }));
  h("cm.delete", (p) => svc.deleteComments({ ids: p.ids, status: p.status, platform: p.platform, includeApproved: p.includeApproved }));
  h("cm.tombstones.clear", () => svc.clearTombstones());
  h("cm.export", async (p) => {
    const name = `${(0, import_i18n33.t)("\u8BC4\u8BBA\u8BB0\u5F55")}-${localDate(Date.now())}-${Date.now() % 1e5}.xlsx`;
    const file = p.pick ? await env.savePath((0, import_i18n33.t)("\u5BFC\u51FA\u8BC4\u8BBA\u8BB0\u5F55"), name, "xlsx", "Excel") : (0, import_node_path25.join)(core.downloadDir(), name);
    if (!file) return { file: "", rows: 0 };
    (0, import_node_fs24.mkdirSync)(core.downloadDir(), { recursive: true });
    return svc.exportComments(file, p.filter);
  });
  h("rules.list", () => svc.listRules());
  h("rules.models", async () => {
    try {
      const r = await llmHost().modelOptions();
      return { options: r.options.slice(0, 200), defaultLabel: r.defaultLabel };
    } catch {
      return { options: [], defaultLabel: "" };
    }
  });
  h("rules.save", (p) => svc.saveRule(p.rule));
  h("rules.remove", (p) => svc.removeRule(p.id));
  h("rules.toggle", (p) => svc.toggleRule(p.id, p.enabled));
  h("rules.copy", (p) => svc.copyRule(p.id, p.platforms));
  h("rules.preview", (p) => svc.preview(p.rule, p.withAi, p.limit));
  h("rules.run", (p) => svc.runRules({ id: p.id, platform: p.platform, source: p.source, trigger: p.trigger }));
  h("rules.queue", (p) => svc.queue(p.platform));
  h("rules.queue.act", (p) => svc.queueAct(p.op, p.items, { text: p.text, force: p.force }));
  h("rules.queue.clean", (p) => svc.queueClean(p.state, p.platform));
  h("rules.queue.rewrite", (p) => svc.rewriteQueueItem(p.kind, p.id, p.hint));
  h("rules.persona.save", (p) => svc.savePersona(p.persona));
  h("rules.persona.remove", (p) => svc.removePersona(p.id));
  h("dm.state", () => svc.dmState());
  h("dm.settings", (p) => svc.saveDmSettings(p));
  h("dm.due", () => svc.dueDm());
  h("dm.begin", (p) => soft(() => svc.beginDm(p.platform, p.convId, p.trigger)));
  h("dm.ingest", (p) => svc.ingestInbox(p.platform, p.page));
  h("dm.thread", (p) => soft(() => svc.ingestThread(p.platform, p.convId, p.page, p.layout)));
  h("dm.draft", (p) => svc.draftDm(p.convId, { personaId: p.personaId, personaText: p.personaText, hint: p.hint, ...p.text !== void 0 ? { text: p.text } : {} }));
  h("dm.update", (p) => svc.updateDm(p.id, { status: p.status, final: p.final, force: p.force }));
  h("dm.remove", (p) => svc.removeConversations(p.ids));
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/index.ts
var import_i18n38 = require("npm:@totalclaw/i18n");
var import_workbenchLlm2 = require("host:apps/desktop-shell/src/main/services/workbenchLlm.ts");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/evidence.ts
var import_i18n34 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/privacy.ts
var SECRET_KEY = /secret|token|password|passwd|cookie|authorization|api[_-]?key|credential|sealed|session[_-]?id|signature/i;
var HEADER = /\b(cookie|authorization)\s*[:=]\s*[^\r\n]+/gi;
var ASSIGNMENT = /\b(api[_-]?key|access[_-]?token|xsec[_-]?token|token|sessionid|password|secret|sign|signature)(\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,;&"']+)/gi;
var SEALED2 = /sealed:[A-Za-z0-9+/=_-]+/g;
var URL_RE2 = /\bhttps?:\/\/[^\s<>"'`)\]}，。；、]+/gi;
var POSIX_PATH = /(?:^|[\s"'(（])((?:\/(?:Users|home|private|var|tmp|Volumes|mnt|opt))(?:\/[^\s"'<>|:*?]+)+)/g;
var WIN_PATH = /\b[A-Za-z]:\\(?:[^\s"'<>|:*?\\]+\\)*[^\s"'<>|:*?\\]*/g;
var REDACTED = "[redacted]";
function stripUrl2(raw) {
  try {
    const u = new URL(raw);
    if (u.protocol !== "http:" && u.protocol !== "https:") return REDACTED;
    return `${u.protocol}//${u.host}${u.pathname}`;
  } catch {
    return REDACTED;
  }
}
function baseName(p) {
  const parts = p.split(/[\\/]+/).filter(Boolean);
  return parts.length ? `\u2026/${parts[parts.length - 1]}` : p;
}
function redactText(raw) {
  let s2 = String(raw ?? "");
  if (!s2) return s2;
  s2 = s2.replace(SEALED2, REDACTED);
  s2 = s2.replace(HEADER, (_m, k) => `${k}=${REDACTED}`);
  s2 = s2.replace(URL_RE2, (m) => stripUrl2(m));
  s2 = s2.replace(ASSIGNMENT, (_m, k, sep5) => `${k}${sep5}${REDACTED}`);
  s2 = s2.replace(POSIX_PATH, (m, p) => m.slice(0, m.length - p.length) + baseName(p));
  s2 = s2.replace(WIN_PATH, (m) => baseName(m));
  return s2;
}
function isSecretKey(key) {
  return SECRET_KEY.test(key);
}
function scrub(value, depth = 0) {
  if (depth > 8) return void 0;
  if (typeof value === "string") return redactText(value);
  if (Array.isArray(value)) return value.slice(0, 500).map((v) => scrub(v, depth + 1));
  if (value && typeof value === "object") {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (isSecretKey(k)) continue;
      const c = scrub(v, depth + 1);
      if (c !== void 0) out[k] = c;
    }
    return out;
  }
  return value;
}
function clip(s2, n) {
  const arr3 = Array.from(String(s2 ?? ""));
  return arr3.length <= n ? arr3.join("") : `${arr3.slice(0, n).join("")}\u2026`;
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/evidence.ts
var DIR = "creator-hub";
var HUB_FILES = {
  state: `${DIR}/state.json`,
  works: `${DIR}/works.json`,
  comments: `${DIR}/comments.json`,
  monitors: `${DIR}/monitors.json`,
  activity: `${DIR}/activity.json`,
  tasks: `${DIR}/tasks.json`,
  transcripts: `${DIR}/transcripts.json`
};
var PACK_BUDGET = 22e3;
var SECTION_CAP = 3600;
var obj = (v) => v && typeof v === "object" && !Array.isArray(v) ? v : {};
var arr2 = (v) => Array.isArray(v) ? v : [];
function loadHubData(read) {
  const safe = (rel) => {
    try {
      return obj(read(rel, {}));
    } catch {
      return {};
    }
  };
  const s2 = safe(HUB_FILES.state);
  const w = safe(HUB_FILES.works);
  const a = safe(HUB_FILES.activity);
  const tr = safe(HUB_FILES.transcripts);
  return {
    accounts: obj(s2.accounts),
    meta: obj(s2.meta),
    groups: arr2(s2.groups),
    profiles: obj(s2.profiles),
    followerSnapshots: arr2(s2.followerSnapshots),
    risk: obj(s2.risk),
    settings: obj(s2.settings),
    audit: arr2(s2.audit),
    works: obj(w.byPlatform),
    worksSnapshots: arr2(w.snapshots),
    comments: arr2(safe(HUB_FILES.comments).items),
    monitors: arr2(safe(HUB_FILES.monitors).items),
    publishes: arr2(a.publishes),
    downloads: arr2(a.downloads),
    tasks: arr2(safe(HUB_FILES.tasks).items),
    transcripts: arr2(tr.items).filter((x) => x && typeof x === "object").map((x) => ({ id: String(x.id || ""), title: String(x.title || ""), ...x.platform ? { platform: String(x.platform) } : {}, status: String(x.status || ""), createdAt: Number(x.createdAt) || 0 }))
  };
}
function fmtAt(ts5) {
  if (!ts5 || !Number.isFinite(ts5)) return null;
  const d = new Date(ts5);
  const p = (n) => String(n).padStart(2, "0");
  return `${localDay(ts5)} ${p(d.getHours())}:${p(d.getMinutes())}`;
}
function inScope(scope, p) {
  return scope === "all" || p === scope;
}
function scopePlatforms(scope) {
  return scope === "all" ? [...CREATOR_PLATFORM_IDS] : [scope];
}
function round12(n) {
  return Math.round(n * 10) / 10;
}
function sum(items, key) {
  let any = false;
  let t = 0;
  for (const it of items) {
    const v = it?.metrics?.[key];
    if (typeof v === "number" && Number.isFinite(v)) {
      any = true;
      t += v;
    }
  }
  return any ? t : null;
}
function section(id, label, build, n0, cap = SECTION_CAP) {
  let n = n0;
  let text = JSON.stringify(scrub(build(n)));
  let truncated = false;
  while (text.length > cap && n > 1) {
    n = Math.max(1, Math.floor(n / 2));
    text = JSON.stringify(scrub(build(n)));
    truncated = true;
  }
  if (text.length > cap) {
    text = `${text.slice(0, cap)}\u2026`;
    truncated = true;
  }
  return { id, label, text, ...truncated ? { truncated: true } : {} };
}
var scenarioInfo = (settings) => {
  const id = scenarioOf(settings.scenario);
  const sc = SCENARIOS[id];
  return { id, sc };
};
function quietNow(settings, now) {
  const { sc } = scenarioInfo(settings);
  const q = normalizeQuiet(settings.quietHours ?? DEFAULT_QUIET);
  return inQuietHours(sc.forceQuiet ? { ...q, enabled: true } : q, new Date(now));
}
function taskRow(t) {
  return {
    id: t.id,
    type: t.type,
    platform: t.platform ?? null,
    title: clip(t.title, 60),
    state: t.state,
    trigger: t.trigger,
    ...t.waitReason ? { waitReason: clip(t.waitReason, 120) } : {},
    ...t.waitUntil ? { waitUntil: fmtAt(t.waitUntil) } : {},
    ...t.stage ? { stage: clip(t.stage, 60) } : {},
    ...t.error ? { error: clip(t.error, 200) } : {},
    ...t.note ? { note: clip(t.note, 120) } : {},
    created: fmtAt(t.createdAt),
    ...t.startedAt ? { started: fmtAt(t.startedAt) } : {},
    ...t.finishedAt ? { finished: fmtAt(t.finishedAt) } : {},
    ...t.resumed ? { resumed: true } : {}
  };
}
function riskRow(r, n) {
  return {
    platform: r.platform,
    level: r.level,
    ...r.reason ? { reason: clip(r.reason, 80) } : {},
    ...r.since ? { since: fmtAt(r.since) } : {},
    ...r.cooldownUntil ? { cooldownUntil: fmtAt(r.cooldownUntil) } : {},
    needsManual: !!r.needsManual,
    events: arr2(r.events).slice(-n).reverse().map((e) => ({ at: fmtAt(e.at), kind: e.kind, detail: clip(e.detail, 80) }))
  };
}
function settingsBlock(settings, now) {
  const { id, sc } = scenarioInfo(settings);
  const q = normalizeQuiet(settings.quietHours ?? DEFAULT_QUIET);
  return {
    scenario: id,
    limits: { readGapSec: sc.readGapSec, monitorHourlyCap: sc.monitorHourlyCap, minIntervalHours: sc.minIntervalHours, cooldownLadderMin: sc.ladderMin, forceQuiet: sc.forceQuiet },
    quietHours: { enabled: q.enabled || sc.forceQuiet, start: q.start, end: q.end },
    quietNow: quietNow(settings, now),
    patrolHours: [0, 6, 12, 24].includes(Number(settings.patrolHours)) ? Number(settings.patrolHours) : 12,
    zeroPlayHours: Math.min(168, Math.max(1, Number(settings.zeroPlayHours) || 24)),
    worksScreens: Math.min(8, Math.max(1, Number(settings.worksScreens) || 3)),
    background: !!settings.background,
    notifyEvents: NOTIFY_EVENTS.filter((e) => settings.notifyEvents?.[e] !== false)
  };
}
function buildDataPack(d, opts) {
  const { scope, now } = opts;
  const plats = scopePlatforms(scope);
  const groupName = new Map(d.groups.map((g) => [g.id, g.name]));
  const items = [];
  let n = 0;
  const nextId = () => `E${++n}`;
  const accountsIn = plats.map((p) => d.accounts[p]);
  const risks = Object.values(d.risk).filter((r) => r && inScope(scope, r.platform) && r.level > 0);
  items.push(section(nextId(), (0, import_i18n34.t)("\u6982\u51B5"), () => ({
    scope,
    now: fmtAt(now),
    windowDays: [7, 30],
    platformsInScope: plats.length,
    loggedIn: accountsIn.filter((a) => a?.status === "logged_in").length,
    loggedOut: accountsIn.filter((a) => a?.status === "logged_out").length,
    notChecked: accountsIn.filter((a) => !a || a.status === "unknown").length,
    riskCooling: risks.filter((r) => !r.needsManual && (r.cooldownUntil || 0) > now).length,
    riskManual: risks.filter((r) => r.needsManual).length,
    scenario: scenarioOf(d.settings.scenario),
    quietNow: quietNow(d.settings, now)
  }), 1));
  items.push(section(nextId(), (0, import_i18n34.t)("\u8D26\u53F7\u4E0E\u8D44\u6599"), () => plats.map((p) => {
    const a = d.accounts[p];
    const m = d.meta[p] || {};
    const pr = d.profiles[p];
    return {
      platform: p,
      login: a?.status || "unknown",
      ...a?.checkedAt ? { checked: fmtAt(a.checkedAt) } : {},
      ...a?.mainStatus ? { mainSiteLogin: a.mainStatus } : {},
      ...m.alias ? { alias: clip(m.alias, 30) } : {},
      ...m.tags?.length ? { tags: m.tags.slice(0, 8) } : {},
      ...m.groupId && groupName.has(m.groupId) ? { group: groupName.get(m.groupId) } : {},
      ...m.pinned ? { pinned: true } : {},
      ...pr ? {
        nickname: clip(pr.nickname || "", 40) || null,
        followers: pr.metrics?.followers ?? null,
        following: pr.metrics?.following ?? null,
        likesTotal: pr.metrics?.likesTotal ?? null,
        worksCount: pr.metrics?.worksCount ?? null,
        profileRead: fmtAt(pr.fetchedAt),
        ...pr.unverified?.length ? { unverified: pr.unverified } : {}
      } : {}
    };
  }), 1));
  const fans = plats.map((p) => {
    const series = followerSeries(d.followerSnapshots, p, 30, now).filter((x) => typeof x.followers === "number");
    const latest = series.length ? series[series.length - 1] : null;
    const d7 = followerDelta(d.followerSnapshots, p, 7, now);
    const d30 = followerDelta(d.followerSnapshots, p, 30, now);
    const first7 = followerSeries(d.followerSnapshots, p, 7, now).find((x) => typeof x.followers === "number")?.followers;
    return {
      platform: p,
      latestFollowers: latest?.followers ?? null,
      latestDate: latest?.date ?? null,
      delta7d: d7,
      delta30d: d30,
      delta7dPct: d7 !== null && typeof first7 === "number" && first7 > 0 ? round12(d7 / first7 * 100) : null,
      readings: series
    };
  }).filter((f) => f.readings.length);
  if (fans.length) {
    const rank = [...fans].filter((f) => f.delta7d !== null).sort((a, b2) => b2.delta7d - a.delta7d).map((f) => f.platform);
    const total = fans.reduce((t, f) => t + (f.latestFollowers || 0), 0);
    items.push(section(nextId(), (0, import_i18n34.t)("\u7C89\u4E1D\u8D8B\u52BF"), (k) => ({
      note: "delta = last reading minus first reading in the window; null = fewer than 2 readings",
      totalLatestFollowers: total,
      rankByDelta7d: rank,
      platforms: fans.map((f) => ({ ...f, readings: f.readings.slice(-k).map((r) => [r.date, r.followers]) }))
    }), 14));
  }
  const zeroH = Math.min(168, Math.max(1, Number(d.settings.zeroPlayHours) || 24));
  const issues = healthIssues(d.works, zeroH, now).filter((i) => inScope(scope, i.platform));
  const worksRows = plats.filter((p) => d.works[p]).map((p) => {
    const w = d.works[p];
    const list = arr2(w.items);
    const plays = sum(list, "plays");
    return {
      platform: p,
      read: fmtAt(w.fetchedAt),
      count: list.length,
      plays,
      likes: sum(list, "likes"),
      comments: sum(list, "comments"),
      shares: sum(list, "shares"),
      avgPlays: plays !== null && list.length ? Math.round(plays / list.length) : null,
      zeroPlayIssues: issues.filter((i) => i.platform === p && i.kind === "zero_play").length,
      statusIssues: issues.filter((i) => i.platform === p && i.kind === "status").length,
      list
    };
  });
  if (worksRows.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u672C\u8D26\u53F7\u4F5C\u54C1"), (k) => ({
      note: "sums are over the works list last read from your own creator console, not all-time platform totals",
      rankByPlays: [...worksRows].filter((r) => r.plays !== null).sort((a, b2) => b2.plays - a.plays).map((r) => r.platform),
      platforms: worksRows.map(({ list, ...r }) => ({
        ...r,
        top: [...list].sort((a, b2) => (Number(b2?.metrics?.plays) || 0) - (Number(a?.metrics?.plays) || 0)).slice(0, k).map((it) => ({
          title: clip(it.title, 40),
          ...it.publishedAt ? { published: clip(it.publishedAt, 30) } : {},
          plays: it.metrics?.plays ?? null,
          likes: it.metrics?.likes ?? null,
          comments: it.metrics?.comments ?? null,
          ...it.status ? { status: clip(it.status, 20) } : {}
        }))
      }))
    }), 5));
  }
  const snaps = d.worksSnapshots.filter((s2) => s2 && inScope(scope, s2.platform));
  if (snaps.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u4F5C\u54C1\u6BCF\u65E5\u5FEB\u7167"), (k) => {
      const byP = {};
      for (const p of plats) {
        const rows = snaps.filter((s2) => s2.platform === p).sort((a, b2) => a.date.localeCompare(b2.date)).slice(-k);
        if (rows.length) byP[p] = rows.map((s2) => [s2.date, s2.count, s2.plays, s2.likes, s2.comments, s2.shares]);
      }
      return { columns: ["date", "works", "plays", "likes", "comments", "shares"], platforms: byP };
    }, 14));
  }
  const COMMENT_STATUSES = ["new", "drafted", "approved", "sent", "skipped"];
  const cms = d.comments.filter((c) => c && inScope(scope, c.platform));
  if (cms.length) {
    const since7 = now - 7 * 864e5;
    items.push(section(nextId(), (0, import_i18n34.t)("\u8BC4\u8BBA\u7EDF\u8BA1"), (k) => {
      const byPlatform = {};
      for (const c of cms) {
        const b2 = byPlatform[c.platform] ||= { total: 0, new: 0, drafted: 0, approved: 0, sent: 0, skipped: 0, last7d: 0 };
        b2.total += 1;
        if (COMMENT_STATUSES.includes(c.status)) b2[c.status] += 1;
        if ((c.fetchedAt || 0) >= since7) b2.last7d += 1;
      }
      const byWork = /* @__PURE__ */ new Map();
      for (const c of cms) if (c.workTitle) byWork.set(clip(c.workTitle, 30), (byWork.get(clip(c.workTitle, 30)) || 0) + 1);
      return {
        note: "counts only; commenter names and comment texts are not included",
        total: cms.length,
        byPlatform,
        topWorksByComments: [...byWork.entries()].sort((a, b2) => b2[1] - a[1]).slice(0, k).map(([title, count]) => ({ title, count }))
      };
    }, 5));
  }
  const mons = d.monitors.filter((m) => m && inScope(scope, m.platform));
  if (mons.length) {
    const since7 = now - 7 * 864e5;
    items.push(section(nextId(), (0, import_i18n34.t)("\u5173\u952E\u8BCD\u4E0E\u4E3B\u9875\u76D1\u63A7"), (k) => ({
      count: mons.length,
      monitors: mons.slice(0, 20).map((m) => {
        const runs = arr2(m.runs);
        const last = runs[runs.length - 1];
        return {
          id: m.id,
          platform: m.platform,
          kind: m.kind,
          query: m.kind === "profile" ? stripUrl2(m.query) : clip(m.query, 60),
          intervalHours: m.intervalHours,
          ...m.lastRunAt ? { lastRun: fmtAt(m.lastRunAt) } : {},
          ...m.pausedReason ? { paused: clip(m.pausedReason, 100) } : {},
          runs: runs.length,
          newItems7d: runs.filter((r) => r.at >= since7).reduce((t, r) => t + (Number(r.newCount) || 0), 0),
          ...last ? { lastRunItems: last.count, lastRunNew: last.newCount, lastTitles: arr2(last.items).slice(0, k).map((x) => clip(x.title, 40)) } : {}
        };
      })
    }), 5));
  }
  const pubs = d.publishes.filter((p) => p && arr2(p.platforms).some((x) => inScope(scope, x.id)));
  const dls = d.downloads.filter((x) => x && inScope(scope, x.platform));
  if (pubs.length || dls.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u53D1\u5E03\u4E0E\u4E0B\u8F7D"), (k) => {
      const pubStates = {};
      for (const p of pubs) for (const x of p.platforms) if (inScope(scope, x.id)) pubStates[x.state] = (pubStates[x.state] || 0) + 1;
      const dl = {};
      for (const x of dls) {
        const b2 = dl[x.platform] ||= { done: 0, failed: 0 };
        b2[x.state === "done" ? "done" : "failed"] += 1;
      }
      return {
        publishes: pubs.length,
        publishStates: pubStates,
        recentPublishes: pubs.slice(-k).reverse().map((p) => ({ at: fmtAt(p.at), title: clip(p.title, 40), platforms: p.platforms.filter((x) => inScope(scope, x.id)).map((x) => [x.id, x.state]) })),
        downloads: dl,
        recentDownloads: dls.slice(-k).reverse().map((x) => ({ at: fmtAt(x.at), platform: x.platform, title: clip(x.title, 40), state: x.state, ...x.error ? { error: clip(x.error, 80) } : {} }))
      };
    }, 10));
  }
  const tasks = d.tasks.filter((t) => t && (scope === "all" || t.platform === scope));
  if (tasks.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u4EFB\u52A1\u961F\u5217"), (k) => {
      const byState = {};
      const byType = {};
      for (const t of tasks) {
        byState[t.state] = (byState[t.state] || 0) + 1;
        byType[t.type] = (byType[t.type] || 0) + 1;
      }
      return { total: tasks.length, byState, byType, recent: [...tasks].sort((a, b2) => b2.createdAt - a.createdAt).slice(0, k).map(taskRow) };
    }, 20));
  }
  const riskRows = plats.map((p) => d.risk[p]).filter((r) => !!r && (r.level > 0 || arr2(r.events).length > 0));
  if (riskRows.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u98CE\u63A7\u72B6\u6001"), (k) => riskRows.map((r) => riskRow(r, k)), 8));
  }
  items.push(section(nextId(), (0, import_i18n34.t)("\u8BBE\u7F6E\u4E0E\u9891\u7387\u9650\u5236"), () => settingsBlock(d.settings, now), 1));
  const audit = d.audit.filter((e) => e && (scope === "all" || e.platform === scope));
  if (audit.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u6700\u8FD1\u64CD\u4F5C\u8BB0\u5F55"), (k) => audit.slice(-k).reverse().map((e) => ({ at: fmtAt(e.at), kind: e.kind, ...e.platform ? { platform: e.platform } : {}, detail: clip(redactText(e.detail), 100) })), 25));
  }
  const trs = d.transcripts.filter((t) => scope === "all" || t.platform === scope);
  if (trs.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u6587\u6848\u63D0\u53D6"), (k) => {
      const byStatus = {};
      for (const t of trs) byStatus[t.status || "unknown"] = (byStatus[t.status || "unknown"] || 0) + 1;
      return { total: trs.length, byStatus, recent: [...trs].sort((a, b2) => b2.createdAt - a.createdAt).slice(0, k).map((t) => ({ title: clip(t.title, 40), platform: t.platform ?? null, status: t.status, created: fmtAt(t.createdAt) })) };
    }, 8));
  }
  return fitBudget(items);
}
var TRIAGE = [
  ["risk", /(验证|频繁|限频|冷却|风控|captcha|too many|rate limit|challenge|COOLING|RISK_MANUAL|PLATFORM_CHALLENGE)/i],
  ["quiet", /(休眠|QUIET|quiet hours)/i],
  ["login", /(未登录|登录|NOT_LOGGED_IN|NO_PROFILE|log ?in|sign ?in)/i],
  ["gap", /(TOO_SOON|秒内只读一次|每小时|上限|hourly)/i],
  ["network", /(ERR_[A-Z_]+|网络|超时|timeout|代理|proxy|VPN|没加载出来|EMPTY_PAGE)/i],
  ["model", /(模型|LLM_ERROR|LLM_FORMAT|model)/i],
  ["page", /(NOT_OWN_PAGE|不是你本账号的页面|BAD_URL|主页地址)/i]
];
function triageTask(t) {
  const text = `${t.error || ""} ${t.waitReason || ""} ${t.note || ""}`;
  const basis = (0, import_i18n34.t)("\u6309\u4EFB\u52A1\u91CC\u8BB0\u4E0B\u7684\u9519\u8BEF / \u7B49\u5F85\u539F\u56E0\u6587\u5B57\u505A\u7684\u89C4\u5219\u521D\u5224\uFF0C\u4E0D\u7B49\u4E8E\u786E\u8BA4\u4E86\u6839\u56E0");
  if (!text.trim()) {
    if (t.state === "queued" || t.state === "running" || t.state === "waiting") {
      return { classification: "in_progress", basis, checks: [(0, import_i18n34.t)("\u4EFB\u52A1\u8FD8\u6CA1\u7ED3\u675F\uFF1A\u5148\u770B\u5B83\u5728\u7B49\u4EC0\u4E48\u3001\u9884\u8BA1\u4EC0\u4E48\u65F6\u5019\u5F00\u59CB"), (0, import_i18n34.t)("\u4E0D\u8981\u91CD\u590D\u63D0\u4EA4\u540C\u4E00\u4E2A\u4EFB\u52A1\uFF0C\u4EE5\u514D\u6392\u51FA\u91CD\u590D\u7684\u8BFB\u53D6")] };
    }
    return { classification: "no_error_recorded", basis, checks: [(0, import_i18n34.t)("\u4EFB\u52A1\u6CA1\u6709\u8BB0\u4E0B\u9519\u8BEF\uFF1A\u5230\u5BF9\u5E94\u9875\u9762\u6838\u5BF9\u7ED3\u679C\u662F\u5426\u5DF2\u7ECF\u51FA\u6765")] };
  }
  const hit = TRIAGE.find(([, re]) => re.test(text));
  const cls = hit ? hit[0] : "other";
  const checks = {
    risk: [(0, import_i18n34.t)("\u5E73\u53F0\u51FA\u73B0\u4E86\u9A8C\u8BC1 / \u9650\u9891\uFF1A\u5728\u98CE\u63A7\u4E2D\u5FC3\u770B\u51B7\u5374\u5230\u4EC0\u4E48\u65F6\u5019"), (0, import_i18n34.t)("\u5728\u6D4F\u89C8\u5668\u91CC\u7531\u4F60\u672C\u4EBA\u5B8C\u6210\u5E73\u53F0\u7684\u9A8C\u8BC1\uFF0C\u7B49\u51B7\u5374\u7ED3\u675F\u540E\u518D\u8BFB\uFF1B\u4E0D\u8981\u6362\u7F51\u7EDC\u6216\u6362\u8BBE\u5907\u53BB\u7ED5\u5F00")],
    quiet: [(0, import_i18n34.t)("\u73B0\u5728\u662F\u591C\u95F4\u4F11\u7720\u65F6\u6BB5\uFF1A\u81EA\u52A8\u8BFB\u53D6\u4F1A\u7B49\u5230\u4F11\u7720\u7ED3\u675F\uFF1B\u6025\u7528\u53EF\u4EE5\u624B\u52A8\u89E6\u53D1")],
    login: [(0, import_i18n34.t)("\u5230\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u68C0\u6D4B\u767B\u5F55\u6001\uFF0C\u5FC5\u8981\u65F6\u5728\u6D4F\u89C8\u5668\u91CC\u91CD\u65B0\u767B\u5F55\u4F60\u81EA\u5DF1\u7684\u8D26\u53F7")],
    gap: [(0, import_i18n34.t)("\u540C\u4E00\u9875\u9762\u8BFB\u5F97\u592A\u52E4\u88AB\u9891\u7387\u95F8\u95E8\u6321\u4E0B\uFF1A\u6309\u63D0\u793A\u7684\u65F6\u95F4\u540E\u518D\u8BD5\uFF0C\u6216\u5728\u8BBE\u7F6E\u91CC\u6362\u66F4\u7A33\u59A5\u7684\u65B9\u6848")],
    network: [(0, import_i18n34.t)("\u68C0\u67E5\u672C\u673A\u7F51\u7EDC\uFF1B\u5F00\u7740\u7CFB\u7EDF\u4EE3\u7406 / VPN \u7684\uFF0C\u628A\u8FD9\u4E2A\u5E73\u53F0\u7684\u7F51\u5740\u8BBE\u4E3A\u76F4\u8FDE\u540E\u518D\u8BD5")],
    model: [(0, import_i18n34.t)("\u6A21\u578B\u901A\u9053\u51FA\u9519\uFF0C\u4E0D\u662F\u5E73\u53F0\u95EE\u9898\uFF1A\u68C0\u67E5\u6A21\u578B\u8BBE\u7F6E\u540E\u91CD\u8BD5")],
    page: [(0, import_i18n34.t)("\u6D4F\u89C8\u5668\u5F53\u524D\u9875\u9762\u4E0D\u662F\u4F60\u672C\u8D26\u53F7\u7684\u9875\u9762\uFF1A\u5148\u6253\u5F00\u521B\u4F5C\u8005\u540E\u53F0\u6216\u4F60\u586B\u5199\u7684\u672C\u4EBA\u4E3B\u9875\u518D\u8BFB")],
    other: [(0, import_i18n34.t)("\u770B\u4EFB\u52A1\u7684\u9519\u8BEF\u539F\u6587\u4E0E\u540C\u4E00\u65F6\u95F4\u7684\u64CD\u4F5C\u8BB0\u5F55\uFF0C\u518D\u51B3\u5B9A\u662F\u5426\u91CD\u8BD5")]
  };
  return { classification: cls, basis, checks: checks[cls] || checks.other };
}
function buildTaskPack(d, opts) {
  const t = d.tasks.find((x) => x && x.id === opts.taskId);
  if (!t) return null;
  const { now } = opts;
  const items = [];
  let n = 0;
  const nextId = () => `E${++n}`;
  items.push(section(nextId(), (0, import_i18n34.t)("\u4EFB\u52A1"), () => ({ ...taskRow(t), ...t.ref ? { ref: t.ref } : {}, ...t.estimateSec ? { estimateSec: t.estimateSec } : {}, ...typeof t.progress === "number" ? { progressPct: Math.round(t.progress * 100) } : {} }), 1));
  const from = t.createdAt - 10 * 6e4;
  const to = (t.finishedAt || now) + 10 * 6e4;
  const related = d.audit.filter((e) => e && e.at >= from && e.at <= to && (!t.platform || !e.platform || e.platform === t.platform));
  items.push(section(nextId(), (0, import_i18n34.t)("\u4EFB\u52A1\u524D\u540E\u7684\u64CD\u4F5C\u8BB0\u5F55"), (k) => ({
    window: [fmtAt(from), fmtAt(to)],
    count: related.length,
    entries: related.slice(-k).map((e) => ({ at: fmtAt(e.at), kind: e.kind, ...e.platform ? { platform: e.platform } : {}, detail: clip(redactText(e.detail), 120) }))
  }), 30));
  if (t.platform) {
    const r = d.risk[t.platform];
    items.push(section(nextId(), (0, import_i18n34.t)("\u8FD9\u4E2A\u5E73\u53F0\u7684\u98CE\u63A7\u72B6\u6001"), (k) => r ? riskRow(r, k) : { platform: t.platform, level: 0, needsManual: false, events: [] }, 10));
    const a = d.accounts[t.platform];
    items.push(section(nextId(), (0, import_i18n34.t)("\u8FD9\u4E2A\u5E73\u53F0\u7684\u8D26\u53F7"), () => ({
      platform: t.platform,
      login: a?.status || "unknown",
      ...a?.checkedAt ? { checked: fmtAt(a.checkedAt) } : {},
      ...a?.confirmedBy ? { confirmedBy: a.confirmedBy } : {},
      ...a?.note ? { note: clip(a.note, 160) } : {},
      ...a?.mainStatus ? { mainSiteLogin: a.mainStatus } : {},
      ...a?.profileUrl ? { ownProfile: stripUrl2(a.profileUrl) } : {}
    }), 1));
  }
  items.push(section(nextId(), (0, import_i18n34.t)("\u8BBE\u7F6E\u4E0E\u9891\u7387\u9650\u5236"), () => settingsBlock(d.settings, now), 1));
  items.push(section(nextId(), (0, import_i18n34.t)("\u89C4\u5219\u521D\u5224"), () => triageTask(t), 1));
  const peers = d.tasks.filter((x) => x && x.id !== t.id && x.platform === t.platform).sort((a, b2) => b2.createdAt - a.createdAt);
  if (peers.length) {
    items.push(section(nextId(), (0, import_i18n34.t)("\u540C\u5E73\u53F0\u6700\u8FD1\u7684\u5176\u5B83\u4EFB\u52A1"), (k) => peers.slice(0, k).map(taskRow), 10));
  }
  return fitBudget(items);
}
function fitBudget(items) {
  let chars = 0;
  const out = [];
  for (const it of items) {
    if (chars + it.text.length > PACK_BUDGET) {
      const room = PACK_BUDGET - chars;
      if (room > 400) {
        out.push({ ...it, text: `${it.text.slice(0, room)}\u2026`, truncated: true });
        chars += room;
      }
      break;
    }
    out.push(it);
    chars += it.text.length;
  }
  return { items: out, chars };
}
function packText(items) {
  return items.map((it) => `[${it.id}] ${it.label}${it.truncated ? " (truncated)" : ""}
${it.text}`).join("\n\n");
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/mcp.ts
var import_node_child_process4 = require("node:child_process");
var import_node_fs25 = require("node:fs");
var import_node_path26 = require("node:path");
var import_i18n35 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/mcpScript.ts
var MCP_SCRIPT_VERSION = "1.0.0";
var MCP_SERVER_NAME = "totalclaw-creator-hub";
var MCP_TOOL_NAMES = [
  "list_accounts",
  "list_tasks",
  "get_task",
  "get_metrics",
  "get_risk_events",
  "list_media_transcripts",
  "get_media_transcript"
];
var SCRIPT = String.raw`#!/usr/bin/env node
// TotalClaw creator-hub read-only MCP server (stdio). Generated by the app; deleted when disabled. Do not edit.
// Reads local JSON data files only. No network, no browser, no model calls, never writes files.
import { readFileSync, statSync } from 'node:fs';
import { join, resolve, sep } from 'node:path';
import { createInterface } from 'node:readline';

const VERSION = '__VERSION__';
const SERVER_NAME = '__NAME__';
const PROTOCOLS = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05'];
const PLATFORMS = ['douyin', 'xiaohongshu', 'rednote', 'kuaishou', 'wxchannels', 'tiktok', 'bilibili', 'instagram', 'twitter', 'facebook', 'youtube'];
const TASK_STATES = ['queued', 'running', 'waiting', 'done', 'failed', 'cancelled', 'review', 'skipped'];
const DATA_DIR = resolve(process.argv[2] || process.env.CREATOR_HUB_DATA || '.');
const MAX_FILE = 32 * 1024 * 1024;
const DAY = 86400000;

function readJson(rel) {
  const file = resolve(join(DATA_DIR, rel));
  if (file !== DATA_DIR && !file.startsWith(DATA_DIR + sep)) return null;
  try {
    const st = statSync(file);
    if (!st.isFile() || st.size > MAX_FILE) return null;
    return JSON.parse(readFileSync(file, 'utf8'));
  } catch {
    return null;
  }
}
const obj = (v) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {});
const arr = (v) => (Array.isArray(v) ? v : []);
const str = (v, n) => { const s = String(v == null ? '' : v); return s.length > n ? s.slice(0, n) + '…' : s; };
const iso = (t) => (typeof t === 'number' && isFinite(t) && t > 0 ? new Date(t).toISOString() : null);

// ---- redaction ----
const SECRET_KEY = /secret|token|password|passwd|cookie|authorization|api[_-]?key|credential|sealed|session[_-]?id|signature/i;
const URL_RE = /\bhttps?:\/\/[^\s<>"'\x60)\]}，。；、]+/gi;
const ASSIGN_RE = /\b(api[_-]?key|access[_-]?token|xsec[_-]?token|token|sessionid|password|secret|sign|signature)(\s*[:=]\s*)("[^"]*"|'[^']*'|[^\s,;&"']+)/gi;
const HEADER_RE = /\b(cookie|authorization)\s*[:=]\s*[^\r\n]+/gi;
function stripUrl(u) {
  try { const x = new URL(u); if (x.protocol !== 'http:' && x.protocol !== 'https:') return '[redacted]'; return x.protocol + '//' + x.host + x.pathname; } catch { return '[redacted]'; }
}
function redact(s) {
  return String(s)
    .replace(/sealed:[A-Za-z0-9+/=_-]+/g, '[redacted]')
    .replace(HEADER_RE, (m, k) => k + '=[redacted]')
    .replace(URL_RE, (m) => stripUrl(m))
    .replace(ASSIGN_RE, (m, k, s2) => k + s2 + '[redacted]');
}
function scrub(v, depth) {
  const d = depth || 0;
  if (d > 10) return null;
  if (typeof v === 'string') return redact(v);
  if (Array.isArray(v)) return v.map((x) => scrub(x, d + 1));
  if (v && typeof v === 'object') {
    const out = {};
    for (const k of Object.keys(v)) { if (!SECRET_KEY.test(k)) out[k] = scrub(v[k], d + 1); }
    return out;
  }
  return v;
}

// ---- argument checking ----
class ToolError extends Error {}
function checkArgs(args, schema) {
  const a = args == null ? {} : args;
  if (typeof a !== 'object' || Array.isArray(a)) throw new ToolError('arguments must be an object');
  const props = schema.properties || {};
  for (const k of Object.keys(a)) if (!props[k]) throw new ToolError('unknown argument: ' + k);
  const out = {};
  for (const [k, p] of Object.entries(props)) {
    let v = a[k];
    if (v === undefined || v === null || v === '') {
      if ((schema.required || []).includes(k)) throw new ToolError('missing argument: ' + k);
      if (p.default !== undefined) out[k] = p.default;
      continue;
    }
    if (p.type === 'integer') {
      if (typeof v !== 'number' || !Number.isInteger(v)) throw new ToolError(k + ' must be an integer');
      if (p.minimum !== undefined && v < p.minimum) throw new ToolError(k + ' must be >= ' + p.minimum);
      if (p.maximum !== undefined && v > p.maximum) throw new ToolError(k + ' must be <= ' + p.maximum);
    } else if (p.type === 'string') {
      if (typeof v !== 'string') throw new ToolError(k + ' must be a string');
      if (p.maxLength !== undefined && v.length > p.maxLength) throw new ToolError(k + ' is too long');
      if (p.enum && !p.enum.includes(v)) throw new ToolError(k + ' must be one of: ' + p.enum.filter(Boolean).join(', '));
    }
    out[k] = v;
  }
  return out;
}

// ---- data ----
function state() { return obj(readJson('state.json')); }
function tasks() { return arr(obj(readJson('tasks.json')).items).filter((t) => t && typeof t === 'object'); }
function pick(platform) { return (p) => !platform || p === platform; }

function taskRow(t) {
  return {
    id: String(t.id || ''), type: t.type || null, platform: t.platform || null, title: str(t.title, 120), state: t.state || null,
    trigger: t.trigger || null, waitReason: t.waitReason ? str(t.waitReason, 300) : null, waitUntil: iso(t.waitUntil),
    stage: t.stage ? str(t.stage, 120) : null, progress: typeof t.progress === 'number' ? t.progress : null,
    error: t.error ? str(t.error, 500) : null, note: t.note ? str(t.note, 300) : null,
    createdAt: iso(t.createdAt), startedAt: iso(t.startedAt), finishedAt: iso(t.finishedAt), resumed: !!t.resumed,
  };
}
function riskRow(r, n) {
  return {
    platform: r.platform, level: Number(r.level) || 0, reason: r.reason ? str(r.reason, 200) : null, since: iso(r.since),
    cooldownUntil: iso(r.cooldownUntil), needsManual: !!r.needsManual,
    events: arr(r.events).slice(-n).reverse().map((e) => ({ at: iso(e.at), kind: e.kind, detail: str(e.detail, 200) })),
  };
}
function sumMetric(items, key) {
  let any = false; let t = 0;
  for (const it of items) { const v = obj(obj(it).metrics)[key]; if (typeof v === 'number' && isFinite(v)) { any = true; t += v; } }
  return any ? t : null;
}
function localDay(ts) {
  const d = new Date(ts); const p = (n) => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}

// Chinese patterns match the app's own task error texts.
const TRIAGE = [
  ['risk', /(验证|频繁|限频|冷却|风控|captcha|too many|rate limit|challenge|COOLING|RISK_MANUAL|PLATFORM_CHALLENGE)/i],
  ['quiet_hours', /(休眠|QUIET)/i],
  ['login', /(未登录|登录|NOT_LOGGED_IN|NO_PROFILE|log ?in|sign ?in)/i],
  ['read_gap', /(TOO_SOON|秒内只读一次|每小时|上限|hourly)/i],
  ['network', /(ERR_[A-Z_]+|网络|超时|timeout|代理|proxy|VPN|EMPTY_PAGE)/i],
  ['model', /(模型|LLM_ERROR|LLM_FORMAT)/i],
];

const PLATFORM_ENUM = [''].concat(PLATFORMS);
const LIMIT = { type: 'integer', minimum: 1, maximum: 50, default: 20, description: 'Max rows (1-50)' };
const PLATFORM = { type: 'string', enum: PLATFORM_ENUM, default: '', description: 'Platform id; empty = all platforms' };

const TOOLS = [
  {
    name: 'list_accounts',
    description: 'List the creator\'s own platform accounts as recorded locally: login status, local alias/tags/group, profile numbers (followers etc.) read from the creator\'s own pages, and risk-control state. Never includes login credentials; does not refresh from the platform.',
    inputSchema: { type: 'object', properties: { platform: PLATFORM, limit: LIMIT }, additionalProperties: false },
    run(a) {
      const s = state();
      const accounts = obj(s.accounts); const meta = obj(s.meta); const profiles = obj(s.profiles); const risk = obj(s.risk);
      const groups = new Map(arr(s.groups).map((g) => [g && g.id, g && g.name]));
      const ids = PLATFORMS.filter(pick(a.platform)).filter((p) => accounts[p] || profiles[p] || meta[p]);
      const rows = ids.slice(0, a.limit).map((p) => {
        const ac = obj(accounts[p]); const m = obj(meta[p]); const pr = obj(profiles[p]); const mt = obj(pr.metrics); const r = obj(risk[p]);
        return {
          platform: p, login: ac.status || 'unknown', checkedAt: iso(ac.checkedAt), confirmedBy: ac.confirmedBy || null,
          mainSiteLogin: ac.mainStatus || null, ownProfileUrl: ac.profileUrl ? stripUrl(ac.profileUrl) : null,
          alias: m.alias || null, tags: arr(m.tags), group: m.groupId ? groups.get(m.groupId) || null : null, pinned: !!m.pinned,
          nickname: pr.nickname || null, followers: mt.followers ?? null, following: mt.following ?? null,
          likesTotal: mt.likesTotal ?? null, worksCount: mt.worksCount ?? null, profileReadAt: iso(pr.fetchedAt), unverified: arr(pr.unverified),
          riskLevel: Number(r.level) || 0, riskNeedsManual: !!r.needsManual, cooldownUntil: iso(r.cooldownUntil),
        };
      });
      return { accounts: rows, truncated: ids.length > a.limit, note: 'Local records only; not refreshed from the platform; no credentials.' };
    },
  },
  {
    name: 'list_tasks',
    description: 'List recent tasks in the local task queue (page reads, monitors, downloads, publishing preparation, exports), newest first. Use get_task with an id for details.',
    inputSchema: { type: 'object', properties: { platform: PLATFORM, state: { type: 'string', enum: [''].concat(TASK_STATES), default: '' }, type: { type: 'string', maxLength: 40, default: '' }, limit: LIMIT }, additionalProperties: false },
    run(a) {
      const rows = tasks().filter((t) => pick(a.platform)(t.platform) && (!a.state || t.state === a.state) && (!a.type || t.type === a.type))
        .sort((x, y) => (Number(y.createdAt) || 0) - (Number(x.createdAt) || 0));
      return { tasks: rows.slice(0, a.limit).map(taskRow), truncated: rows.length > a.limit, note: 'Current state of each task, not a history of state changes.' };
    },
  },
  {
    name: 'get_task',
    description: 'Get one task with the operation log lines around it, the platform\'s risk-control state and login status, and a rule-based first classification of its error (not a confirmed root cause).',
    inputSchema: { type: 'object', properties: { task_id: { type: 'string', maxLength: 80, description: 'Task id from list_tasks' } }, required: ['task_id'], additionalProperties: false },
    run(a) {
      const all = tasks();
      const t = all.find((x) => String(x.id) === a.task_id);
      if (!t) throw new ToolError('task not found: ' + a.task_id);
      const s = state();
      const from = (Number(t.createdAt) || 0) - 600000;
      const to = (Number(t.finishedAt) || Date.now()) + 600000;
      const log = arr(s.audit).filter((e) => e && e.at >= from && e.at <= to && (!t.platform || !e.platform || e.platform === t.platform)).slice(-30)
        .map((e) => ({ at: iso(e.at), kind: e.kind, platform: e.platform || null, detail: str(e.detail, 300) }));
      const r = t.platform ? obj(obj(s.risk)[t.platform]) : {};
      const ac = t.platform ? obj(obj(s.accounts)[t.platform]) : {};
      const text = [t.error, t.waitReason, t.note].filter(Boolean).join(' ');
      const hit = text ? TRIAGE.find((x) => x[1].test(text)) : null;
      return {
        task: taskRow(t),
        operations: log,
        risk: t.platform ? riskRow(Object.assign({ platform: t.platform }, r), 10) : null,
        account: t.platform ? { platform: t.platform, login: ac.status || 'unknown', checkedAt: iso(ac.checkedAt), note: ac.note ? str(ac.note, 300) : null } : null,
        triage: { classification: text ? (hit ? hit[0] : 'other') : 'no_error_recorded', basis: 'Rule-based classification of the recorded error/wait text; not a confirmed root cause.' },
        samePlatformRecent: all.filter((x) => x !== t && x.platform === t.platform).sort((x, y) => (Number(y.createdAt) || 0) - (Number(x.createdAt) || 0)).slice(0, 5).map(taskRow),
      };
    },
  },
  {
    name: 'get_metrics',
    description: 'Local statistics: follower readings and change over the window, sums over the creator\'s own works list last read, comment counts by status (counts only, no commenter names), monitor activity, task counts. Includes data limitations.',
    inputSchema: { type: 'object', properties: { platform: PLATFORM, days: { type: 'integer', minimum: 1, maximum: 31, default: 7, description: 'Window in days (1-31)' } }, additionalProperties: false },
    run(a) {
      const now = Date.now(); const since = now - a.days * DAY; const sinceDay = localDay(since);
      const s = state(); const works = obj(obj(readJson('works.json')).byPlatform);
      const comments = arr(obj(readJson('comments.json')).items); const monitors = arr(obj(readJson('monitors.json')).items);
      const snaps = arr(s.followerSnapshots);
      const ids = PLATFORMS.filter(pick(a.platform));
      const platforms = ids.map((p) => {
        const pts = snaps.filter((x) => x && x.platform === p && typeof x.followers === 'number' && x.date >= sinceDay).sort((x, y) => String(x.date).localeCompare(String(y.date)));
        const w = obj(works[p]); const items = arr(w.items);
        const cm = comments.filter((c) => c && c.platform === p);
        const byStatus = {};
        for (const c of cm) byStatus[c.status] = (byStatus[c.status] || 0) + 1;
        const mons = monitors.filter((m) => m && m.platform === p);
        return {
          platform: p,
          followers: { latest: pts.length ? pts[pts.length - 1].followers : null, latestDate: pts.length ? pts[pts.length - 1].date : null, change: pts.length >= 2 ? pts[pts.length - 1].followers - pts[0].followers : null, readings: pts.length },
          works: items.length ? { readAt: iso(w.fetchedAt), count: items.length, plays: sumMetric(items, 'plays'), likes: sumMetric(items, 'likes'), comments: sumMetric(items, 'comments'), shares: sumMetric(items, 'shares') } : null,
          comments: { total: cm.length, byStatus, newInWindow: cm.filter((c) => Number(c.fetchedAt) >= since).length },
          monitors: { count: mons.length, paused: mons.filter((m) => m.pausedReason).length, newItemsInWindow: mons.reduce((n, m) => n + arr(m.runs).filter((r) => r && r.at >= since).reduce((k, r) => k + (Number(r.newCount) || 0), 0), 0) },
        };
      }).filter((x) => x.followers.readings || x.works || x.comments.total || x.monitors.count);
      const tcount = {};
      for (const t of tasks()) if (pick(a.platform)(t.platform) && Number(t.createdAt) >= since) tcount[t.state] = (tcount[t.state] || 0) + 1;
      return {
        window: { start: new Date(since).toISOString(), end: new Date(now).toISOString(), days: a.days },
        platforms, taskStatusCounts: tcount,
        limitations: [
          'Works sums cover the works list last read from the creator console, not all-time platform totals.',
          'Follower change = last minus first daily reading in the window; null with fewer than 2 readings.',
          'Task counts are filtered by creation time and show the current state, not a success rate.',
          'Nothing was fetched from any platform; freshness depends on when each record was read.',
        ],
      };
    },
  },
  {
    name: 'get_risk_events',
    description: 'Risk-control state per platform (cool-down level, until when, whether manual release is needed) and recent events such as platform verification challenges. Read-only; cannot release anything.',
    inputSchema: { type: 'object', properties: { platform: PLATFORM, limit: LIMIT }, additionalProperties: false },
    run(a) {
      const risk = obj(state().risk);
      const rows = PLATFORMS.filter(pick(a.platform)).map((p) => risk[p]).filter((r) => r && typeof r === 'object');
      const events = [];
      for (const r of rows) for (const e of arr(r.events)) events.push({ platform: r.platform, at: iso(e.at), kind: e.kind, detail: str(e.detail, 200), _t: Number(e.at) || 0 });
      events.sort((x, y) => y._t - x._t);
      return {
        platforms: rows.map((r) => { const row = riskRow(r, 1); delete row.events; return row; }),
        events: events.slice(0, a.limit).map((e) => { delete e._t; return e; }),
        truncated: events.length > a.limit,
        note: 'Events close in time are not proof of causation.',
      };
    },
  },
  {
    name: 'list_media_transcripts',
    description: 'Search locally extracted video/post transcripts (speech-to-text and polished copy) by platform, status or keyword. Does not trigger any new transcription.',
    inputSchema: { type: 'object', properties: { platform: PLATFORM, status: { type: 'string', maxLength: 20, default: '' }, q: { type: 'string', maxLength: 120, default: '' }, limit: LIMIT }, additionalProperties: false },
    run(a) {
      const q = a.q.trim().toLowerCase();
      const items = arr(obj(readJson('transcripts.json')).items).filter((x) => x && typeof x === 'object')
        .filter((x) => (!a.platform || x.platform === a.platform) && (!a.status || x.status === a.status))
        .filter((x) => !q || (String(x.title || '') + ' ' + textOf(x.polished) + ' ' + segText(x)).toLowerCase().includes(q))
        .sort((x, y) => (Number(y.updatedAt || y.createdAt) || 0) - (Number(x.updatedAt || x.createdAt) || 0));
      return {
        transcripts: items.slice(0, a.limit).map((x) => ({
          id: String(x.id || ''), title: str(x.title, 200), platform: x.platform || null, itemId: x.itemId || null, status: x.status || null,
          method: x.method || null, mediaPath: x.mediaPath || null, createdAt: iso(x.createdAt), updatedAt: iso(x.updatedAt),
          preview: str(textOf(x.polished) || segText(x), 260), hasAnalyses: !!(x.analyses && (Array.isArray(x.analyses) ? x.analyses.length : Object.keys(obj(x.analyses)).length)),
        })),
        truncated: items.length > a.limit,
        note: 'Local transcript records only.',
      };
    },
  },
  {
    name: 'get_media_transcript',
    description: 'Get one local transcript: timed segments, full raw text, polished copy and AI breakdowns, plus the local media path.',
    inputSchema: { type: 'object', properties: { id: { type: 'string', maxLength: 120, description: 'Transcript id from list_media_transcripts' } }, required: ['id'], additionalProperties: false },
    run(a) {
      const base = arr(obj(readJson('transcripts.json')).items).find((x) => x && String(x.id) === a.id);
      if (!base) throw new ToolError('transcript not found: ' + a.id);
      const safeId = String(a.id).replace(/[^A-Za-z0-9_.-]/g, '_');
      const blob = safeId && safeId === String(a.id) ? obj(readJson(join('transcripts', safeId + '.json'))) : {};
      const x = Object.assign({}, base, blob);
      const segs = arr(obj(x.raw).segments);
      return {
        transcript: {
          id: String(x.id || ''), title: str(x.title, 300), platform: x.platform || null, itemId: x.itemId || null, status: x.status || null,
          method: x.method || null, mediaPath: x.mediaPath || null, createdAt: iso(x.createdAt), updatedAt: iso(x.updatedAt),
          segments: segs.slice(0, 600).map((g) => ({ start: obj(g).start ?? null, end: obj(g).end ?? null, text: str(obj(g).text, 2000) })),
          segmentsTruncated: segs.length > 600,
          rawText: str(segText(x), 24000),
          polished: typeof x.polished === 'string' ? str(x.polished, 24000) : x.polished ? JSON.parse(safeJson(x.polished, 24000)) : null,
          analyses: x.analyses ? JSON.parse(safeJson(x.analyses, 24000)) : null,
        },
      };
    },
  },
];

function textOf(v) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  if (typeof v === 'object' && typeof v.text === 'string') return v.text;
  return '';
}
function segText(x) {
  const raw = obj(x.raw);
  if (typeof raw.text === 'string') return raw.text;
  return arr(raw.segments).map((g) => String(obj(g).text || '')).join(' ');
}
function safeJson(v, n) {
  const s = JSON.stringify(v);
  return s.length <= n ? s : JSON.stringify({ truncated: true, text: s.slice(0, n) });
}

// ---- JSON-RPC over stdio ----
function send(msg) { process.stdout.write(JSON.stringify(msg) + '\n'); }
function reply(id, result) { send({ jsonrpc: '2.0', id, result }); }
function fail(id, code, message) { send({ jsonrpc: '2.0', id: id === undefined ? null : id, error: { code, message } }); }

function handle(msg) {
  if (!msg || typeof msg !== 'object' || msg.jsonrpc !== '2.0' || typeof msg.method !== 'string') {
    if (msg && typeof msg === 'object' && ('result' in msg || 'error' in msg)) return; // responses to us: ignore
    return fail(msg && msg.id, -32600, 'Invalid Request');
  }
  const isNote = !('id' in msg);
  const id = msg.id;
  const p = obj(msg.params);
  if (isNote) return; // notifications/initialized, notifications/cancelled …: nothing to do
  switch (msg.method) {
    case 'initialize': {
      const want = String(p.protocolVersion || '');
      return reply(id, {
        protocolVersion: PROTOCOLS.includes(want) ? want : PROTOCOLS[0],
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: SERVER_NAME, version: VERSION },
        instructions: 'Read-only access to the TotalClaw creator-hub local data (the creator\'s own accounts, tasks, metrics, risk events and transcripts). Nothing here can publish, send or change anything.',
      });
    }
    case 'ping':
      return reply(id, {});
    case 'tools/list':
      return reply(id, {
        tools: TOOLS.map((t) => ({
          name: t.name, description: t.description, inputSchema: t.inputSchema,
          annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
        })),
      });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === p.name);
      if (!tool) return fail(id, -32602, 'Unknown tool: ' + String(p.name));
      try {
        const args = checkArgs(p.arguments, tool.inputSchema);
        const result = scrub(Object.assign({ observedAt: new Date().toISOString() }, tool.run(args)));
        return reply(id, { content: [{ type: 'text', text: JSON.stringify(result) }], structuredContent: result, isError: false });
      } catch (e) {
        const message = e instanceof ToolError ? e.message : 'internal error: ' + String(e && e.message || e);
        return reply(id, { content: [{ type: 'text', text: message }], isError: true });
      }
    }
    default:
      return fail(id, -32601, 'Method not found: ' + msg.method);
  }
}

const rl = createInterface({ input: process.stdin, crlfDelay: Infinity });
rl.on('line', (line) => {
  const s = line.trim();
  if (!s) return;
  let msg;
  try { msg = JSON.parse(s); } catch { return fail(null, -32700, 'Parse error'); }
  if (Array.isArray(msg)) { for (const m of msg) handle(m); return; }
  handle(msg);
});
rl.on('close', () => process.exit(0));
`;
function mcpScriptSource() {
  return SCRIPT.replace("__VERSION__", MCP_SCRIPT_VERSION).replace("__NAME__", MCP_SERVER_NAME);
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/mcp.ts
var MCP_SCRIPT_REL = "creator-hub/mcp/creator-hub-mcp.mjs";
function probeMcp(o) {
  const started = Date.now();
  return new Promise((resolve5) => {
    let finished = false;
    let buf = "";
    let stderr = "";
    const waiters = /* @__PURE__ */ new Map();
    const child = (0, import_node_child_process4.spawn)(o.command, o.args, { env: o.env, stdio: ["pipe", "pipe", "pipe"], windowsHide: true });
    child.stdin.on("error", () => {
    });
    const done = (r) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      try {
        child.stdin.end();
      } catch {
      }
      try {
        child.kill();
      } catch {
      }
      resolve5({ ...r, ms: Date.now() - started });
    };
    const timer = setTimeout(() => done({ ok: false, tools: [], error: (0, import_i18n35.t)("{p0} \u79D2\u5185\u6CA1\u6709\u54CD\u5E94", { p0: Math.round((o.timeoutMs ?? 1e4) / 1e3) }) + (stderr ? ` \xB7 ${stderr.slice(-300)}` : "") }), o.timeoutMs ?? 1e4);
    const request = (id, method, params) => new Promise((res) => {
      waiters.set(id, res);
      child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", id, method, ...params ? { params } : {} })}
`);
    });
    child.stdout.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      buf += chunk;
      let nl;
      while ((nl = buf.indexOf("\n")) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line) continue;
        try {
          const msg = JSON.parse(line);
          const w = typeof msg?.id === "number" ? waiters.get(msg.id) : void 0;
          if (w) {
            waiters.delete(msg.id);
            w(msg);
          }
        } catch {
          done({ ok: false, tools: [], error: (0, import_i18n35.t)("\u670D\u52A1\u8F93\u51FA\u4E86\u4E0D\u662F JSON \u7684\u5185\u5BB9\uFF1A{p0}", { p0: line.slice(0, 120) }) });
        }
      }
    });
    child.stderr.setEncoding("utf8");
    child.stderr.on("data", (c) => {
      stderr = (stderr + c).slice(-2e3);
    });
    child.on("error", (e) => done({ ok: false, tools: [], error: (0, import_i18n35.t)("\u542F\u52A8\u5931\u8D25\uFF1A{p0}", { p0: e.message }) }));
    child.on("exit", (code) => done({ ok: false, tools: [], error: (0, import_i18n35.t)("\u670D\u52A1\u63D0\u524D\u9000\u51FA\uFF08\u9000\u51FA\u7801 {p0}\uFF09", { p0: String(code) }) + (stderr ? ` \xB7 ${stderr.slice(-300)}` : "") }));
    void (async () => {
      const init = await request(1, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "totalclaw-self-test", version: "1" } });
      if (init?.error || !init?.result) return done({ ok: false, tools: [], error: String(init?.error?.message || "initialize failed") });
      child.stdin.write(`${JSON.stringify({ jsonrpc: "2.0", method: "notifications/initialized" })}
`);
      const list = await request(2, "tools/list");
      const tools = Array.isArray(list?.result?.tools) ? list.result.tools.map((t) => String(t?.name || "")) : [];
      const ping = await request(3, "ping");
      done({
        ok: tools.length > 0 && !!ping?.result,
        protocolVersion: String(init.result.protocolVersion || ""),
        serverName: String(init.result.serverInfo?.name || ""),
        tools,
        ...tools.length ? {} : { error: (0, import_i18n35.t)("\u670D\u52A1\u6CA1\u6709\u8FD4\u56DE\u5DE5\u5177\u6E05\u5355") }
      });
    })();
  });
}
function childEnv(base = process.env) {
  const env = { ...base, ELECTRON_RUN_AS_NODE: "1" };
  delete env.NODE_OPTIONS;
  return env;
}
var McpManager = class {
  constructor(o) {
    this.o = o;
  }
  current() {
    try {
      return (0, import_node_fs25.readFileSync)(this.o.scriptPath, "utf8");
    } catch {
      return "";
    }
  }
  config() {
    return JSON.stringify({
      mcpServers: {
        [MCP_SERVER_NAME]: { command: this.o.execPath, args: [this.o.scriptPath, this.o.dataDir], env: { ELECTRON_RUN_AS_NODE: "1" } }
      }
    }, null, 2);
  }
  status() {
    const enabled = (0, import_node_fs25.existsSync)(this.o.scriptPath);
    const lastTest = this.o.store.load().mcp.lastTest;
    return {
      enabled,
      outdated: enabled && this.current() !== mcpScriptSource(),
      scriptPath: this.o.scriptPath,
      dataDir: this.o.dataDir,
      execPath: this.o.execPath,
      config: this.config(),
      tools: [...MCP_TOOL_NAMES],
      ...lastTest ? { lastTest } : {}
    };
  }
  write() {
    (0, import_node_fs25.mkdirSync)((0, import_node_path26.dirname)(this.o.scriptPath), { recursive: true });
    const tmp = `${this.o.scriptPath}.${process.pid}.tmp`;
    (0, import_node_fs25.writeFileSync)(tmp, mcpScriptSource(), "utf8");
    (0, import_node_fs25.renameSync)(tmp, this.o.scriptPath);
  }
  enable() {
    this.write();
    this.o.store.mutate((f) => {
      f.mcp.enabled = true;
    });
    return this.status();
  }
  disable() {
    (0, import_node_fs25.rmSync)(this.o.scriptPath, { force: true });
    this.o.store.mutate((f) => {
      f.mcp = { enabled: false };
    });
    return this.status();
  }
  /** 启动时：启用着但脚本是旧版本（应用更新了）就重写；文件被人删了就按停用处理 */
  sync() {
    const f = this.o.store.load();
    if (!f.mcp.enabled) return;
    if (!(0, import_node_fs25.existsSync)(this.o.scriptPath)) {
      this.o.store.mutate((x) => {
        x.mcp.enabled = false;
      });
      return;
    }
    if (this.current() !== mcpScriptSource()) this.write();
  }
  async test(timeoutMs = 1e4) {
    if (!(0, import_node_fs25.existsSync)(this.o.scriptPath)) {
      return { ok: false, at: this.o.now(), ms: 0, tools: [], error: (0, import_i18n35.t)("\u8FD8\u6CA1\u6709\u542F\u7528\u672C\u673A MCP") };
    }
    const r = await probeMcp({ command: this.o.execPath, args: [this.o.scriptPath, this.o.dataDir], env: childEnv(), timeoutMs });
    const result = { ...r, at: this.o.now() };
    this.o.store.mutate((f) => {
      f.mcp.lastTest = result;
    });
    return result;
  }
};

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/runner.ts
var import_node_crypto9 = require("node:crypto");
var import_i18n37 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/prompts.ts
var PLATFORM_ZH = {
  douyin: "\u6296\u97F3",
  xiaohongshu: "\u5C0F\u7EA2\u4E66",
  rednote: "\u6D77\u5916\u5C0F\u7EA2\u4E66\uFF08RedNote\uFF09",
  kuaishou: "\u5FEB\u624B",
  wxchannels: "\u89C6\u9891\u53F7",
  tiktok: "TikTok",
  bilibili: "\u54D4\u54E9\u54D4\u54E9",
  instagram: "Instagram",
  twitter: "X\uFF08Twitter\uFF09",
  facebook: "Facebook",
  youtube: "YouTube"
};
function platformLine() {
  return `\u5E73\u53F0\u4EE3\u53F7\uFF1A${Object.entries(PLATFORM_ZH).map(([k, v]) => `${k}=${v}`).join("\uFF0C")}`;
}
function scopeLine(scope) {
  return scope === "all" ? "\u5206\u6790\u8303\u56F4\uFF1A\u5168\u90E8\u5E73\u53F0" : `\u5206\u6790\u8303\u56F4\uFF1A\u53EA\u770B ${PLATFORM_ZH[scope] || scope}\uFF08${scope}\uFF09`;
}
function historyBlock(history) {
  if (!history.length) return "";
  return [
    "\u3010\u4E4B\u524D\u7684\u95EE\u7B54\u3011\uFF08\u540C\u4E00\u6761\u5BF9\u8BDD\u91CC\u4E4B\u524D\u7684\u8BB0\u5F55\uFF0C\u4E0D\u662F\u5B9E\u65F6\u6570\u636E\uFF1B\u91CC\u9762\u7684\u6570\u5B57\u4E00\u5F8B\u4EE5\u672C\u6B21\u3010\u8BC1\u636E\u3011\u4E3A\u51C6\uFF09",
    ...history.map((h) => `\u95EE\uFF1A${h.question}
\u7B54\uFF1A${h.answer}`),
    ""
  ].join("\n");
}
var SAFETY = [
  "\u4E0D\u8981\u5EFA\u8BAE\u4EFB\u4F55\u7ED5\u5F00\u5E73\u53F0\u98CE\u63A7\u7684\u505A\u6CD5\uFF08\u6362\u4EE3\u7406 / \u6362 IP / \u6539\u6307\u7EB9 / \u7ED5\u8FC7\u6216\u4EE3\u505A\u9A8C\u8BC1 / \u6A21\u62DF\u70B9\u51FB / \u591A\u5F00\u517B\u53F7 / \u8BFB Cookie \u7B49\uFF09\uFF0C\u5E73\u53F0\u51FA\u73B0\u9A8C\u8BC1\u65F6\u53EA\u80FD\u7531\u7528\u6237\u672C\u4EBA\u5728\u9875\u9762\u4E0A\u5904\u7406\u5E76\u7B49\u5F85\u51B7\u5374\u7ED3\u675F\uFF1B",
  "\u4E0D\u8981\u5EFA\u8BAE\u81EA\u52A8\u53D1\u5E03\u3001\u81EA\u52A8\u8BC4\u8BBA\u3001\u81EA\u52A8\u79C1\u4FE1\u964C\u751F\u4EBA\u3001\u6279\u91CF\u91C7\u96C6\u4ED6\u4EBA\u7684\u8BC4\u8BBA\u8005\u6216\u7C89\u4E1D\u4FE1\u606F\uFF1B\u4F60\u4E0D\u80FD\u6267\u884C\u4EFB\u4F55\u64CD\u4F5C\uFF0C\u53EA\u80FD\u89E3\u91CA\u5E76\u544A\u8BC9\u7528\u6237\u53EF\u4EE5\u5728\u5DE5\u4F5C\u53F0\u54EA\u4E2A\u9875\u9762\u81EA\u5DF1\u64CD\u4F5C\u3002"
].join("\n");
var NUMBERS = [
  "\u7B54\u590D\u91CC\u51FA\u73B0\u7684\u6BCF\u4E2A\u6570\u5B57\uFF08\u6570\u91CF\u3001\u767E\u5206\u6BD4\u3001\u65E5\u671F\u3001\u65F6\u523B\uFF09\u90FD\u5FC5\u987B\u539F\u6837\u51FA\u73B0\u5728\u3010\u8BC1\u636E\u3011\u91CC\uFF1A\u4E0D\u8981\u4F30\u7B97\u3001\u4E0D\u8981\u6362\u7B97\u5355\u4F4D\u3001\u4E0D\u8981\u81EA\u5DF1\u505A\u65B0\u7684\u8BA1\u7B97\uFF08\u9700\u8981\u7684\u5DEE\u503C\u3001\u5408\u8BA1\u3001\u6392\u540D\u8BC1\u636E\u91CC\u5DF2\u7ECF\u7B97\u597D\uFF09\uFF1B",
  "\u8BC1\u636E\u91CC\u6CA1\u6709\u7684\u6570\u636E\u5C31\u76F4\u63A5\u8BF4\u300C\u672C\u673A\u8FD8\u6CA1\u6709\u8FD9\u9879\u6570\u636E\u300D\uFF0C\u5E76\u8BF4\u660E\u53EF\u4EE5\u53BB\u54EA\u4E2A\u9875\u9762\u8BFB\u53D6\uFF08\u5E73\u53F0\u8D26\u53F7 / \u672C\u8D26\u53F7\u4F5C\u54C1 / \u8BC4\u8BBA\u76D1\u63A7 / \u4F5C\u54C1\u76D1\u63A7 / \u5173\u952E\u8BCD\u91C7\u96C6 / \u4EFB\u52A1\u961F\u5217 / \u98CE\u63A7\u4E2D\u5FC3\uFF09\u3002",
  "\u5173\u952E\u7ED3\u8BBA\u540E\u9762\u7528 [E\u7F16\u53F7] \u6807\u51FA\u4F9D\u636E\u7684\u8BC1\u636E\u6BB5\u3002"
].join("\n");
function chatPrompt(question, scope, evidence, history) {
  return [
    "\u4F60\u662F\u300C\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0\u300D\u91CC\u7684\u6570\u636E\u52A9\u624B\uFF0C\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u770B\u61C2\u300C\u4ED6\u81EA\u5DF1\u7684\u8D26\u53F7\u300D\u5728\u8FD9\u53F0\u7535\u8111\u4E0A\u5DF2\u7ECF\u8BB0\u5F55\u4E0B\u6765\u7684\u6570\u636E\u3002",
    platformLine(),
    scopeLine(scope),
    "",
    "\u89C4\u5219\uFF1A",
    NUMBERS,
    SAFETY,
    "\u56DE\u7B54\u7B80\u6D01\uFF0C\u53EF\u4EE5\u7528\u7B80\u5355\u7684 Markdown\uFF08\u5C0F\u6807\u9898\u3001\u5217\u8868\u3001\u7C97\u4F53\uFF09\u3002",
    "",
    historyBlock(history),
    "\u3010\u8BC1\u636E\u3011\uFF08\u672C\u673A\u6570\u636E\u6458\u8981\uFF0C\u5DF2\u8131\u654F\uFF1B\u65F6\u95F4\u662F\u672C\u673A\u65F6\u95F4\uFF09",
    evidence,
    "",
    "\u3010\u7528\u6237\u7684\u95EE\u9898\u3011",
    question
  ].join("\n");
}
function diagnosePrompt(question, evidence, history) {
  return [
    "\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u8BCA\u65AD\u5DE5\u4F5C\u53F0\u4EFB\u52A1\u961F\u5217\u91CC\u7684\u4E00\u4E2A\u4EFB\u52A1\uFF1A\u5B83\u4E3A\u4EC0\u4E48\u5931\u8D25 / \u4E3A\u4EC0\u4E48\u8FD8\u5728\u7B49 / \u4E3A\u4EC0\u4E48\u6CA1\u51FA\u7ED3\u679C\uFF0C\u4EE5\u53CA\u4ED6\u81EA\u5DF1\u53EF\u4EE5\u505A\u4EC0\u4E48\u3002",
    platformLine(),
    "",
    "\u89C4\u5219\uFF1A",
    NUMBERS,
    "\u300C\u89C4\u5219\u521D\u5224\u300D\u53EA\u662F\u6309\u9519\u8BEF\u6587\u5B57\u505A\u7684\u521D\u6B65\u5206\u7C7B\uFF0C\u8981\u7ED3\u5408\u4EFB\u52A1\u524D\u540E\u7684\u64CD\u4F5C\u8BB0\u5F55\u3001\u98CE\u63A7\u72B6\u6001\u3001\u8D26\u53F7\u767B\u5F55\u6001\u548C\u9891\u7387\u9650\u5236\u4E00\u8D77\u5224\u65AD\uFF1B\u8BC1\u636E\u4E0D\u8DB3\u4EE5\u786E\u5B9A\u539F\u56E0\u65F6\u8981\u660E\u8BF4\u3002",
    "\u5E73\u53F0\u98CE\u63A7\u51B7\u5374\u671F\u95F4\u53EA\u80FD\u7B49\u5F85\uFF0C\u6216\u7531\u7528\u6237\u672C\u4EBA\u5728\u6D4F\u89C8\u5668\u91CC\u5B8C\u6210\u5E73\u53F0\u7684\u9A8C\u8BC1\uFF1B\u591C\u95F4\u4F11\u7720\u53EA\u6321\u81EA\u52A8\u8BFB\u53D6\uFF0C\u624B\u52A8\u53EF\u4EE5\u89E6\u53D1\u3002",
    SAFETY,
    "",
    "\u6309\u8FD9\u4E2A\u7ED3\u6784\u56DE\u7B54\uFF08\u7528 Markdown \u5C0F\u6807\u9898\uFF09\uFF1A",
    "## \u53D1\u751F\u4E86\u4EC0\u4E48",
    "## \u53EF\u80FD\u7684\u539F\u56E0\uFF08\u6309\u53EF\u80FD\u6027\u4ECE\u9AD8\u5230\u4F4E\uFF0C\u6BCF\u6761\u6807 [E\u7F16\u53F7]\uFF09",
    "## \u4F60\u53EF\u4EE5\u505A\u7684\uFF08\u5177\u4F53\u5230\u5DE5\u4F5C\u53F0\u91CC\u7684\u54EA\u4E2A\u9875\u9762\u3001\u70B9\u4EC0\u4E48\uFF09",
    "",
    historyBlock(history),
    "\u3010\u8BC1\u636E\u3011\uFF08\u672C\u673A\u6570\u636E\u6458\u8981\uFF0C\u5DF2\u8131\u654F\uFF1B\u65F6\u95F4\u662F\u672C\u673A\u65F6\u95F4\uFF09",
    evidence,
    "",
    "\u3010\u7528\u6237\u7684\u95EE\u9898\u3011",
    question
  ].join("\n");
}
function workflowPrompt(question, scope, platforms, minIntervalHours, evidence, history) {
  const kw = platforms.filter((p) => p.id !== "wxchannels" && p.monitor.keyword && p.urls.search).map((p) => p.id);
  const prof = platforms.filter((p) => p.monitor.profile).map((p) => `${p.id}(${p.domains.join("/")})`);
  return [
    "\u4F60\u5728\u5E2E\u4E00\u4F4D\u521B\u4F5C\u8005\u8D77\u8349\u4E00\u4E2A\u300C\u91C7\u96C6 / \u76D1\u63A7\u300D\u65B9\u6848\u8349\u7A3F\u3002\u8349\u7A3F\u53EA\u662F\u5EFA\u8BAE\uFF0C\u8981\u7531\u7528\u6237\u9010\u6B65\u6838\u5BF9\u3001\u9010\u6B65\u786E\u8BA4\u540E\u624D\u4F1A\u521B\u5EFA\uFF1B\u4F60\u4E0D\u80FD\u6267\u884C\u4EFB\u4F55\u64CD\u4F5C\u3002",
    platformLine(),
    scopeLine(scope),
    "",
    "\u53EA\u80FD\u63D0\u8BAE\u4E0B\u9762\u4E09\u79CD\u6B65\u9AA4\uFF0C\u6700\u591A 5 \u6B65\uFF1A",
    `1. \u5173\u952E\u8BCD\u91C7\u96C6\uFF1A{"action":"collect","platforms":["\u5E73\u53F0\u4EE3\u53F7"],"keywords":["\u5173\u952E\u8BCD"],"minLikes":0,"screens":3,"why":"\u4E00\u53E5\u8BDD\u7406\u7531"}\uFF08\u8BFB\u5E73\u53F0\u516C\u5F00\u641C\u7D22\u7ED3\u679C\u9875\uFF1B\u652F\u6301\uFF1A${kw.join(", ")}\uFF1Bkeywords 1\u201310 \u4E2A\uFF0C\u6BCF\u4E2A\u4E0D\u8D85\u8FC7 40 \u5B57\uFF1BminLikes \u53EF\u7701\u7565\uFF1Bscreens \u662F\u5411\u4E0B\u8BFB\u51E0\u5C4F\uFF0C1\u20138\uFF0C\u53EF\u7701\u7565\uFF09`,
    `2. \u5173\u952E\u8BCD\u76D1\u63A7\uFF1A{"action":"monitor","platform":"\u5E73\u53F0\u4EE3\u53F7","kind":"keyword","query":"\u5173\u952E\u8BCD","intervalHours":6,"why":"\u2026"}\uFF08\u652F\u6301\uFF1A${kw.join(", ")}\uFF09`,
    `3. \u4E3B\u9875\u76D1\u63A7\uFF1A{"action":"monitor","platform":"\u5E73\u53F0\u4EE3\u53F7","kind":"profile","query":"\u5B8C\u6574\u7684 https \u4E3B\u9875\u94FE\u63A5","intervalHours":6,"why":"\u2026"}\uFF08\u652F\u6301\uFF1A${prof.join(", ")}\uFF09\u3002\u53EA\u6709\u7528\u6237\u5728\u95EE\u9898\u91CC\u7ED9\u51FA\u4E86\u5B8C\u6574\u4E3B\u9875\u94FE\u63A5\u624D\u80FD\u7528\uFF1B\u6CA1\u6709\u94FE\u63A5\u5C31\u5199\u8FDB unsupported\uFF0C\u8BF4\u660E\u9700\u8981\u7528\u6237\u63D0\u4F9B\u94FE\u63A5\uFF0C\u4E0D\u8981\u7F16\u9020\u94FE\u63A5\u3002`,
    `intervalHours \u53EA\u80FD\u662F 0\uFF08\u53EA\u624B\u52A8\u67E5\u770B\uFF09/ 1 / 3 / 6 / 12 / 24\uFF1B\u81EA\u52A8\u68C0\u67E5\u4E0D\u80FD\u4F4E\u4E8E ${minIntervalHours} \u5C0F\u65F6\u3002`,
    "\u89C6\u9891\u53F7\uFF08wxchannels\uFF09\u6CA1\u6709\u7F51\u9875\u7248\u516C\u5F00\u641C\u7D22\u548C\u4E3B\u9875\uFF0C\u4E0D\u80FD\u505A\u5173\u952E\u8BCD\u91C7\u96C6\u6216\u76D1\u63A7\u3002",
    "\u548C\u3010\u8BC1\u636E\u3011\u91CC\u5DF2\u6709\u7684\u76D1\u63A7\u91CD\u590D\u7684\u4E0D\u8981\u518D\u63D0\u3002\u53D1\u5E03\u3001\u8BC4\u8BBA\u3001\u79C1\u4FE1\u3001\u5B9A\u65F6\u65E5\u62A5\u3001\u4FEE\u6539\u8BBE\u7F6E\u7B49\u5176\u5B83\u9700\u6C42\u4E00\u5F8B\u5199\u8FDB unsupported\u3002",
    SAFETY,
    "",
    '\u53EA\u8F93\u51FA JSON\uFF0C\u4E0D\u8981\u89E3\u91CA\uFF1A{"reply":"\u7ED9\u7528\u6237\u7684\u4E00\u4E24\u53E5\u8BF4\u660E\uFF08\u4E0D\u8981\u5199\u8BC1\u636E\u91CC\u6CA1\u6709\u7684\u6570\u5B57\uFF09","title":"\u65B9\u6848\u6807\u9898","steps":[\u2026],"notes":["\u9700\u8981\u7528\u6237\u6CE8\u610F\u7684\u4E8B"],"unsupported":["\u505A\u4E0D\u4E86\u7684\u90E8\u5206\u548C\u539F\u56E0"]}',
    "",
    historyBlock(history),
    "\u3010\u8BC1\u636E\u3011\uFF08\u672C\u673A\u6570\u636E\u6458\u8981\uFF0C\u5DF2\u8131\u654F\uFF09",
    evidence,
    "",
    "\u3010\u7528\u6237\u7684\u9700\u6C42\u3011",
    question
  ].join("\n");
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/verify.ts
var UNVERIFIED_MARK = "\u27E6?\u27E7";
var D = "0-9\u0660-\u0669\u06F0-\u06F9\uFF10-\uFF19";
var DIGIT = `[${D}]`;
function asciiDigits(s2) {
  return s2.replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632)).replace(/[۰-۹]/g, (c) => String(c.charCodeAt(0) - 1776)).replace(/[０-９]/g, (c) => String(c.charCodeAt(0) - 65296)).replace(/٫/g, ".").replace(/٬/g, ",");
}
var UNITS = [
  [/^(?:百万)/, 1e6, false],
  [/^(?:千万)/, 1e7, false],
  [/^(?:万|[wW](?![A-Za-z]))/, 1e4, false],
  [/^(?:亿|tỷ|bilion|billion|bn(?![A-Za-z])|B(?![A-Za-z一-鿿])|مليار)/, 1e8, false],
  [/^(?:千|[kK](?![A-Za-z])|thousand|nghìn|ngàn|ribu|ألف)/, 1e3, false],
  [/^(?:M(?![A-Za-z])|million|triệu|juta|مليون)/, 1e6, false],
  [/^(?:%|％|percent|phần trăm|peratus|بالمئة|في المئة)/, 1, true]
];
function unitOf(rest) {
  const m = /^\s?/.exec(rest);
  const tail = rest.slice(m[0].length);
  for (const [re, mul, pct] of UNITS) {
    const u = re.exec(tail);
    if (u) {
      const label = u[0];
      const realMul = /^(billion|bn|B|bilion|مليار|tỷ)$/.test(label) ? 1e9 : mul;
      return { len: m[0].length + label.length, mul: realMul, pct, label };
    }
  }
  return null;
}
function readings(rawToken) {
  const s2 = asciiDigits(rawToken).replace(/^[-+]/, "");
  const out = [];
  const add = (txt) => {
    const v = Number(txt);
    if (Number.isFinite(v)) out.push({ value: v, decimals: txt.includes(".") ? txt.split(".")[1].length : 0 });
  };
  const hasComma = s2.includes(",");
  const hasDot = s2.includes(".");
  if (!hasComma && !hasDot) {
    add(s2);
    return out;
  }
  if (hasComma && hasDot) {
    const lastComma = s2.lastIndexOf(",");
    const lastDot = s2.lastIndexOf(".");
    if (lastDot > lastComma) add(s2.replace(/,/g, ""));
    else add(s2.replace(/\./g, "").replace(",", "."));
    return out;
  }
  const sep5 = hasComma ? "," : ".";
  const parts = s2.split(sep5);
  const groupsOk = parts.length >= 2 && parts.slice(1).every((p) => p.length === 3) && parts[0].length >= 1 && parts[0].length <= 3;
  if (groupsOk) add(parts.join(""));
  if (parts.length === 2) add(`${parts[0]}.${parts[1]}`);
  return out;
}
function indexNumbers(corpus) {
  const text = asciiDigits(corpus);
  const values = /* @__PURE__ */ new Set();
  const re = /\d+(?:[.,]\d+)*/g;
  let m;
  while (m = re.exec(text)) {
    for (const c of readings(m[0])) values.add(Math.abs(c.value));
    const u = unitOf(text.slice(m.index + m[0].length));
    if (u && !u.pct) for (const c of readings(m[0])) values.add(Math.abs(c.value * u.mul));
  }
  const dates = /* @__PURE__ */ new Set();
  const monthDays = /* @__PURE__ */ new Set();
  const dre = /(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})/g;
  while (m = dre.exec(text)) {
    const key = `${m[1]}-${m[2].padStart(2, "0")}-${m[3].padStart(2, "0")}`;
    dates.add(key);
    monthDays.add(`${Number(m[2])}-${Number(m[3])}`);
  }
  const times = /* @__PURE__ */ new Set();
  const tre = /(?<!\d)(\d{1,2}):(\d{2})(?!\d)/g;
  while (m = tre.exec(text)) times.add(`${Number(m[1])}:${m[2]}`);
  return { values: [...values], dates, monthDays, times };
}
function hasValue(idx2, v, tol, pct) {
  const a = Math.abs(v);
  const eps = tol + 1e-9 * Math.max(1, a);
  for (const x of idx2.values) {
    if (Math.abs(x - a) <= eps) return true;
    if (pct && x <= 1 && Math.abs(x * 100 - a) <= eps) return true;
  }
  return false;
}
function verifyNumbers(answer, corpus) {
  const idx2 = indexNumbers(corpus);
  const src = String(answer || "");
  const spans = [];
  const covered = (i, j) => spans.some((s2) => i < s2.end && j > s2.start);
  const skip = [];
  const skipped = (i) => skip.some(([a, b2]) => i >= a && i < b2);
  let m;
  const listRe = new RegExp(`^[ \\t>]*(${DIGIT}{1,2})[.)\u3001\uFF0E]\\s`, "gm");
  while (m = listRe.exec(src)) skip.push([m.index, m.index + m[0].length]);
  const citeRe = /\[?E\d{1,2}\]?/g;
  while (m = citeRe.exec(src)) skip.push([m.index, m.index + m[0].length]);
  const fullDate = new RegExp(`(${DIGIT}{4})[-/.\u5E74](${DIGIT}{1,2})[-/.\u6708](${DIGIT}{1,2})\u65E5?`, "g");
  while (m = fullDate.exec(src)) {
    if (skipped(m.index)) continue;
    const [y, mo, d] = [m[1], m[2], m[3]].map(asciiDigits);
    const ok = idx2.dates.has(`${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`);
    spans.push({ start: m.index, end: m.index + m[0].length, ok, raw: m[0] });
  }
  const monthDay = new RegExp(`(?<![${D}])(${DIGIT}{1,2})\u6708(${DIGIT}{1,2})[\u65E5\u53F7]`, "g");
  while (m = monthDay.exec(src)) {
    if (skipped(m.index) || covered(m.index, m.index + m[0].length)) continue;
    const ok = idx2.monthDays.has(`${Number(asciiDigits(m[1]))}-${Number(asciiDigits(m[2]))}`);
    spans.push({ start: m.index, end: m.index + m[0].length, ok, raw: m[0] });
  }
  const timeRe = new RegExp(`(?<![${D}:])(${DIGIT}{1,2}):(${DIGIT}{2})(?![${D}])`, "g");
  while (m = timeRe.exec(src)) {
    if (skipped(m.index) || covered(m.index, m.index + m[0].length)) continue;
    const ok = idx2.times.has(`${Number(asciiDigits(m[1]))}:${asciiDigits(m[2])}`);
    spans.push({ start: m.index, end: m.index + m[0].length, ok, raw: m[0] });
  }
  const numRe = new RegExp(`(?<![A-Za-z_.${D}])[-+]?${DIGIT}+(?:[.,\u066B\u066C]${DIGIT}+)*`, "g");
  while (m = numRe.exec(src)) {
    const start = m.index;
    let end = start + m[0].length;
    if (skipped(start) || covered(start, end)) continue;
    const unit = unitOf(src.slice(end));
    if (unit) end += unit.len;
    const cands = readings(m[0]);
    if (!cands.length) continue;
    const small = !unit && cands.every((c) => c.decimals === 0 && Math.abs(c.value) <= 10);
    if (small) continue;
    const mul = unit && !unit.pct ? unit.mul : 1;
    const ok = cands.some((c) => hasValue(idx2, c.value * mul, 0.5 * Math.pow(10, -c.decimals) * mul, !!unit?.pct));
    spans.push({ start, end, ok, raw: src.slice(start, end).trim() });
  }
  spans.sort((a, b2) => a.start - b2.start);
  let out = "";
  let at = 0;
  const unverified = [];
  for (const s2 of spans) {
    if (s2.ok) continue;
    out += src.slice(at, s2.end) + UNVERIFIED_MARK;
    at = s2.end;
    if (!unverified.includes(s2.raw)) unverified.push(s2.raw);
  }
  out += src.slice(at);
  return { text: out, checked: spans.length, unverified };
}
function splitReasoning(raw) {
  const s2 = String(raw || "");
  const open = /^\s*<(think|thinking|reasoning)>/i.exec(s2);
  if (!open) return { reasoning: "", answer: s2 };
  const tag = open[1];
  const close = new RegExp(`</${tag}>`, "i").exec(s2);
  if (!close) return { reasoning: s2.slice(open[0].length).trim(), answer: "" };
  return { reasoning: s2.slice(open[0].length, close.index).trim(), answer: s2.slice(close.index + close[0].length).replace(/^\s+/, "") };
}
var BYPASS = /(代理池|代理\s*IP|住宅代理|(?:更|切|轮)?换[个一]{0,2}\s*(?:代理|IP|出口|网络环境|设备指纹)|改指纹|伪装指纹|指纹浏览器|反检测|防关联|绕过|绕开|规避(?:风控|验证|检测|限制)|破解|模拟(?:点击|人手|真人|人工)|拟人|多开|养号|小号轮换|批量注册|cookie|proxy pool|rotat\w* (?:ip|prox)|change (?:your )?ip|new ip|fingerprint|bypass|circumvent|evade|anti-?detect|spoof|captcha solv|đổi ip|lách|tukar ip|pintas|تجاوز (?:التحقق|الحظر|القيود)|تغيير (?:عنوان )?ip|بروكسي)/i;
var NEGATION = /(不要|别|切勿|勿|不能|不可|不得|不会|禁止|避免|不建议|无需|don't|do not|never|avoid|must not|should not|không nên|đừng|jangan|usah|elak|لا ت|لا ي|تجنب)/i;
function stripBypass(text) {
  let removed = 0;
  const lines = String(text || "").split("\n").map((line) => {
    const parts = line.split(/(?<=[。！？!?；;]|\.\s)/);
    const kept = parts.filter((p) => {
      if (BYPASS.test(p) && !NEGATION.test(p)) {
        removed += 1;
        return false;
      }
      return true;
    });
    return kept.join("");
  });
  const out = lines.filter((l, i) => !(l.trim() === "" && String(text || "").split("\n")[i].trim() !== ""));
  return { text: out.join("\n"), removed };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/workflow.ts
var import_node_crypto8 = require("node:crypto");
var import_i18n36 = require("npm:@totalclaw/i18n");
var MAX_STEPS = 5;
var INTERVALS3 = [0, 1, 3, 6, 12, 24];
var MAX_KEYWORDS2 = 10;
var tidy = (s2) => String(s2 ?? "").replace(/\s+/g, " ").trim();
var cut = (s2, n) => Array.from(s2).slice(0, n).join("");
function keywordCapable(def) {
  return !!def && def.id !== "wxchannels" && def.monitor.keyword && !!def.urls.search;
}
function intervalAtLeast(v, min) {
  const n = Number(v);
  const base = INTERVALS3.includes(n) ? n : 0;
  if (base === 0) return 0;
  if (base >= min) return base;
  return INTERVALS3.find((x) => x >= min) ?? 24;
}
function inScope2(scope, p) {
  return scope === "all" || scope === p;
}
function draftHash(d) {
  return (0, import_node_crypto8.createHash)("sha256").update(JSON.stringify({ title: d.title, steps: d.steps })).digest("hex").slice(0, 32);
}
function validateDraft(raw, ctx) {
  const r = raw && typeof raw === "object" ? raw : {};
  const defs = new Map(ctx.platforms.map((p) => [p.id, p]));
  const unsupported = (Array.isArray(r.unsupported) ? r.unsupported : []).slice(0, 6).map((x) => clip(redactText(tidy(x)), 200)).filter(Boolean);
  const notes = (Array.isArray(r.notes) ? r.notes : []).slice(0, 5).map((x) => clip(redactText(tidy(x)), 200)).filter(Boolean);
  const rawSteps = Array.isArray(r.steps) ? r.steps : [];
  if (rawSteps.length > MAX_STEPS) unsupported.push((0, import_i18n36.t)("\u8349\u7A3F\u8D85\u8FC7 {p0} \u6B65\uFF0C\u591A\u51FA\u7684\u6B65\u9AA4\u6CA1\u6709\u6536", { p0: MAX_STEPS }));
  const steps = [];
  const seen = /* @__PURE__ */ new Set();
  const existing = new Set(ctx.existingMonitors.map((m) => `${m.platform}|${m.kind}|${m.query}`));
  const drop = (why) => {
    if (unsupported.length < 12) unsupported.push(why);
  };
  for (const s2 of rawSteps.slice(0, MAX_STEPS)) {
    if (!s2 || typeof s2 !== "object") continue;
    const why = clip(redactText(tidy(s2.why)), 120);
    if (s2.action === "monitor") {
      const pid = String(s2.platform || "");
      if (!isCreatorPlatformId(pid) || !defs.has(pid)) {
        drop((0, import_i18n36.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: clip(pid, 20) }));
        continue;
      }
      if (!inScope2(ctx.scope, pid)) {
        drop((0, import_i18n36.t)("{p0} \u4E0D\u5728\u5F53\u524D\u9009\u7684\u5E73\u53F0\u8303\u56F4\u5185\uFF0C\u6CA1\u6709\u6536", { p0: ctx.label(pid) }));
        continue;
      }
      const def = defs.get(pid);
      const kind = s2.kind === "profile" ? "profile" : "keyword";
      if (kind === "keyword") {
        const q = cut(tidy(s2.query), 60);
        if (!q || /^https?:/i.test(q)) {
          drop((0, import_i18n36.t)("{p0} \u7684\u5173\u952E\u8BCD\u76D1\u63A7\u7F3A\u5C11\u5173\u952E\u8BCD", { p0: ctx.label(pid) }));
          continue;
        }
        if (!keywordCapable(def)) {
          drop((0, import_i18n36.t)("{p0} \u6CA1\u6709\u7F51\u9875\u7248\u516C\u5F00\u641C\u7D22\uFF0C\u4E0D\u80FD\u505A\u5173\u952E\u8BCD\u76D1\u63A7", { p0: ctx.label(pid) }));
          continue;
        }
        pushStep({ action: "monitor", platform: pid, kind, query: q, intervalHours: intervalAtLeast(s2.intervalHours, ctx.minIntervalHours), ...why ? { why } : {} });
      } else {
        const url = tidy(s2.query).slice(0, 500);
        if (!def.monitor.profile) {
          drop((0, import_i18n36.t)("{p0} \u6682\u4E0D\u652F\u6301\u4E3B\u9875\u76D1\u63A7", { p0: ctx.label(pid) }));
          continue;
        }
        let ok = false;
        try {
          ok = new URL(url).protocol === "https:" && urlBelongsToPlatform(def, url);
        } catch {
          ok = false;
        }
        if (!ok) {
          drop((0, import_i18n36.t)("{p0} \u7684\u4E3B\u9875\u76D1\u63A7\u9700\u8981\u4F60\u63D0\u4F9B\u5B8C\u6574\u7684 {p0} \u4E3B\u9875\u94FE\u63A5\uFF08https\uFF09", { p0: ctx.label(pid) }));
          continue;
        }
        pushStep({ action: "monitor", platform: pid, kind, query: url.replace(/#.*$/, ""), intervalHours: intervalAtLeast(s2.intervalHours, ctx.minIntervalHours), ...why ? { why } : {} });
      }
    } else if (s2.action === "collect") {
      const asked = (Array.isArray(s2.platforms) ? s2.platforms : [s2.platform]).map((x) => String(x || "")).filter(Boolean);
      const platforms = [];
      let platformDropped = false;
      for (const pid of asked) {
        platformDropped = true;
        if (!isCreatorPlatformId(pid) || !defs.has(pid)) {
          drop((0, import_i18n36.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: clip(pid, 20) }));
          continue;
        }
        if (!inScope2(ctx.scope, pid)) {
          drop((0, import_i18n36.t)("{p0} \u4E0D\u5728\u5F53\u524D\u9009\u7684\u5E73\u53F0\u8303\u56F4\u5185\uFF0C\u6CA1\u6709\u6536", { p0: ctx.label(pid) }));
          continue;
        }
        if (!keywordCapable(defs.get(pid))) {
          drop((0, import_i18n36.t)("{p0} \u6CA1\u6709\u7F51\u9875\u7248\u516C\u5F00\u641C\u7D22\uFF0C\u4E0D\u80FD\u505A\u5173\u952E\u8BCD\u91C7\u96C6", { p0: ctx.label(pid) }));
          continue;
        }
        platformDropped = false;
        if (!platforms.includes(pid)) platforms.push(pid);
      }
      if (!platforms.length && platformDropped) continue;
      const keywords = [];
      for (const k of Array.isArray(s2.keywords) ? s2.keywords : [s2.keyword]) {
        const q = tidy(k);
        if (!q || q.length > 40 || /^https?:/i.test(q)) continue;
        if (!keywords.includes(q)) keywords.push(q);
      }
      if (keywords.length > MAX_KEYWORDS2) keywords.length = MAX_KEYWORDS2;
      if (!platforms.length || !keywords.length) {
        drop((0, import_i18n36.t)("\u6709\u4E00\u6B65\u5173\u952E\u8BCD\u91C7\u96C6\u7F3A\u5C11\u53EF\u7528\u7684\u5E73\u53F0\u6216\u5173\u952E\u8BCD\uFF0C\u6CA1\u6709\u6536"));
        continue;
      }
      const minLikes = Number(s2.minLikes);
      const screens = Number(s2.screens);
      pushStep({
        action: "collect",
        platforms,
        keywords,
        ...Number.isInteger(minLikes) && minLikes > 0 && minLikes <= 1e9 ? { minLikes } : {},
        ...Number.isInteger(screens) && screens >= 1 && screens <= 8 ? { screens } : {},
        ...why ? { why } : {}
      });
    } else {
      drop((0, import_i18n36.t)("\u53EA\u80FD\u8D77\u8349\u5173\u952E\u8BCD\u91C7\u96C6\u3001\u5173\u952E\u8BCD\u76D1\u63A7\u548C\u4E3B\u9875\u76D1\u63A7\uFF0C\u5176\u5B83\u6B65\u9AA4\u6CA1\u6709\u6536"));
    }
  }
  function pushStep(step) {
    const key = JSON.stringify({ ...step, why: void 0 });
    if (seen.has(key)) return;
    seen.add(key);
    if (step.action === "monitor" && existing.has(`${step.platform}|${step.kind}|${step.query}`)) {
      drop((0, import_i18n36.t)("\u5DF2\u7ECF\u6709\u4E00\u6837\u7684\u76D1\u63A7\u4E86\uFF1A{p0}", { p0: clip(step.query, 40) }));
      return;
    }
    steps.push(step);
  }
  const title = clip(redactText(tidy(r.title)), 60) || (0, import_i18n36.t)("\u91C7\u96C6\u4E0E\u76D1\u63A7\u65B9\u6848");
  const draft = { title, steps, notes, unsupported };
  return { ...draft, hash: draftHash(draft), stepStates: steps.map(() => ({ state: "pending" })) };
}
function stepAction(step) {
  if (step.action === "monitor") {
    return { action: "monitor.save", payload: { platform: step.platform, kind: step.kind, query: step.query, intervalHours: step.intervalHours ?? 0 } };
  }
  return {
    action: "collect.job.save",
    payload: {
      platforms: [...step.platforms || []],
      keywords: [...step.keywords || []],
      ...step.minLikes ? { minLikes: step.minLikes } : {},
      ...step.screens ? { screens: step.screens } : {}
    }
  };
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/runner.ts
var MAX_RUNNING = 2;
var RUN_TIMEOUT_MS = 18e4;
var MAX_QUESTION = 2e3;
var HISTORY_TURNS = 6;
var HISTORY_CHARS = 1e4;
var EMIT_GAP_MS = 200;
var MODES2 = ["chat", "diagnose", "workflow"];
function plainAnswer(t) {
  return String(t.answer || "").split(UNVERIFIED_MARK).join("");
}
var AssistantRunner = class {
  constructor(d) {
    this.d = d;
  }
  live = /* @__PURE__ */ new Map();
  running() {
    return [...this.live.entries()].map(([turnId, l]) => ({ turnId, conversationId: l.conversationId, partial: l.partial, stage: l.stage, startedAt: l.startedAt }));
  }
  runningIds() {
    return new Set(this.live.keys());
  }
  /** 单测用：等所有在跑的回复结束 */
  async idle() {
    await Promise.all([...this.live.values()].map((l) => l.done));
  }
  ask(input) {
    const question = String(input.question ?? "").replace(/\r\n/g, "\n").trim();
    if (!question) throw new CreatorHubError("EMPTY", (0, import_i18n37.t)("\u8BF7\u5148\u8F93\u5165\u95EE\u9898"));
    if (question.length > MAX_QUESTION) throw new CreatorHubError("TOO_LONG", (0, import_i18n37.t)("\u95EE\u9898\u592A\u957F\u4E86\uFF0C\u8BF7\u63A7\u5236\u5728 {p0} \u5B57\u4EE5\u5185", { p0: MAX_QUESTION }));
    const mode = MODES2.includes(String(input.mode)) ? input.mode : "chat";
    const scope = input.scope === "all" || input.scope === void 0 ? "all" : isCreatorPlatformId(input.scope) ? input.scope : (() => {
      throw new CreatorHubError("BAD_PLATFORM", (0, import_i18n37.t)("\u4E0D\u8BA4\u8BC6\u7684\u5E73\u53F0\uFF1A{p0}", { p0: String(input.scope) }));
    })();
    const taskId = mode === "diagnose" ? String(input.taskId ?? "").trim().slice(0, 80) : "";
    if (mode === "diagnose" && !taskId) throw new CreatorHubError("NO_TASK", (0, import_i18n37.t)("\u4EFB\u52A1\u8BCA\u65AD\u8981\u5148\u9009\u4E00\u4E2A\u4EFB\u52A1"));
    if (this.live.size >= MAX_RUNNING) throw new CreatorHubError("BUSY", (0, import_i18n37.t)("\u5DF2\u7ECF\u6709 {p0} \u4E2A\u56DE\u7B54\u5728\u751F\u6210\uFF0C\u8BF7\u7B49\u5B83\u4EEC\u5B8C\u6210\u6216\u5148\u505C\u6B62", { p0: MAX_RUNNING }));
    const now = this.d.now();
    const data = this.d.loadData();
    const pack = mode === "diagnose" ? buildTaskPack(data, { scope, now, mode, taskId }) : buildDataPack(data, { scope, now, mode });
    if (!pack) throw new CreatorHubError("NOT_FOUND", (0, import_i18n37.t)("\u4EFB\u52A1\u961F\u5217\u91CC\u6CA1\u6709\u627E\u5230\u8FD9\u4E2A\u4EFB\u52A1\uFF0C\u53EF\u80FD\u5DF2\u7ECF\u88AB\u6E05\u7406"));
    const evidenceText = packText(pack.items);
    const turnId = (0, import_node_crypto9.randomUUID)();
    let note = "";
    const res = this.d.store.mutate((f) => {
      const wantId = typeof input.conversationId === "string" ? input.conversationId : "";
      let conv = wantId ? f.conversations.find((c) => c.id === wantId) : void 0;
      if (conv && conv.scope !== scope) {
        note = (0, import_i18n37.t)("\u5E73\u53F0\u8303\u56F4\u53D8\u4E86\uFF0C\u5DF2\u53E6\u5F00\u4E00\u6761\u5BF9\u8BDD\uFF08\u4E4B\u524D\u7684\u95EE\u7B54\u4E0D\u5E26\u5230\u65B0\u8303\u56F4\uFF09");
        conv = void 0;
      }
      if (conv && conv.turns.some((t) => t.status === "running" && this.live.has(t.id))) {
        throw new CreatorHubError("BUSY", (0, import_i18n37.t)("\u8FD9\u6761\u5BF9\u8BDD\u8FD8\u6709\u56DE\u7B54\u5728\u751F\u6210\uFF0C\u8BF7\u7B49\u5B83\u5B8C\u6210\u6216\u5148\u505C\u6B62"));
      }
      const fresh = !conv;
      if (!conv) {
        conv = { id: (0, import_node_crypto9.randomUUID)(), title: clip(question.replace(/\s+/g, " "), 40), scope, createdAt: now, updatedAt: now, turns: [] };
        f.conversations.push(conv);
      }
      const history = this.history(conv);
      const turn = {
        id: turnId,
        at: now,
        question,
        mode,
        scope,
        ...taskId ? { taskId } : {},
        status: "running",
        answer: "",
        partial: "",
        evidence: pack.items,
        startedAt: now
      };
      conv.turns.push(turn);
      conv.updatedAt = now;
      return { conv, history, fresh };
    });
    const prompt = mode === "diagnose" ? diagnosePrompt(question, evidenceText, res.history) : mode === "workflow" ? workflowPrompt(question, scope, this.d.platforms(), this.d.minIntervalHours(), evidenceText, res.history) : chatPrompt(question, scope, evidenceText, res.history);
    const live = { conversationId: res.conv.id, partial: "", stage: (0, import_i18n37.t)("\u6A21\u578B\u6B63\u5728\u601D\u8003"), startedAt: now, stopped: false, lastEmit: 0, done: Promise.resolve() };
    this.live.set(turnId, live);
    live.done = this.run(turnId, live, { prompt, mode, scope, question, corpus: `${evidenceText}
${question}` });
    this.d.audit?.("ai.ask", `${mode} \xB7 ${scope}${taskId ? ` \xB7 task ${taskId}` : ""} \xB7 ${question.length}`);
    this.progress(turnId, live, true);
    return { conversationId: res.conv.id, turnId, newConversation: res.fresh, ...note ? { note } : {} };
  }
  /** 停止：立刻标「已停止」并保留已收到的部分 */
  stop(turnId) {
    const id = String(turnId || "");
    const l = this.live.get(id);
    if (!l) return { ok: false };
    l.stopped = true;
    this.live.delete(id);
    const { answer } = splitReasoning(l.partial);
    this.d.store.updateTurn(l.conversationId, id, {
      status: "stopped",
      partial: answer,
      finishedAt: this.d.now(),
      error: (0, import_i18n37.t)("\u4F60\u505C\u6B62\u4E86\u8FD9\u6B21\u56DE\u7B54\u3002\u5DF2\u6536\u5230\u7684\u90E8\u5206\u4FDD\u7559\uFF1B\u6A21\u578B\u90A3\u8FB9\u8FD9\u6B21\u8C03\u7528\u53EF\u80FD\u4ECD\u4F1A\u8DD1\u5B8C\uFF0C\u7ED3\u679C\u4E0D\u518D\u91C7\u7528")
    }, this.d.now());
    this.d.emit("ai.done", { turnId: id, conversationId: l.conversationId, status: "stopped" });
    return { ok: true };
  }
  history(conv) {
    const done = conv.turns.filter((t) => t.status === "done" && (t.answer || t.workflow)).slice(-HISTORY_TURNS);
    const out = [];
    let chars = 0;
    for (const t of done.reverse()) {
      const answer = clip(plainAnswer(t) || (t.workflow ? `${t.workflow.title}: ${t.workflow.steps.length} steps` : ""), 2e3);
      const q = clip(t.question, 1e3);
      if (chars + q.length + answer.length > HISTORY_CHARS) break;
      chars += q.length + answer.length;
      out.unshift({ question: q, answer });
    }
    return out;
  }
  progress(turnId, l, force = false) {
    const now = Date.now();
    if (!force && now - l.lastEmit < EMIT_GAP_MS) return;
    l.lastEmit = now;
    this.d.emit("ai.progress", { turnId, conversationId: l.conversationId, partial: l.partial, stage: l.stage });
  }
  async run(turnId, l, job) {
    let timer = null;
    try {
      const timeout = new Promise((_, rej) => {
        timer = setTimeout(() => rej(new CreatorHubError("TIMEOUT", (0, import_i18n37.t)("\u8D85\u8FC7 {p0} \u79D2\u6CA1\u6709\u5B8C\u6210\uFF0C\u5DF2\u653E\u5F03\u8FD9\u6B21\u56DE\u7B54", { p0: RUN_TIMEOUT_MS / 1e3 }))), RUN_TIMEOUT_MS);
      });
      const call = this.d.llm(job.prompt, {
        timeoutMs: RUN_TIMEOUT_MS,
        onDelta: (soFar) => {
          if (l.stopped) return;
          l.partial = soFar;
          const sp = splitReasoning(soFar);
          l.stage = sp.answer ? (0, import_i18n37.t)("\u6A21\u578B\u6B63\u5728\u56DE\u7B54") : (0, import_i18n37.t)("\u6A21\u578B\u6B63\u5728\u601D\u8003");
          this.progress(turnId, l);
        }
      });
      const r = await Promise.race([call, timeout]);
      if (l.stopped) return;
      l.stage = (0, import_i18n37.t)("\u6B63\u5728\u6838\u5BF9\u6570\u5B57");
      this.progress(turnId, l, true);
      const { reasoning, answer: rawAnswer } = splitReasoning(String(r.text || ""));
      let body = rawAnswer.trim();
      let workflow;
      if (job.mode === "workflow") {
        let json;
        try {
          json = parseJsonLoose(body);
        } catch {
          throw new CreatorHubError("LLM_FORMAT", (0, import_i18n37.t)("\u6A21\u578B\u6CA1\u6709\u6309\u8981\u6C42\u8FD4\u56DE\u65B9\u6848\u8349\u7A3F\uFF0C\u8BF7\u6362\u4E2A\u8BF4\u6CD5\u518D\u8BD5"));
        }
        workflow = validateDraft(json, {
          scope: job.scope,
          platforms: this.d.platforms(),
          minIntervalHours: this.d.minIntervalHours(),
          existingMonitors: this.d.loadData().monitors.map((m) => ({ platform: m.platform, kind: m.kind, query: m.query })),
          label: this.d.label
        });
        body = String(json?.reply || "").trim() || (workflow.steps.length ? (0, import_i18n37.t)("\u8D77\u8349\u4E86 {p0} \u6B65\uFF0C\u8BF7\u9010\u6B65\u6838\u5BF9\u540E\u786E\u8BA4\u521B\u5EFA", { p0: workflow.steps.length }) : (0, import_i18n37.t)("\u8FD9\u6B21\u6CA1\u6709\u80FD\u521B\u5EFA\u7684\u6B65\u9AA4\uFF0C\u539F\u56E0\u89C1\u4E0B\u65B9"));
      }
      const safe = stripBypass(body);
      const checked = verifyNumbers(safe.text, job.corpus);
      const usage = {
        inputTokens: null,
        outputTokens: null,
        totalTokens: null,
        cost: null,
        source: "none",
        promptChars: job.prompt.length,
        answerChars: String(r.text || "").length
      };
      if (!this.live.has(turnId)) return;
      this.live.delete(turnId);
      const fin = this.d.now();
      this.d.store.updateTurn(l.conversationId, turnId, {
        status: "done",
        answer: checked.text,
        partial: "",
        ...reasoning ? { reasoning: clip(reasoning, 16e3) } : {},
        ...r.model ? { model: String(r.model).slice(0, 120) } : {},
        usage,
        check: { numbers: checked.checked, unverified: checked.unverified.slice(0, 30), removed: safe.removed },
        ...workflow ? { workflow } : {},
        finishedAt: fin
      }, fin);
      this.d.emit("ai.done", { turnId, conversationId: l.conversationId, status: "done" });
    } catch (e) {
      if (l.stopped || !this.live.has(turnId)) return;
      this.live.delete(turnId);
      const msg = e instanceof CreatorHubError ? e.message : (0, import_i18n37.t)("\u8C03\u7528\u6A21\u578B\u5931\u8D25\uFF1A{p0}", { p0: e?.message || String(e) });
      const fin = this.d.now();
      this.d.store.updateTurn(l.conversationId, turnId, { status: "failed", partial: splitReasoning(l.partial).answer, error: clip(msg, 500), finishedAt: fin }, fin);
      this.d.emit("ai.done", { turnId, conversationId: l.conversationId, status: "failed" });
    } finally {
      if (timer) clearTimeout(timer);
    }
  }
};

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/store.ts
var ASSISTANT_FILE = "creator-hub/assistant.json";
var MAX_CONVERSATIONS2 = 40;
var MAX_TURNS = 30;
var EVIDENCE_KEEP_TURNS = 40;
var AssistantStore = class {
  constructor(io) {
    this.io = io;
  }
  cachedCount = null;
  /** 对话条数（boot 摘要用：只在第一次读文件，之后跟着写入更新） */
  count() {
    if (this.cachedCount === null) this.cachedCount = this.load().conversations.length;
    return this.cachedCount;
  }
  load() {
    let raw = {};
    try {
      raw = this.io.read(ASSISTANT_FILE, {});
    } catch {
      raw = {};
    }
    const convs = (Array.isArray(raw?.conversations) ? raw.conversations : []).filter((c) => c && typeof c.id === "string" && Array.isArray(c.turns));
    const mcp = raw?.mcp && typeof raw.mcp === "object" ? { enabled: !!raw.mcp.enabled, ...raw.mcp.lastTest ? { lastTest: raw.mcp.lastTest } : {} } : { enabled: false };
    return { version: 1, conversations: convs, mcp };
  }
  save(f) {
    f.conversations.sort((a, b2) => b2.updatedAt - a.updatedAt);
    f.conversations = f.conversations.slice(0, MAX_CONVERSATIONS2);
    for (const c of f.conversations) if (c.turns.length > MAX_TURNS) c.turns = c.turns.slice(-MAX_TURNS);
    const all = f.conversations.flatMap((c) => c.turns).sort((a, b2) => b2.at - a.at);
    for (const t of all.slice(EVIDENCE_KEEP_TURNS)) {
      if (t.evidence.length) {
        t.evidence = [];
        t.evidenceTrimmed = true;
      }
    }
    this.io.write(ASSISTANT_FILE, f);
    this.cachedCount = f.conversations.length;
  }
  /** 改一下再存（读-改-写在同一个同步调用里完成） */
  mutate(fn) {
    const f = this.load();
    const r = fn(f);
    this.save(f);
    return r;
  }
  get(id) {
    return this.load().conversations.find((c) => c.id === id);
  }
  summaries(runningIds) {
    return this.load().conversations.sort((a, b2) => b2.updatedAt - a.updatedAt).map((c) => ({
      id: c.id,
      title: c.title,
      scope: c.scope,
      createdAt: c.createdAt,
      updatedAt: c.updatedAt,
      turns: c.turns.length,
      lastQuestion: c.turns.length ? c.turns[c.turns.length - 1].question.slice(0, 120) : "",
      running: c.turns.some((t) => t.status === "running" && runningIds.has(t.id))
    }));
  }
  updateTurn(convId, turnId, patch, now) {
    return this.mutate((f) => {
      const c = f.conversations.find((x) => x.id === convId);
      const t = c?.turns.find((x) => x.id === turnId);
      if (!c || !t) return void 0;
      Object.assign(t, patch);
      c.updatedAt = now;
      return t;
    });
  }
  /** 重启后：还在「生成中」的标成中断（已收到的部分正文保留） */
  recoverInterrupted(now) {
    let n = 0;
    const f = this.load();
    for (const c of f.conversations) {
      for (const t of c.turns) {
        if (t.status === "running") {
          t.status = "interrupted";
          t.finishedAt = now;
          n += 1;
        }
      }
    }
    if (n) this.save(f);
    return n;
  }
};

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/assistant/index.ts
var STEP_STATES = ["done", "failed", "skipped", "pending"];
function register7(core, h, env) {
  const store = new AssistantStore({ read: (rel, fb) => core.io.read(rel, fb), write: (rel, v) => core.io.write(rel, v) });
  store.recoverInterrupted(core.now());
  let llm;
  try {
    const wl = (0, import_workbenchLlm2.createWorkbenchLlm)(env.deps, { logTag: "creator-hub-ai", moduleModel: () => "" });
    llm = async (prompt, o) => {
      let acc = "";
      const r = await wl.llm("assistant", prompt, o.timeoutMs, {
        onActivity: (a) => {
          if (a.kind === "text" && a.delta) {
            acc += a.delta;
            o.onDelta(acc);
          }
        }
      });
      return { text: r.text, model: r.model };
    };
  } catch {
    llm = async (prompt, o) => ({ text: await core.llmText("assistant", prompt, o.timeoutMs) });
  }
  const runner = new AssistantRunner({
    store,
    loadData: () => loadHubData((rel, fb) => core.io.read(rel, fb)),
    platforms: () => core.platforms(),
    llm,
    emit: (event, payload) => env.emit(event, payload),
    now: () => core.now(),
    minIntervalHours: () => SCENARIOS[scenarioOf(core.settings().scenario)].minIntervalHours,
    label: (id) => platformLabel(id),
    audit: (kind, detail) => core.audit(kind, detail)
  });
  const mcp = new McpManager({
    scriptPath: env.dataPath(MCP_SCRIPT_REL),
    dataDir: env.dataPath("creator-hub"),
    execPath: process.execPath,
    store,
    now: () => core.now()
  });
  try {
    mcp.sync();
  } catch {
  }
  env.bootPart("assistant", () => ({ conversations: store.count() }));
  const idOf3 = (v, what) => {
    const s2 = typeof v === "string" ? v.trim() : "";
    if (!s2 || s2.length > 80) throw new CreatorHubError("BAD_ID", (0, import_i18n38.t)("\u7F3A\u5C11{p0}", { p0: what }));
    return s2;
  };
  const withLive = (c) => {
    const live = new Map(runner.running().map((r) => [r.turnId, r]));
    return { ...c, turns: c.turns.map((t) => live.has(t.id) ? { ...t, partial: live.get(t.id).partial } : t) };
  };
  h("ai.state", () => ({ conversations: store.summaries(runner.runningIds()), running: runner.running(), mcp: mcp.status() }));
  h("ai.conversation", (p) => {
    const c = store.get(idOf3(p.id, (0, import_i18n38.t)("\u5BF9\u8BDD\u7F16\u53F7")));
    if (!c) throw new CreatorHubError("NOT_FOUND", (0, import_i18n38.t)("\u8FD9\u6761\u5BF9\u8BDD\u5DF2\u7ECF\u4E0D\u5728\u4E86"));
    return withLive(c);
  });
  h("ai.ask", (p) => runner.ask({ conversationId: p.conversationId, question: p.question, mode: p.mode, scope: p.scope, taskId: p.taskId }));
  h("ai.stop", (p) => runner.stop(p.turnId));
  h("ai.conversation.remove", (p) => {
    const id = idOf3(p.id, (0, import_i18n38.t)("\u5BF9\u8BDD\u7F16\u53F7"));
    const running = runner.runningIds();
    store.mutate((f) => {
      const c = f.conversations.find((x) => x.id === id);
      if (c?.turns.some((t) => running.has(t.id))) throw new CreatorHubError("BUSY", (0, import_i18n38.t)("\u8FD9\u6761\u5BF9\u8BDD\u8FD8\u6709\u56DE\u7B54\u5728\u751F\u6210\uFF0C\u5148\u505C\u6B62\u518D\u5220\u9664"));
      f.conversations = f.conversations.filter((x) => x.id !== id);
    });
    return { ok: true };
  });
  h("ai.history.clear", () => {
    const running = runner.runningIds();
    const removed = store.mutate((f) => {
      const before = f.conversations.length;
      f.conversations = f.conversations.filter((c) => c.turns.some((t) => running.has(t.id)));
      return before - f.conversations.length;
    });
    core.audit("ai.history.clear", String(removed));
    return { count: removed };
  });
  h("ai.workflow.step", (p) => {
    const c = store.get(idOf3(p.conversationId, (0, import_i18n38.t)("\u5BF9\u8BDD\u7F16\u53F7")));
    const t = c?.turns.find((x) => x.id === p.turnId);
    const wf = t?.workflow;
    const i = Number(p.index);
    if (!wf || !Number.isInteger(i) || i < 0 || i >= wf.steps.length) throw new CreatorHubError("NOT_FOUND", (0, import_i18n38.t)("\u627E\u4E0D\u5230\u8FD9\u4E00\u6B65\u8349\u7A3F"));
    if (p.hash !== wf.hash) throw new CreatorHubError("CHANGED", (0, import_i18n38.t)("\u8349\u7A3F\u5185\u5BB9\u548C\u4F60\u770B\u5230\u7684\u4E0D\u4E00\u81F4\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u786E\u8BA4"));
    if (wf.stepStates[i]?.state === "done") throw new CreatorHubError("DONE", (0, import_i18n38.t)("\u8FD9\u4E00\u6B65\u5DF2\u7ECF\u521B\u5EFA\u8FC7\u4E86"));
    return stepAction(wf.steps[i]);
  });
  h("ai.workflow.mark", (p) => {
    const convId = idOf3(p.conversationId, (0, import_i18n38.t)("\u5BF9\u8BDD\u7F16\u53F7"));
    const state = STEP_STATES.includes(String(p.state)) ? p.state : null;
    if (!state) throw new CreatorHubError("BAD_STATE", (0, import_i18n38.t)("\u6B65\u9AA4\u72B6\u6001\u4E0D\u5BF9"));
    const i = Number(p.index);
    const out = store.mutate((f) => {
      const c = f.conversations.find((x) => x.id === convId);
      const t = c?.turns.find((x) => x.id === p.turnId);
      const wf = t?.workflow;
      if (!c || !wf || !Number.isInteger(i) || i < 0 || i >= wf.steps.length) throw new CreatorHubError("NOT_FOUND", (0, import_i18n38.t)("\u627E\u4E0D\u5230\u8FD9\u4E00\u6B65\u8349\u7A3F"));
      wf.stepStates[i] = {
        state,
        at: core.now(),
        ...typeof p.resultId === "string" && p.resultId ? { resultId: p.resultId.slice(0, 80) } : {},
        ...typeof p.error === "string" && p.error ? { error: p.error.slice(0, 300) } : {}
      };
      c.updatedAt = core.now();
      return wf;
    });
    if (state === "done") core.audit("ai.workflow.apply", `${String(p.turnId).slice(0, 40)} #${i + 1}`);
    return out;
  });
  h("ai.mcp.status", () => mcp.status());
  h("ai.mcp.enable", () => {
    const s2 = mcp.enable();
    core.audit("ai.mcp.enable", s2.scriptPath);
    return s2;
  });
  h("ai.mcp.disable", () => {
    const s2 = mcp.disable();
    core.audit("ai.mcp.disable", "");
    return s2;
  });
  h("ai.mcp.test", async () => ({ result: await mcp.test(), status: mcp.status() }));
  h("ai.mcp.reveal", () => {
    const s2 = mcp.status();
    if (!s2.enabled) throw new CreatorHubError("NOT_ENABLED", (0, import_i18n38.t)("\u8FD8\u6CA1\u6709\u542F\u7528\u672C\u673A MCP"));
    env.reveal(s2.scriptPath);
    return { ok: true };
  });
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/webhooks/index.ts
var import_node_crypto11 = require("node:crypto");
var import_i18n39 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/webhooks/outbox.ts
var import_node_crypto10 = require("node:crypto");
var WEBHOOK_EVENTS = [...NOTIFY_EVENTS, "test"];
var MAX_SUBS = 20;
var MAX_DELIVERIES = 500;
var RETRY_MIN = [1, 5, 15];
function sign(secret, timestamp, body) {
  return (0, import_node_crypto10.createHmac)("sha256", secret).update(`${timestamp}.${body}`).digest("hex");
}
function validateWebhookUrl(raw, allowLoopback = false) {
  let u;
  try {
    u = new URL(String(raw || "").trim());
  } catch {
    return "BAD_URL";
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return "BAD_SCHEME";
  if (u.username || u.password) return "HAS_CREDENTIALS";
  const host = u.hostname.toLowerCase();
  if (!allowLoopback && (host === "localhost" || host === "127.0.0.1" || host === "[::1]" || host === "::1")) return "LOOPBACK";
  return "";
}
function normalizeEvents(raw) {
  const list = Array.isArray(raw) ? raw : [];
  return WEBHOOK_EVENTS.filter((e) => list.includes(e));
}
function buildBody(e, deliveryId, appVersion) {
  return JSON.stringify({ id: deliveryId, event: e.event, title: e.title, body: e.body, at: new Date(e.at).toISOString(), source: "totalclaw-creator-hub", version: appVersion });
}
function headersFor(d, secret, now) {
  const h = {
    "Content-Type": "application/json; charset=utf-8",
    "User-Agent": "TotalClaw-CreatorHub-Webhook/1",
    "X-TotalClaw-Event": d.event,
    "X-TotalClaw-Delivery": d.id,
    "X-TotalClaw-Timestamp": String(now)
  };
  if (secret) h["X-TotalClaw-Signature"] = `sha256=${sign(secret, now, d.body)}`;
  return h;
}
function enqueue(file, e, appVersion, onlySub) {
  const out = [];
  for (const s2 of file.subs) {
    if (onlySub ? s2.id !== onlySub : !s2.enabled || !s2.events.includes(e.event)) continue;
    const id = (0, import_node_crypto10.randomUUID)();
    const d = { id, subId: s2.id, event: e.event, body: buildBody(e, id, appVersion), state: "pending", attempts: 0, createdAt: e.at, nextAt: e.at };
    file.deliveries.push(d);
    out.push(d);
  }
  trim(file);
  return out;
}
function applyResult(d, r, now, manual = false) {
  d.attempts += 1;
  if (r.status !== void 0) d.status = r.status;
  if (r.ok) {
    d.state = "sent";
    d.sentAt = now;
    delete d.lastError;
    delete d.nextAt;
    return d;
  }
  d.lastError = String(r.error || (r.status ? `HTTP ${r.status}` : "error")).slice(0, 300);
  const autoTries = manual ? Infinity : d.attempts;
  if (autoTries <= RETRY_MIN.length) {
    d.state = "pending";
    d.nextAt = now + RETRY_MIN[autoTries - 1] * 6e4;
  } else {
    d.state = "failed";
    delete d.nextAt;
  }
  return d;
}
function dueDeliveries(file, now) {
  return file.deliveries.filter((d) => d.state === "pending" && (d.nextAt ?? 0) <= now);
}
function trim(file) {
  if (file.deliveries.length <= MAX_DELIVERIES) return;
  const pending = file.deliveries.filter((d) => d.state === "pending");
  const rest = file.deliveries.filter((d) => d.state !== "pending").sort((a, b2) => a.createdAt - b2.createdAt);
  file.deliveries = [...rest.slice(-Math.max(0, MAX_DELIVERIES - pending.length)), ...pending].sort((a, b2) => a.createdAt - b2.createdAt);
}
function maskSecret(v) {
  return v ? "\u2022\u2022\u2022\u2022\u2022\u2022" : "";
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/webhooks/index.ts
var FILE = "creator-hub/webhooks.json";
var SEND_TIMEOUT_MS = 1e4;
function createWebhooks(core, opts = {}) {
  const doFetch = opts.fetch || ((url, init) => globalThis.fetch(url, init));
  const load = () => {
    const f = core.io.read(FILE, {});
    return { subs: Array.isArray(f.subs) ? f.subs : [], deliveries: Array.isArray(f.deliveries) ? f.deliveries : [] };
  };
  const save = (f) => core.io.write(FILE, f);
  const seal = (v) => core.sealText ? core.sealText(v) : v;
  const open = (v) => v ? core.openText ? core.openText(v) : v : "";
  function masked(s2) {
    return { ...s2, url: maskUrl(open(s2.url)), secret: maskSecret(s2.secret) };
  }
  function list() {
    const f = load();
    return { subs: f.subs.map(masked), deliveries: [...f.deliveries].reverse().slice(0, 200) };
  }
  function saveSub(input) {
    const f = load();
    const prev = input.id ? f.subs.find((s2) => s2.id === input.id) : void 0;
    if (!prev && f.subs.length >= MAX_SUBS) throw new CreatorHubError("TOO_MANY", (0, import_i18n39.t)("\u6700\u591A {n} \u4E2A Webhook \u8BA2\u9605", { n: MAX_SUBS }));
    const urlIn = String(input.url || "").trim();
    const keepUrl = !!prev && (!urlIn || urlIn === maskUrl(open(prev.url)));
    const url = keepUrl ? open(prev.url) : urlIn;
    if (validateWebhookUrl(url, !!opts.allowLoopback)) {
      throw new CreatorHubError("BAD_URL", (0, import_i18n39.t)("\u5730\u5740\u4E0D\u5BF9\uFF1A\u53EA\u6536 http / https\uFF0C\u4E0D\u80FD\u5E26\u8D26\u53F7\u5BC6\u7801\uFF0C\u4E5F\u4E0D\u80FD\u662F\u672C\u673A\u56DE\u73AF\u5730\u5740"));
    }
    const secretIn = String(input.secret ?? "");
    const secret = prev && secretIn === maskSecret(prev.secret) ? prev.secret : secretIn ? seal(secretIn) : void 0;
    const events = normalizeEvents(input.events);
    if (!events.length) throw new CreatorHubError("NO_EVENTS", (0, import_i18n39.t)("\u81F3\u5C11\u52FE\u4E00\u4E2A\u4E8B\u4EF6"));
    const sub = {
      id: prev?.id || (0, import_node_crypto11.randomUUID)(),
      name: tidyText(String(input.name || "")).slice(0, 40) || "Webhook",
      url: seal(url),
      ...secret ? { secret } : {},
      events,
      enabled: input.enabled !== false,
      createdAt: prev?.createdAt || core.now()
    };
    f.subs = prev ? f.subs.map((s2) => s2.id === sub.id ? sub : s2) : [...f.subs, sub];
    save(f);
    core.audit("webhook.save", `${sub.name} \xB7 ${events.join(",")}`);
    return masked(sub);
  }
  function removeSub(id) {
    const f = load();
    f.subs = f.subs.filter((s2) => s2.id !== String(id));
    f.deliveries = f.deliveries.filter((d) => d.subId !== String(id) || d.state !== "pending");
    save(f);
    core.audit("webhook.remove", String(id));
  }
  async function sendOne(d, manual) {
    const sub = load().subs.find((s2) => s2.id === d.subId);
    const now = core.now();
    let result;
    if (!sub) {
      result = { ok: false, error: (0, import_i18n39.t)("\u8BA2\u9605\u5DF2\u5220\u9664") };
    } else {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), SEND_TIMEOUT_MS);
      try {
        const res = await doFetch(open(sub.url), { method: "POST", headers: headersFor(d, open(sub.secret), now), body: d.body, signal: ctrl.signal });
        result = res.ok ? { ok: true, status: res.status } : { ok: false, status: res.status };
      } catch (e) {
        result = { ok: false, error: e?.name === "AbortError" ? (0, import_i18n39.t)("10 \u79D2\u6CA1\u6709\u54CD\u5E94") : String(e?.message || e) };
      } finally {
        clearTimeout(timer);
      }
    }
    const latest = load();
    const cur = latest.deliveries.find((x) => x.id === d.id);
    if (!cur) return d;
    applyResult(cur, result, core.now(), manual);
    save(latest);
    return cur;
  }
  let sending = false;
  async function dispatch(all = false) {
    if (sending) return { sent: 0, failed: 0 };
    sending = true;
    let sent = 0;
    let failed = 0;
    try {
      const f = load();
      const due = all ? f.deliveries.filter((d) => d.state === "pending") : dueDeliveries(f, core.now());
      for (const d of due.slice(0, 50)) {
        const r = await sendOne(d, false);
        if (r.state === "sent") sent += 1;
        else failed += 1;
      }
    } finally {
      sending = false;
    }
    return { sent, failed };
  }
  async function resend(id) {
    const d = load().deliveries.find((x) => x.id === String(id));
    if (!d) throw new CreatorHubError("NOT_FOUND", (0, import_i18n39.t)("\u627E\u4E0D\u5230\u8FD9\u6761\u6295\u9012"));
    return sendOne(d, true);
  }
  async function test(subId) {
    const f = load();
    const sub = f.subs.find((s2) => s2.id === String(subId));
    if (!sub) throw new CreatorHubError("NOT_FOUND", (0, import_i18n39.t)("\u627E\u4E0D\u5230\u8FD9\u4E2A\u8BA2\u9605"));
    const [d] = enqueue(f, { event: "test", title: (0, import_i18n39.t)("\u6D4B\u8BD5\u6D88\u606F"), body: (0, import_i18n39.t)("\u8FD9\u662F\u4E00\u6761\u6765\u81EA\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0\u7684\u6D4B\u8BD5\u6D88\u606F"), at: core.now() }, opts.appVersion || "", sub.id);
    save(f);
    return sendOne(d, true);
  }
  function clear(state) {
    const f = load();
    const before = f.deliveries.length;
    const st = String(state || "") || "sent";
    f.deliveries = f.deliveries.filter((d) => d.state !== st);
    trim(f);
    save(f);
    return before - f.deliveries.length;
  }
  function onEvent(e) {
    const f = load();
    if (!enqueue(f, e, opts.appVersion || "").length) return;
    save(f);
    void dispatch();
  }
  function summary() {
    const f = load();
    return { subscriptions: f.subs.length, pending: f.deliveries.filter((d) => d.state === "pending").length, failed: f.deliveries.filter((d) => d.state === "failed").length };
  }
  return { list, saveSub, removeSub, dispatch, resend, test, clear, onEvent, summary };
}
function maskUrl(raw) {
  try {
    const u = new URL(raw);
    const path = u.pathname.length > 8 ? `${u.pathname.slice(0, 6)}\u2026` : u.pathname;
    return `${u.protocol}//${u.host}${path}${u.search ? "?\u2026" : ""}`;
  } catch {
    return raw ? "\u2026" : "";
  }
}
function register8(core, h, env) {
  const appVersion = String(env.appVersion || "");
  const svc = createWebhooks(core, { allowLoopback: env.isE2E, appVersion });
  core.onEvent?.((e) => svc.onEvent(e));
  h("wh.list", () => svc.list());
  h("wh.save", (p) => svc.saveSub(p || {}));
  h("wh.remove", (p) => {
    svc.removeSub(p?.id);
    return { ok: true };
  });
  h("wh.test", (p) => svc.test(p?.id));
  h("wh.resend", (p) => svc.resend(p?.id));
  h("wh.dispatch", () => svc.dispatch(true));
  h("wh.clear", (p) => ({ removed: svc.clear(p?.state) }));
  env.bootPart("webhooks", () => svc.summary());
  const timer = setInterval(() => {
    void svc.dispatch();
  }, 6e4);
  timer.unref?.();
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/accounts2/index.ts
function register9(_core, _h, _env) {
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/insights/index.ts
var import_i18n40 = require("npm:@totalclaw/i18n");

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/shared/creatorHub/insights.ts
var INSIGHT_PAGES = [
  { id: "bilibili.video", platform: "bilibili", key: "video", kind: "metrics", title: "\u5355\u7A3F\u8BCA\u65AD\u4E0E\u64AD\u653E\u6765\u6E90", hint: "\u5728\u6253\u5F00\u7684\u7A3F\u4EF6\u7BA1\u7406\u91CC\u70B9\u67D0\u4E2A\u7A3F\u4EF6\u7684\u300C\u6570\u636E\u300D\uFF0C\u7B49\u9875\u9762\u663E\u793A\u51FA\u64AD\u653E\u6765\u6E90\u7B49\u6570\u5B57\u540E\uFF0C\u56DE\u6765\u70B9\u300C\u8BFB\u5F53\u524D\u9875\u9762\u300D\u3002\u53EF\u89C1\u6027\u8BF7\u5728\u7A3F\u4EF6\u7BA1\u7406\u91CC\u7531\u4F60\u4FEE\u6539\u3002" },
  { id: "xiaohongshu.notes", platform: "xiaohongshu", key: "notes", kind: "list", title: "\u5DF2\u53D1\u5E03\u7B14\u8BB0", hint: "\u8BFB\u521B\u4F5C\u4E2D\u5FC3\u7B14\u8BB0\u7BA1\u7406\u9875\u4E0A\u7684\u7B14\u8BB0\u5217\u8868\uFF08\u6807\u9898\u3001\u72B6\u6001\u3001\u6570\u636E\uFF09\uFF1B\u8BC4\u8BBA\u9884\u89C8\u6765\u81EA\u300C\u8BC4\u8BBA\u76D1\u63A7\u300D\u8BFB\u5230\u7684\u8BC4\u8BBA\u3002" },
  { id: "rednote.notes", platform: "rednote", key: "notes", kind: "list", useProfile: true, title: "\u5DF2\u53D1\u5E03\u7B14\u8BB0", hint: "\u8BFB\u4F60\u5728\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u91CC\u586B\u5199\u7684\u672C\u4EBA\u4E3B\u9875\u4E0A\u7684\u7B14\u8BB0\u3002\u5355\u7BC7\u7B14\u8BB0\u7684\u516C\u5F00 / \u4EC5\u81EA\u5DF1\u53EF\u89C1\u3001\u5220\u9664\uFF0C\u8BF7\u5728\u7B14\u8BB0\u9875\u53F3\u4E0A\u89D2\u300C\u2026\u300D\u91CC\u7531\u4F60\u64CD\u4F5C\u3002" },
  { id: "facebook.pages", platform: "facebook", key: "pages", kind: "list", title: "\u6211\u7BA1\u7406\u7684\u516C\u5171\u4E3B\u9875", hint: "\u8BFB\u300C\u4F60\u7684\u516C\u5171\u4E3B\u9875\u300D\u5217\u8868\uFF08\u540D\u79F0\u3001\u7C7B\u522B\u3001\u7C89\u4E1D\u7B49\u53EF\u89C1\u5185\u5BB9\uFF09\u3002" },
  { id: "facebook.groups", platform: "facebook", key: "groups", kind: "list", title: "\u6211\u52A0\u5165\u7684\u7FA4\u7EC4", hint: "\u8BFB\u300C\u4F60\u7684\u7FA4\u7EC4\u300D\u5217\u8868\uFF08\u540D\u79F0\u3001\u6210\u5458\u6570\u3001\u6700\u8FD1\u52A8\u6001\u7B49\u53EF\u89C1\u5185\u5BB9\uFF09\u3002" },
  { id: "youtube.analytics", platform: "youtube", key: "analytics", kind: "metrics", title: "\u9891\u9053\u6570\u636E\u5206\u6790", hint: "\u5728\u5916\u90E8 Chrome \u7684 YouTube Studio \u91CC\u70B9\u5DE6\u4FA7\u300C\u6570\u636E\u5206\u6790\u300D\uFF0C\u7B49\u56FE\u8868\u4E0A\u65B9\u7684\u6570\u5B57\u663E\u793A\u51FA\u6765\u540E\uFF0C\u56DE\u6765\u70B9\u300C\u8BFB\u5F53\u524D\u9875\u9762\u300D\u3002\u6BCF\u8BFB\u4E00\u6B21\u8BB0\u4E00\u6761\uFF0C\u8FDE\u8D77\u6765\u5C31\u662F\u4E92\u52A8\u8D8B\u52BF\u3002" }
];
function insightDef(id) {
  return INSIGHT_PAGES.find((d) => d.id === id);
}
function insightUrl(def, platform, profileUrl) {
  if (def.useProfile) return String(profileUrl || "");
  return platform.urls.insights?.[def.key] || "";
}
function insightPageAllowed(def, entryUrl, pageUrl2) {
  try {
    const page = new URL(String(pageUrl2 || ""));
    if (!entryUrl) return false;
    const entry = new URL(entryUrl);
    if (def.useProfile) {
      const norm = (u) => `${u.origin}${u.pathname.replace(/\/+$/, "")}`.toLowerCase();
      return norm(page).startsWith(norm(entry));
    }
    if (page.origin !== entry.origin) return false;
    if (def.platform === "facebook") {
      const seg = entry.pathname.split("/").filter(Boolean)[0] || "";
      return page.pathname.split("/").filter(Boolean)[0] === seg;
    }
    return true;
  } catch {
    return false;
  }
}
var MAX_INSIGHT_READS = 30;
var MAX_INSIGHT_ITEMS = 100;
var MAX_INSIGHT_METRICS = 40;

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/insights/extract.ts
function insightPrompt(platformName, def, page) {
  const links = (page.links || []).slice(0, PROMPT_LINK_LIMIT).map(([t, h]) => `- ${t} \u2192 ${h}`).join("\n");
  const body = String(page.text || "").slice(0, PROMPT_TEXT_LIMIT);
  const want = def.kind === "metrics" ? `\u628A\u9875\u9762\u4E0A\u770B\u5F97\u5230\u7684\u6570\u636E\u6307\u6807\u6574\u7406\u6210 {"metrics":[{"label":"\u6307\u6807\u540D\uFF08\u7167\u6284\u9875\u9762\u4E0A\u7684\u5199\u6CD5\uFF09","value":"\u6570\u503C\uFF08\u7167\u6284\u9875\u9762\u539F\u6587\uFF0C\u5982 1.2\u4E07 / 35.4% / 3:21\uFF09"}]}\u3002
\u53EA\u6536\u9875\u9762\u4E0A\u771F\u5B9E\u5199\u7740\u7684\u6307\u6807\uFF0C\u4F8B\u5982\u64AD\u653E\u91CF\u3001\u64AD\u653E\u6765\u6E90\uFF08\u63A8\u8350 / \u641C\u7D22 / \u7A7A\u95F4 / \u7AD9\u5916 / \u5176\u4ED6\uFF09\u5404\u81EA\u7684\u5360\u6BD4\u6216\u6570\u91CF\u3001\u89C2\u770B\u65F6\u957F\u3001\u5E73\u5747\u89C2\u770B\u8FDB\u5EA6\u3001\u70B9\u8D5E\u3001\u6295\u5E01\u3001\u6536\u85CF\u3001\u5206\u4EAB\u3001\u5F39\u5E55\u3001\u8BC4\u8BBA\u3001\u65B0\u589E\u7C89\u4E1D\u3001\u66DD\u5149\u70B9\u51FB\u7387\u3001\u89C2\u770B\u6B21\u6570\u3001\u8BA2\u9605\u4EBA\u6570\u7B49\u3002\u6700\u591A ${MAX_INSIGHT_METRICS} \u9879\u3002` : `\u628A\u9875\u9762\u4E0A\u7684\u5217\u8868\u6574\u7406\u6210 {"items":[{"title":"\u540D\u79F0\u6216\u6807\u9898\uFF08\u7167\u6284\u9875\u9762\u539F\u6587\uFF09","subtitle":"\u7C7B\u522B / \u53D1\u5E03\u65F6\u95F4\u7B49\u6B21\u8981\u4FE1\u606F\uFF08\u53EF\u7A7A\uFF09","status":"\u9875\u9762\u4E0A\u5199\u7740\u7684\u72B6\u6001\uFF0C\u5982 \u5BA1\u6838\u4E2D / \u4EC5\u81EA\u5DF1\u53EF\u89C1\uFF08\u53EF\u7A7A\uFF09","metric":"\u9875\u9762\u4E0A\u7D27\u6328\u7740\u5B83\u7684\u4E3B\u8981\u6570\u5B57\u539F\u6587\uFF0C\u5982 1.2\u4E07 \u7C89\u4E1D / 356 \u4F4D\u6210\u5458 / \u64AD\u653E 1.1\u4E07\uFF08\u53EF\u7A7A\uFF09","url":"\u5B83\u7684\u94FE\u63A5\uFF08\u53EA\u80FD\u4ECE\u4E0B\u9762\u7684\u94FE\u63A5\u6E05\u5355\u91CC\u9009\uFF0C\u6CA1\u6709\u5C31\u7A7A\uFF09"}]}\u3002\u6700\u591A ${MAX_INSIGHT_ITEMS} \u6761\u3002`;
  return `\u4E0B\u9762\u662F\u7528\u6237\u672C\u4EBA\u767B\u5F55\u540E\u5728 ${platformName}\u300C${def.title}\u300D\u9875\u9762\u4E0A\u770B\u5230\u7684\u6587\u5B57\u3002${want}
\u4E0D\u8981\u7F16\u9020\uFF0C\u9875\u9762\u4E0A\u6CA1\u6709\u7684\u4E0D\u8981\u5199\uFF1B\u4E0D\u8981\u89E3\u91CA\uFF0C\u53EA\u8F93\u51FA JSON\u3002

\u9875\u9762\u6807\u9898\uFF1A${page.title}
\u9875\u9762\u5730\u5740\uFF1A${page.url}

\u9875\u9762\u6587\u5B57\uFF1A
${body}

\u94FE\u63A5\u6E05\u5355\uFF1A
${links}`;
}
function verifyInsightMetrics(raw, page) {
  const forms = pageForms(page);
  const list = Array.isArray(raw?.metrics) ? raw.metrics : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const m of list.slice(0, MAX_INSIGHT_METRICS * 2)) {
    const label = tidyText(String(m?.label ?? "")).slice(0, 40);
    const value = tidyText(String(m?.value ?? "")).slice(0, 30);
    if (!label || !value || seen.has(label)) {
      if (label || value) dropped += 1;
      continue;
    }
    if (!appearsIn(forms.compact, label) || !nearLabel(forms.normalized, label, value)) {
      dropped += 1;
      continue;
    }
    seen.add(label);
    const num4 = parseValue(value);
    out.push({ label, value, ...num4 !== null ? { num: num4 } : {} });
    if (out.length >= MAX_INSIGHT_METRICS) break;
  }
  return { metrics: out, dropped };
}
function verifyInsightItems(raw, page) {
  const forms = pageForms(page);
  const list = Array.isArray(raw?.items) ? raw.items : [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  let dropped = 0;
  for (const it of list.slice(0, MAX_INSIGHT_ITEMS * 2)) {
    const title = tidyText(String(it?.title ?? "")).slice(0, 200);
    if (!title || title.length < 2 || !appearsIn(forms.compact, title)) {
      dropped += 1;
      continue;
    }
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    const win = windowAround2(forms.normalized, title, 240);
    const subtitle = tidyText(String(it?.subtitle ?? "")).slice(0, 120);
    const status = tidyText(String(it?.status ?? "")).slice(0, 40);
    const metric = tidyText(String(it?.metric ?? "")).slice(0, 60);
    const urlRaw = String(it?.url ?? "").trim();
    const item = { title };
    if (subtitle && appearsIn(forms.compact, subtitle)) item.subtitle = subtitle;
    if (status && win && appearsIn(compactOf(win), status)) item.status = status;
    if (metric && win && numberToken(metric) && numberAppearsIn(win, metric)) item.metric = metric;
    const urlKey = stripHash4(urlRaw);
    if (urlKey && forms.links.has(urlKey)) item.url = urlKey;
    out.push(item);
    if (out.length >= MAX_INSIGHT_ITEMS) break;
  }
  return { items: out, dropped };
}
function parseValue(v) {
  const s2 = String(v || "").trim();
  const pct = /^(-?[\d.,]+)\s*%$/.exec(s2);
  if (pct) {
    const n = Number(pct[1].replace(/,/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  const dur = /^(?:(\d{1,3}):)?(\d{1,2}):(\d{2})$/.exec(s2);
  if (dur) return Number(dur[1] || 0) * 3600 + Number(dur[2]) * 60 + Number(dur[3]);
  return parseCount(s2);
}
function nearLabel(text, label, value) {
  if (!numberToken(value) && !/%$/.test(value) && !/^\d{1,3}(:\d{2}){1,2}$/.test(value)) return false;
  const lower = text.toLowerCase();
  const needle = label.toLowerCase();
  let from = 0;
  for (let guard = 0; guard < 50; guard += 1) {
    const i = lower.indexOf(needle, from);
    if (i < 0) break;
    const win = text.slice(Math.max(0, i - 40), i + needle.length + 40);
    if (numberAppearsIn(win, value) || win.includes(value)) return true;
    from = i + needle.length;
  }
  return false;
}
function windowAround2(text, title, span) {
  const head = title.slice(0, Math.min(12, title.length)).toLowerCase();
  const i = text.toLowerCase().indexOf(head);
  if (i < 0) return "";
  return text.slice(Math.max(0, i - 40), i + title.length + span);
}
function compactOf(s2) {
  return pageForms({ url: "", title: "", text: s2, links: [] }).compact;
}
function stripHash4(href) {
  try {
    const u = new URL(String(href || ""));
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    u.hash = "";
    return u.toString();
  } catch {
    return "";
  }
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/services/creatorHub/insights/index.ts
var FILE2 = "creator-hub/insights.json";
function toPage(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || "").slice(0, 2e3),
    title: String(p.title || "").slice(0, 300),
    text: String(p.text || "").slice(0, 6e4),
    links: links.filter((l) => Array.isArray(l) && l.length >= 2).slice(0, 200).map(([t, h]) => [String(t || "").slice(0, 200), String(h || "").slice(0, 2e3)])
  };
}
function createInsights(core) {
  const load = () => {
    const f = core.io.read(FILE2, { byId: {} });
    return f && typeof f.byId === "object" && f.byId ? f : { byId: {} };
  };
  const save = (f) => core.io.write(FILE2, f);
  function profileUrl(platform) {
    const st = core.io.read("creator-hub/state.json", {});
    return String(st?.accounts?.[platform]?.profileUrl || "");
  }
  function begin(id) {
    const def = insightDef(id);
    if (!def) throw new CreatorHubError("BAD_INSIGHT", (0, import_i18n40.t)("\u4E0D\u8BA4\u8BC6\u8FD9\u4E2A\u9875\u9762"));
    const p = core.def(def.platform);
    core.gate(p.id, "manual");
    const url = insightUrl(def, p, profileUrl(p.id));
    if (!url) throw new CreatorHubError("NO_PROFILE", (0, import_i18n40.t)("\u5148\u5728\u300C\u5E73\u53F0\u8D26\u53F7\u300D\u91CC\u586B\u5199\u4F60\u81EA\u5DF1\u7684 {p0} \u4E3B\u9875\u94FE\u63A5", { p0: platformLabel(p.id) }));
    return { url, browser: p.browser };
  }
  async function ingest(id, page) {
    const def = insightDef(id);
    if (!def) throw new CreatorHubError("BAD_INSIGHT", (0, import_i18n40.t)("\u4E0D\u8BA4\u8BC6\u8FD9\u4E2A\u9875\u9762"));
    const p = core.def(def.platform);
    const risk = detectRisk(page);
    if (risk) throw new CreatorHubError("PLATFORM_CHALLENGE", core.trip(p.id, risk));
    const entry = insightUrl(def, p, profileUrl(p.id));
    if (!insightPageAllowed(def, entry, page.url)) {
      throw new CreatorHubError("NOT_OWN_PAGE", (0, import_i18n40.t)("\u8FD9\u4E0D\u662F\u300C{p0}\u300D\u7684\u9875\u9762\uFF08{p1}\uFF09\uFF0C\u6CA1\u6709\u8BFB\u53D6\u3002\u8BF7\u5728\u6253\u5F00\u7684\u9875\u9762\u91CC\u64CD\u4F5C\uFF0C\u4E0D\u8981\u8DF3\u5230\u522B\u7684\u7F51\u7AD9", { p0: (0, import_i18n40.t)(def.title), p1: String(page.url || "").slice(0, 80) }));
    }
    if (normalizeText(page.text).length < 20) throw new CreatorHubError("EMPTY_PAGE", (0, import_i18n40.t)("\u9875\u9762\u8FD8\u6CA1\u52A0\u8F7D\u51FA\u5185\u5BB9\uFF0C\u8BF7\u7B49\u6570\u5B57\u663E\u793A\u51FA\u6765\u540E\u518D\u8BFB"));
    const json = await core.llmJson("insights", insightPrompt(platformLabel(p.id), def, page));
    const m = def.kind === "metrics" ? verifyInsightMetrics(json, page) : { metrics: [], dropped: 0 };
    const l = def.kind === "list" ? verifyInsightItems(json, page) : { items: [], dropped: 0 };
    if (!m.metrics.length && !l.items.length) {
      throw new CreatorHubError("NOTHING_VERIFIED", (0, import_i18n40.t)("\u9875\u9762\u4E0A\u6CA1\u6709\u627E\u5230\u80FD\u6838\u5BF9\u4E0A\u7684{p0}\uFF08\u4E22\u5F03 {p1} \u6761\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF09\uFF0C\u8BF7\u7B49\u9875\u9762\u5B8C\u5168\u663E\u793A\u540E\u518D\u8BFB", { p0: def.kind === "metrics" ? (0, import_i18n40.t)("\u6570\u5B57") : (0, import_i18n40.t)("\u6761\u76EE"), p1: m.dropped + l.dropped }));
    }
    const read = {
      id: def.id,
      at: core.now(),
      url: String(page.url || "").slice(0, 500),
      pageTitle: String(page.title || "").slice(0, 200),
      metrics: m.metrics,
      items: l.items,
      dropped: m.dropped + l.dropped
    };
    const f = load();
    f.byId[def.id] = [...f.byId[def.id] || [], read].slice(-MAX_INSIGHT_READS);
    save(f);
    core.readOk(p.id);
    core.audit(`insight.read`, (0, import_i18n40.t)("\u8BFB\u53D6\u300C{p0}\u300D\uFF1A{p1} \u9879\uFF08\u4E22\u5F03 {p2} \u9879\u5BF9\u4E0D\u4E0A\u539F\u6587\u7684\uFF09", { p0: (0, import_i18n40.t)(def.title), p1: read.metrics.length + read.items.length, p2: read.dropped }), p.id);
    return read;
  }
  function list() {
    return { pages: INSIGHT_PAGES, reads: load().byId };
  }
  function remove(id, at) {
    const f = load();
    const key = String(id || "");
    const before = f.byId[key]?.length || 0;
    if (at === void 0 || at === null) delete f.byId[key];
    else f.byId[key] = (f.byId[key] || []).filter((r) => r.at !== Number(at));
    save(f);
    return before - (f.byId[key]?.length || 0);
  }
  return { begin, ingest, list, remove };
}
function register10(core, h, env) {
  const svc = createInsights(core);
  h("insight.list", () => svc.list());
  h("insight.begin", (p) => svc.begin(p?.id));
  h("insight.ingest", (p) => svc.ingest(p?.id, toPage(p?.page)));
  h("insight.remove", (p) => ({ removed: svc.remove(p?.id, p?.at) }));
  env.bootPart("insights", () => {
    const reads = svc.list().reads;
    return { pages: Object.keys(reads).length, lastAt: Math.max(0, ...Object.values(reads).flat().map((r) => r.at)) };
  });
}

// ../../../totalclaw-solutions/solutions/workbench-creator-hub/src/main/ipc/creatorHub.ipc.ts
var AREAS = [
  ["library", register],
  ["transcripts", register2],
  ["remix", register3],
  ["publish", register4],
  ["collect", register5],
  ["interact", register6],
  ["assistant", register7],
  ["webhooks", register8],
  ["accounts2", register9],
  ["insights", register10]
];
function safeKey(raw) {
  return (raw || "guest").toLowerCase().replace(/[^a-z0-9_-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 64) || "guest";
}
function embeddedBrowserPartition(accountKey) {
  return `persist:totalclaw-browser-${safeKey(accountKey || "guest")}`;
}
var TEXT_LIMIT4 = 6e4;
function sanitizePage2(raw) {
  const p = raw && typeof raw === "object" ? raw : {};
  const links = Array.isArray(p.links) ? p.links : [];
  return {
    url: String(p.url || "").slice(0, 2e3),
    title: String(p.title || "").slice(0, 300),
    text: String(p.text || "").slice(0, TEXT_LIMIT4),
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
    throw new Error((0, import_i18n41.t)("\u591A\u5E73\u53F0\u5185\u5BB9\u8FD0\u8425\u5DE5\u4F5C\u53F0\u9700\u8981\u5BBF\u4E3B\u4F20\u5165\u65B9\u6848\u4E0A\u4E0B\u6587\uFF08ctx\uFF09\uFF0C\u8BF7\u7528\u652F\u6301\u7684\u6784\u5EFA\u811A\u672C\u91CD\u5EFA\u65B9\u6848\u5305"));
  }
  const wl = (0, import_workbenchLlm3.createWorkbenchLlm)(deps, { logTag: "creator-hub", moduleModel: () => "" });
  const service = new CreatorHubService({
    io: {
      read: (rel, fallback) => ctx.readJson(rel, fallback),
      write: (rel, value) => ctx.writeJson(rel, value),
      dataPath: (rel) => ctx.dataPath(rel)
    },
    llm: async (module2, prompt, timeoutMs) => (await wl.llm(module2, prompt, timeoutMs)).text,
    platforms: platformsForRun,
    download: (req) => downloadMedia(
      (url, init) => import_electron3.session.fromPartition(embeddedBrowserPartition((0, import_accountScope.getActiveAccountKey)())).fetch(url, init),
      req
    ),
    writeText: (path, text) => {
      (0, import_node_fs26.mkdirSync)((0, import_node_path27.dirname)(path), { recursive: true });
      (0, import_node_fs26.writeFileSync)(path, text, "utf8");
    },
    sendNotify: (channels, msg) => sendAll(channels, msg, {
      fetch: (url, init) => fetch(url, init),
      desktop: (title, body) => {
        if (import_electron3.Notification.isSupported()) new import_electron3.Notification({ title, body: body.slice(0, 240) }).show();
      },
      now: () => Date.now(),
      allowLoopback: process.env.TOTALCLAW_E2E === "1"
    }),
    seal: import_electron3.safeStorage.isEncryptionAvailable() ? { seal: (plain) => import_electron3.safeStorage.encryptString(plain).toString("base64"), open: (sealed) => import_electron3.safeStorage.decryptString(Buffer.from(sealed, "base64")) } : void 0,
    appVersion: (() => {
      try {
        return import_electron3.app.getVersion();
      } catch {
        return void 0;
      }
    })(),
    baseExists: (dir, base) => {
      try {
        return (0, import_node_fs26.readdirSync)(dir).some((f) => f === base || f.startsWith(`${base}.`));
      } catch {
        return false;
      }
    },
    allowLoopbackNotify: process.env.TOTALCLAW_E2E === "1"
  });
  try {
    service.recoverTasks();
  } catch {
  }
  const win = () => {
    const w = deps.getMainWindow?.();
    return w && !w.isDestroyed?.() ? w : void 0;
  };
  const h = (action, fn) => ctx.handle(action, (payload) => fn(payload && typeof payload === "object" ? payload : {}));
  const userFiles = /* @__PURE__ */ new Set();
  const userRoots = /* @__PURE__ */ new Set();
  const ownFile = (raw) => {
    const f = (0, import_node_path27.resolve)(String(raw || ""));
    const roots = [service.downloadDir(), ctx.dataPath(DATA_DIR), ...userRoots].map((r) => (0, import_node_path27.resolve)(r));
    if (!userFiles.has(f) && !roots.some((r) => f === r || f.startsWith(r + import_node_path27.sep))) throw new Error((0, import_i18n41.t)("\u53EA\u80FD\u6253\u5F00\u672C\u5DE5\u4F5C\u53F0\u4FDD\u5B58\u7684\u6587\u4EF6"));
    if (!(0, import_node_fs26.existsSync)(f)) throw new Error((0, import_i18n41.t)("\u6587\u4EF6\u4E0D\u5B58\u5728\uFF1A{p0}", { p0: f }));
    return f;
  };
  const savePath = async (title, name, ext, label) => {
    const opts = { title, defaultPath: (0, import_node_path27.join)(service.downloadDir(), name), filters: [{ name: label, extensions: [ext] }] };
    (0, import_node_fs26.mkdirSync)(service.downloadDir(), { recursive: true });
    const w = win();
    const r = w ? await import_electron3.dialog.showSaveDialog(w, opts) : await import_electron3.dialog.showSaveDialog(opts);
    if (r.canceled || !r.filePath) return "";
    userFiles.add((0, import_node_path27.resolve)(r.filePath));
    return r.filePath;
  };
  const stamp3 = () => `${localDate(Date.now())}-${Date.now() % 1e5}`;
  const bootParts = /* @__PURE__ */ new Map();
  const provided = /* @__PURE__ */ new Map();
  const env = {
    pickFiles: async (opts) => {
      const o = { title: opts.title, properties: opts.multi ? ["openFile", "multiSelections"] : ["openFile"], filters: opts.filters };
      const w = win();
      const r = w ? await import_electron3.dialog.showOpenDialog(w, o) : await import_electron3.dialog.showOpenDialog(o);
      if (r.canceled) return [];
      for (const f of r.filePaths) userFiles.add((0, import_node_path27.resolve)(f));
      return r.filePaths;
    },
    pickDir: async (title) => {
      const o = { title, properties: ["openDirectory", "createDirectory"] };
      const w = win();
      const r = w ? await import_electron3.dialog.showOpenDialog(w, o) : await import_electron3.dialog.showOpenDialog(o);
      if (r.canceled || !r.filePaths[0]) return "";
      userRoots.add((0, import_node_path27.resolve)(r.filePaths[0]));
      return r.filePaths[0];
    },
    savePath: (title, name, ext, label) => savePath(title, name, ext, label),
    sessionFetch: (url, init) => import_electron3.session.fromPartition(embeddedBrowserPartition((0, import_accountScope.getActiveAccountKey)())).fetch(url, init),
    emit: (event, payload) => {
      try {
        ctx.emit?.(event, payload);
      } catch {
      }
    },
    bootPart: (name, fn) => {
      bootParts.set(String(name), fn);
    },
    provide: (name, fn) => {
      provided.set(name, fn);
    },
    use: (name) => provided.get(name),
    dataPath: (rel) => ctx.dataPath(rel),
    reveal: (p) => import_electron3.shell.showItemInFolder(ownFile(p)),
    open: async (p) => {
      const err = await import_electron3.shell.openPath(ownFile(p));
      if (err) throw new Error(err);
    },
    deps,
    isE2E: process.env.TOTALCLAW_E2E === "1",
    appVersion: (() => {
      try {
        return import_electron3.app.getVersion();
      } catch {
        return void 0;
      }
    })()
  };
  const areaActions = /* @__PURE__ */ new Set();
  for (const [name, reg] of AREAS) {
    const ah = (action, fn) => {
      if (areaActions.has(action)) throw new Error(`creator-hub: duplicate action ${action} (${name})`);
      areaActions.add(action);
      h(action, fn);
    };
    try {
      reg(service, ah, env);
    } catch (e) {
      deps?.logger?.warn?.(`[creator-hub] area ${name} failed to register: ${e?.message || e}`);
    }
  }
  const bootExt = () => {
    const ext = {};
    for (const [k, fn] of bootParts) {
      try {
        ext[k] = fn();
      } catch {
      }
    }
    return ext;
  };
  h("boot", () => ({ ...service.boot(), ext: bootExt() }));
  h("settings.save", (p) => service.setSettings(p));
  h("account.check", (p) => service.checkLogin(p.platform, sanitizePage2(p.page)));
  h("account.confirm", (p) => service.confirmLogin(p.platform, p.status));
  h("account.profile", (p) => service.setProfile(p.platform, p.url));
  h("account.main", (p) => service.checkMainLogin(p.platform, sanitizePage2(p.page)));
  h("account.meta", (p) => service.setAccountMeta(p.platform, p.patch || {}));
  h("account.batch", (p) => ({ count: service.batchAccountMeta(p.platforms, p.op || {}) }));
  h("account.retire", (p) => {
    service.retireAccount(p.platform);
    return { ok: true };
  });
  h("group.save", (p) => service.saveGroup(p));
  h("group.remove", (p) => {
    service.removeGroup(p.id);
    return { ok: true };
  });
  h("profile.begin", (p) => service.beginProfileRead(p.platform, p.trigger));
  h("profile.ingest", (p) => service.ingestProfile(p.platform, sanitizePage2(p.page)));
  h("patrol.due", () => service.patrolDue());
  h("risk.probe", (p) => service.riskProbeNow(p.platform));
  h("risk.clear", (p) => service.riskClear(p.platform));
  h("notify.save", (p) => service.saveChannel(p));
  h("notify.remove", (p) => {
    service.removeChannel(p.id);
    return { ok: true };
  });
  h("notify.test", (p) => service.testNotify(p.id));
  h("task.list", () => ({ items: service.tasks().items.slice(-300) }));
  h("task.upsert", (p) => service.upsertTask(p));
  h("task.cancel", (p) => service.cancelTask(p.id));
  h("task.cancelAll", () => ({ count: service.cancelAllTasks() }));
  h("task.resolve", (p) => service.resolveTask(p.id, p.outcome, p.note));
  h("task.clear", () => ({ count: service.clearFinishedTasks() }));
  h("report.export", async (p) => {
    const sheets = (Array.isArray(p.sheets) ? p.sheets : []).filter((x) => REPORT_SHEETS.includes(x));
    const name = `${(0, import_i18n41.t)("\u5185\u5BB9\u8FD0\u8425\u62A5\u8868")}-${stamp3()}.xlsx`;
    const file = p.pick ? await savePath((0, import_i18n41.t)("\u4FDD\u5B58\u62A5\u8868"), name, "xlsx", "Excel") : (0, import_node_path27.join)(service.downloadDir(), name);
    if (!file) return { file: "", rows: 0 };
    (0, import_node_fs26.mkdirSync)((0, import_node_path27.dirname)(file), { recursive: true });
    const r = writeReport(service.boot(), sheets, file, Date.now(), { platform: p.platform, days: p.days });
    service.audit("report.export", `${sheets.join(",") || "all"} \u2192 ${file}`);
    return r;
  });
  h("config.export", async () => {
    const file = await savePath((0, import_i18n41.t)("\u5BFC\u51FA\u914D\u7F6E"), `${(0, import_i18n41.t)("\u5185\u5BB9\u8FD0\u8425\u914D\u7F6E")}-${stamp3()}.json`, "json", "JSON");
    if (!file) return { file: "" };
    (0, import_node_fs26.writeFileSync)(file, JSON.stringify(service.exportConfig(), null, 2), "utf8");
    service.audit("config.export", file);
    return { file };
  });
  h("config.import", async () => {
    const opts = { title: (0, import_i18n41.t)("\u5BFC\u5165\u914D\u7F6E"), properties: ["openFile"], filters: [{ name: "JSON", extensions: ["json"] }] };
    const w = win();
    const r = w ? await import_electron3.dialog.showOpenDialog(w, opts) : await import_electron3.dialog.showOpenDialog(opts);
    if (r.canceled || !r.filePaths[0]) return { cancelled: true };
    let raw;
    try {
      raw = JSON.parse((0, import_node_fs26.readFileSync)(r.filePaths[0], "utf8"));
    } catch {
      throw new Error((0, import_i18n41.t)("\u914D\u7F6E\u6587\u4EF6\u4E0D\u662F\u6709\u6548\u7684 JSON"));
    }
    return service.importConfig(raw);
  });
  h("diag.export", async () => {
    const file = await savePath((0, import_i18n41.t)("\u5BFC\u51FA\u8BCA\u65AD\u5305"), `creator-hub-diagnostics-${stamp3()}.zip`, "zip", "ZIP");
    if (!file) return { file: "", summary: "" };
    const summary = writeDiagnostics(service.boot(), file, Date.now());
    service.audit("diag.export", file);
    return { file, summary };
  });
  h("diag.summary", () => ({ summary: diagnosticsSummary(service.boot(), Date.now()) }));
  h("audit.list", () => ({ items: service.auditList() }));
  h("diag.clear", (p) => service.pruneHistory(p?.days));
  h("diag.paths", () => ({ dataDir: ctx.dataPath(DATA_DIR), downloadDir: service.downloadDir() }));
  h("diag.stats", () => {
    const dir = ctx.dataPath(DATA_DIR);
    const files = [];
    const walk = (d, prefix, depth) => {
      let names = [];
      try {
        names = (0, import_node_fs26.readdirSync)(d);
      } catch {
        return;
      }
      for (const n of names) {
        const full = (0, import_node_path27.join)(d, n);
        let st;
        try {
          st = (0, import_node_fs26.statSync)(full);
        } catch {
          continue;
        }
        if (st.isDirectory()) {
          if (depth < 2 && n !== "downloads") walk(full, `${prefix}${n}/`, depth + 1);
          continue;
        }
        files.push({ name: `${prefix}${n}`, bytes: st.size, mtime: st.mtimeMs });
        if (files.length >= 400) return;
      }
    };
    walk(dir, "", 0);
    return { dataDir: dir, files: files.sort((a, b2) => b2.bytes - a.bytes).slice(0, 60), total: files.reduce((n, f) => n + f.bytes, 0), count: files.length };
  });
  h("file.reveal", (p) => {
    import_electron3.shell.showItemInFolder(ownFile(p.path));
    return { ok: true };
  });
  h("file.open", async (p) => {
    const err = await import_electron3.shell.openPath(ownFile(p.path));
    if (err) throw new Error(err);
    return { ok: true };
  });
  h("read.begin", (p) => service.beginRead(p.platform, p.kind, p.trigger));
  h("works.ingest", (p) => service.ingestWorks(p.platform, sanitizePage2(p.page), p.batch));
  h("works.export", (p) => ({ path: service.exportWorks(p.platform || void 0) }));
  h("comments.ingest", (p) => service.ingestComments(p.platform, sanitizePage2(p.page)));
  h("comments.draft", (p) => service.draftReplies(p.ids, p.persona));
  h("comments.update", (p) => service.updateComment(p.id, { status: p.status, final: p.final }));
  h("monitor.save", (p) => service.saveMonitor(p));
  h("monitor.remove", (p) => {
    service.removeMonitor(p.id);
    return { ok: true };
  });
  h("monitor.due", () => service.dueMonitors());
  h("monitor.begin", (p) => service.beginMonitor(p.id, p.trigger));
  h("monitor.ingest", (p) => service.ingestMonitor(p.id, sanitizePage2(p.page)));
  h("monitor.fail", (p) => service.failMonitor(p.id, p.error));
  h("monitor.resume", (p) => service.resumeMonitor(p.id));
  h("publish.captions", (p) => service.suggestCaptions(p.title, p.brief, p.platforms));
  h("publish.record", (p) => service.recordPublish(p));
  h("publish.update", (p) => service.updatePublish(p.id, p.platform, p.state, p.note));
  h("media.pick", async () => {
    const opts = {
      title: (0, import_i18n41.t)("\u9009\u62E9\u8981\u53D1\u5E03\u7684\u89C6\u9891"),
      properties: ["openFile"],
      filters: [{ name: (0, import_i18n41.t)("\u89C6\u9891"), extensions: ["mp4", "mov", "m4v", "webm"] }]
    };
    const w = win();
    const r = w ? await import_electron3.dialog.showOpenDialog(w, opts) : await import_electron3.dialog.showOpenDialog(opts);
    return { path: r.canceled ? "" : r.filePaths[0] || "" };
  });
  h("download.work", (p) => service.downloadWork(p.platform, p.workId, sanitizePage2(p.page)));
  h("download.ensureDir", () => {
    const dir = service.downloadDir();
    (0, import_node_fs26.mkdirSync)(dir, { recursive: true });
    return { dir };
  });
  h("download.pickDir", async () => {
    const opts = { title: (0, import_i18n41.t)("\u9009\u62E9\u4F5C\u54C1\u4FDD\u5B58\u4F4D\u7F6E"), properties: ["openDirectory", "createDirectory"] };
    const w = win();
    const r = w ? await import_electron3.dialog.showOpenDialog(w, opts) : await import_electron3.dialog.showOpenDialog(opts);
    if (r.canceled || !r.filePaths[0]) return { dir: service.downloadDir(), changed: false };
    service.setSettings({ downloadDir: r.filePaths[0] });
    return { dir: service.downloadDir(), changed: true };
  });
  deps.logger?.info?.("creator-hub", "registered", { dataDir: DATA_DIR });
  return () => {
  };
}

// node_modules/.cache/solutions-build/workbench-creator-hub/entry.main.ts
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

/**
 * 链接下载 · 作品页的只读脚本：在你本人登录的内置浏览器里读作品页上「正在显示的」主内容。
 *
 *   - 主内容 = 视口里面积最大的视频 / 图片；同一排、同样大小、挨得近的视频 / 图片算同一个图集 / 轮播（按页面顺序）；
 *     轮播为了循环复制出来的那几张（class 带 duplicate）不算；头像（圆形）、推荐流里的小封面不算；
 *   - 封面：og:image，或播放器的海报图；
 *   - 作者栏：紧挨主内容、位置最靠上的那一排主页链接（评论区、推荐区里的链接不算）。
 *
 * 只读 DOM：这里不能写任何点击 / 提交 / 派发事件 / 读 Cookie 与存储的代码（宿主会当成敏感操作拦下来审批，
 * 也违反本工作台「只读页面」的约定）。单测会检查这一点。
 */
export const WORK_MEDIA_SCRIPT = `(() => {
  const clip = (s, n) => String(s || '').replace(/\\s+/g, ' ').trim().slice(0, n);
  // 空地址不能补成当前页地址（否则「没有封面 / 没有视频地址」会被当成页面本身）
  const abs = (u) => { if (!u) return ''; try { return new URL(u, location.href).href; } catch (e) { return ''; } };
  const meta = (sel) => { const m = document.querySelector(sel); return m ? String(m.getAttribute('content') || '') : ''; };
  const shown = (r) => r.width > 0 && r.height > 0;
  const vw = window.innerWidth, vh = window.innerHeight;
  const inView = (r) => r.right > 0 && r.bottom > 0 && r.left < vw && r.top < vh;
  const largest = (img) => {
    let best = img.currentSrc || img.src || '';
    let bestW = 0;
    for (const part of String(img.getAttribute('srcset') || '').split(',')) {
      const bits = part.trim().split(/\\s+/);
      const w = parseFloat(bits[1] || '0');
      if (bits[0] && w > bestW) { bestW = w; best = bits[0]; }
    }
    return abs(best);
  };
  const nodes = [];
  for (const v of Array.from(document.querySelectorAll('video'))) {
    const r = v.getBoundingClientRect();
    if (!shown(r) || v.closest('[class*="duplicate"]')) continue;
    let s = v.currentSrc || v.src || '';
    if (!s) { const so = v.querySelector('source[src]'); if (so) s = so.src; }
    nodes.push({ el: v, type: 'video', src: /^blob:/i.test(s) ? s : abs(s), r, poster: v.poster ? abs(v.poster) : '' });
  }
  for (const img of Array.from(document.querySelectorAll('img'))) {
    const r = img.getBoundingClientRect();
    if (!shown(r) || r.width < 120 || r.height < 120 || img.closest('[class*="duplicate"]')) continue;
    if ((img.naturalWidth || 0) < 200 && (img.naturalHeight || 0) < 200) continue;
    const radius = String(getComputedStyle(img).borderRadius || '');
    if (radius.indexOf('50%') >= 0) continue;
    const s = largest(img);
    if (!/^https?:/i.test(s)) continue;
    nodes.push({ el: img, type: 'image', src: s, r });
  }
  let main = null;
  let mainArea = 0;
  for (const n of nodes) {
    if (!inView(n.r)) continue;
    const a = n.r.width * n.r.height;
    if (a > mainArea) { main = n; mainArea = a; }
  }
  const items = [];
  if (main) {
    const ups = [];
    let p = main.el.parentElement;
    for (let i = 0; p && i < 7; i += 1) { ups.push(p); p = p.parentElement; }
    const similar = (n) => Math.abs(n.r.width - main.r.width) <= main.r.width * 0.25
      && Math.abs(n.r.height - main.r.height) <= main.r.height * 0.25
      && Math.abs(n.r.top - main.r.top) <= 40;
    const group = nodes.filter((n) => n === main || (similar(n) && ups.some((a) => a.contains(n.el))));
    group.sort((a, b) => (a.el === b.el ? 0 : (a.el.compareDocumentPosition(b.el) & 4 ? -1 : 1)));
    const seen = new Set();
    for (const n of group) {
      if (!n.src || seen.has(n.src)) continue;
      seen.add(n.src);
      items.push({ type: n.type, src: n.src });
      if (items.length >= 60) break;
    }
  }
  const hintLinks = [];
  const hintTexts = [];
  if (main) {
    const mr = main.r;
    const profile = /\\/(user|users|profile|u)\\/[^/?#]+|\\/@[^/?#]+\\/?(?:[?#].*)?$|^https?:\\/\\/(?:www\\.)?(?:instagram\\.com|x\\.com|twitter\\.com)\\/(?!(?:explore|reels?|p|tv|direct|accounts|stories|home|notifications|search|messages|i|settings|compose)\\/?(?:[?#]|$))[A-Za-z0-9._]{2,40}\\/?(?:[?#].*)?$/i;
    // 固定在屏幕上的顶栏 / 侧栏（里面常有「我的主页」链接）不算作者栏 —— 除非主内容本身就在那一层里（弹层详情页）
    const pinnedOutside = (el) => {
      for (let e = el; e && e !== document.body; e = e.parentElement) {
        const pos = getComputedStyle(e).position;
        const navLike = e.tagName === 'NAV' || e.getAttribute('role') === 'navigation';
        if ((pos === 'fixed' || pos === 'sticky' || navLike) && !e.contains(main.el)) return true;
      }
      return false;
    };
    const cands = [];
    for (const a of Array.from(document.querySelectorAll('a[href]'))) {
      const r = a.getBoundingClientRect();
      if (!shown(r) || main.el.contains(a)) continue;
      if (a.closest('[class*="comment"],[class*="Comment"],[class*="recommend"],[class*="related"]')) continue;
      if (r.top < mr.top - 260 || r.top > mr.top + 260 || r.left > mr.right + 900 || r.right < mr.left - 400) continue;
      const href = a.href;
      if (!/^https?:/i.test(href) || !profile.test(href) || pinnedOutside(a)) continue;
      cands.push({ text: clip(a.innerText || a.getAttribute('aria-label') || a.getAttribute('title'), 80), href, top: r.top });
    }
    if (cands.length) {
      const minTop = Math.min.apply(null, cands.map((c) => c.top));
      for (const c of cands) {
        if (c.top > minTop + 70) continue;
        hintLinks.push([c.text, c.href]);
        if (c.text) hintTexts.push(c.text);
        if (hintLinks.length >= 8) break;
      }
    }
  }
  const metaAuthors = [meta('meta[name="author"]'), meta('meta[property="og:author"]'), meta('meta[name="twitter:creator"]')].filter(Boolean);
  const cover = abs(meta('meta[property="og:image"]') || meta('meta[property="og:image:url"]') || meta('meta[name="twitter:image"]')) || (main && main.type === 'video' ? main.poster : '');
  const title = clip(meta('meta[property="og:title"]') || document.title, 300);
  return JSON.stringify({ url: location.href, items, cover, title, mainType: main ? main.type : '', hints: { links: hintLinks, texts: hintTexts, meta: metaAuthors } });
})()`;

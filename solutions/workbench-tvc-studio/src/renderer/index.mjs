/**
 * 创作工作台（原「帧序 · TVC 广告工作台」，渲染入口，ESM）。
 * 版式与「创建工作台」生成的方案运行页一致（宿主 StudioAppRunView）：宿主左侧主菜单保留；
 * 内容区顶栏 = 宿主统一的返回箭头 + 方案名 + 版本 / 服务状态 + 右侧操作，下面整块嵌入本机服务的 /studio。
 * 不 import 'vue'：用 sdk.vue。返回箭头取宿主模块 PageBackButton（src/host-modules.json 声明），取不到时用自带的。
 * 嵌入页与宿主不同源（127.0.0.1:端口），碰不到宿主窗口的能力桥。
 */
const BACK_KEY = 'apps/desktop-shell/src/renderer/components/PageBackButton.vue';

const CSS = `
.tvc-page{flex:1;min-height:0;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;background:var(--color-bg-page,var(--color-bg,#fff));color:var(--color-text-primary,#111827)}
.tvc-bar{flex-shrink:0;display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid var(--color-border,#e5e7eb);flex-wrap:wrap}
.tvc-name{font-size:14px;color:var(--color-text-primary,#111827)}
.tvc-muted{color:var(--color-text-muted,#6b7280);font-size:12px;display:inline-flex;align-items:center;gap:5px}
.tvc-dot{width:7px;height:7px;border-radius:50%;background:var(--color-text-muted,#9ca3af);display:inline-block}.tvc-dot.on{background:var(--color-status-success-fg,#16a34a)}.tvc-dot.bad{background:var(--color-status-danger-fg,#dc2626)}
.tvc-actions{margin-inline-start:auto;display:flex;gap:6px;flex-wrap:wrap}
.tvc-link{border:1px solid var(--color-border,#e5e7eb);border-radius:8px;background:transparent;color:var(--color-text-secondary,#4b5563);cursor:pointer;font:inherit;font-size:12.5px;padding:4px 10px;display:inline-flex;align-items:center;gap:5px}
.tvc-link:hover:not(:disabled){color:var(--color-brand,#6366f1);border-color:var(--color-brand,#6366f1)}.tvc-link:disabled{opacity:.5;cursor:default}
.tvc-link:focus-visible,.tvc-back:focus-visible{outline:2px solid var(--color-brand,#6366f1);outline-offset:1px}
.tvc-back{width:28px;height:28px;border:1px solid var(--color-border,#e5e7eb);border-radius:8px;background:transparent;color:var(--color-text-secondary,#4b5563);cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.tvc-stage{flex:1;min-height:0;position:relative}
.tvc-frame{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#111214}
.tvc-loading{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;color:var(--color-text-muted,#6b7280);font-size:13px;height:100%}
.tvc-block{margin:40px auto;max-width:600px;padding:14px 18px;border-radius:10px;background:var(--color-status-danger-bg,#fef2f2);color:var(--color-status-danger-fg,#b91c1c);font-size:13px;line-height:1.6}
.tvc-block p{margin:0 0 6px}.tvc-block code{font:12px ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.tvc-spin{animation:tvc-spin 1s linear infinite}@keyframes tvc-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.tvc-spin{animation:none}}
`;

export default function createSolution(sdk) {
  const { defineComponent, h, ref, reactive, onMounted, onBeforeUnmount, markRaw } = sdk.vue;
  const t = (s, p) => (sdk.t ? sdk.t(s, p) : s.replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : '')));

  if (!document.getElementById('tvc-studio-css')) {
    const st = document.createElement('style');
    st.id = 'tvc-studio-css';
    st.textContent = CSS;
    document.head.append(st);
  }

  /** 宿主统一返回箭头（顶层路由上会自己隐身、无历史时回方案列表）；旧宿主取不到就用自带的 */
  const hostBack = (() => {
    const m = globalThis.__TOTALCLAW_SDK__?.modules?.[BACK_KEY];
    const c = m && (m.default || m);
    return c && typeof c === 'object' ? markRaw(c) : null;
  })();

  const msgOf = (e) => (e && e.message) || String(e);

  /** 工作台页面请求用内置浏览器打开的网址：只放行 LibTV 官网（https），别的一律不开 */
  const BROWSER_HOSTS = /(^|\.)(liblib\.tv|liblib\.art|liblib\.cloud)$/i;
  function browserUrl(raw) {
    try {
      const u = new URL(String(raw || ''));
      return u.protocol === 'https:' && BROWSER_HOSTS.test(u.hostname) ? u.href : '';
    } catch { return ''; }
  }
  /** 在 qiye-app 内置浏览器里打开（LibTV 的登录状态在同一个浏览器上下文里保留）；旧版宿主没有内置浏览器就交给系统浏览器 */
  async function openHostBrowser(url) {
    const tabs = globalThis.electronAPI && globalThis.electronAPI.browserTabs;
    if (!tabs || typeof tabs.create !== 'function') return false;
    // 宿主没给方案开放「展开浏览器侧栏」的接口：侧栏没开时，先按一下标题栏上的浏览器按钮（和用户自己点一样）
    if (!document.querySelector('.browser-sidecar')) document.querySelector('.titlebar-browser-toggle')?.click();
    // create 带上网址就会打开；不等页面加载完（LibTV 画布加载慢）
    await tabs.create({ url, contextId: 'tvc-studio-libtv', source: 'user', activate: true });
    try { if (typeof tabs.setVisible === 'function') await tabs.setVisible(true); } catch { /* 忽略 */ }
    return true;
  }

  return defineComponent({
    name: 'TvcStudioWorkbench',
    setup() {
      const url = ref('');
      const frame = ref(null);
      const st = reactive({ phase: 'starting', error: '', status: null, busy: false });

      async function refreshStatus() {
        try {
          st.status = await sdk.invoke('status');
        } catch { /* 状态只用于顶栏 */ }
      }

      async function load() {
        st.phase = 'starting';
        st.error = '';
        try {
          const r = await sdk.invoke('open');
          url.value = withHostLang(r.url);
          st.phase = 'ready';
        } catch (e) {
          st.phase = 'error';
          st.error = msgOf(e);
        }
        refreshStatus();
      }

      async function act(action, okText) {
        st.busy = true;
        try {
          const r = await sdk.invoke(action);
          if (okText) sdk.notify.success(okText);
          return r;
        } catch (e) {
          sdk.notify.warn(msgOf(e));
          return null;
        } finally {
          st.busy = false;
        }
      }

      async function restart() {
        url.value = '';
        st.phase = 'starting';
        const r = await act('restart', t('本机服务已重启'));
        if (r) await load();
        else { st.phase = 'error'; refreshStatus(); }
      }

      async function openInBrowser() {
        const r = await act('openInBrowser');
        if (r && r.opened) sdk.notify.info(t('已在系统浏览器打开。浏览器里的项目和工作台里的项目分开保存。'));
        else if (r && r.url) sdk.notify.info(r.url);
      }

      async function revealWorkDir() {
        const r = await act('revealWorkDir');
        if (r && !r.opened) sdk.notify.info(r.path);
      }

      // 宿主当前品牌（泰途AI 等白标）的各种叫法转给工作台页面，做「品牌资料」的默认名称；只发名称，不发别的
      function sendBrand() {
        const w = frame.value && frame.value.contentWindow;
        const b = globalThis.electronAPI && globalThis.electronAPI.brandIdentity;
        if (!w || !b || !b.names) return;
        const names = {};
        for (const k of ['zhName', 'zhShort', 'enName', 'enShort', 'shortName', 'productName']) if (typeof b.names[k] === 'string' && b.names[k]) names[k] = b.names[k];
        try { w.postMessage({ type: 'tvc:brand', id: String(b.id || ''), names }, new URL(url.value).origin); } catch { /* 地址异常就不发 */ }
      }

      // qiye-app 系统语言（宿主 useLocale 写在 <html lang> 上：zh-CN / en-US / ar / vi / ms）转给工作台页面，页面跟着切换。
      // 宿主换语言会整窗重载，重载后打开地址里带 ?hostLang=；万一宿主热切（不重载），监听 <html lang> 变化再发一次。
      const hostLang = () => String(document.documentElement.getAttribute('lang') || '');
      function withHostLang(raw) {
        try { const u = new URL(raw); if (hostLang()) u.searchParams.set('hostLang', hostLang()); return u.href; } catch { return raw; }
      }
      function sendLocale() {
        const w = frame.value && frame.value.contentWindow;
        if (!w || !hostLang()) return;
        try { w.postMessage({ type: 'tvc:locale', locale: hostLang() }, new URL(url.value).origin); } catch { /* 地址异常就不发 */ }
      }
      const langObserver = typeof MutationObserver === 'function' ? new MutationObserver(sendLocale) : null;
      function onFrameLoad() { sendBrand(); sendLocale(); }

      // 工作台页面（iframe）里点「在 LibTV 中打开」：只认这个 iframe 发来的消息，只开 LibTV 官网
      async function onFrameMessage(ev) {
        const d = ev && ev.data;
        if (d && d.type === 'tvc:brand?' && frame.value && ev.source === frame.value.contentWindow) { sendBrand(); return; }
        if (d && d.type === 'tvc:locale?' && frame.value && ev.source === frame.value.contentWindow) { sendLocale(); return; }
        // 我的项目 → 更改项目文件夹位置：宿主弹系统选择框；先回 ack（页面据此知道外壳支持），选完回路径（取消是空）
        if (d && d.type === 'tvc:pick-folder' && frame.value && ev.source === frame.value.contentWindow) {
          const w = frame.value.contentWindow;
          const reply = (m) => { try { w.postMessage({ type: 'tvc:pick-folder-result', id: d.id, ...m }, new URL(url.value).origin); } catch { /* 页面已经换了 */ } };
          reply({ ack: true });
          try {
            const r = await sdk.invoke('pickFolder', { title: String(d.title || ''), defaultPath: String(d.defaultPath || '') });
            reply({ done: true, path: (r && r.path) || '' });
          } catch (e) { reply({ done: true, error: msgOf(e) }); }
          return;
        }
        // LibTV 网页一律用系统浏览器：授权页要回调本机 127.0.0.1，内置浏览器里走不通；网站和画布也用系统浏览器，
        // 因为授权 LibTV 账号时是在系统浏览器里登录的，内置浏览器的 Cookie 是分开的，打开会显示未登录。
        // tvc:open-browser（内置浏览器）只给旧版页面留着。
        if (d && d.type === 'tvc:open-external' && frame.value && ev.source === frame.value.contentWindow) {
          const target = browserUrl(d.url);
          if (!target) { sdk.notify.warn(t('只能用系统浏览器打开 LibTV 的网页。')); return; }
          try {
            const r = await sdk.invoke('openExternal', { url: target });
            if (r && r.opened) sdk.notify.info(d.purpose === 'site' ? t('已在系统浏览器打开 LibTV（和授权 LibTV 账号时是同一个浏览器）。') : d.purpose === 'signin' ? t('已在系统浏览器打开 liblib.tv，登录好后回到这里点「授权 LibTV 账号」。') : t('已在系统浏览器打开 LibTV 授权页，授权完成后回到这里点「检查登录状态」。'));
            else window.open(target, '_blank', 'noopener');
          } catch (e) { sdk.notify.warn(msgOf(e)); }
          return;
        }
        if (!d || d.type !== 'tvc:open-browser' || !frame.value || ev.source !== frame.value.contentWindow) return;
        const target = browserUrl(d.url);
        if (!target) { sdk.notify.warn(t('只能在内置浏览器里打开 LibTV 的网页。')); return; }
        try {
          if (await openHostBrowser(target)) sdk.notify.info(t('已在内置浏览器打开 LibTV。'));
          else { window.open(target, '_blank', 'noopener'); sdk.notify.info(t('当前版本没有内置浏览器，已用系统浏览器打开。')); }
        } catch (e) { sdk.notify.warn(msgOf(e)); }
      }
      onMounted(() => { window.addEventListener('message', onFrameMessage); langObserver?.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); load(); });
      onBeforeUnmount(() => { window.removeEventListener('message', onFrameMessage); langObserver?.disconnect(); });

      function backButton() {
        // 不传 fallback：交给宿主的返回规则——从「工作台 → 智能体应用」进来就回原页签，否则回智能体应用首页（/manage?mode=agents）。
        // 以前写死 '/solutions' 会把用户带回已经下线的旧「项目工作台」页面。
        if (hostBack) return h(hostBack);
        return h('button', { type: 'button', class: 'tvc-back', title: t('返回上一步'), 'aria-label': t('返回上一步'), onClick: () => history.back() }, [h('i', { class: 'ri-arrow-left-line', 'aria-hidden': 'true' })]);
      }

      function statusLine() {
        const s = st.status;
        const parts = [];
        if (s && s.version) parts.push(`v${s.version}`);
        if (st.phase === 'error') parts.push(t('本机服务未运行'));
        else if (s && s.running) parts.push(t('本机服务运行中'));
        else parts.push(t('正在启动本机服务…'));
        // LibTV CLI 不在本机时，第一次用到会自动安装（app/local/libtv-cli.mjs），这里不再报「未找到」
        const dot = st.phase === 'error' ? 'bad' : s && s.running ? 'on' : '';
        return h('span', { class: 'tvc-muted', title: s && s.origin ? `${s.origin} · ${s.runtime || ''}` : '' }, [h('i', { class: `tvc-dot ${dot}`, 'aria-hidden': 'true' }), parts.join(' · ')]);
      }

      function stage() {
        if (st.phase === 'ready' && url.value) {
          return h('iframe', {
            key: url.value,
            ref: frame,
            class: 'tvc-frame',
            src: url.value,
            title: t('广告/视频创作工作台'),
            allow: 'clipboard-read; clipboard-write; autoplay; fullscreen',
            referrerpolicy: 'no-referrer',
            onLoad: onFrameLoad,
          });
        }
        if (st.phase === 'error') {
          const s = st.status;
          return h('div', { class: 'tvc-block', role: 'alert' }, [
            h('p', null, [h('strong', null, t('本机服务没能启动'))]),
            h('p', null, st.error),
            s && s.workDir ? h('p', null, [t('工作目录：'), h('code', null, s.workDir)]) : null,
            h('button', { type: 'button', class: 'tvc-link', onClick: load }, t('重试')),
          ]);
        }
        return h('div', { class: 'tvc-loading', role: 'status' }, [h('i', { class: 'ri-loader-4-line tvc-spin', 'aria-hidden': 'true' }), t('正在打开工作台…')]);
      }

      return () => h('div', { class: 'tvc-page', 'data-test': 'tvc-studio-page' }, [
        h('div', { class: 'tvc-bar' }, [
          backButton(),
          h('strong', { class: 'tvc-name' }, t('广告/视频创作工作台')),
          statusLine(),
          h('div', { class: 'tvc-actions' }, [
            h('button', { type: 'button', class: 'tvc-link', disabled: st.busy || st.phase !== 'ready', onClick: openInBrowser }, [h('i', { class: 'ri-external-link-line', 'aria-hidden': 'true' }), t('在浏览器中打开')]),
            h('button', { type: 'button', class: 'tvc-link', disabled: st.busy, onClick: revealWorkDir, title: t('生成用的 CLI（libtv / dreamina）可以放在这个目录') }, [h('i', { class: 'ri-folder-open-line', 'aria-hidden': 'true' }), t('打开工作目录')]),
            h('button', { type: 'button', class: 'tvc-link', disabled: st.busy, onClick: restart }, [h('i', { class: 'ri-restart-line', 'aria-hidden': 'true' }), t('重启服务')]),
          ]),
        ]),
        h('div', { class: 'tvc-stage' }, [stage()]),
      ]);
    },
  });
}

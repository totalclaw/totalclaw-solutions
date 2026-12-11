/**
 * 泰途珠宝设计工作台（渲染入口，ESM）。
 * 版式同创作工作台：宿主左侧主菜单保留；内容区顶栏 = 宿主统一的返回箭头 + 方案名 + 版本 / 服务状态 + 右侧操作，
 * 下面整块嵌入本机服务的工作台页面。不 import 'vue'：用 sdk.vue。返回箭头取宿主模块 PageBackButton，取不到时用自带的。
 * 嵌入页与宿主不同源（127.0.0.1:端口），碰不到宿主窗口的能力桥；要宿主做的事（系统浏览器打开 LibTV 授权页）走 postMessage。
 */
const BACK_KEY = 'apps/desktop-shell/src/renderer/components/PageBackButton.vue';

const CSS = `
.forma-page{flex:1;min-height:0;width:100%;height:100%;display:flex;flex-direction:column;overflow:hidden;background:var(--color-bg-page,var(--color-bg,#fff));color:var(--color-text-primary,#111827)}
.forma-bar{flex-shrink:0;display:flex;align-items:center;gap:8px;padding:8px 14px;border-bottom:1px solid var(--color-border,#e5e7eb);flex-wrap:wrap}
.forma-name{font-size:14px;color:var(--color-text-primary,#111827)}
.forma-muted{color:var(--color-text-muted,#6b7280);font-size:12px;display:inline-flex;align-items:center;gap:5px}
.forma-dot{width:7px;height:7px;border-radius:50%;background:var(--color-text-muted,#9ca3af);display:inline-block}.forma-dot.on{background:var(--color-status-success-fg,#16a34a)}.forma-dot.bad{background:var(--color-status-danger-fg,#dc2626)}
.forma-actions{margin-inline-start:auto;display:flex;gap:6px;flex-wrap:wrap}
.forma-link{border:1px solid var(--color-border,#e5e7eb);border-radius:8px;background:transparent;color:var(--color-text-secondary,#4b5563);cursor:pointer;font:inherit;font-size:12.5px;padding:4px 10px;display:inline-flex;align-items:center;gap:5px}
.forma-link:hover:not(:disabled){color:var(--color-brand,#6366f1);border-color:var(--color-brand,#6366f1)}.forma-link:disabled{opacity:.5;cursor:default}
.forma-link:focus-visible,.forma-back:focus-visible{outline:2px solid var(--color-brand,#6366f1);outline-offset:1px}
.forma-back{width:28px;height:28px;border:1px solid var(--color-border,#e5e7eb);border-radius:8px;background:transparent;color:var(--color-text-secondary,#4b5563);cursor:pointer;display:inline-flex;align-items:center;justify-content:center}
.forma-stage{flex:1;min-height:0;position:relative}
.forma-frame{position:absolute;inset:0;width:100%;height:100%;border:0;display:block;background:#0b0e0b}
.forma-loading{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;color:var(--color-text-muted,#6b7280);font-size:13px;height:100%}
.forma-block{margin:40px auto;max-width:600px;padding:14px 18px;border-radius:10px;background:var(--color-status-danger-bg,#fef2f2);color:var(--color-status-danger-fg,#b91c1c);font-size:13px;line-height:1.6}
.forma-block p{margin:0 0 6px}.forma-block code{font:12px ui-monospace,Menlo,monospace;overflow-wrap:anywhere}
.forma-spin{animation:forma-spin 1s linear infinite}@keyframes forma-spin{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.forma-spin{animation:none}}
`;

export default function createSolution(sdk) {
  const { defineComponent, h, ref, reactive, onMounted, onBeforeUnmount, markRaw } = sdk.vue;
  const t = (s, p) => (sdk.t ? sdk.t(s, p) : s.replace(/\{(\w+)\}/g, (_, k) => (p && p[k] != null ? p[k] : '')));

  if (!document.getElementById('forma-jewelry-css')) {
    const st = document.createElement('style');
    st.id = 'forma-jewelry-css';
    st.textContent = CSS;
    document.head.append(st);
  }

  const hostBack = (() => {
    const m = globalThis.__TOTALCLAW_SDK__?.modules?.[BACK_KEY];
    const c = m && (m.default || m);
    return c && typeof c === 'object' ? markRaw(c) : null;
  })();

  const msgOf = (e) => (e && e.message) || String(e);

  return defineComponent({
    name: 'JewelryWorkbench',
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
          url.value = r.url;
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
        if (r && r.opened) sdk.notify.info(t('已在系统浏览器打开，和工作台里是同一份项目。'));
        else if (r && r.url) sdk.notify.info(r.url);
      }

      async function revealWorkDir() {
        const r = await act('revealWorkDir');
        if (r && !r.opened) sdk.notify.info(r.path);
      }

      // 工作台页面（iframe）里点外链（LibTV 授权页、Tripo / 阿里云百炼控制台）：只认这个 iframe 发来的消息，只开白名单里的网站
      async function onFrameMessage(ev) {
        const d = ev && ev.data;
        if (!d || !frame.value || ev.source !== frame.value.contentWindow) return;
        // 页面里点「从剪贴板粘贴」（填 API Key）：由主进程读剪贴板文字，只回给这个 iframe
        if (d.type === 'forma:clipboard-read') {
          const w = frame.value.contentWindow;
          let reply;
          try { reply = { text: ((await sdk.invoke('readClipboard')) || {}).text || '' }; } catch (e) { reply = { error: msgOf(e) }; }
          try { w.postMessage({ type: 'forma:clipboard-text', id: String(d.id || ''), ...reply }, new URL(url.value).origin); } catch { /* 页面已经换了 */ }
          return;
        }
        // 设计构想「AI 润色」：交给主进程调 qiye-app 主模型，结果只回给这个 iframe
        if (d.type === 'forma:polish') {
          const w = frame.value.contentWindow;
          let reply;
          try {
            const params = Array.isArray(d.params) ? d.params : [];
            reply = { idea: ((await sdk.invoke('polishIdea', { idea: String(d.idea || ''), params })) || {}).idea || '' };
          } catch (e) { reply = { error: msgOf(e) }; }
          try { w.postMessage({ type: 'forma:polish-result', id: String(d.id || ''), ...reply }, new URL(url.value).origin); } catch { /* 页面已经换了 */ }
          return;
        }
        // 「切换项目 → 更改位置」：宿主弹系统选择文件夹窗口，选中的路径只回给这个 iframe
        if (d.type === 'forma:pick-folder') {
          const w = frame.value.contentWindow;
          let reply;
          try {
            reply = { path: ((await sdk.invoke('pickFolder', { defaultPath: String(d.defaultPath || '').slice(0, 1024), title: String(d.title || '') })) || {}).path || '' };
          } catch (e) { reply = { error: msgOf(e) }; }
          try { w.postMessage({ type: 'forma:folder-picked', id: String(d.id || ''), ...reply }, new URL(url.value).origin); } catch { /* 页面已经换了 */ }
          return;
        }
        if (d.type !== 'forma:open-external') return;
        try {
          const raw = String(d.url || '');
          let libtv = false;
          try { libtv = /(^|\.)liblib\.(tv|art|cloud)$/i.test(new URL(raw).hostname); } catch { /* 不是网址，下面会被拦下 */ }
          const r = await sdk.invoke('openExternal', { url: raw });
          if (r && r.opened) sdk.notify.info(libtv ? t('已在系统浏览器打开 LibTV 授权页，授权完成后回到这里点「已完成授权」。') : t('已在系统浏览器打开，拿到 API Key 后回到这里粘贴。'));
          else if (r && r.url) window.open(r.url, '_blank', 'noopener');
        } catch (e) { sdk.notify.warn(msgOf(e)); }
      }
      onMounted(() => { window.addEventListener('message', onFrameMessage); load(); });
      onBeforeUnmount(() => { window.removeEventListener('message', onFrameMessage); });

      function backButton() {
        if (hostBack) return h(hostBack);
        return h('button', { type: 'button', class: 'forma-back', title: t('返回上一步'), 'aria-label': t('返回上一步'), onClick: () => history.back() }, [h('i', { class: 'ri-arrow-left-line', 'aria-hidden': 'true' })]);
      }

      function statusLine() {
        const s = st.status;
        const parts = [];
        if (s && s.version) parts.push(`v${s.version}`);
        if (st.phase === 'error') parts.push(t('本机服务未运行'));
        else if (s && s.running) parts.push(t('本机服务运行中'));
        else parts.push(t('正在启动本机服务…'));
        if (s && s.libtv && !s.libtv.present) parts.push(t('未找到 LibTV CLI'));
        const dot = st.phase === 'error' ? 'bad' : s && s.running ? 'on' : '';
        return h('span', { class: 'forma-muted', title: s && s.origin ? `${s.origin} · ${s.runtime || ''}` : '' }, [h('i', { class: `forma-dot ${dot}`, 'aria-hidden': 'true' }), parts.join(' · ')]);
      }

      function stage() {
        if (st.phase === 'ready' && url.value) {
          return h('iframe', {
            key: url.value,
            ref: frame,
            class: 'forma-frame',
            src: url.value,
            title: t('泰途珠宝设计工作台'),
            allow: 'clipboard-read; clipboard-write; fullscreen',
            allowfullscreen: true,
            referrerpolicy: 'no-referrer',
          });
        }
        if (st.phase === 'error') {
          const s = st.status;
          return h('div', { class: 'forma-block', role: 'alert' }, [
            h('p', null, [h('strong', null, t('本机服务没能启动'))]),
            h('p', null, st.error),
            s && s.workDir ? h('p', null, [t('工作目录：'), h('code', null, s.workDir)]) : null,
            h('button', { type: 'button', class: 'forma-link', onClick: load }, t('重试')),
          ]);
        }
        return h('div', { class: 'forma-loading', role: 'status' }, [h('i', { class: 'ri-loader-4-line forma-spin', 'aria-hidden': 'true' }), t('正在打开工作台…')]);
      }

      return () => h('div', { class: 'forma-page', 'data-test': 'jewelry-workbench-page' }, [
        h('div', { class: 'forma-bar' }, [
          backButton(),
          h('strong', { class: 'forma-name' }, t('泰途珠宝设计工作台')),
          statusLine(),
          h('div', { class: 'forma-actions' }, [
            h('button', { type: 'button', class: 'forma-link', disabled: st.busy || st.phase !== 'ready', onClick: openInBrowser }, [h('i', { class: 'ri-external-link-line', 'aria-hidden': 'true' }), t('在浏览器中打开')]),
            h('button', { type: 'button', class: 'forma-link', disabled: st.busy, onClick: revealWorkDir, title: t('项目、原图和模型保存在这个目录；libtv 也可以放在这里') }, [h('i', { class: 'ri-folder-open-line', 'aria-hidden': 'true' }), t('打开工作目录')]),
            h('button', { type: 'button', class: 'forma-link', disabled: st.busy, onClick: restart }, [h('i', { class: 'ri-restart-line', 'aria-hidden': 'true' }), t('重启服务')]),
          ]),
        ]),
        h('div', { class: 'forma-stage' }, [stage()]),
      ]);
    },
  });
}

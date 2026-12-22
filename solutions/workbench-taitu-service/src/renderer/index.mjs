import { createUi, CSS } from './kit/ui.mjs';

export default function createSolution(sdk) {
  if (!document.getElementById('ak-css')) {
    const st = document.createElement('style');
    st.id = 'ak-css';
    st.textContent = CSS;
    document.head.append(st);
  }
  const api = {
    lang: /^zh/i.test(document.documentElement.lang || navigator.language) ? 'zh' : 'en',
    meta: () => sdk.invoke('meta'), runs: () => sdk.invoke('runs'), run: (id) => sdk.invoke('run', { id }), start: (p) => sdk.invoke('start', JSON.parse(JSON.stringify(p))),
    nav: (p) => sdk.invoke('nav', p), view: (p) => sdk.invoke('view', JSON.parse(JSON.stringify(p))), act: (p) => sdk.invoke('act', JSON.parse(JSON.stringify(p))),
    saveFile: async (f) => { const r = await sdk.invoke('saveFile', f); if (r.saved) sdk.notify.success(r.path); },
    workspace: (p) => sdk.invoke('workspace', p), due: (p) => sdk.invoke('due', p), forget: () => sdk.invoke('forget'), extract: (p) => sdk.invoke('extract', p),
    decide: (id, p) => sdk.invoke('decide', { id, ...p }), cancel: (id) => sdk.invoke('cancel', { id }), remove: (id) => sdk.invoke('delete', { id }),
    exportFile: async (id, file) => { const r = await sdk.invoke('export', { id, file }); if (r.saved) sdk.notify.success(r.path); },
    onRun: (fn) => sdk.on('run', (p) => fn(p.id)),
    webStatus: () => sdk.invoke('web.status'), webStart: () => sdk.invoke('web.start'), webStop: () => sdk.invoke('web.stop'),
  };
  return createUi({ vue: sdk.vue, api });
}

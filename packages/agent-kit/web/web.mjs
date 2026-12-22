import * as vue from './vue.js';
import { createUi, CSS } from './ui.mjs';
const { createApp, h, ref, defineComponent, onMounted } = vue;
async function req(path, body) {
  const res = await fetch(`api/${path}`, body === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const d = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(d.error || `Error ${res.status}`), { status: res.status });
  return d;
}
const hash = new URLSearchParams(location.hash.slice(1));
const api = {
  lang: hash.get('lang') === 'zh' ? 'zh' : 'en',
  meta: () => req('meta'), runs: () => req('runs'), run: (id) => req(`runs/${id}`), start: (p) => req('runs', p),
  nav: (p) => req('nav', p), view: (p) => req('view', p), act: (p) => req('act', p),
  saveFile: async (f) => { const a = document.createElement('a'); a.href = `data:${f.mime};base64,${f.base64}`; a.download = f.name; a.click(); },
  workspace: (p) => req(`workspace?${new URLSearchParams(p)}`), due: (p) => req('due', p), forget: () => req('forget', {}), extract: (p) => req('extract', p),
  decide: (id, p) => req(`runs/${id}/decide`, p), cancel: (id) => req(`runs/${id}/cancel`, {}), remove: (id) => req(`runs/${id}/delete`, {}),
  logUrl: (id) => `api/runs/${id}/log`, fileUrl: (id, n) => `api/runs/${id}/file/${encodeURIComponent(n)}`,
  onRun(fn) { const es = new EventSource('api/events'); es.onmessage = (e) => fn(JSON.parse(e.data).id); return () => es.close(); },
};
const Main = createUi({ vue, api });
const Login = defineComponent({
  emits: ['ok'],
  setup(_, { emit }) {
    const code = ref(hash.get('code') || ''); const err = ref(''); const busy = ref(false);
    const go = async () => { busy.value = true; err.value = ''; try { await req('login', { code: code.value.trim() }); history.replaceState(null, '', location.pathname); emit('ok'); } catch (e) { err.value = e.message; } busy.value = false; };
    onMounted(() => { if (code.value) go(); });
    return () => h('div', { class: 'ak-login' }, [h('form', { class: 'ak-card', onSubmit: (e) => { e.preventDefault(); go(); } }, [h('h1', 'AI agent prototype'), h('p', 'Enter the access code from the submission form. Nothing needs to be installed.'), h('label', { for: 'code' }, 'Access code'), h('input', { id: 'code', value: code.value, autofocus: true, autocomplete: 'off', onInput: (e) => { code.value = e.target.value; } }), h('button', { class: 'ak-btn pri', disabled: busy.value || !code.value }, busy.value ? 'Checking…' : 'Open the agent'), err.value && h('p', { class: 'ak-err', role: 'alert' }, err.value)])]);
  },
});
const st = document.createElement('style'); st.textContent = `html,body,#app{height:100%}${CSS}`; document.head.append(st);
createApp(defineComponent({
  setup() {
    const state = ref('load');
    const check = async () => { try { const m = await api.meta(); document.title = `${m.name} · ${m.award}`; state.value = 'in'; } catch { state.value = 'out'; } };
    onMounted(check);
    return () => (state.value === 'in' ? h(Main) : state.value === 'out' ? h(Login, { onOk: check }) : null);
  },
})).mount('#app');

// 「用一句话找镜头」搜索框（素材语义搜索的界面，引擎见 semantic-search.mjs）：
//   输入一句话 → 没建索引的素材先自动建（每段一张缩略图，带进度，可停止）→ 列出最像的镜头：
//   缩略图、素材名、第几段、时间、相似度，「试看」「加到时间线」交给调用方。
//   模型没装好 / 没配在线模型时显示 ort-loader 的引导块，带用户去「模型配置 → 本地模型」。
// 用法：const s=mountSearch(el,{ids:()=>[素材 id…], onPreview:(id,n)=>…, onAdd:key=>…})；key 是 `${id}~${n}`
import {t,statusText} from './locale.mjs'
import {createSemanticSearch} from './semantic-search.mjs'

const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]))
const clock = s => { const v = Math.max(0, Number(s) || 0); return String(Math.floor(v / 60)).padStart(2, '0') + ':' + (v % 60).toFixed(1).padStart(4, '0') }
const bare = name => String(name || '').replace(/\.(mp4|mov|m4v|webm|mkv)$/i, '')

let engine = null
/** 整个页面共用一个引擎（本地模型只加载一次） */
export const searchEngine = () => (engine ||= createSemanticSearch())

/**
 * @param {HTMLElement} container
 * @param {{ids?:()=>string[], onPreview?:(id:string,n:number)=>void, onAdd?:(key:string)=>void, openModels?:(tab:string,id:string)=>void, topK?:number, placeholder?:string}} o
 */
export function mountSearch(container, o = {}) {
  const eng = searchEngine()
  const st = {q: '', busy: '', progress: null, results: null, error: '', need: '', note: '', label: '', ctrl: null}
  const root = document.createElement('div')
  root.className = 'ss-panel'
  container.append(root)

  function render() {
    const typing = root.querySelector('.ss-input') === document.activeElement
    const bar = st.progress ? `<div class="ss-progress"><span>${esc(st.progress.text)}</span><i><b style="width:${Math.round(100 * st.progress.done / Math.max(1, st.progress.total))}%"></b></i></div>` : ''
    const list = st.results?.length
      ? `<ol class="ss-results">${st.results.map(r => `<li class="ss-hit">
          <span class="ss-thumb">${r.thumb ? `<img src="${esc(r.thumb)}" alt="">` : ''}</span>
          <span class="ss-meta"><b title="${esc(r.name)}">${esc(bare(r.name))}</b><small>#${r.n} · ${clock(r.start)}–${clock(r.end)} · ${t('相似度')} ${Number(r.score).toFixed(2)}</small>${r.text ? `<em>${esc(r.text)}</em>` : ''}</span>
          <span class="ss-acts"><button type="button" class="ss-btn" data-ss="preview" data-id="${esc(r.id)}" data-n="${r.n}">${t('试看')}</button><button type="button" class="ss-btn ss-primary" data-ss="add" data-id="${esc(r.id)}" data-n="${r.n}">${t('加到时间线')}</button></span>
        </li>`).join('')}</ol>`
      : st.results ? `<p class="ss-empty">${t('没有找到相关镜头，换个说法试试。')}</p>` : ''
    root.innerHTML = `<form class="ss-form" role="search">
        <input class="ss-input" type="search" value="${esc(st.q)}" placeholder="${esc(o.placeholder || t('用一句话找镜头，例如：女生拿起口红'))}" aria-label="${t('用一句话找镜头')}" ${st.busy ? 'disabled' : ''}>
        ${st.busy ? `<button type="button" class="ss-btn" data-ss="stop">${t('停止')}</button>` : `<button type="submit" class="ss-btn ss-primary">${t('搜索')}</button>`}
      </form>
      ${st.label ? `<p class="ss-mode">${esc(t(st.label))}</p>` : ''}
      ${bar}
      ${st.need}
      ${st.error ? `<p class="ss-error" role="alert">${esc(statusText(st.error))}</p>` : ''}
      ${st.note ? `<p class="ss-note">${esc(st.note)}</p>` : ''}
      ${list}`
    if (typing) { const el = root.querySelector('.ss-input'); el?.focus(); el?.setSelectionRange(el.value.length, el.value.length) }
  }

  async function run() {
    const q = st.q.trim()
    if (!q || st.busy) return
    st.busy = 'search'; st.error = ''; st.need = ''; st.note = ''; st.progress = null
    const ctrl = st.ctrl = new AbortController()
    render()
    try {
      const m = await eng.mode(!st.label)
      st.label = m.label
      if (m.mode === 'none') {
        const {needModel} = await import('./ort-loader.mjs')
        st.need = needModel(o.openModels ? {openModels: o.openModels} : {}, {feature: 'search', message: m.message})
        st.results = null
        return
      }
      const ids = o.ids ? o.ids().filter(Boolean) : undefined
      if (ids && !ids.length) { st.results = null; st.note = t('素材库里还没有素材。'); return }
      const {items} = await eng.status(ids, m)
      const todo = items.filter(x => x.analyzed && !x.complete)
      const raw = items.filter(x => !x.analyzed).length
      // 没建索引的先建：每段一张缩略图，分批算画面向量
      for (let i = 0; i < todo.length; i++) {
        const it = todo[i]
        const text = t('正在建立画面索引（{0} / {1}）：{2}', i + 1, todo.length, bare(it.name))
        st.progress = {text, done: 0, total: 1}; render()
        await eng.indexItem(it.id, {signal: ctrl.signal, onProgress(done, total) { st.progress = {text: text + ` ${done}/${total}`, done, total}; render() }})
      }
      st.progress = null
      const r = await eng.search(q, {ids, topK: o.topK || 30})
      st.results = r.results
      if (raw) st.note = t('{0} 条素材还没分析，分析后才能搜到。', raw)
    } catch (e) {
      st.progress = null
      if (ctrl.signal.aborted || e.name === 'AbortError') st.note = t('已停止，已建好的索引会保留。')
      else if (e.needModel) {
        eng.reset()
        const {needModel} = await import('./ort-loader.mjs')
        st.need = needModel(o.openModels ? {openModels: o.openModels} : {}, {feature: 'search', message: e.message})
      } else st.error = e.message || t('搜索失败，请重试。')
    } finally {
      st.busy = ''; st.ctrl = null
      render()
    }
  }

  root.addEventListener('submit', ev => { ev.preventDefault(); void run() })
  root.addEventListener('input', ev => { if (ev.target.classList?.contains('ss-input')) st.q = ev.target.value })
  root.addEventListener('click', ev => {
    const b = ev.target.closest?.('[data-ss]')
    if (!b) return
    const what = b.dataset.ss
    if (what === 'stop') { st.ctrl?.abort(); return }
    const id = b.dataset.id, n = Number(b.dataset.n)
    if (what === 'preview') o.onPreview?.(id, n)
    if (what === 'add') o.onAdd?.(id + '~' + n)
  })
  render()

  return {
    /** 模型装好 / 偏好改了之后重新判断用本地还是在线 */
    refresh() { eng.reset(); st.label = ''; st.need = ''; render() },
    focus() { root.querySelector('.ss-input')?.focus() },
    search(text) { st.q = String(text || ''); return run() },
    destroy() { st.ctrl?.abort(); root.remove() },
  }
}

// 品牌资料（页面侧）：宿主当前品牌（泰途AI 等）自动带进来，用户可补充介绍、卖点、受众、调性，或从官网让 AI 整理。
// 整个工作台用同一份：AI 润色提示词、创作工作台「插入品牌介绍」都从这里取。
import {t,statusText} from './locale.mjs'
import {icon} from './icons.mjs'
import {studioHeaders} from './jimeng-account.mjs'
import {briefInsert, hasBrandFacts, mentionsAny} from './brand-core.mjs'

const e = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c])
let cache = null, loading = null
const listeners = new Set()

export async function brandApi(path, body) {
  const r = await fetch('/api/brand/' + path, {method: 'POST', cache: 'no-store', headers: studioHeaders({'Content-Type': 'application/json'}), body: JSON.stringify(body || {})})
  let data = null
  try { data = await r.json() } catch {}
  if (!r.ok) throw new Error(data?.error || t('本机服务没有完成操作（{0}）。', r.status))
  return data
}

/** 品牌资料（缓存；force 重新读） */
export function loadBrand(force = false) {
  if (cache && !force) return Promise.resolve(cache)
  if (loading && !force) return loading
  loading = brandApi('get').then(d => { cache = d; loading = null; for (const f of listeners) f(d); return d }).catch(err => { loading = null; throw err })
  return loading
}
export const brandNow = () => cache
export function onBrand(fn) { listeners.add(fn); return () => listeners.delete(fn) }

/** 文字里提到了自家品牌 */
export function textMentionsBrand(text) {
  if (!cache) return false
  return mentionsAny(text, [cache.profile?.name, ...(cache.host?.names || [])])
}
export const brandFacts = () => !!cache && hasBrandFacts(cache.profile)
export const brandInsertText = max => cache ? briefInsert(cache.profile, max) : ''

/** 宿主把当前品牌的名称发过来：记到本机服务，再刷新 */
let started = false
export function initBrand() {
  if (started) return
  started = true
  addEventListener('message', ev => {
    const d = ev.data
    if (ev.source !== parent || !d || d.type !== 'tvc:brand' || !d.names || typeof d.names !== 'object') return
    brandApi('host', {id: d.id, names: d.names}).then(() => loadBrand(true)).catch(() => {})
  })
  // 只是问一下，不带任何数据
  if (parent !== window) try { parent.postMessage({type: 'tvc:brand?'}, '*') } catch {}
  loadBrand().catch(() => {})
}

/** 打开品牌资料编辑框 */
export async function openBrandPanel({toast} = {}) {
  let d
  try { d = await loadBrand(true) } catch (err) { toast?.(err.message); return }
  const dlg = document.createElement('dialog')
  dlg.className = 'modal widemodal brand-modal'
  const p = d.profile
  const names = (d.host?.names || []).filter((x, i, a) => a.indexOf(x) === i)
  dlg.innerHTML = `<div class="modalhead"><h2 class="modal-title">${t('品牌资料')}</h2><button type="button" class="iconbtn" data-b="close" aria-label="${t('关闭')}">${icon('close', 16)}</button></div>
    <div class="modalbody">
      <div class="br-host">${d.logo ? `<img src="${d.logo}" alt="">` : ''}<div><b>${e(p.name || t('未命名品牌'))}</b><p class="tiny">${names.length ? t('来自系统当前品牌：{0}', e(names.join(' / '))) : t('读不到系统品牌，请手动填写名称。')}</p></div></div>
      <div class="field"><label>${t('从官网整理')}</label><div class="br-site"><input class="input" id="brSite" placeholder="https://" value="${e(p.site)}"><button type="button" class="soft" data-b="site">${icon('wand', 14)} ${t('AI 整理')}</button></div><p class="tiny">${t('读取官网首页文字，由主模型整理成下面几项；只整理网页上写了的内容，整理完可以再改。')}</p></div>
      <div class="br-grid">
        <div class="field"><label for="brName">${t('品牌名称')}</label><input class="input" id="brName" maxlength="40" value="${e(p.name)}"></div>
        <div class="field"><label for="brCompany">${t('公司')}</label><input class="input" id="brCompany" maxlength="60" value="${e(p.company)}"></div>
      </div>
      <div class="field"><label for="brIntro">${t('品牌介绍')}</label><textarea class="textarea" id="brIntro" maxlength="800" rows="4" placeholder="${t('做什么的、给谁用、和别人有什么不同')}">${e(p.intro)}</textarea></div>
      <div class="field"><label for="brPoints">${t('卖点（一行一条）')}</label><textarea class="textarea" id="brPoints" rows="3">${e(p.points.join('\n'))}</textarea></div>
      <div class="br-grid">
        <div class="field"><label for="brAudience">${t('目标客户')}</label><input class="input" id="brAudience" maxlength="120" value="${e(p.audience)}"></div>
        <div class="field"><label for="brTone">${t('调性')}</label><input class="input" id="brTone" maxlength="80" placeholder="${t('如：专业、可靠、有科技感')}" value="${e(p.tone)}"></div>
      </div>
      <div class="field"><label for="brSlogan">${t('口号')}</label><input class="input" id="brSlogan" maxlength="60" value="${e(p.slogan)}"></div>
      <label class="input-check"><input type="checkbox" id="brUse" ${p.useInPrompts ? 'checked' : ''}> ${t('提示词里提到这个品牌时，AI 润色自动带上这些资料')}</label>
      <p class="error" id="brErr" hidden></p>
    </div>
    <div class="modalfoot"><button type="button" class="soft" data-b="close">${t('取消')}</button><button type="button" class="primary" data-b="save">${t('保存')}</button></div>`
  document.body.append(dlg)
  const $ = s => dlg.querySelector(s)
  const err = m => { const x = $('#brErr'); x.hidden = !m; x.textContent = m || '' }
  const read = () => ({name: $('#brName').value, company: $('#brCompany').value, intro: $('#brIntro').value, points: $('#brPoints').value.split('\n'), audience: $('#brAudience').value, tone: $('#brTone').value, slogan: $('#brSlogan').value, site: $('#brSite').value, useInPrompts: $('#brUse').checked})
  const fill = x => { for (const [id, k] of [['#brCompany', 'company'], ['#brIntro', 'intro'], ['#brAudience', 'audience'], ['#brTone', 'tone'], ['#brSlogan', 'slogan']]) if (x[k]) $(id).value = x[k]; if (x.points?.length) $('#brPoints').value = x.points.join('\n') }
  const close = () => { dlg.close(); dlg.remove() }
  dlg.addEventListener('cancel', ev => { ev.preventDefault(); close() })
  dlg.addEventListener('click', async ev => {
    const b = ev.target.closest('[data-b]')?.dataset.b
    if (b === 'close') return close()
    if (b === 'site') {
      const btn = ev.target.closest('button'); btn.disabled = true; btn.innerHTML = '<i class="dot-loader"></i> ' + t('正在整理…'); err('')
      try { fill((await brandApi('from-site', {url: $('#brSite').value})).draft) } catch (x) { err(statusText(x.message)) }
      btn.disabled = false; btn.innerHTML = icon('wand', 14) + ' ' + t('AI 整理')
    }
    if (b === 'save') {
      try { await brandApi('save', {profile: read()}); await loadBrand(true); close(); toast?.(t('品牌资料已保存。')) } catch (x) { err(statusText(x.message)) }
    }
  })
  dlg.showModal()
}

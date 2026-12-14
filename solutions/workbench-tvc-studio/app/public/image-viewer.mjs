import {t} from './locale.mjs'
import {icon} from './icons.mjs'
import {wearableReferencePhoto} from './character-looks.mjs'
import {displayUrl} from './display-url.mjs'

export function refreshAssetPreviews(asset){
  for(const element of document.querySelectorAll('[data-preview-asset="'+CSS.escape(asset.id)+'"]')){
    const source=displayUrl(element.hasAttribute('data-wearable-photo')?wearableReferencePhoto(asset):asset.url)
    const img=element.querySelector('img')
    if(img&&img.getAttribute('src')!==source)img.src=source
    const download=element.querySelector('a[download]')
    if(download)download.href=source
  }
}

export function showImagePreview(thumbnail, downloadName = '') {
  if (!thumbnail?.src) return
  const viewer = document.createElement('dialog')
  viewer.className = 'modal image-viewer'
  const preview=thumbnail.closest('[data-preview-asset]')
  const assetId=preview?.dataset.previewAsset
  if(assetId)viewer.dataset.previewAsset=assetId
  if(preview?.hasAttribute('data-wearable-photo'))viewer.dataset.wearablePhoto=''
  viewer.setAttribute('aria-labelledby', 'image-viewer-title')
  viewer.innerHTML = `<header class="modalhead">
    <h2 class="modal-title" id="image-viewer-title"></h2>
    <button type="button" class="iconbtn" aria-label="${t("关闭图片预览")}">${icon('close', 16)}</button>
  </header>
  <div class="image-viewport" tabindex="0" autofocus role="region" aria-label="${t("图片预览区域，可滚动查看")}">
    <div class="image-canvas"><img draggable="false" alt=""></div>
  </div>
  <footer class="modalfoot">
    <span class="image-dimensions" role="status">${t("正在加载原图…")}</span>
    <div class="image-scales" role="group" aria-label="${t("显示比例")}">
      <button type="button" class="soft" data-mode="actual" aria-pressed="true">${t("原始大小 1:1")}</button>
      <button type="button" class="soft" data-mode="fit" aria-pressed="false">${t("适应窗口")}</button>
    </div>
    <a class="soft" download>${icon('download', 15)}${t("下载原图")}</a>
  </footer>`

  const title = thumbnail.alt || t('图片预览')
  const source = thumbnail.src
  const viewport = viewer.querySelector('.image-viewport')
  const image = viewport.querySelector('img')
  const dimensions = viewer.querySelector('.image-dimensions')
  const download = viewer.querySelector('a')
  viewer.querySelector('h2').textContent = title
  image.alt = title
  image.onload = () => { dimensions.textContent = image.naturalWidth + ' × ' + image.naturalHeight + ' px' }
  image.onerror = () => { dimensions.textContent = t('原图加载失败') }
  image.src = source
  download.href = source
  download.download = downloadName || title

  const sizes = viewer.querySelectorAll('[data-mode]')
  for (const button of sizes) {
    button.onclick = () => {
      viewport.classList.toggle('fit', button.dataset.mode === 'fit')
      for (const option of sizes) option.setAttribute('aria-pressed', String(option === button))
    }
  }
  let drag = null
  viewport.onpointerdown = event => {
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target !== image || viewport.classList.contains('fit')) return
    if (viewport.scrollWidth <= viewport.clientWidth && viewport.scrollHeight <= viewport.clientHeight) return
    drag = {x: event.clientX, y: event.clientY, left: viewport.scrollLeft, top: viewport.scrollTop}
    viewport.setPointerCapture(event.pointerId)
    viewport.classList.add('dragging')
  }
  viewport.onpointermove = event => {
    if (!drag) return
    viewport.scrollLeft = drag.left + drag.x - event.clientX
    viewport.scrollTop = drag.top + drag.y - event.clientY
  }
  viewport.onlostpointercapture = () => {
    drag = null
    viewport.classList.remove('dragging')
  }
  viewer.querySelector('.iconbtn').onclick = () => viewer.close()
  viewer.addEventListener('close', () => viewer.remove(), {once: true})
  document.body.append(viewer)
  viewer.showModal()
}

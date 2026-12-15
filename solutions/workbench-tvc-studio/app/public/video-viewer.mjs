// 视频放大预览：和图片预览同一套弹窗样式，底部给「下载视频」
import {t} from './locale.mjs'
import {icon} from './icons.mjs'

export function showVideoPreview(url, title = '', downloadName = '') {
  if (!url) return
  const viewer = document.createElement('dialog')
  viewer.className = 'modal image-viewer video-viewer'
  viewer.setAttribute('aria-labelledby', 'video-viewer-title')
  viewer.innerHTML = `<header class="modalhead">
    <h2 class="modal-title" id="video-viewer-title"></h2>
    <button type="button" class="iconbtn" aria-label="${t('关闭视频预览')}">${icon('close', 16)}</button>
  </header>
  <div class="video-viewport"><video controls autoplay playsinline></video></div>
  <footer class="modalfoot">
    <span class="image-dimensions" role="status">${t('正在加载视频…')}</span>
    <a class="soft" download>${icon('download', 15)}${t('下载视频')}</a>
  </footer>`
  const name = title || t('视频预览')
  const video = viewer.querySelector('video')
  const info = viewer.querySelector('.image-dimensions')
  viewer.querySelector('h2').textContent = name
  video.onloadedmetadata = () => { info.textContent = video.videoWidth + ' × ' + video.videoHeight + ' · ' + video.duration.toFixed(1) + ' s' }
  video.onerror = () => { info.textContent = t('视频加载失败') }
  video.src = url
  const download = viewer.querySelector('a')
  download.href = url
  download.download = downloadName || name + '.mp4'
  viewer.querySelector('.iconbtn').onclick = () => viewer.close()
  // 关掉时先停播，免得弹窗移除前还有声音
  viewer.addEventListener('close', () => { video.pause(); viewer.remove() }, {once: true})
  document.body.append(viewer)
  viewer.showModal()
}

<template>
  <div class="chl-overlay" role="dialog" aria-modal="true" :aria-label="$t('预览')" data-test="library-preview" @click.self="emit('close')">
    <div class="chl-modal">
      <header class="chl-head">
        <span v-if="item.platform" class="ch-chip">{{ platformName(item.platform) }}</span>
        <strong class="grow ellipsis" :title="item.title">{{ item.title }}</strong>
        <small v-if="total > 1" class="ch-muted" data-test="preview-pos">{{ index + 1 }} / {{ total }}</small>
        <button v-if="total > 1" type="button" class="ch-btn xs" :disabled="index <= 0" :title="$t('上一条（K）')" @click="emit('prev')"><i class="ri-arrow-up-s-line"></i>K</button>
        <button v-if="total > 1" type="button" class="ch-btn xs" :disabled="index >= total - 1" :title="$t('下一条（J）')" @click="emit('next')"><i class="ri-arrow-down-s-line"></i>J</button>
        <button type="button" class="ch-btn xs ghost" :title="$t('关闭（Esc）')" data-test="preview-close" @click="emit('close')"><i class="ri-close-line"></i></button>
      </header>
      <div class="chl-body">
        <section class="chl-stage">
          <video
            v-if="videoPath"
            :key="videoPath"
            class="chl-video"
            :src="mediaUrl(videoPath)"
            controls
            autoplay
            playsinline
            data-test="preview-video"
          ></video>
          <template v-else-if="images.length">
            <img :key="images[page]" class="chl-img" :src="mediaUrl(images[page])" :alt="item.title" data-test="preview-image" />
            <div v-if="images.length > 1" class="chl-pager">
              <button type="button" class="ch-btn xs" :disabled="page <= 0" :title="$t('上一张（←）')" @click="page -= 1"><i class="ri-arrow-left-s-line"></i></button>
              <span>{{ page + 1 }} / {{ images.length }}</span>
              <button type="button" class="ch-btn xs" :disabled="page >= images.length - 1" :title="$t('下一张（→）')" @click="page += 1"><i class="ri-arrow-right-s-line"></i></button>
            </div>
          </template>
          <template v-else>
            <img v-if="item.cover" class="chl-img dim" :src="mediaUrl(item.cover)" :alt="item.title" />
            <p class="chl-empty"><i class="ri-hard-drive-2-line"></i>{{ $t('这条还没有保存到本机，只能看信息；本人作品可以到「链接下载」保存') }}</p>
          </template>
        </section>
        <aside class="chl-side">
          <slot name="info"></slot>
          <div class="chl-actions"><slot name="actions"></slot></div>
          <slot></slot>
        </aside>
      </div>
      <ul v-if="images.length > 1" class="chl-thumbs">
        <li v-for="(p, i) in images" :key="p" :class="{ on: i === page }" @click="page = i"><img :src="mediaUrl(p)" alt="" loading="lazy" /></li>
      </ul>
    </div>
  </div>
</template>

<script setup lang="ts">
/**
 * 汇总预览库 / 下载历史共用的沉浸式预览：同屏播放本地视频、翻阅图集（← / →）、Esc 关闭；
 * 上一条 / 下一条（K / J）由父组件处理（连续审阅要按筛选后的整张列表走）。
 * 遮罩带 role="dialog"：宿主据此把原生的内置浏览器面板暂时收起，不会盖住预览。
 */
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { LibraryItem } from '../../../../shared/creatorHub/types';
import { platformName } from '../shared';
import { isTypingTarget } from './filter';
import { isVideoFile, mediaUrl } from './media';

const props = defineProps<{
  item: Pick<LibraryItem, 'id' | 'title' | 'kind' | 'localPath' | 'images' | 'cover'> & { platform?: string };
  index: number;
  total: number;
}>();
const emit = defineEmits<{ (e: 'close'): void; (e: 'prev'): void; (e: 'next'): void }>();

const page = ref(0);
watch(() => props.item.id, () => { page.value = 0; });

const images = computed(() => (props.item.images?.length ? props.item.images : props.item.kind === 'images' && props.item.localPath ? [props.item.localPath] : []));
const videoPath = computed(() => (props.item.kind !== 'images' && isVideoFile(props.item.localPath) ? props.item.localPath || '' : ''));

function onKey(e: KeyboardEvent): void {
  if (isTypingTarget(e.target) || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') { e.preventDefault(); emit('close'); return; }
  if (!images.value.length) return;
  if (e.key === 'ArrowRight') { e.preventDefault(); page.value = Math.min(images.value.length - 1, page.value + 1); }
  if (e.key === 'ArrowLeft') { e.preventDefault(); page.value = Math.max(0, page.value - 1); }
}
onMounted(() => window.addEventListener('keydown', onKey));
onBeforeUnmount(() => window.removeEventListener('keydown', onKey));
</script>

<style scoped>
.chl-overlay { position: fixed; inset: 0; z-index: 300; background: rgba(15, 23, 42, .62); display: flex; align-items: center; justify-content: center; padding: 3vh 3vw; }
.chl-modal { width: min(1280px, 100%); height: min(860px, 94vh); background: var(--color-bg-card); border-radius: var(--radius-6); border: 1px solid var(--color-border); display: grid; grid-template-rows: auto minmax(0, 1fr) auto; overflow: hidden; box-shadow: var(--shadow-card); }
.chl-head { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid var(--color-border); }
.chl-body { display: grid; grid-template-columns: minmax(0, 1fr) 340px; min-height: 0; }
.chl-stage { position: relative; display: flex; align-items: center; justify-content: center; background: #0b0f17; min-height: 0; overflow: hidden; }
.chl-video, .chl-img { max-width: 100%; max-height: 100%; object-fit: contain; display: block; }
.chl-img.dim { opacity: .55; }
.chl-pager { position: absolute; bottom: 12px; left: 50%; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; padding: 4px 10px; border-radius: var(--radius-pill); background: rgba(15, 23, 42, .7); color: #fff; font-size: 12.5px; }
.chl-empty { position: absolute; inset: auto 16px 16px 16px; margin: 0; color: #e5e7eb; font-size: 13px; display: flex; gap: 6px; align-items: center; justify-content: center; text-align: center; }
.chl-side { border-inline-start: 1px solid var(--color-border); padding: 12px 14px; overflow-y: auto; display: grid; align-content: start; gap: 10px; }
.chl-actions { display: flex; flex-wrap: wrap; gap: 6px; }
.chl-thumbs { list-style: none; margin: 0; padding: 8px 12px; display: flex; gap: 6px; overflow-x: auto; border-top: 1px solid var(--color-border); }
.chl-thumbs li { flex: 0 0 auto; width: 56px; height: 56px; border-radius: var(--radius-4); overflow: hidden; border: 2px solid transparent; cursor: pointer; }
.chl-thumbs li.on { border-color: var(--color-brand); }
.chl-thumbs img { width: 100%; height: 100%; object-fit: cover; }
@media (max-width: 900px) { .chl-body { grid-template-columns: 1fr; grid-template-rows: minmax(0, 1fr) auto; } .chl-side { border-inline-start: 0; border-top: 1px solid var(--color-border); max-height: 40vh; } }
</style>

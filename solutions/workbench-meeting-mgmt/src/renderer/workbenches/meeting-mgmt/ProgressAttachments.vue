<template>
  <div v-if="(attachments && attachments.length) || (links && links.length)" class="mm-pa" data-test="mm-progress-attachments">
    <ul v-if="images.length" class="mm-pa__imgs">
      <li v-for="a in images" :key="a.id">
        <button type="button" :title="a.name" :data-test="`mm-att-img-${a.id}`" @click="open(a)">
          <img v-if="thumbs[a.id]" :src="thumbs[a.id]" :alt="a.name" />
          <i v-else class="ri-image-line" aria-hidden="true"></i>
        </button>
      </li>
    </ul>
    <ul v-if="files.length" class="mm-pa__files">
      <li v-for="a in files" :key="a.id">
        <button type="button" class="ss-link" :data-test="`mm-att-file-${a.id}`" @click="open(a)"><i class="ri-attachment-2" aria-hidden="true"></i>{{ a.name }}</button>
        <small>{{ fmtSize(a.size) }}</small>
      </li>
    </ul>
    <ul v-if="links && links.length" class="mm-pa__links">
      <li v-for="(l, i) in links" :key="i">
        <button type="button" class="ss-link" :title="l" :data-test="`mm-att-link-${i}`" @click="openExternalUrl(l)"><i class="ri-link" aria-hidden="true"></i>{{ shortUrl(l) }}</button>
      </li>
    </ul>
    <p v-if="error" class="ss-note warn"><i class="ri-alert-line"></i>{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 进展里的附件和链接（2.1.0）：图片显示缩略图（task.attachment.preview 取 data: 地址），点开用本机程序打开；
 * 其它文件显示文件名和大小，点了用本机程序打开（task.attachment.open）；链接用系统浏览器打开。
 * lazy（2.2.0）：放在默认收起的「记录与历史」里时先不取缩略图，展开（lazy 变 false）后才取，每张只取一次。
 */
import { computed, onMounted, reactive, ref, watch } from 'vue';
import type { MmAttachment } from '../../../shared/meetingMgmt/types';
import { errorMessage, mm, openExternalUrl } from './shared';

const props = defineProps<{ taskId: string; attachments?: MmAttachment[]; links?: string[]; lazy?: boolean }>();
const images = computed(() => (props.attachments ?? []).filter((a) => a.kind === 'image'));
const files = computed(() => (props.attachments ?? []).filter((a) => a.kind !== 'image'));
const thumbs = reactive<Record<string, string>>({});
const error = ref('');
const asked = new Set<string>();

function loadThumbs(): void {
  if (props.lazy) return;
  for (const a of images.value) {
    if (asked.has(a.id)) continue;
    asked.add(a.id);
    void mm<string | null>('task.attachment.preview', { id: props.taskId, fileId: a.id }).then((url) => { if (url) thumbs[a.id] = url; }).catch(() => { /* 缩略图取不到就显示图标 */ });
  }
}
onMounted(loadThumbs);
watch(() => props.lazy, loadThumbs);

async function open(a: MmAttachment): Promise<void> {
  error.value = '';
  try { await mm('task.attachment.open', { id: props.taskId, fileId: a.id }); } catch (e) { error.value = errorMessage(e); }
}

function fmtSize(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}
function shortUrl(u: string): string {
  try { const x = new URL(u); const rest = `${x.pathname}${x.search}`; return `${x.host}${rest.length > 24 ? `${rest.slice(0, 24)}…` : rest === '/' ? '' : rest}`; } catch { return u.slice(0, 40); }
}
</script>

<style scoped>
.mm-pa { display: grid; gap: 6px; margin-top: 4px; }
.mm-pa ul { list-style: none; margin: 0; padding: 0; }
.mm-pa__imgs { display: flex; flex-wrap: wrap; gap: 6px; }
.mm-pa__imgs button { width: 64px; height: 64px; padding: 0; border-radius: var(--radius-3); border: 1px solid var(--color-border); background: var(--color-bg-hover); overflow: hidden; cursor: zoom-in; display: grid; place-items: center; color: var(--color-text-secondary); font-size: 20px; }
.mm-pa__imgs img { width: 100%; height: 100%; object-fit: cover; display: block; }
.mm-pa__files, .mm-pa__links { display: grid; gap: 2px; }
.mm-pa__files li, .mm-pa__links li { display: flex; align-items: center; gap: 8px; min-width: 0; font-size: 12.5px; }
.mm-pa__files .ss-link, .mm-pa__links .ss-link { display: inline-flex; align-items: center; gap: 4px; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-pa__files small { color: var(--color-text-secondary); flex: 0 0 auto; }
</style>

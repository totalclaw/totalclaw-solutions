<template>
  <div class="mm-pai" data-test="mm-attach-input">
    <div class="mm-pai__row">
      <span>{{ $t('附件') }}</span>
      <button type="button" class="ss-btn sm" :disabled="disabled || files.length >= MAX_FILES" data-test="mm-attach-pick" @click="pick"><i class="ri-attachment-2" aria-hidden="true"></i>{{ $t('选择文件') }}</button>
      <small class="ss-muted">{{ $t('文件、图片都行；单个不超过 50MB，最多 {n} 个', { n: MAX_FILES }) }}</small>
    </div>
    <ul v-if="files.length" class="mm-pai__files">
      <li v-for="(f, i) in files" :key="f.path" :class="{ bad: tooBig(f) }">
        <i :class="f.image ? 'ri-image-line' : 'ri-file-line'" aria-hidden="true"></i>
        <span :title="f.name">{{ f.name }}</span>
        <small>{{ fmtSize(f.size) }}<template v-if="tooBig(f)"> · {{ $t('超过 50MB') }}</template></small>
        <button type="button" class="mm-pai__x" :aria-label="$t('移除')" :data-test="`mm-attach-remove-${i}`" @click="remove(i)"><i class="ri-close-line"></i></button>
      </li>
    </ul>
    <label class="ss-field">
      <span>{{ $t('链接（每行一个）') }}</span>
      <textarea v-model="linkText" rows="2" :placeholder="'https://'" :disabled="disabled" data-test="mm-attach-links"></textarea>
    </label>
    <p v-if="error" class="ss-note warn" data-test="mm-attach-error"><i class="ri-alert-line"></i>{{ error }}</p>
  </div>
</template>

<script setup lang="ts">
/**
 * 进展的附件和链接输入（2.1.0）：电脑端用系统选择框选文件（task.pickAttachments，只回文件名、大小和路径），
 * 提交时由调用方把 paths() / links() 带进 task.progress / task.complete。链接只收 http(s)，最多 10 个。
 * seed / snapshot()（2.2.0）：从「更新进度」改为「标记完成」时，已经选好的附件和链接带过去，不用重选。
 */
import { computed, ref, watch } from 'vue';
import { t as i18nT } from '../../i18n';
import { errorMessage, mm } from './shared';

export interface ProgressAttachSnapshot { files: Array<{ path: string; name: string; size: number; image: boolean }>; linkText: string }
const props = defineProps<{ disabled?: boolean; seed?: ProgressAttachSnapshot | null }>();
/** 选的文件、填的链接变了（会议助手的卡片按它判断能不能提交，2.16.0） */
const emit = defineEmits<{ (e: 'change', s: ProgressAttachSnapshot): void }>();

interface Picked { path: string; name: string; size: number; image: boolean }
const MAX_FILES = 10;
const MAX_LINKS = 10;
const MAX_BYTES = 50 * 1024 * 1024;
const files = ref<Picked[]>(props.seed?.files ? props.seed.files.slice(0, MAX_FILES).map((f) => ({ ...f })) : []);
const linkText = ref(props.seed?.linkText ?? '');
const error = ref('');

const tooBig = (f: Picked) => f.size > MAX_BYTES;

async function pick(): Promise<void> {
  error.value = '';
  try {
    const got = await mm<Picked[]>('task.pickAttachments');
    const next = [...files.value];
    for (const f of got ?? []) if (!next.some((x) => x.path === f.path)) next.push(f);
    if (next.length > MAX_FILES) error.value = i18nT('每条进展最多 {n} 个附件，多出来的没加上', { n: MAX_FILES });
    files.value = next.slice(0, MAX_FILES);
  } catch (e) {
    error.value = errorMessage(e);
  }
}
function remove(i: number): void { files.value = files.value.filter((_, k) => k !== i); }

const linkList = computed(() => linkText.value.split(/\n+/).map((x) => x.trim()).filter(Boolean));

/** 提交前核对：超大文件、链接格式；返回错误文字（没问题返回空串） */
function check(): string {
  if (files.value.some(tooBig)) return i18nT('有附件超过 50MB，请先移除');
  if (linkList.value.length > MAX_LINKS) return i18nT('每条进展最多 {n} 个链接', { n: MAX_LINKS });
  for (const l of linkList.value) {
    let ok = false;
    try { const u = new URL(l); ok = u.protocol === 'http:' || u.protocol === 'https:'; } catch { ok = false; }
    if (!ok) return i18nT('链接格式不对：{p0}', { p0: l.slice(0, 60) });
  }
  return '';
}

function fmtSize(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n < 1024 * 1024) return `${Math.max(1, Math.round(n / 1024))} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

watch([files, linkText], () => emit('change', { files: files.value.map((f) => ({ ...f })), linkText: linkText.value }), { deep: true });

defineExpose({
  paths: () => files.value.map((f) => f.path),
  links: () => linkList.value,
  check,
  setError: (msg: string) => { error.value = msg; },
  snapshot: (): ProgressAttachSnapshot => ({ files: files.value.map((f) => ({ ...f })), linkText: linkText.value }),
});
</script>

<style scoped>
.mm-pai { display: grid; gap: 8px; }
.mm-pai__row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; font-size: 12.5px; }
.mm-pai__row > span { color: var(--color-text-secondary); }
.mm-pai__row small { font-size: 12px; }
.mm-pai__files { list-style: none; margin: 0; padding: 0; display: grid; gap: 4px; }
.mm-pai__files li { display: flex; align-items: center; gap: 6px; min-width: 0; padding: 4px 8px; border-radius: var(--radius-3); background: var(--color-bg-card); border: 1px solid var(--color-border-subtle); font-size: 12.5px; }
.mm-pai__files li.bad { border-color: var(--color-danger); }
.mm-pai__files li span { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.mm-pai__files li small { color: var(--color-text-secondary); flex: 0 0 auto; }
.mm-pai__files li.bad small { color: var(--color-danger); }
.mm-pai__x { border: none; background: none; cursor: pointer; color: var(--color-text-secondary); padding: 2px; display: grid; place-items: center; }
.mm-pai__x:hover { color: var(--color-danger); }
</style>

/**
 * 按发言导出录音（2.0.13 起在「转写原文」，2026-12-02 并进「发言确认」）：
 *   - 每段「导出这段」；「选择发言导出」进入勾选：按发言人筛选、全选当前列表（= 某个发言人的全部发言）、勾选跨筛选保留；
 *   - 「同时导出文字」：生成同名 .txt；
 *   - 文字记录导入的会议没有录音：按钮置灰并说明原因。
 * 截取、拼接、保存框都在主进程（meeting.exportClips，只在电脑端）。
 */
import { computed, ref, watch } from 'vue';
import type { MmMeetingDetail } from './meetingUi';
import { speakerName } from './meetingUi';
import { errorMessage, mm } from './shared';
import { t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { clipSelectionSec, speakerGroups } from './pagesLogic';

export interface ClipResult { name: string; segments: number; durationSec: number; note?: string; textName?: string }

export function useClipExport(detail: () => MmMeetingDetail, hasAudio: () => boolean) {
  const notif = useNotificationStore();
  const noAudioText = i18nT('这场会议是文字记录导入的，没有录音可以导出');
  const picking = ref(false);
  const picked = ref<Set<string>>(new Set());
  const speakerFilter = ref('');
  const withText = ref(false);
  const busy = ref<string>('');
  const error = ref('');
  const result = ref<ClipResult | null>(null);

  const transcript = computed(() => [...detail().meeting.segments].sort((a, b) => a.start - b.start));
  const nameOf = (label: string): string => speakerName(detail(), label);
  const speakers = computed(() => speakerGroups(transcript.value, nameOf));
  const selectedList = computed(() => transcript.value.filter((s) => picked.value.has(s.id)));
  const selectedSec = computed(() => clipSelectionSec(selectedList.value));

  // 重新转写后段落变了：选择里去掉已经不存在的段
  watch(() => detail().meeting.segments.map((s) => s.id).join(','), () => {
    const ids = new Set(detail().meeting.segments.map((s) => s.id));
    const next = new Set([...picked.value].filter((id) => ids.has(id)));
    if (next.size !== picked.value.size) picked.value = next;
  });
  watch(() => detail().meeting.id, () => {
    picked.value = new Set(); speakerFilter.value = ''; picking.value = false; result.value = null; error.value = '';
  });

  function togglePicking(): void {
    picking.value = !picking.value;
    if (!picking.value) speakerFilter.value = '';
  }
  function togglePick(id: string): void {
    const next = new Set(picked.value);
    if (next.has(id)) next.delete(id); else next.add(id);
    picked.value = next;
  }
  /** 全选当前列表里看得到的段（已勾的保留） */
  function selectAll(ids: string[]): void {
    const next = new Set(picked.value);
    for (const id of ids) next.add(id);
    picked.value = next;
  }
  function clearSelection(): void {
    picked.value = new Set();
  }

  async function run(segmentIds: string[], key: string): Promise<void> {
    if (!hasAudio() || busy.value || !segmentIds.length) return;
    busy.value = key;
    error.value = '';
    try {
      const r = await mm<ClipResult | null>('meeting.exportClips', { id: detail().meeting.id, segmentIds, withText: withText.value });
      if (!r) return; // 保存框取消
      result.value = r;
      notif.success(i18nT('已导出：{name}', { name: r.name }));
    } catch (e) {
      error.value = errorMessage(e);
      notif.error(error.value);
    } finally {
      busy.value = '';
    }
  }
  const exportOne = (id: string): Promise<void> => run([id], id);
  /** 按时间顺序发给主进程 */
  const exportSelected = (): Promise<void> => run(selectedList.value.map((s) => s.id), 'many');

  return {
    noAudioText, picking, picked, speakerFilter, withText, busy, error, result,
    transcript, nameOf, speakers, selectedList, selectedSec,
    togglePicking, togglePick, selectAll, clearSelection, exportOne, exportSelected,
  };
}

<template>
  <section ref="rootEl" class="mm-min" :class="`is-${view}`" data-test="mm-minutes" :data-view="view">
    <div class="mm-min__bar">
      <div v-if="view === 'speeches' && ownCount > 0" class="mm-seg-switch" role="tablist">
        <button type="button" role="tab" :class="{ on: scope === 'mine' }" :aria-selected="scope === 'mine'" data-test="mm-minutes-mine" @click="scope = 'mine'">{{ $t('我的发言 {n}', { n: ownCount }) }}</button>
        <button type="button" role="tab" :class="{ on: scope === 'all' }" :aria-selected="scope === 'all'" data-test="mm-minutes-all" @click="scope = 'all'">{{ $t('全部发言') }}</button>
      </div>
      <span class="ss-muted">{{ hintText }}</span>
      <span class="mm-grow"></span>
      <!-- 发言确认（2.1.1 整理成一行）：对照转写原文留在外面；导出相关的收进「⋯」（选择发言导出 / 导出录音 / 同时导出文字） -->
      <template v-if="view === 'speeches' && m.segments.length">
        <label v-if="editedCount" class="mm-min__check" :title="$t('改过的段下面显示转写时的原文')">
          <input v-model="showOriginal" type="checkbox" data-test="mm-show-original" />{{ $t('对照转写原文（{n} 段改过）', { n: editedCount }) }}
        </label>
        <!-- 行尾按钮（会议详情放「AI 帮我过一遍我的发言」，2.5.1）：和「⋯」排一起 -->
        <slot name="bar-end" />
        <button
          v-if="hasAudio"
          type="button"
          class="mm-min__more"
          :class="{ on: !!toolMenu }"
          :aria-label="$t('更多操作')"
          :title="$t('更多操作')"
          aria-haspopup="menu"
          :aria-expanded="!!toolMenu"
          data-test="mm-minutes-more"
          @click.stop="toggleToolMenu('speech-tools', $event)"
        ><i class="ri-more-fill" aria-hidden="true"></i></button>
      </template>
      <Teleport to="body">
        <div
          v-if="toolMenu"
          :ref="setToolMenuEl"
          class="mm-min-menu"
          role="menu"
          :aria-label="$t('更多操作')"
          :dir="toolMenu.dir"
          :style="toolMenuStyle"
          data-test="mm-minutes-menu"
          @keydown="onToolMenuKey"
        >
          <button type="button" role="menuitem" data-test="mm-clip-select-toggle" @click="closeToolMenu(); clips.togglePicking()">
            <i class="ri-checkbox-multiple-line" aria-hidden="true"></i>{{ clips.picking ? $t('退出选择') : $t('选择发言导出') }}
          </button>
          <button type="button" role="menuitem" :disabled="exporting" data-test="mm-minutes-export-audio" @click="closeToolMenu(); exportAudio()">
            <i :class="exporting ? 'ri-loader-4-line spin' : 'ri-download-2-line'" aria-hidden="true"></i>{{ $t('导出录音') }}
          </button>
          <button type="button" role="menuitemcheckbox" :aria-checked="clips.withText" data-test="mm-clip-with-text" @click="clips.withText = !clips.withText">
            <i :class="clips.withText ? 'ri-checkbox-line' : 'ri-checkbox-blank-line'" aria-hidden="true"></i>{{ $t('同时导出文字') }}
          </button>
        </div>
      </Teleport>
    </div>
    <template v-if="view === 'speeches' && m.segments.length">
      <div v-if="clips.picking" class="mm-min__clipbar" data-test="mm-clip-bar">
        <select v-if="scope === 'all'" v-model="clips.speakerFilter" class="mm-min__sel" :aria-label="$t('按发言人筛选')" data-test="mm-clip-speaker">
          <option value="">{{ $t('全部发言人（{n} 段）', { n: clips.transcript.length }) }}</option>
          <option v-for="sp in clips.speakers" :key="sp.name" :value="sp.name">{{ $t('{name}（{n} 段）', { name: sp.name, n: sp.count }) }}</option>
        </select>
        <button type="button" class="ss-btn sm" :disabled="!speechList.length" data-test="mm-clip-all" @click="clips.selectAll(speechList.map((x) => x.id))">
          {{ clips.speakerFilter && scope === 'all' ? $t('全选 {name} 的 {n} 段', { name: clips.speakerFilter, n: speechList.length }) : $t('全选 {n} 段', { n: speechList.length }) }}
        </button>
        <span class="mm-min__count" data-test="mm-clip-count">{{ $t('已选 {n} 段 · 共 {t}', { n: clips.selectedList.length, t: fmtClock(clips.selectedSec) }) }}</span>
        <button v-if="clips.selectedList.length" type="button" class="ss-link" data-test="mm-clip-clear" @click="clips.clearSelection()">{{ $t('清空选择') }}</button>
        <span class="mm-grow"></span>
        <button type="button" class="ss-btn sm" data-test="mm-clip-exit" @click="clips.togglePicking()">{{ $t('退出选择') }}</button>
        <button type="button" class="ss-btn sm primary" :disabled="!clips.selectedList.length || !!clips.busy || !hasAudio" data-test="mm-clip-export" @click="exportSelectedClips">
          <i :class="clips.busy === 'many' ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('导出所选 {n} 段', { n: clips.selectedList.length }) }}
        </button>
      </div>
      <p v-if="clips.result" class="ss-note" :class="clips.result.note ? 'warn' : 'ok'" data-test="mm-clip-result">
        <i :class="clips.result.note ? 'ri-alert-line' : 'ri-checkbox-circle-line'"></i>
        <span>{{ $t('已导出 {name}（{n} 段，时长 {t}）', { name: clips.result.name, n: clips.result.segments, t: fmtClock(clips.result.durationSec) }) }}<template v-if="clips.result.textName">{{ $t('，文字：{name}', { name: clips.result.textName }) }}</template></span>
        <small v-if="clips.result.note" class="mm-min__why" data-test="mm-clip-note">{{ clips.result.note }}</small>
      </p>
      <p v-if="clips.error" class="ss-note danger" data-test="mm-clip-error"><i class="ri-error-warning-line"></i>{{ errorText(clips.error) }}</p>
    </template>

    <p v-if="!m.segments.length" class="mm-min__empty">{{ $t('还没有纪要内容：上传会议文件、处理完成后在这里按议题整理') }}</p>

    <!-- 纪要内容：按议题（全部发言） -->
    <template v-else-if="view === 'topics'">
      <div v-for="b in visibleBlocks" :key="b.id" class="mm-topic" :class="{ open: isOpen(b.id) }" :data-test="`mm-topic-${b.id}`">
        <button type="button" class="mm-topic__head" :aria-expanded="isOpen(b.id)" @click="toggle(b.id)">
          <i :class="isOpen(b.id) ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'"></i>
          <strong>{{ b.id === '__rest' ? b.title : $t('议题{n} · {title}', { n: topicNo(b.origIndex), title: b.title }) }}</strong>
          <small>{{ $t('{n} 段', { n: b.segmentIds.length }) }}<template v-if="!isOpen(b.id) && b.speakers.length"> · {{ b.speakers.join(listSeparator()) }}</template></small>
        </button>
        <div v-if="isOpen(b.id)" class="mm-topic__body">
          <template v-for="sid in b.segmentIds" :key="sid">
            <div v-if="segById.get(sid)" v-bind="segAttrs(sid)">
              <span class="mm-av" :style="{ background: avatarOf(nameOfSeg(sid)).color }">{{ avatarOf(nameOfSeg(sid)).text }}</span>
              <div class="mm-seg__body">
                <div class="mm-seg__who">
                  <span class="mm-seg__name">{{ nameOfSeg(sid) }}</span>
                  <span v-if="tagOfSeg(sid)" class="mm-mini">{{ tagOfSeg(sid) }}</span>
                  <button v-if="hasAudio" type="button" class="mm-play" :class="{ on: playingId === sid }" :title="playingId === sid ? $t('暂停') : $t('播放这段原声')" :data-test="`mm-seg-play-${sid}`" @click="togglePlay(sid)"><i :class="playIcon(sid)"></i><time>{{ fmtClock(segById.get(sid)!.start) }}</time></button>
                  <time v-else>{{ fmtClock(segById.get(sid)!.start) }}</time>
                  <span v-if="isOwn(sid)" class="mm-mini brand">{{ $t('本人') }}</span>
                  <span v-if="segById.get(sid)!.originalText !== undefined && segById.get(sid)!.originalText !== segById.get(sid)!.text" class="mm-mini" :title="$t('原文：{t}', { t: segById.get(sid)!.originalText || '' })">{{ $t('已修改') }}</span>
                  <span v-if="segById.get(sid)!.originalSpeakerLabel !== undefined" class="mm-mini" :title="$t('识别时是 {l}', { l: segById.get(sid)!.originalSpeakerLabel })">{{ $t('已改发言人') }}</span>
                  <span v-if="segById.get(sid)!.disputed" class="mm-mini warn" :title="segById.get(sid)!.disputed!.note || ''" :data-test="`mm-seg-disputed-${sid}`">{{ $t('发言人说不是本人') }}</span>
                </div>
                <SegmentSpeakerPicker v-if="speakerId === sid && canMoveSpeaker" :detail="detail" :segment-id="sid" @done="onMoved" />
                <template v-if="editingId === sid && canEdit(sid)">
                  <textarea v-model="draft" class="mm-seg__edit" rows="3" :data-test="`mm-seg-edit-${sid}`"></textarea>
                  <div class="ss-actions">
                    <button type="button" class="ss-btn sm primary" :disabled="busy || !draft.trim()" :data-test="`mm-seg-save-${sid}`" @click="saveEdit(sid)"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('保存') }}</button>
                    <button type="button" class="ss-link" @click="editingId = ''">{{ $t('取消') }}</button>
                  </div>
                </template>
                <p v-else class="mm-seg__text">{{ segById.get(sid)!.text }}</p>
                <div v-if="returningId === sid && canReturn(sid)" class="mm-seg__return">
                  <input v-model="returnNote" type="text" :placeholder="$t('退回原因（发言人会看到），例如：这段数字需要核实')" :data-test="`mm-seg-return-note-${sid}`" />
                  <button type="button" class="ss-btn sm danger" :disabled="busy" :data-test="`mm-seg-return-ok-${sid}`" @click="doReturn(sid)">{{ $t('确认退回') }}</button>
                  <button type="button" class="ss-link" @click="returningId = ''">{{ $t('取消') }}</button>
                </div>
              </div>
              <div v-if="editingId !== sid && returningId !== sid && speakerId !== sid && opsVisible(sid)" class="mm-seg__ops">
                <button v-if="canKeep(sid)" type="button" class="mm-op" :data-test="`mm-seg-keep-${sid}`" @click="keepDisputed(sid)"><i class="ri-user-follow-line"></i>{{ $t('确认就是本人') }}</button>
                <button v-if="canMoveSpeaker" type="button" class="mm-op" :data-test="`mm-seg-move-${sid}`" @click="startMove(sid)"><i class="ri-user-shared-line"></i>{{ $t('改发言人') }}</button>
                <button v-if="canEdit(sid)" type="button" class="mm-op" :data-test="`mm-seg-modify-${sid}`" @click="startEdit(sid)"><i class="ri-pencil-line"></i>{{ $t('修改') }}</button>
                <button v-if="canDispute(sid)" type="button" class="mm-op" :data-test="`mm-seg-dispute-${sid}`" @click="dispute(sid)"><i :class="isDisputedByMe(sid) ? 'ri-arrow-go-back-line' : 'ri-user-unfollow-line'"></i>{{ isDisputedByMe(sid) ? $t('撤回「不是我」') : $t('这段不是我') }}</button>
                <button v-if="canReturn(sid)" type="button" class="mm-op danger" :data-test="`mm-seg-return-${sid}`" @click="startReturn(sid)">{{ $t('退回给发言人') }}</button>
              </div>
            </div>
          </template>
        </div>
      </div>
    </template>

    <!-- 发言确认：按时间顺序（我的发言 / 全部发言；选择导出时可按发言人筛） -->
    <p v-else-if="!speechList.length" class="mm-min__empty" data-test="mm-speeches-empty">{{ $t('{name} 没有发言', { name: clips.speakerFilter }) }}</p>
    <div v-else class="mm-timeline">
      <template v-for="s in speechList" :key="s.id">
        <div v-if="scope === 'mine' && ctxOf(s.id).length" class="mm-ctx" :data-test="`mm-ctx-${s.id}`">
          <button type="button" class="mm-ctx__btn" :aria-expanded="isCtxOpen(s.id)" :data-test="`mm-ctx-toggle-${s.id}`" @click="toggleCtx(s.id)">
            <i :class="isCtxOpen(s.id) ? 'ri-arrow-down-s-line' : 'ri-arrow-right-s-line'"></i>
            <span>{{ isCtxOpen(s.id) ? $t('收起前情（{n} 条上文）', { n: ctxOf(s.id).length }) : $t('展开前情（{n} 条上文）', { n: ctxOf(s.id).length }) }}</span>
          </button>
          <div v-if="isCtxOpen(s.id)" class="mm-ctx__list" :data-test="`mm-ctx-list-${s.id}`">
            <div v-for="c in ctxOf(s.id)" :key="c.id" class="mm-ctx__item" :data-test="`mm-ctx-seg-${c.id}`">
              <span class="mm-av xs" :style="{ background: avatarOf(nameOfSeg(c.id)).color }">{{ avatarOf(nameOfSeg(c.id)).text }}</span>
              <div class="mm-ctx__body">
                <div class="mm-seg__who">
                  <span class="mm-seg__name">{{ nameOfSeg(c.id) }}</span>
                  <button v-if="hasAudio" type="button" class="mm-play" :class="{ on: playingId === c.id }" :title="playingId === c.id ? $t('暂停') : $t('播放这段原声')" :data-test="`mm-ctx-play-${c.id}`" @click="togglePlay(c.id)"><i :class="playIcon(c.id)"></i><time>{{ fmtClock(c.start) }}</time></button>
                  <time v-else>{{ fmtClock(c.start) }}</time>
                </div>
                <p class="mm-ctx__text">{{ c.text }}</p>
              </div>
            </div>
          </div>
        </div>
        <div v-bind="segAttrs(s.id)">
          <input v-if="clips.picking" type="checkbox" class="mm-seg__pick" :checked="clips.picked.has(s.id)" :aria-label="$t('选择这段发言')" :data-test="`mm-clip-pick-${s.id}`" @change="clips.togglePick(s.id)" />
          <span class="mm-av" :style="{ background: avatarOf(nameOfSeg(s.id)).color }">{{ avatarOf(nameOfSeg(s.id)).text }}</span>
          <div class="mm-seg__body">
            <div class="mm-seg__who">
              <span class="mm-seg__name">{{ nameOfSeg(s.id) }}</span>
              <span v-if="tagOfSeg(s.id)" class="mm-mini">{{ tagOfSeg(s.id) }}</span>
              <button v-if="hasAudio" type="button" class="mm-play" :class="{ on: playingId === s.id }" :title="playingId === s.id ? $t('暂停') : $t('播放这段原声')" :data-test="`mm-seg-play-${s.id}`" @click="togglePlay(s.id)"><i :class="playIcon(s.id)"></i><time>{{ fmtClock(s.start) }}</time></button>
              <time v-else>{{ fmtClock(s.start) }}</time>
              <span v-if="isOwn(s.id)" class="mm-mini brand">{{ $t('本人') }}</span>
              <span v-if="s.originalText !== undefined && s.originalText !== s.text" class="mm-mini" :title="$t('原文：{t}', { t: s.originalText || '' })">{{ $t('已修改') }}</span>
              <span v-if="s.originalSpeakerLabel !== undefined" class="mm-mini" :title="$t('识别时是 {l}', { l: s.originalSpeakerLabel })">{{ $t('已改发言人') }}</span>
              <span v-if="s.disputed" class="mm-mini warn" :title="s.disputed.note || ''" :data-test="`mm-seg-disputed-${s.id}`">{{ $t('发言人说不是本人') }}</span>
              <button
                v-if="hasAudio"
                type="button"
                class="mm-clipone"
                :disabled="!!clips.busy"
                :title="$t('导出这段时间的录音（{a} - {b}）', { a: fmtClock(s.start), b: fmtClock(s.end) })"
                :data-test="`mm-clip-one-${s.id}`"
                @click="exportOneClip(s.id)"
              ><i :class="clips.busy === s.id ? 'ri-loader-4-line spin' : 'ri-scissors-cut-line'"></i>{{ $t('导出这段') }}</button>
            </div>
            <SegmentSpeakerPicker v-if="speakerId === s.id && canMoveSpeaker" :detail="detail" :segment-id="s.id" @done="onMoved" />
            <template v-if="editingId === s.id && canEdit(s.id)">
              <textarea v-model="draft" class="mm-seg__edit" rows="3" :data-test="`mm-seg-edit-${s.id}`"></textarea>
              <div class="ss-actions">
                <button type="button" class="ss-btn sm primary" :disabled="busy || !draft.trim()" :data-test="`mm-seg-save-${s.id}`" @click="saveEdit(s.id)"><i :class="busy ? 'ri-loader-4-line spin' : 'ri-check-line'"></i>{{ $t('保存') }}</button>
                <button type="button" class="ss-link" @click="editingId = ''">{{ $t('取消') }}</button>
              </div>
            </template>
            <p v-else class="mm-seg__text">{{ s.text }}</p>
            <p v-if="showOriginal && s.originalText !== undefined && s.originalText !== s.text" class="mm-seg__orig" :data-test="`mm-seg-orig-${s.id}`"><b>{{ $t('转写原文') }}</b>{{ s.originalText || $t('（空）') }}</p>
            <div v-if="returningId === s.id && canReturn(s.id)" class="mm-seg__return">
              <input v-model="returnNote" type="text" :placeholder="$t('退回原因（发言人会看到），例如：这段数字需要核实')" :data-test="`mm-seg-return-note-${s.id}`" />
              <button type="button" class="ss-btn sm danger" :disabled="busy" :data-test="`mm-seg-return-ok-${s.id}`" @click="doReturn(s.id)">{{ $t('确认退回') }}</button>
              <button type="button" class="ss-link" @click="returningId = ''">{{ $t('取消') }}</button>
            </div>
          </div>
          <div v-if="editingId !== s.id && returningId !== s.id && speakerId !== s.id && opsVisible(s.id)" class="mm-seg__ops">
            <button v-if="canKeep(s.id)" type="button" class="mm-op" :data-test="`mm-seg-keep-${s.id}`" @click="keepDisputed(s.id)"><i class="ri-user-follow-line"></i>{{ $t('确认就是本人') }}</button>
            <button v-if="canMoveSpeaker" type="button" class="mm-op" :data-test="`mm-seg-move-${s.id}`" @click="startMove(s.id)"><i class="ri-user-shared-line"></i>{{ $t('改发言人') }}</button>
            <button v-if="canEdit(s.id)" type="button" class="mm-op" :data-test="`mm-seg-modify-${s.id}`" @click="startEdit(s.id)"><i class="ri-pencil-line"></i>{{ $t('修改') }}</button>
            <button v-if="canDispute(s.id)" type="button" class="mm-op" :data-test="`mm-seg-dispute-${s.id}`" @click="dispute(s.id)"><i :class="isDisputedByMe(s.id) ? 'ri-arrow-go-back-line' : 'ri-user-unfollow-line'"></i>{{ isDisputedByMe(s.id) ? $t('撤回「不是我」') : $t('这段不是我') }}</button>
            <button v-if="canReturn(s.id)" type="button" class="mm-op danger" :data-test="`mm-seg-return-${s.id}`" @click="startReturn(s.id)">{{ $t('退回给发言人') }}</button>
          </div>
        </div>
      </template>
    </div>

    <p v-if="error" class="ss-note danger"><i class="ri-error-warning-line"></i>{{ error }}</p>
  </section>
</template>

<script setup lang="ts">
/**
 * 会议详情的发言列表，两种用法（2026-12-02 拆开）：
 *   - view='topics'（「纪要内容」页签）：按议题（可折叠），全部发言；
 *   - view='speeches'（「发言确认」页签）：按时间顺序，「我的发言 / 全部发言」+ 紧邻前情、对照转写原文、
 *     按发言导出录音（原「转写原文」页签：每段导出、勾选导出、同时导出文字，见 useClipExport）。
 * 每段头像、发言人、正文。
 * 待确认时发言人可改本人段（meeting.segment.edit）；终审时主持人悬停任意段可「修改 / 退回给发言人」（meeting.review.return）；
 * 定稿前（待指认 / 待确认 / 终审）主持人可逐段「改发言人」（SegmentSpeakerPicker → meeting.segment.speaker）。
 * 定稿后主持人仍可修正错字（项目归档前）。有录音的会议每段都能点播放听原声（meeting.segment.audio）。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import type { MmSegment } from '../../../shared/meetingMgmt/types';
import { listSeparator, t as i18nT } from '../../i18n';
import { useNotificationStore } from '../../stores/notification';
import { useDialog } from '../../composables/useDialog';
import { avatarOf, errorMessage, errorText, fmtClock, mm, mmBoot, useRowMenu } from './shared';
import { defaultOwnFilter, isIgnoredLabel, isOwnSegment, precedingContextMap, speakerName, speakerPersonId, speakerTag, topicBlocks, topicNo, type MmMeetingDetail } from './meetingUi';
import SegmentSpeakerPicker from './SegmentSpeakerPicker.vue';
import { useClipExport } from './useClipExport';
import { visibleSegments } from './pagesLogic';
import { askReconfirm, mmConfirm, reconfirmAsk } from './mmConfirm';
import { gateExportAudio, gateSignOff, mmObject } from './orgGate';

const props = withDefaults(defineProps<{ detail: MmMeetingDetail; anchor?: string; anchorSeq?: number; view?: 'topics' | 'speeches' }>(), { anchor: '', anchorSeq: 0, view: 'topics' });
const emit = defineEmits<{
  (e: 'changed'): void;
  /** 发言确认里本人待确认时：本人发言已经在屏幕上出现过几段（null = 不统计） */
  (e: 'seen', v: { seen: number; total: number } | null): void;
}>();

const notif = useNotificationStore();
const dialog = useDialog();
const scope = ref<'mine' | 'all'>('all');
const opened = ref<Set<string>>(new Set());
const expandedCtx = ref<Set<string>>(new Set());
const editingId = ref('');
const draft = ref('');
const returningId = ref('');
const returnNote = ref('');
const speakerId = ref('');
const busy = ref(false);
const exporting = ref(false);
const error = ref('');

const m = computed(() => props.detail.meeting);
const meId = computed(() => mmBoot.value?.me?.person?.id);
const segById = computed(() => new Map<string, MmSegment>(m.value.segments.map((s) => [s.id, s])));
const blocks = computed(() => topicBlocks(props.detail));
const timeline = computed(() => [...m.value.segments].sort((a, b) => a.start - b.start));
const myConf = computed(() => m.value.confirmations.find((c) => c.personId === meId.value));
const ownCount = computed(() => m.value.segments.filter((s) => isOwnSegment(props.detail, s.speakerLabel, meId.value)).length);
const ctxMap = computed(() => precedingContextMap(props.detail, meId.value, 2));
const visibleBlocks = computed(() => {
  const indexed = blocks.value.map((b, origIndex) => ({ ...b, origIndex }));
  if (scope.value !== 'mine') return indexed;
  return indexed
    .map((b) => {
      const ids = b.segmentIds.filter((sid) => isOwn(sid));
      return { ...b, segmentIds: ids, speakers: ids.length ? [nameOfSeg(ids[0])] : [] };
    })
    .filter((b) => b.segmentIds.length > 0);
});
const visibleTimeline = computed(() => (scope.value === 'mine' ? timeline.value.filter((s) => isOwn(s.id)) : timeline.value));
/** 发言确认的列表：我的 / 全部；选择导出时还能按发言人筛 */
const speechList = computed(() => (clips.picking && clips.speakerFilter && scope.value === 'all'
  ? visibleSegments(visibleTimeline.value, (label) => speakerName(props.detail, label), clips.speakerFilter)
  : visibleTimeline.value));
/** 改过文字的段数（有才给「对照转写原文」） */
const editedCount = computed(() => m.value.segments.filter((s) => s.originalText !== undefined && s.originalText !== s.text).length);
const showOriginal = ref(false);
const isReview = computed(() => m.value.status === 'pending_review' && props.detail.my.isHost && props.detail.projectStatus === 'active');
/** 主持人定稿前都能逐段改发言人（声纹认错 / 文字记录没标发言人时整篇都在一个人名下） */
const canMoveSpeaker = computed(() => props.detail.my.isHost && props.detail.projectStatus === 'active' && ['pending_assign', 'pending_confirm', 'pending_review'].includes(m.value.status));
const FINAL_STATUSES = ['finalized', 'ended', 'pending_owner', 'plan_confirm', 'dispatched'];
const isFinal = computed(() => FINAL_STATUSES.includes(m.value.status));
/** 定稿后主持人还能修正错字（项目结项 / 归档后只读） */
const isFinalHost = computed(() => isFinal.value && props.detail.my.isHost && props.detail.projectStatus === 'active');
/** 有真实录音 / 录屏文件的会议才有原声可听和可导出（文字记录与演示占位没有） */
const hasAudio = computed(() => m.value.files.some((f) => (f.kind === 'audio' || f.kind === 'video') && !!f.path));
const clips = reactive(useClipExport(() => props.detail, () => hasAudio.value));
/** 导出片段：组织成员先过统一权限（导出会议录音），个人账号直接导 */
async function exportSelectedClips(): Promise<void> {
  if (!clips.selectedList.length || clips.busy) return;
  if (await gateExportAudio(i18nT('导出会议录音片段'), mmObject('meeting', m.value.id))) await clips.exportSelected();
}
async function exportOneClip(id: string): Promise<void> {
  if (clips.busy) return;
  if (await gateExportAudio(i18nT('导出会议录音片段'), mmObject('meeting', m.value.id))) await clips.exportOne(id);
}

/** 发言确认页右上「⋯」：导出相关（选择发言导出 / 导出录音 / 同时导出文字） */
const { state: toolMenu, style: toolMenuStyle, setEl: setToolMenuEl, toggle: toggleToolMenu, close: closeToolMenu, onKey: onToolMenuKey } = useRowMenu();

/** 工具条左边的小字：发言确认页只写段数（2.1.1：不放操作说明，和「我的发言 n」重复的也不写） */
const hintText = computed(() => {
  if (props.view === 'speeches') return scope.value === 'mine' ? '' : i18nT('共 {n} 段', { n: m.value.segments.length });
  const n = (m.value.topics || []).length;
  const base = n ? i18nT('AI 整理 · {n} 个议题', { n }) : i18nT('AI 整理');
  if (isReview.value) return `${base} · ${i18nT('悬停段落可修改、退回或改发言人')}`;
  if (m.value.status === 'pending_confirm' && props.detail.my.isHost) return `${base} · ${i18nT('悬停段落可补全文字或改发言人')}`;
  if (m.value.status === 'pending_confirm' && myConf.value) return `${base} · ${i18nT('悬停本人发言可补全、修改，或标「这段不是我」')}`;
  if (canMoveSpeaker.value) return `${base} · ${i18nT('发言人认错了：悬停段落可改发言人')}`;
  if (isFinalHost.value) return `${base} · ${i18nT('纪要已定稿；发现错字可悬停段落修改')}`;
  if (isFinal.value) return `${base} · ${i18nT('纪要已定稿')}`;
  return base;
});

function segLabel(sid: string): string { return segById.value.get(sid)?.speakerLabel || ''; }
function nameOfSeg(sid: string): string { return speakerName(props.detail, segLabel(sid)); }
/** 名字后面的标注：外部 / 已离职 */
function tagOfSeg(sid: string): string { return speakerTag(props.detail, segLabel(sid)); }
const active = computed(() => props.detail.projectStatus === 'active');
/** 待确认时，本人可以把记在自己名下、其实不是自己说的段标「这段不是我」（再点一次撤回） */
function canDispute(sid: string): boolean {
  return active.value && m.value.status === 'pending_confirm' && !!myConf.value && isOwn(sid);
}
function isDisputedByMe(sid: string): boolean {
  const d = segById.value.get(sid)?.disputed;
  return !!d && d.by === meId.value;
}
/** 主持人核实后认定「就是他说的」（认定是别人的就用「改发言人」） */
function canKeep(sid: string): boolean {
  return canMoveSpeaker.value && !!segById.value.get(sid)?.disputed;
}
function opsVisible(sid: string): boolean {
  return canEdit(sid) || canReturn(sid) || canMoveSpeaker.value || canDispute(sid) || canKeep(sid);
}
function isOwn(sid: string): boolean { return isOwnSegment(props.detail, segLabel(sid), meId.value); }
function ctxOf(sid: string): MmSegment[] { return ctxMap.value.get(sid) || []; }
function isCtxOpen(sid: string): boolean { return expandedCtx.value.has(sid); }
function toggleCtx(sid: string): void {
  const next = new Set(expandedCtx.value);
  if (next.has(sid)) next.delete(sid); else next.add(sid);
  expandedCtx.value = next;
}
/** 待指认：主持人随便改（规则 1）；待确认：主持人改任意段、发言人改本人段（确认过也能补全）；终审主持人；定稿后主持人修错字 */
function canEdit(sid: string): boolean {
  if (isReview.value || isFinalHost.value) return true;
  if (props.detail.projectStatus !== 'active') return false;
  if (m.value.status === 'pending_assign') return props.detail.my.isHost;
  if (m.value.status !== 'pending_confirm') return false;
  return props.detail.my.isHost || isOwn(sid);
}
function canReturn(sid: string): boolean {
  if (!isReview.value) return false;
  const pid = speakerPersonId(m.value, segLabel(sid));
  return !!pid && m.value.confirmations.some((c) => c.personId === pid);
}
/*
 * 「已看过 x / N 段」（2.4.0，P1 发言确认「先看后做」）：本人待确认时，记下本人发言里已经在屏幕上出现过的段，
 * 报给会议页放在底部操作条上。只是提示，不拦「确认我的发言」。没有 IntersectionObserver（测试环境）就不报。
 */
const rootEl = ref<HTMLElement | null>(null);
const seenOwn = ref(new Set<string>());
const trackSeen = computed(() => props.view === 'speeches' && m.value.status === 'pending_confirm' && myConf.value?.status === 'pending'
  && typeof IntersectionObserver !== 'undefined');
const ownSegIds = computed(() => m.value.segments.filter((s) => isOwn(s.id)).map((s) => s.id));
let seenIo: IntersectionObserver | null = null;
function observeOwn(): void {
  seenIo?.disconnect();
  seenIo = null;
  if (!trackSeen.value || !rootEl.value) return;
  seenIo = new IntersectionObserver((entries) => {
    let next: Set<string> | null = null;
    for (const e of entries) {
      const sid = (e.target as HTMLElement).dataset.seg;
      if (!sid || !e.isIntersecting || seenOwn.value.has(sid)) continue;
      // 大半段在屏幕上（很长的段：占了屏幕四成以上）才算看过
      const vh = e.rootBounds?.height || window.innerHeight || 0;
      if (e.intersectionRatio < 0.6 && e.intersectionRect.height < vh * 0.4) continue;
      (next ??= new Set(seenOwn.value)).add(sid);
    }
    if (next) seenOwn.value = next;
  // 阈值密一些：特别长的一段（比视口高好几倍）可见比例到不了 0.3，也要在它占满大半屏时回调到
  }, { threshold: [0, 0.05, 0.1, 0.2, 0.3, 0.45, 0.6, 1] });
  for (const el of rootEl.value.querySelectorAll<HTMLElement>('.mm-seg.own[data-seg]')) seenIo.observe(el);
}
watch(() => m.value.id, () => { seenOwn.value = new Set(); });
watch([trackSeen, () => speechList.value, scope], observeOwn, { flush: 'post' });
onMounted(observeOwn);
onBeforeUnmount(() => { seenIo?.disconnect(); seenIo = null; });
watch([trackSeen, seenOwn, ownSegIds], () => {
  emit('seen', trackSeen.value && ownSegIds.value.length
    ? { seen: ownSegIds.value.filter((id) => seenOwn.value.has(id)).length, total: ownSegIds.value.length }
    : null);
}, { immediate: true });

function segAttrs(sid: string): Record<string, unknown> {
  return {
    class: ['mm-seg', {
      own: isOwn(sid), hoverable: opsVisible(sid), hl: props.anchor === sid,
      picking: props.view === 'speeches' && clips.picking, picked: props.view === 'speeches' && clips.picked.has(sid),
      editing: editingId.value === sid || returningId.value === sid || speakerId.value === sid,
      ignored: isIgnoredLabel(m.value, segLabel(sid)), disputed: !!segById.value.get(sid)?.disputed,
    }],
    'data-seg': sid,
    'data-test': `mm-seg-${sid}`,
  };
}

function isOpen(id: string): boolean { return opened.value.has(id); }
function toggle(id: string): void {
  const next = new Set(opened.value);
  if (next.has(id)) next.delete(id); else next.add(id);
  opened.value = next;
}
// ── 逐段播放原声：同一时间只放一段；片段按会议+段+起止缓存（最多 30 段，重转不串旧音频） ──
const playingId = ref('');
const loadingId = ref('');
const clipCache = new Map<string, string>();
let player: HTMLAudioElement | null = null;
let playSeq = 0;
let unmounted = false;
function stopPlayer(): void {
  playSeq++;
  player?.pause();
  playingId.value = '';
  loadingId.value = '';
}
function playIcon(sid: string): string {
  return loadingId.value === sid ? 'ri-loader-4-line spin' : playingId.value === sid ? 'ri-pause-fill' : 'ri-play-fill';
}
async function togglePlay(sid: string): Promise<void> {
  if (playingId.value === sid && player) { stopPlayer(); return; }
  stopPlayer();
  const seq = playSeq;
  loadingId.value = sid;
  error.value = '';
  try {
    const seg = segById.value.get(sid);
    const key = `${m.value.id}:${sid}:${seg ? `${seg.start}:${seg.end}` : ''}`;
    let url = clipCache.get(key);
    if (!url) {
      const r = await mm<{ dataUrl: string }>('meeting.segment.audio', { id: m.value.id, segmentId: sid });
      if (unmounted || seq !== playSeq) return;
      url = r?.dataUrl || '';
      if (!url) throw new Error(i18nT('这段没有可播放的原声'));
      if (clipCache.size >= 30) clipCache.delete(clipCache.keys().next().value as string);
      clipCache.set(key, url);
    }
    if (unmounted || seq !== playSeq) return;
    if (!player) {
      player = new Audio();
      player.onended = () => { playingId.value = ''; };
    }
    player.src = url;
    await player.play();
    if (unmounted || seq !== playSeq) { player.pause(); return; }
    playingId.value = sid;
  } catch (e) {
    if (!unmounted && seq === playSeq) error.value = errorMessage(e);
  } finally {
    if (!unmounted && seq === playSeq) loadingId.value = '';
  }
}
onBeforeUnmount(() => { unmounted = true; stopPlayer(); player = null; });

// 切换会议 / 身份 / 环节时按默认策略决定「我的发言」还是「全部发言」，并重置编辑 / 前情折叠态
watch(
  [() => m.value.id, () => m.value.status, () => meId.value || '', () => props.detail.my.isHost, () => myConf.value?.status || '', () => ownCount.value > 0],
  ([id, , me], prev) => {
    if (!prev || prev[0] !== id || prev[2] !== me) {
      expandedCtx.value = new Set();
      editingId.value = '';
      returningId.value = '';
      speakerId.value = '';
      if (prev && prev[0] !== id) stopPlayer();
    } else {
      // 还是这场会议、这个身份，只是环节 / 确认状态变了（别人在手机上确认了发言、会议进了下一环节）：
      // 正在写的那段只要现在还能改就留着，不能改了才收起。原来环节一变一律收起，主持人改到一半的文字就没了
      if (editingId.value && !canEdit(editingId.value)) editingId.value = '';
      if (returningId.value && !canReturn(returningId.value)) returningId.value = '';
      if (speakerId.value && !canMoveSpeaker.value) speakerId.value = '';
      // 手头还有没写完的：先不换「我的 / 全部」（换了这段可能就不在列表里了）
      if (editingId.value || returningId.value || speakerId.value) return;
    }
    // 纪要内容（按议题）一律看全部；发言确认按默认策略
    scope.value = props.view === 'speeches' && defaultOwnFilter(props.detail, meId.value) ? 'mine' : 'all';
  },
  { immediate: true },
);
// 纪要里的议题（view='topics'）默认全部收起（2.4.1，用户 2026-12-10），点开过的刷新后保留；
// 发言确认里只看我的发言时默认展开所有含本人发言的议题，免得跨议题逐个翻找；看全部时默认展开第一个议题
watch([() => visibleBlocks.value.map((b) => b.id).join('|'), scope], () => {
  const keep = new Set([...opened.value].filter((id) => visibleBlocks.value.some((b) => b.id === id)));
  if (props.view === 'topics') {
    opened.value = keep;
    return;
  }
  if (scope.value === 'mine') {
    opened.value = new Set(visibleBlocks.value.map((b) => b.id));
    return;
  }
  const first = visibleBlocks.value[0]?.id;
  if (!keep.size && first) keep.add(first);
  opened.value = keep;
}, { immediate: true });

// 从待办 / 通知定位到某段：非本人段先切回全部，再展开所在议题并滚过去
watch([() => props.anchor, () => props.anchorSeq], async () => {
  const sid = props.anchor;
  if (!sid || !segById.value.has(sid)) return;
  if (scope.value === 'mine' && !isOwn(sid)) scope.value = 'all';
  const b = visibleBlocks.value.find((x) => x.segmentIds.includes(sid));
  if (b && !opened.value.has(b.id)) opened.value = new Set([...opened.value, b.id]);
  await nextTick();
  const esc = typeof CSS !== 'undefined' && typeof CSS.escape === 'function' ? CSS.escape(sid) : sid.replace(/["\\]/g, '\\$&');
  const el = document.querySelector(`[data-seg="${esc}"]`) as HTMLElement | null;
  el?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
}, { immediate: true });

async function exportAudio(): Promise<void> {
  if (exporting.value) return;
  if (!(await gateExportAudio(i18nT('导出会议录音'), mmObject('meeting', m.value.id)))) return;
  exporting.value = true;
  error.value = '';
  try {
    const r = await mm<{ path: string; name: string } | null>('meeting.exportAudio', { id: m.value.id });
    if (r) notif.success(i18nT('已导出：{name}', { name: r.name }));
  } catch (e) {
    error.value = errorMessage(e);
    notif.error(errorMessage(e));
  } finally {
    exporting.value = false;
  }
}

function startMove(sid: string): void {
  editingId.value = '';
  returningId.value = '';
  speakerId.value = sid;
}
function onMoved(changed: boolean): void {
  speakerId.value = '';
  if (changed) emit('changed');
}
function startEdit(sid: string): void {
  speakerId.value = '';
  returningId.value = '';
  editingId.value = sid;
  draft.value = segById.value.get(sid)?.text || '';
}
function startReturn(sid: string): void {
  editingId.value = '';
  speakerId.value = '';
  returningId.value = sid;
  returnNote.value = '';
}
async function saveEdit(sid: string): Promise<void> {
  const text = draft.value.trim();
  if (!text || busy.value) return;
  // 主持人改了已确认的人的发言：选要不要请他重新确认（2026-12-05 规则 2）
  let reconfirm: boolean | undefined;
  const owner = speakerPersonId(m.value, segLabel(sid));
  const ask = text !== (segById.value.get(sid)?.text || '') && props.detail.my.isHost ? reconfirmAsk(m.value, owner, meId.value) : null;
  if (ask && owner) {
    const r = await askReconfirm(props.detail.names[owner]?.name || owner, ask, 'text', m.value.status === 'pending_review');
    if (r === null) return;
    reconfirm = r;
  }
  busy.value = true;
  error.value = '';
  try {
    await mm('meeting.segment.edit', { id: m.value.id, segmentId: sid, text, ...(reconfirm === undefined ? {} : { reconfirm }) });
    editingId.value = '';
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
async function dispute(sid: string): Promise<void> {
  if (busy.value) return;
  const withdraw = isDisputedByMe(sid);
  let note = '';
  if (!withdraw) {
    // 不能用 window.prompt：Electron 里会直接抛 "prompt() is not supported"（按钮点了没反应）
    const r = await dialog.prompt({
      title: i18nT('这段不是我说的'),
      message: i18nT('这段不是你说的？会退回给主持人改发言人，处理前不算进你的确认。可以写一句说明（可不填）：'),
      confirmLabel: i18nT('退回主持人'),
    });
    if (r === null) return;
    note = r.trim();
  }
  busy.value = true;
  error.value = '';
  try {
    await mm('meeting.segment.dispute', { id: m.value.id, segmentId: sid, ...(withdraw ? { withdraw: true } : { note }) });
    notif.success(withdraw ? i18nT('已撤回') : i18nT('已退回主持人处理'));
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
async function keepDisputed(sid: string): Promise<void> {
  if (busy.value) return;
  const pid = speakerPersonId(m.value, segLabel(sid));
  const name = (pid && props.detail.names[pid]?.name) || '';
  if (!(await mmConfirm(i18nT('核实过了，这段就是 {name} 说的？{name} 需要重新确认本人发言。', { name })))) return;
  busy.value = true;
  error.value = '';
  try {
    await mm('meeting.segment.dispute.keep', { id: m.value.id, segmentId: sid });
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
async function doReturn(sid: string): Promise<void> {
  const personId = speakerPersonId(m.value, segLabel(sid));
  if (!personId || busy.value) return;
  const name = props.detail.names[personId]?.name || '';
  if (!(await gateSignOff(i18nT('纪要审核：退回发言重新确认'), () => mmConfirm(i18nT('把这段退回给 {name} 重新确认？只有 {name} 需要重新确认。', { name })), mmObject('meeting', m.value.id)))) return;
  busy.value = true;
  error.value = '';
  try {
    await mm('meeting.review.return', { id: m.value.id, personId, note: returnNote.value.trim() });
    returningId.value = '';
    emit('changed');
  } catch (e) {
    error.value = errorMessage(e);
  } finally {
    busy.value = false;
  }
}
</script>

<style scoped>
.mm-min { display: grid; gap: 12px; min-width: 0; container: mm-min / inline-size; }
.mm-min__bar { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
.mm-grow { flex: 1; }
.mm-seg-switch { display: inline-flex; padding: 3px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-bg-hover) 85%, transparent); }
.mm-seg-switch button { height: 28px; padding: 0 14px; border: none; border-radius: var(--radius-3); background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; transition: transform var(--mm-t-fast) var(--mm-ease-out), background-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, box-shadow var(--mm-t-fast) ease; }
.mm-seg-switch button:hover:not(.on) { color: var(--color-text-primary); }
.mm-seg-switch button.on { background: var(--color-bg-card); color: var(--color-brand); font-weight: 600; box-shadow: var(--shadow-sm); }
.mm-min__check { display: inline-flex; align-items: center; gap: 5px; font-size: 12.5px; color: var(--color-text-secondary); cursor: pointer; white-space: nowrap; }
.mm-min__check.off { opacity: .5; cursor: not-allowed; }
.mm-min__more { width: 30px; height: 30px; display: inline-grid; place-items: center; padding: 0; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--mm-ctl-r-sm, 6px); background: var(--color-bg-card); color: var(--color-text-secondary); font-size: 16px; cursor: pointer; transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease; }
.mm-min__more:hover, .mm-min__more.on { border-color: var(--color-brand); color: var(--color-brand); background: var(--color-brand-subtle); }
.mm-min__more:focus-visible { outline: 2px solid var(--color-brand); outline-offset: 1px; }
.mm-min-menu { position: fixed; z-index: 1100; min-width: 160px; padding: 4px; display: grid; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-elevated, var(--color-bg-card)); box-shadow: var(--mm-shadow-pop); }
.mm-min-menu button { display: flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 12px; border: none; border-radius: var(--radius-3); background: none; font: inherit; font-size: 13px; color: var(--color-text-primary); text-align: start; white-space: nowrap; cursor: pointer; }
.mm-min-menu button i { font-size: 15px; color: var(--color-text-secondary); }
.mm-min-menu button[aria-checked='true'] i { color: var(--color-brand); }
.mm-min-menu button:hover:not(:disabled), .mm-min-menu button:focus-visible { background: var(--color-bg-hover); outline: none; }
.mm-min-menu button:disabled { opacity: .5; cursor: not-allowed; }
.mm-min__check input { margin: 0; accent-color: var(--color-brand); }
.mm-min .ss-btn.on { border-color: var(--color-brand); color: var(--color-brand); }
.mm-min__clipbar { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; padding: 8px 12px; border-radius: var(--radius-4); background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); border: 1px solid color-mix(in srgb, var(--color-brand) 18%, var(--color-border-subtle)); font-size: 12.5px; animation: mm-reveal-enter 180ms var(--mm-ease-out) both; }
.mm-min__sel { height: var(--mm-ctl-h-sm, 30px); max-width: 240px; padding: 0 28px 0 9px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--mm-ctl-r-sm, 6px); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 12.5px; }
.mm-min__count { color: var(--color-brand); font-variant-numeric: tabular-nums; }
.mm-min__why { display: block; width: 100%; color: var(--color-text-secondary); }
.mm-min__empty { margin: 0; padding: 14px; border-radius: var(--radius-4); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 12.5px; }

.mm-topic { border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-4); background: var(--color-bg-card); overflow: hidden; }
.mm-topic__head { width: 100%; display: flex; align-items: center; gap: 10px; padding: 12px 16px; border: none; background: transparent; color: var(--color-text-primary); font: inherit; text-align: start; cursor: pointer; transition: background-color var(--mm-t-fast) ease; }
.mm-topic__head:hover { background: color-mix(in srgb, var(--color-text-primary) 2.5%, transparent); }
.mm-topic.open .mm-topic__head { background: color-mix(in srgb, var(--color-bg-hover) 50%, var(--color-bg-card)); border-bottom: 1px solid var(--mm-line-soft, var(--color-border-subtle)); }
.mm-topic__head i { font-size: 17px; color: var(--color-brand); }
.mm-topic__head strong { font-size: 14.5px; font-weight: 650; }
.mm-topic__head small { color: var(--color-text-muted); font-size: 12.5px; }
.mm-topic__body { display: grid; gap: 2px; padding: 6px 8px 8px; }
.mm-timeline { display: grid; gap: 2px; padding: 6px; border: 1px solid var(--mm-line-soft, var(--color-border-subtle)); border-radius: var(--radius-4); background: var(--color-bg-card); }

.mm-seg { position: relative; display: grid; grid-template-columns: 34px minmax(0, 1fr) auto; gap: 12px; align-items: start; padding: 12px 12px; border: 1px solid transparent; border-radius: var(--radius-4); transition: background .15s, border-color .15s; }
.mm-seg.picking { grid-template-columns: 18px 34px minmax(0, 1fr) auto; }
.mm-seg.picked { background: color-mix(in srgb, var(--color-brand) 6%, var(--color-bg-card)); }
.mm-seg__pick { margin: 9px 0 0; accent-color: var(--color-brand); }
.mm-clipone { display: inline-flex; align-items: center; gap: 3px; height: 22px; padding: 0 8px 0 6px; border: 1px solid transparent; border-radius: 999px; background: transparent; color: var(--color-text-secondary); font: inherit; font-size: 11.5px; cursor: pointer; opacity: .7; }
.mm-seg:hover .mm-clipone, .mm-clipone:focus-visible { opacity: 1; border-color: var(--color-border); }
.mm-clipone:hover:not(:disabled) { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); }
.mm-clipone:disabled { opacity: .35; cursor: not-allowed; }
.mm-seg__orig { margin: 2px 0 0; padding: 6px 10px; border-radius: var(--radius-3); background: var(--color-bg-hover); color: var(--color-text-secondary); font-size: 13px; line-height: 1.6; white-space: pre-wrap; word-break: break-word; }
.mm-seg__orig b { margin-inline-end: 8px; font-size: 11.5px; font-weight: 600; color: var(--color-text-muted); }
.mm-seg:hover { background: color-mix(in srgb, var(--color-text-primary) 2.5%, var(--color-bg-card)); }
.mm-seg.hoverable:hover, .mm-seg.editing { background: color-mix(in srgb, var(--color-brand) 5%, var(--color-bg-card)); border-color: color-mix(in srgb, var(--color-brand) 24%, var(--color-border)); }
.mm-seg.hl { border-color: var(--color-warning); background: color-mix(in srgb, var(--color-warning) 7%, var(--color-bg-card)); }
.mm-av { width: 34px; height: 34px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; color: var(--color-on-accent); font-size: var(--font-size-sm); font-weight: 700; box-shadow: 0 0 0 2px var(--color-bg-card), 0 0 0 3px color-mix(in srgb, var(--color-text-primary) 6%, transparent); }
.mm-av.xs { width: 24px; height: 24px; font-size: 11px; box-shadow: none; }
.mm-ctx { display: grid; gap: 6px; padding: 6px 12px 0; }
.mm-ctx__btn { justify-self: start; display: inline-flex; align-items: center; gap: 4px; height: 26px; padding: 0 10px 0 6px; border: 1px solid var(--color-border-subtle, var(--color-border)); border-radius: 999px; background: var(--color-bg-hover); color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer; transition: color .15s, border-color .15s, background .15s; }
.mm-ctx__btn:hover, .mm-ctx__btn[aria-expanded="true"] { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 38%, var(--color-border)); background: color-mix(in srgb, var(--color-brand) 7%, var(--color-bg-card)); }
.mm-ctx__list { display: grid; gap: 8px; padding: 10px 12px; border-left: 3px solid color-mix(in srgb, var(--color-brand) 32%, var(--color-border)); border-radius: 0 var(--radius-3) var(--radius-3) 0; background: var(--color-bg-hover); }
.mm-ctx__item { display: grid; grid-template-columns: 24px minmax(0, 1fr); gap: 8px; align-items: start; }
.mm-ctx__body { display: grid; gap: 2px; min-width: 0; }
.mm-ctx__text { margin: 0; font-size: 13.5px; line-height: 1.6; color: var(--color-text-secondary); white-space: pre-wrap; word-break: break-word; }
.mm-seg__body { display: grid; gap: 4px; min-width: 0; }
.mm-seg__who { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; color: var(--color-text-secondary); font-size: var(--font-size-sm); min-height: 24px; }
.mm-seg__name { font-weight: 600; color: var(--color-text-primary); }
.mm-seg__who time { font-variant-numeric: tabular-nums; }
.mm-play { display: inline-flex; align-items: center; gap: 3px; height: 22px; padding: 0 8px 0 4px; border: 1px solid var(--color-border); border-radius: 999px; background: var(--color-bg-card); color: var(--color-text-secondary); font: inherit; font-size: 12px; cursor: pointer; transition: color .15s, border-color .15s, background .15s; }
.mm-play i { font-size: 15px; line-height: 1; }
.mm-play:hover { color: var(--color-brand); border-color: color-mix(in srgb, var(--color-brand) 50%, var(--color-border)); }
.mm-play.on { color: var(--color-brand); border-color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 10%, var(--color-bg-card)); }
.mm-seg__text { margin: 0; font-size: 15px; line-height: 1.75; color: var(--color-text-primary); white-space: pre-wrap; word-break: break-word; }
.mm-seg__edit { width: 100%; box-sizing: border-box; min-height: 76px; padding: 9px 11px; border-radius: var(--mm-ctl-r, 8px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 13.5px; line-height: 1.6; resize: vertical; }
.mm-seg__edit:focus { outline: none; border-color: var(--color-brand); background: var(--mm-ctl-bg-focus, var(--color-bg-card)); box-shadow: var(--mm-ring); }
.mm-seg__return { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; margin-top: 4px; }
.mm-seg__return input { flex: 1; min-width: 220px; height: var(--mm-ctl-h-sm, 30px); border-radius: var(--mm-ctl-r-sm, 6px); border: 1px solid color-mix(in srgb, var(--color-danger) 42%, var(--color-border)); background: var(--mm-ctl-bg, var(--color-bg-input)); color: var(--color-text-primary); font: inherit; font-size: 12.5px; padding: 0 10px; }
.mm-seg__ops { display: flex; gap: 6px; align-items: center; opacity: 0; transition: opacity var(--mm-t-fast) ease; }
.mm-seg.hoverable:hover .mm-seg__ops, .mm-seg__ops:focus-within { opacity: 1; }
.mm-seg.own .mm-seg__ops { opacity: 1; }
/* 窄栏（终审时纪要和助手并排）：操作按钮不再占行尾一列（之前约 340px，把正文挤成一字一行）。
   本人的段按钮常驻 → 挪到正文下面一行；别人的段按钮只在悬停 / 键盘聚焦时出现 → 浮在这段右上角，不占位。 */
@container mm-min (max-width: 680px) {
  .mm-seg { grid-template-columns: 34px minmax(0, 1fr); }
  .mm-seg.picking { grid-template-columns: 18px 34px minmax(0, 1fr); }
  .mm-seg__ops { grid-column: -2 / -1; flex-wrap: wrap; }
  .mm-seg:not(.own) .mm-seg__ops { position: absolute; top: 6px; inset-inline-end: 8px; z-index: 2; padding: 4px; border: 1px solid var(--mm-line, var(--color-border)); border-radius: var(--radius-4); background: var(--color-bg-card); box-shadow: var(--mm-shadow-pop, var(--shadow-md)); pointer-events: none; }
  .mm-seg.hoverable:not(.own):hover .mm-seg__ops, .mm-seg:not(.own) .mm-seg__ops:focus-within { pointer-events: auto; }
}
.mm-op { display: inline-flex; align-items: center; gap: 4px; height: var(--mm-ctl-h-sm, 30px); padding: 0 11px; border-radius: var(--mm-ctl-r-sm, 6px); border: 1px solid var(--mm-line, var(--color-border)); background: var(--color-bg-card); color: var(--color-text-primary); font: inherit; font-size: 12.5px; font-weight: 600; cursor: pointer; white-space: nowrap; transition: transform var(--mm-t-fast) var(--mm-ease-out), border-color var(--mm-t-fast) ease, color var(--mm-t-fast) ease, background-color var(--mm-t-fast) ease; }
.mm-op:hover { border-color: color-mix(in srgb, var(--color-brand) 46%, var(--color-border)); color: var(--color-brand); background: color-mix(in srgb, var(--color-brand) 4.5%, var(--color-bg-card)); }
.mm-op.danger { color: var(--color-danger); border-color: color-mix(in srgb, var(--color-danger) 36%, var(--color-border)); background: var(--color-bg-card); }
.mm-op.danger:hover { color: var(--color-danger); border-color: var(--color-danger); background: color-mix(in srgb, var(--color-danger) 7%, var(--color-bg-card)); }
.mm-mini { padding: 0 6px; border-radius: var(--radius-2, 4px); font-size: 11px; background: var(--color-bg-hover); color: var(--color-text-secondary); }
.mm-mini.brand { background: color-mix(in srgb, var(--color-brand) 12%, transparent); color: var(--color-brand); }
.mm-mini.warn { background: color-mix(in srgb, var(--color-warning) 16%, transparent); color: var(--color-warning); }
.mm-seg.ignored .mm-seg__text, .mm-seg.ignored .mm-seg__name { color: var(--color-text-muted); }
.mm-seg.ignored .mm-seg__text { font-size: 13px; text-decoration: line-through; text-decoration-color: color-mix(in srgb, var(--color-text-muted) 50%, transparent); }
.mm-seg.disputed { border-color: color-mix(in srgb, var(--color-warning) 40%, var(--color-border)); }
.spin { animation: mm-spin 1s linear infinite; }
@keyframes mm-spin { to { transform: rotate(360deg); } }
</style>

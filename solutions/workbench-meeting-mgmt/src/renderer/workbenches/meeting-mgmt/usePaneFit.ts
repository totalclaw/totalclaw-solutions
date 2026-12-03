/**
 * 左右分开滚动（会议页、系统设置页共用）：两栏各占「从网格顶到窗口底」这么高、各自滚动，外层页面不再整体滚，
 * 左栏（列表 / 菜单）就一直留在原处。
 * 高度 = 外层滚动容器的可视高度 − 网格在容器内容里的位置 − 容器下内边距 − 底部留白；窗口太矮时不低于 minHeight（外层兜底滚）。
 * 单列布局（窄窗口）由各页的媒体查询取消限高，照旧整体滚。
 *
 * 用法：<div ref="gridEl" :style="paneStyle">，两栏写 max-height: var(--mm-pane-h, none); overflow-y: auto。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

export interface PaneFitOptions {
  /** 窗口太矮时每栏至少这么高（外层兜底滚），默认 480 */
  minHeight?: number;
  /** 网格底边离窗口底的留白，默认 20 */
  bottomGap?: number;
}

/** 最近的纵向可滚动祖先（找不到 = 整个窗口滚） */
export function scrollParent(el: HTMLElement): HTMLElement | null {
  for (let p = el.parentElement; p; p = p.parentElement) {
    const oy = getComputedStyle(p).overflowY;
    if (oy === 'auto' || oy === 'scroll') return p;
  }
  return null;
}

export function usePaneFit(gridEl: Ref<HTMLElement | null>, opts: PaneFitOptions = {}) {
  const minHeight = opts.minHeight ?? 480;
  const bottomGap = opts.bottomGap ?? 20;
  const paneH = ref(0);
  /**
   * 两栏顶边落在半个物理像素上时（1 倍屏常见，比如 240.5px），滚动内容层和吸顶头取整方向不同，
   * 吸顶头上沿会漏出一像素正在滚动的文字。网格顶部补一点内边距，让两栏顶边落在整物理像素上。
   */
  const paneNudge = ref(0);

  function fit(): void {
    const g = gridEl.value;
    if (!g) return;
    const sc = scrollParent(g);
    const gr = g.getBoundingClientRect();
    const top = sc ? gr.top - sc.getBoundingClientRect().top + sc.scrollTop : gr.top + window.scrollY;
    const viewH = sc ? sc.clientHeight : window.innerHeight;
    // 外层容器自己的下内边距也要扣掉，否则还会多出一截可滚
    const padB = sc ? parseFloat(getComputedStyle(sc).paddingBottom) || 0 : 0;
    // 内边距不改网格自己的位置，按网格顶边算就是稳定的（不会来回跳）
    const dpr = window.devicePixelRatio || 1;
    const dev = gr.top * dpr;
    const nudge = (Math.ceil(dev - 0.001) - dev) / dpr;
    paneNudge.value = nudge > 0.01 ? Math.round(nudge * 1000) / 1000 : 0;
    paneH.value = Math.max(minHeight, Math.floor(viewH - top - paneNudge.value - padB - bottomGap));
  }

  let ro: ResizeObserver | null = null;
  /** 网格可能晚于组件挂载才出现（比如等权限判定后才渲染），出现 / 换了元素时重新挂观察者 */
  function attach(): void {
    ro?.disconnect();
    ro = null;
    const g = gridEl.value;
    if (!g) return;
    fit();
    if (typeof ResizeObserver === 'undefined') return;
    const sc = scrollParent(g);
    ro = new ResizeObserver(() => fit());
    if (sc) ro.observe(sc);
    // 网格上面的东西（标题、报错条）高度变了，网格的位置跟着变
    if (g.parentElement) ro.observe(g.parentElement);
  }
  onMounted(() => {
    attach();
    window.addEventListener('resize', fit);
  });
  watch(gridEl, () => { void nextTick(attach); });
  onBeforeUnmount(() => {
    ro?.disconnect();
    ro = null;
    window.removeEventListener('resize', fit);
  });

  const paneStyle = computed(() => (paneH.value
    ? { '--mm-pane-h': `${paneH.value}px`, paddingTop: paneNudge.value ? `${paneNudge.value}px` : undefined }
    : undefined));

  return { paneH, paneNudge, paneStyle, fit };
}

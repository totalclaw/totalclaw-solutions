/**
 * 左右分开滚动（会议页、系统设置页共用）：两栏各占「从网格顶到窗口底」这么高、各自滚动，外层页面不再整体滚，
 * 左栏（列表 / 菜单）就一直留在原处。
 * 高度 = 外层滚动容器的可视高度 − 网格在容器内容里的位置 − 底部留白；窗口太矮时不低于 minHeight（外层兜底滚）。
 * 2.4.2（用户 2026-12-11「下边的空白太大了」）：原来还要再扣掉外层容器的下内边距（工作台 48px，给首页、项目总结的底部操作条留的），
 * 两栏下面空出 68px。现在网格用负的下外边距吃掉这段内边距，两栏一直排到离窗口底边 bottomGap 的地方，外层照样不会多出可滚的一截。
 * 单列布局（窄窗口）由各页的媒体查询取消限高，照旧整体滚。
 *
 * 用法：<div ref="gridEl" :style="paneStyle">，两栏写 max-height: var(--mm-pane-h, none); overflow-y: auto。
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Ref } from 'vue';

export interface PaneFitOptions {
  /** 窗口太矮时每栏至少这么高（外层兜底滚），默认 480 */
  minHeight?: number;
  /** 网格底边离窗口底的留白，默认 12 */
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

/**
 * 网格位置会变的根源：容器自己的大小，以及网格上面的东西（页头、标签条、报错条……）的高度。
 * 2.4.2：只看父元素不够 —— 父元素被撑满时上面的东西变矮它不变（实测网格上移 6px 没重算，底下空 18px）；
 * 所以从网格往上到滚动容器，每一层连同它前面的兄弟都看。
 */
export function aboveGrid(g: HTMLElement, sc: HTMLElement | null): Element[] {
  const out: Element[] = [];
  if (sc) out.push(sc);
  for (let e: HTMLElement | null = g; e && e !== sc; e = e.parentElement) {
    if (e !== g) out.push(e);
    for (let s = e.previousElementSibling; s; s = s.previousElementSibling) out.push(s);
  }
  return out;
}

export function usePaneFit(gridEl: Ref<HTMLElement | null>, opts: PaneFitOptions = {}) {
  const minHeight = opts.minHeight ?? 480;
  const bottomGap = opts.bottomGap ?? 12;
  const paneH = ref(0);
  /** 网格往下吃掉外层容器的多少下内边距（负的下外边距） */
  const padTrim = ref(0);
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
    // 外层容器自己的下内边距：网格用负的下外边距吃掉（只留 bottomGap），否则两栏下面白空一大截、或者外层多出一截可滚
    const padB = sc ? parseFloat(getComputedStyle(sc).paddingBottom) || 0 : 0;
    padTrim.value = Math.max(0, Math.round(padB - bottomGap));
    // 网格自己的上下边框 / 内边距（任务页的卡片有 1px 边框，限高的是里面的表格）：也要扣掉，否则外层多出一两像素可滚
    const gs = getComputedStyle(g);
    const px = (v: string) => parseFloat(v) || 0;
    const frame = px(gs.borderTopWidth) + px(gs.borderBottomWidth) + px(gs.paddingBottom) + Math.max(0, px(gs.paddingTop) - paneNudge.value);
    // 内边距不改网格自己的位置，按网格顶边算就是稳定的（不会来回跳）
    const dpr = window.devicePixelRatio || 1;
    const dev = gr.top * dpr;
    const nudge = (Math.ceil(dev - 0.001) - dev) / dpr;
    paneNudge.value = nudge > 0.01 ? Math.round(nudge * 1000) / 1000 : 0;
    // 网格底边下面还剩的：容器内边距被吃掉后剩下的那点，至少 bottomGap
    const below = Math.max(padB - padTrim.value, bottomGap);
    paneH.value = Math.max(minHeight, Math.floor(viewH - top - paneNudge.value - below - frame));
  }

  let ro: ResizeObserver | null = null;
  let mo: MutationObserver | null = null;
  let animHost: HTMLElement | null = null;
  let raf = 0;
  /** 一帧最多算一次（DOM 变动可能一下来很多条） */
  function detachAnim(): void {
    animHost?.removeEventListener('animationend', schedule);
    animHost?.removeEventListener('transitionend', schedule);
    animHost = null;
  }
  function schedule(): void {
    if (raf) return;
    raf = requestAnimationFrame(() => { raf = 0; fit(); });
  }
  /** 网格可能晚于组件挂载才出现（比如等权限判定后才渲染），出现 / 换了元素时重新挂观察者 */
  function attach(): void {
    ro?.disconnect();
    ro = null;
    mo?.disconnect();
    mo = null;
    detachAnim();
    const g = gridEl.value;
    if (!g) return;
    fit();
    const sc = scrollParent(g);
    // 页签切换的入场动画（上移几像素）：量位置时带着位移，动画结束时什么尺寸都没变、上面两个观察者都不会通知 ——
    // E2E 实测系统设置页按动画中途的位置算，两栏底下一直多空 6px。动画 / 过渡结束再算一次。
    if (sc) {
      animHost = sc;
      sc.addEventListener('animationend', schedule);
      sc.addEventListener('transitionend', schedule);
    }
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => fit());
      // 看边框盒：只改了内边距 / 边框的（比如页签选中态）内容盒不变、不会通知
      for (const el of aboveGrid(g, sc)) ro.observe(el, { box: 'border-box' });
    }
    // 上面多了 / 少了一块（提示条、状态胶囊 v-if 出来）：容器和祖先的大小都不变、尺寸观察者不会通知，
    // 网格却挪了位置（E2E 实测两栏底下多空 6px、顶边落到半像素）。网格自己里面的变动不影响它的位置，不管。
    if (typeof MutationObserver !== 'undefined' && sc) {
      mo = new MutationObserver((recs) => { if (recs.some((r) => !g.contains(r.target))) schedule(); });
      mo.observe(sc, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'style', 'hidden'] });
    }
  }
  onMounted(() => {
    attach();
    window.addEventListener('resize', fit);
    // 字体晚到时页头会变高 / 变矮
    void document.fonts?.ready.then(() => { if (gridEl.value) fit(); });
  });
  watch(gridEl, () => { void nextTick(attach); });
  onBeforeUnmount(() => {
    ro?.disconnect();
    ro = null;
    mo?.disconnect();
    mo = null;
    detachAnim();
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
    window.removeEventListener('resize', fit);
  });

  const paneStyle = computed(() => (paneH.value
    ? { '--mm-pane-h': `${paneH.value}px`, paddingTop: paneNudge.value ? `${paneNudge.value}px` : undefined, marginBottom: padTrim.value ? `-${padTrim.value}px` : undefined }
    : undefined));

  return { paneH, paneNudge, paneStyle, fit };
}

import { onBeforeUnmount, onMounted, watch, type Ref } from 'vue';

/**
 * 并排在右边的助手（纪要助手 / 总结助手）的高度：从它现在的顶边一直到底部操作条的上沿（没有操作条就到滚动区域的可见底边），
 * 滚动、窗口大小、操作条高度变化时重算 —— 刚打开时助手在页面中段、滚下去才吸顶，写死的高度总有一头输入框被操作条盖住或掉出窗口。
 * 只在助手真的是 sticky（宽屏左右并排）时接管；窄屏上下排列时交回给样式里的固定高度。
 */
export function useFitAboveDock(
  box: Ref<HTMLElement | null | undefined>,
  dock: Ref<HTMLElement | null | undefined>,
  opts: { min?: number; max?: number; gap?: number } = {},
): void {
  const min = opts.min ?? 320;
  const max = opts.max ?? 720;
  const gap = opts.gap ?? 12;
  let raf = 0;
  let ro: ResizeObserver | null = null;

  const fit = (): void => {
    raf = 0;
    const el = box.value;
    if (!el) return;
    if (el.offsetParent === null || getComputedStyle(el).position !== 'sticky') {
      el.style.removeProperty('height');
      return;
    }
    const sc = scrollerOf(el);
    const scRect = sc?.getBoundingClientRect();
    // 吸顶时的顶边（sticky 的参照范围不含滚动容器的内边距）。滚到并排区末尾时助手会被容器底边顶上去、顶边比这个还高，
    // 这时仍按吸顶位置算 —— 按被顶上去的位置算会越算越高
    const stuckTop = (scRect?.top ?? 0) + (sc ? parseFloat(getComputedStyle(sc).paddingTop) || 0 : 0) + (parseFloat(getComputedStyle(el).top) || 0);
    const top = Math.max(el.getBoundingClientRect().top, stuckTop);
    const d = dock.value;
    // 没有操作条时到滚动区域的可见底边（会议详情的滚动区域不到窗口底）
    let limit = Math.min(window.innerHeight, scRect?.bottom ?? window.innerHeight);
    if (d && d.offsetParent !== null) limit = Math.min(limit, d.getBoundingClientRect().top);
    el.style.height = `${Math.round(Math.max(min, Math.min(max, limit - gap - top)))}px`;
  };
  const scrollerOf = (el: HTMLElement): HTMLElement | null => {
    for (let p = el.parentElement; p; p = p.parentElement) {
      const o = getComputedStyle(p).overflowY;
      if (o === 'auto' || o === 'scroll') return p;
    }
    return null;
  };
  const schedule = (): void => {
    if (!raf) raf = requestAnimationFrame(fit);
  };
  const observe = (): void => {
    if (!ro) return;
    ro.disconnect();
    // 助手本身（v-show 显示出来 / 换布局）、它所在的并排容器（正文变长变短会挪动它）、操作条（换行变高）
    for (const el of [box.value, box.value?.parentElement, dock.value]) if (el) ro.observe(el);
  };

  onMounted(() => {
    document.addEventListener('scroll', schedule, { capture: true, passive: true });
    window.addEventListener('resize', schedule);
    if (typeof ResizeObserver !== 'undefined') ro = new ResizeObserver(schedule);
    observe();
    schedule();
  });
  watch([box, dock], () => { observe(); schedule(); }, { flush: 'post' });
  onBeforeUnmount(() => {
    document.removeEventListener('scroll', schedule, { capture: true });
    window.removeEventListener('resize', schedule);
    ro?.disconnect();
    if (raf) cancelAnimationFrame(raf);
  });
}

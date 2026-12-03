<template>
  <div class="ch-chart" :style="{ height: `${height}px` }">
    <svg :viewBox="`0 0 ${W} ${height}`" preserveAspectRatio="none" role="img" :aria-label="ariaLabel">
      <g class="grid">
        <line v-for="(y, i) in gridY" :key="i" :x1="PAD_L" :x2="W - PAD_R" :y1="y" :y2="y" />
      </g>
      <g v-for="(s, si) in series" :key="s.name">
        <polyline v-if="kind === 'line'" :points="linePoints(s.values)" :stroke="s.color" fill="none" stroke-width="2" stroke-linejoin="round" />
        <template v-if="kind === 'line'">
          <circle v-for="(v, i) in s.values" v-show="v !== null" :key="i" :cx="x(i)" :cy="y(v ?? 0)" r="2.6" :fill="s.color">
            <title>{{ $t('{p0} · {p1}：{p2}', { p0: labels[i], p1: s.name, p2: v ?? '—' }) }}</title>
          </circle>
        </template>
        <template v-else>
          <rect
            v-for="(v, i) in s.values"
            :key="i"
            :x="x(i) - barW * series.length / 2 + si * barW"
            :y="y(v ?? 0)"
            :width="Math.max(1, barW - 2)"
            :height="Math.max(0, base - y(v ?? 0))"
            :fill="s.color"
            rx="2"
          >
            <title>{{ $t('{p0} · {p1}：{p2}', { p0: labels[i], p1: s.name, p2: v ?? '—' }) }}</title>
          </rect>
        </template>
      </g>
      <g class="ax">
        <text v-for="(l, i) in labels" :key="i" :x="x(i)" :y="height - 4" text-anchor="middle">{{ l }}</text>
        <text :x="PAD_L - 6" :y="PAD_T + 4" text-anchor="end">{{ fmt(max) }}</text>
        <text :x="PAD_L - 6" :y="base" text-anchor="end">0</text>
      </g>
    </svg>
    <ul class="legend">
      <li v-for="s in series" :key="s.name"><span :style="{ background: s.color }"></span>{{ s.name }}</li>
    </ul>
  </div>
</template>

<script setup lang="ts">
/** 轻量折线 / 柱状图（SVG，自带图例与悬停数值）；null 点不画、不补零 */
import { computed } from 'vue';

const props = withDefaults(defineProps<{
  labels: string[];
  series: Array<{ name: string; color: string; values: Array<number | null> }>;
  kind?: 'line' | 'bar';
  height?: number;
  ariaLabel?: string;
}>(), { kind: 'line', height: 180, ariaLabel: '' });

const W = 600;
const PAD_L = 34;
const PAD_R = 10;
const PAD_T = 10;
const PAD_B = 22;
const base = computed(() => props.height - PAD_B);
const max = computed(() => {
  let m = 0;
  for (const s of props.series) for (const v of s.values) if (typeof v === 'number' && v > m) m = v;
  if (m <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(m));
  return Math.ceil(m / p) * p;
});
const gridY = computed(() => [0, 0.25, 0.5, 0.75, 1].map((f) => PAD_T + (base.value - PAD_T) * f));
const step = computed(() => (W - PAD_L - PAD_R) / Math.max(1, props.labels.length));
const barW = computed(() => Math.min(22, (step.value * 0.7) / Math.max(1, props.series.length)));

function x(i: number): number {
  return PAD_L + step.value * (i + 0.5);
}
function y(v: number): number {
  return base.value - ((base.value - PAD_T) * v) / max.value;
}
function linePoints(values: Array<number | null>): string {
  return values.map((v, i) => (v === null ? '' : `${x(i)},${y(v)}`)).filter(Boolean).join(' ');
}
function fmt(n: number): string {
  return n >= 10000 ? `${Math.round(n / 1000) / 10}w` : String(n);
}
</script>

<style scoped>
.ch-chart { display: grid; grid-template-rows: 1fr auto; gap: 4px; }
svg { width: 100%; height: 100%; overflow: visible; }
.grid line { stroke: var(--color-border); stroke-width: 1; stroke-dasharray: 3 4; }
.ax text { font-size: 10px; fill: var(--color-text-secondary); }
.legend { list-style: none; margin: 0; padding: 0; display: flex; flex-wrap: wrap; gap: 12px; font-size: 11.5px; color: var(--color-text-secondary); }
.legend span { display: inline-block; width: 10px; height: 10px; border-radius: 3px; margin-inline-end: 5px; vertical-align: -1px; }
</style>

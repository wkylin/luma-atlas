<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { ChartGroup, ChartStar } from '@/atlas/data/starChart';
import { starInfo } from '@/atlas/data/starStories';
import { starTraits } from '@/atlas/data/starTraits';
import { projectStar, starDepth } from '@/atlas/engine/starDepth';
import { createObservedChart, observedDirections, SHANGHAI } from '@/atlas/engine/observedChart';
import { moonAt } from '@/atlas/engine/skyBodies';
import { siderealHours, skyVector } from '@/atlas/engine/skyMath';
import { OBSERVATION_AT } from '@/atlas/engine/observation';
import type { ConstellationStory } from '@/atlas/data/constellationStories';

const props = defineProps<{ story: ConstellationStory; selectedStar?: string }>();
const emit = defineEmits<{ selectStar: [name: string]; selectGroup: [group: string, star: string] }>();
const world = 1600;
const observedAt = OBSERVATION_AT;
const directions = observedDirections(observedAt);
const sun = moonAt(observedAt);
const sunHeight = skyVector(sun.sunRa, sun.sunDec, siderealHours(observedAt, SHANGHAI.lon), SHANGHAI.lat)[2];
const skyLight = sunHeight > 0 ? '当地白天，恒星通常不可见' : sunHeight > Math.sin(-18 * Math.PI / 180) ? '当地暮光，可见性受影响' : '';
const chart = computed(() => createObservedChart(props.story.english, directions, world));
const group = computed(() => chart.value.find(item => item.englishName === props.story.english)!);
const belowHorizon = computed(() => group.value.stars.filter(star => directions.get(star.name)![2] <= 0).length);
const observationLabel = new Intl.DateTimeFormat('zh-CN', { timeZone: 'Asia/Shanghai', year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false }).format(observedAt);
const selectedInfo = computed(() => props.selectedStar ? starInfo(props.selectedStar) : null);
const dragging = ref(false);
const hovered = ref('');
const svg = ref<SVGSVGElement | null>(null);
const tilt = ref({ x: 0, y: 0 });
const camera = ref({ x: world / 2, y: world / 2, width: 480 });
const chartWidth = ref(350);
const chartHeight = ref(300);
const badgeUnit = computed(() => camera.value.width / Math.min(chartWidth.value, chartHeight.value * 1.5));
const starOffsets = ref<Record<string, { x: number; y: number }>>({});
const visualDepth = ref(false);
const changed = computed(() => visualDepth.value || Object.keys(starOffsets.value).length > 0);
let pointer = -1, startX = 0, startY = 0, beforeX = 0, beforeY = 0, cameraFrame = 0, tiltFrame = 0;
let starFrame = 0, suppressStarClick = false;
let starDrag: { pointer: number; key: string; startX: number; startY: number; screenX: number; screenY: number; originX: number; originY: number; inverse: DOMMatrix; moved: boolean } | null = null;
let pendingStarOffset: { key: string; x: number; y: number } | null = null;
let pendingTilt = { x: 0, y: 0 };
let resizeObserver: ResizeObserver | undefined;
let hasManualTilt = false;
const viewBox = computed(() => `${camera.value.x - camera.value.width / 2} ${camera.value.y - camera.value.width / 3} ${camera.value.width} ${camera.value.width * 2 / 3}`);
const scale = computed(() => camera.value.width / 480);
function groupFrame(figure: ChartGroup) {
  const xs = figure.stars.map(star => star.x * world), ys = figure.stars.map(star => star.y * world);
  const w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2,
    width: Math.max(235, Math.max(w / .68, h / .42)) };
}
const bounds = computed(() => new Map(chart.value.map(figure => {
  const xs = figure.stars.map(star => star.x * world), ys = figure.stars.map(star => star.y * world);
  return [figure.englishName, { left: Math.min(...xs), right: Math.max(...xs), top: Math.min(...ys), bottom: Math.max(...ys) }];
})));
const visibleFigures = computed(() => {
  const { x, y, width } = camera.value;
  // Include a margin for the depth projection and stars' glow near the camera edge.
  const margin = 120;
  return chart.value.filter(figure => {
    if (figure.englishName === props.story.english) return true;
    const box = bounds.value.get(figure.englishName)!;
    return box.right >= x - width / 2 - margin && box.left <= x + width / 2 + margin &&
      box.bottom >= y - width / 3 - margin && box.top <= y + width / 3 + margin;
  });
});
function frameGroup(name: string, animate: boolean) {
  cancelAnimationFrame(cameraFrame);
  const target = groupFrame(chart.value.find(item => item.englishName === name)!), start = { ...camera.value };
  hovered.value = '';
  if (!animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.value = target; return; }
  const started = performance.now();
  const move = (now: number) => {
    const t = Math.min(1, (now - started) / 850), smooth = 1 - Math.pow(1 - t, 3);
    camera.value = { x: start.x + (target.x - start.x) * smooth, y: start.y + (target.y - start.y) * smooth, width: start.width + (target.width - start.width) * smooth };
    if (t < 1) cameraFrame = requestAnimationFrame(move);
  };
  cameraFrame = requestAnimationFrame(move);
}
watch(() => props.story.english, (name, oldName) => frameGroup(name, !!oldName), { immediate: true });
onMounted(() => {
  resizeObserver = new ResizeObserver(entries => { chartWidth.value = entries[0]?.contentRect.width || 350; chartHeight.value = entries[0]?.contentRect.height || 300; });
  if (svg.value) resizeObserver.observe(svg.value);
});
onBeforeUnmount(() => { cancelAnimationFrame(cameraFrame); cancelAnimationFrame(tiltFrame); cancelAnimationFrame(starFrame); resizeObserver?.disconnect(); });
function starColor(star: ChartStar) { return ['K', 'M'].includes(star.spectralClass) ? '#ffe3bd' : ['O', 'B'].includes(star.spectralClass) ? '#cfe0ff' : '#fff9ed'; }
function select(groupName: string, starName: string) {
  if (groupName === props.story.english) emit('selectStar', starName);
  else emit('selectGroup', groupName, starName);
}
function onStarEnter(event: PointerEvent, figure: ChartGroup, star: ChartStar) {
  if (starDrag) return;
  hovered.value = `${figure.englishName}:${star.name}`;
  if (event.pointerType === 'mouse' && figure.englishName === props.story.english) emit('selectStar', star.name);
}
function startStarDrag(event: PointerEvent, figure: ChartGroup, star: ChartStar) {
  if (event.button !== 0 || pointer !== -1 || starDrag || !svg.value) return;
  const matrix = svg.value.getScreenCTM();
  if (!matrix) return;
  event.stopPropagation();
  cancelAnimationFrame(tiltFrame); tiltFrame = 0;
  const inverse = matrix.inverse();
  const start = new DOMPoint(event.clientX, event.clientY).matrixTransform(inverse);
  const key = `${figure.englishName}:${star.name}`;
  const offset = starOffsets.value[key] ?? { x: 0, y: 0 };
  starDrag = { pointer: event.pointerId, key, startX: start.x, startY: start.y, screenX: event.clientX, screenY: event.clientY, originX: offset.x, originY: offset.y, inverse, moved: false };
  (event.currentTarget as Element).setPointerCapture(event.pointerId);
}
function flushStarOffset() {
  starFrame = 0;
  if (!pendingStarOffset) return;
  const { key, x, y } = pendingStarOffset;
  starOffsets.value = { ...starOffsets.value, [key]: { x, y } };
  pendingStarOffset = null;
}
function moveStar(event: PointerEvent) {
  if (!starDrag || event.pointerId !== starDrag.pointer) return false;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(starDrag.inverse);
  const dx = point.x - starDrag.startX, dy = point.y - starDrag.startY;
  if (!starDrag.moved && Math.hypot(event.clientX - starDrag.screenX, event.clientY - starDrag.screenY) < 4) return true;
  starDrag.moved = true;
  pendingStarOffset = { key: starDrag.key, x: starDrag.originX + dx, y: starDrag.originY + dy };
  if (!starFrame) starFrame = requestAnimationFrame(flushStarOffset);
  return true;
}
function finishStarDrag(event: PointerEvent) {
  if (!starDrag || event.pointerId !== starDrag.pointer) return false;
  if (starFrame) { cancelAnimationFrame(starFrame); flushStarOffset(); }
  suppressStarClick = starDrag.moved;
  starDrag = null;
  if (suppressStarClick) window.setTimeout(() => { suppressStarClick = false; }, 0);
  return true;
}
function clickStar(groupName: string, starName: string) {
  if (suppressStarClick) { suppressStarClick = false; return; }
  select(groupName, starName);
}
function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') { hovered.value = ''; hasManualTilt = false; cancelAnimationFrame(tiltFrame); tiltFrame = 0; tilt.value = { x: 0, y: 0 }; return; }
  const stars = group.value.stars;
  if (['ArrowRight', 'ArrowLeft', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
    if (event.shiftKey && props.selectedStar) {
      const key = `${props.story.english}:${props.selectedStar}`;
      const offset = starOffsets.value[key] ?? { x: 0, y: 0 };
      const step = 8 * camera.value.width / chartWidth.value;
      starOffsets.value = { ...starOffsets.value, [key]: {
        x: offset.x + (event.key === 'ArrowRight' ? step : event.key === 'ArrowLeft' ? -step : 0),
        y: offset.y + (event.key === 'ArrowDown' ? step : event.key === 'ArrowUp' ? -step : 0),
      } };
      return;
    }
    const current = stars.findIndex(star => star.name === props.selectedStar);
    const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : -1;
    const index = (current + step + stars.length) % stars.length;
    hovered.value = `${props.story.english}:${stars[index].name}`;
    emit('selectStar', stars[index].name);
  } else if ((event.key === 'Enter' || event.key === ' ') && props.selectedStar) {
    event.preventDefault(); emit('selectGroup', props.story.english, props.selectedStar);
  }
}
function restoreChart() {
  cancelAnimationFrame(tiltFrame); tiltFrame = 0;
  cancelAnimationFrame(starFrame); starFrame = 0; pendingStarOffset = null;
  starOffsets.value = {}; visualDepth.value = false; hasManualTilt = false;
  tilt.value = { x: 0, y: 0 };
}
function enableDepth() {
  visualDepth.value = true; hasManualTilt = false;
  queueTilt(4, -3);
}
function toggleDepth() {
  if (!visualDepth.value) { enableDepth(); return; }
  cancelAnimationFrame(tiltFrame); tiltFrame = 0;
  visualDepth.value = false; hasManualTilt = false; tilt.value = { x: 0, y: 0 };
}
function startDrag(event: PointerEvent) {
  if (event.button !== 0 || (event.target as Element).closest('[data-star]')) return;
  pointer = event.pointerId; startX = event.clientX; startY = event.clientY;
  beforeX = tilt.value.x; beforeY = tilt.value.y; dragging.value = true;
  svg.value?.setPointerCapture(event.pointerId);
}
function queueTilt(x: number, y: number) {
  pendingTilt = { x, y };
  if (tiltFrame) return;
  tiltFrame = requestAnimationFrame(() => { tiltFrame = 0; tilt.value = pendingTilt; });
}
function moveDrag(event: PointerEvent) {
  if (!svg.value) return;
  if (moveStar(event)) return;
  if (dragging.value && pointer === event.pointerId) {
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (Math.hypot(dx, dy) > 3) { hasManualTilt = true; visualDepth.value = true; }
    if (hasManualTilt) queueTilt(Math.max(-24, Math.min(24, beforeX + dx * .16)), Math.max(-18, Math.min(18, beforeY + dy * .16)));
  } else if (visualDepth.value && !hasManualTilt && event.pointerType === 'mouse' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const rect = svg.value.getBoundingClientRect();
    queueTilt(((event.clientX - rect.left) / rect.width - .5) * 10, ((event.clientY - rect.top) / rect.height - .5) * 8);
  }
}
function endDrag(event: PointerEvent) {
  if (finishStarDrag(event)) return;
  if (event.pointerId !== pointer) return;
  dragging.value = false; pointer = -1;
  if (svg.value?.hasPointerCapture(event.pointerId)) svg.value.releasePointerCapture(event.pointerId);
}
function leave() { if (!dragging.value && !starDrag && !hasManualTilt) queueTilt(0, 0); }
const projectedStars = computed(() => new Map(visibleFigures.value.map(figure => {
  const frame = groupFrame(figure);
  const yaw = visualDepth.value ? .10 + tilt.value.x / 24 * .55 : 0, pitch = visualDepth.value ? -.08 - tilt.value.y / 18 * .45 : 0;
  const depthRange = Math.max(40, Math.min(155, frame.width * .36));
  return [figure.englishName, new Map(figure.stars.map(star => {
    const point = visualDepth.value ? projectStar(star.x * world, star.y * world, frame.x, frame.y, starDepth(star.name) * depthRange, yaw, pitch, 1100)
      : { x: star.x * world, y: star.y * world, scale: 1 };
    const offset = starOffsets.value[`${figure.englishName}:${star.name}`];
    return [star.name, offset ? { ...point, x: point.x + offset.x, y: point.y + offset.y } : point];
  }))];
})));
function projected(figure: ChartGroup, star: ChartStar) { return projectedStars.value.get(figure.englishName)!.get(star.name)!; }
function starOffset(figure: ChartGroup, star: ChartStar) {
  const point = projected(figure, star);
  return `translate(${(point.x - star.x * world).toFixed(2)} ${(point.y - star.y * world).toFixed(2)})`;
}
function line(figure: ChartGroup, from: number, to: number) {
  const a = projected(figure, figure.stars[from]), b = projected(figure, figure.stars[to]), ax = a.x, ay = a.y;
  const dx = b.x - a.x, dy = b.y - a.y, distance = Math.hypot(dx, dy) || 1;
  const gap = Math.min(distance * .18, 12 * scale.value);
  return { x1: ax + dx / distance * gap, y1: ay + dy / distance * gap, x2: ax + dx - dx / distance * gap, y2: ay + dy - dy / distance * gap };
}
interface Label { x: number; y: number; anchor: 'start' | 'end' }
function layoutLabels(figure: ChartGroup): Record<string, Label> {
  const frame = groupFrame(figure), factor = frame.width / 480, occupied: { x: number; y: number; w: number; h: number }[] = [];
  const layout: Record<string, Label> = {};
  for (const [index, star] of figure.stars.entries()) {
    const x = star.x * world, y = star.y * world;
    const width = Math.min(112, 5.7 * (starInfo(star.name)?.title.length ?? star.name.length) + 5) * factor, height = 26 * factor, offset = 12 * factor;
    const preferLeft = index % 2 === 1;
    const candidates = [
      { left: preferLeft, above: true }, { left: !preferLeft, above: true },
      { left: preferLeft, above: false }, { left: !preferLeft, above: false },
    ].map(option => {
      const bx = option.left ? x - offset - width : x + offset;
      const by = option.above ? y - height - 3 * factor : y + 3 * factor;
      const overlap = occupied.reduce((sum, rect) => sum + Math.max(0, Math.min(bx + width, rect.x + rect.w) - Math.max(bx, rect.x)) * Math.max(0, Math.min(by + height, rect.y + rect.h) - Math.max(by, rect.y)), 0);
      const outX = Math.max(0, frame.x - frame.width * .49 - bx) + Math.max(0, bx + width - (frame.x + frame.width * .49));
      const outY = Math.max(0, frame.y - frame.width * .31 - by) + Math.max(0, by + height - (frame.y + frame.width * .31));
      return { option, bx, by, score: overlap + (outX + outY) * 45 * factor };
    }).sort((a, b) => a.score - b.score);
    const best = candidates[0];
    occupied.push({ x: best.bx, y: best.by, w: width, h: height });
    layout[star.name] = { x: best.option.left ? x - offset : x + offset, y: best.by + 9 * factor, anchor: best.option.left ? 'end' : 'start' };
  }
  return layout;
}
const labels = computed(() => new Map(chart.value.map(figure => [figure.englishName, layoutLabels(figure)])));
function safeLabel(figure: ChartGroup, star: ChartStar): Label {
  const label = labels.value.get(figure.englishName)![star.name];
  const shift = projected(figure, star).x - star.x * world;
  const pxToWorld = camera.value.width / chartWidth.value;
  const min = camera.value.x - camera.value.width / 2 + (16 - tilt.value.x) * pxToWorld;
  const max = camera.value.x + camera.value.width / 2 - (16 + tilt.value.x) * pxToWorld;
  const title = starInfo(star.name)?.title ?? star.name;
  const width = [...title].reduce((sum, character) => sum + (character.charCodeAt(0) > 255 ? 10 : 6), 10) * scale.value;
  let anchor = label.anchor, x = label.x + shift;
  if (anchor === 'start' && x + width > max) { anchor = 'end'; x = projected(figure, star).x - 12 * scale.value; }
  if (anchor === 'end' && x - width < min) { anchor = 'start'; x = projected(figure, star).x + 12 * scale.value; }
  x = anchor === 'end' ? Math.max(min + width, Math.min(max, x)) : Math.max(min, Math.min(max - width, x));
  return { x: x - shift, y: label.y, anchor };
}
</script>

<template>
  <section class="preview" :aria-label="`${story.name}互动星图`">
    <div class="preview__caption"><strong>{{ story.name }}</strong><small>{{ group.stars.length }} 颗恒星 · {{ story.english }}</small><small>上海 · {{ observationLabel }} · {{ belowHorizon ? `地平线下 ${belowHorizon} 颗，仍作示意` : '全部位于地平线上' }}</small><small v-if="skyLight">{{ skyLight }}</small></div>
    <div class="preview__controls" aria-label="星图显示设置">
      <button type="button" class="preview__depth-toggle" :aria-pressed="visualDepth" @click="toggleDepth">{{ visualDepth ? '退出视差' : '视差体验' }}</button>
      <button type="button" class="preview__restore" :disabled="!changed" aria-label="还原全部星点到观测位置" @click="restoreChart"><span aria-hidden="true">✧</span> 归位星图</button>
    </div>
    <div class="preview__viewport">
      <svg ref="svg" class="preview__chart" :class="{ 'preview__chart--dragging': dragging }" :style="{ transform: `translate3d(${tilt.x}px,${tilt.y}px,0)` }" :viewBox="viewBox" role="group" tabindex="0" :aria-label="`${story.name}星图，方向键选择恒星，Shift 加方向键移动所选恒星，回车查看介绍，拖动空白处可倾斜星图`" @keydown="onKey" @pointerdown="startDrag" @pointermove="moveDrag" @pointerup="endDrag" @pointercancel="endDrag" @pointerleave="leave">
        <defs><radialGradient id="chart-glow"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="#dfe9ff" stop-opacity=".65"/><stop offset=".48" stop-color="#aac8ff" stop-opacity=".2"/><stop offset="1" stop-color="#b9cfff" stop-opacity="0"/></radialGradient><radialGradient id="chart-glow-warm"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".18" stop-color="#ffe1bd" stop-opacity=".65"/><stop offset=".48" stop-color="#ffc992" stop-opacity=".2"/><stop offset="1" stop-color="#ffc992" stop-opacity="0"/></radialGradient>
          <radialGradient id="chart-neighbor-fade"><stop offset="50%" stop-color="white"/><stop offset="100%" stop-color="black"/></radialGradient>
          <mask id="chart-neighbor-mask" maskUnits="userSpaceOnUse" :x="camera.x - camera.width / 2" :y="camera.y - camera.width / 3" :width="camera.width" :height="camera.width * 2 / 3">
            <rect :x="camera.x - camera.width / 2" :y="camera.y - camera.width / 3" :width="camera.width" :height="camera.width * 2 / 3" fill="url(#chart-neighbor-fade)" />
          </mask>
        </defs>
        <TransitionGroup name="preview-arrival" tag="g">
        <g v-for="figure in visibleFigures" :key="`${story.english}:${figure.englishName}`" class="preview__figure" :class="{ 'preview__figure--active': figure.englishName === story.english }" :mask="figure.englishName === story.english ? undefined : 'url(#chart-neighbor-mask)'">
          <line v-for="([a,b], i) in figure.edges" :key="`edge-${i}`" v-bind="line(figure, a, b)" pathLength="1" />
          <text v-if="figure.englishName !== story.english" :x="groupFrame(figure).x" :y="groupFrame(figure).y - 80 * scale" text-anchor="middle" class="preview__group-label">{{ figure.name }}</text>
          <g v-for="(star, i) in figure.stars" :key="star.name" :transform="starOffset(figure, star)" :style="{ '--delay': `${-i * .37}s`, color: starColor(star) }" class="preview__star" :class="{ 'preview__star--selected': figure.englishName === story.english && selectedStar === star.name }" data-star role="button" tabindex="-1" :aria-label="`查看或拖动${figure.name} ${starInfo(star.name)?.title ?? star.name}${starTraits(star.name).variable ? '，变星' : ''}${starTraits(star.name).multiple ? '，多星系统' : ''}${directions.get(star.name)![2] <= 0 ? '，地平线下' : ''}`" :aria-pressed="figure.englishName === story.english && selectedStar === star.name" @pointerdown="startStarDrag($event, figure, star)" @pointerenter="onStarEnter($event, figure, star)" @pointerleave="hovered = ''" @click="clickStar(figure.englishName, star.name)">
            <circle :cx="star.x * world" :cy="star.y * world" :r="15 * scale" class="preview__hit" />
            <circle :cx="star.x * world" :cy="star.y * world" :r="24 * scale" :style="{ fill: ['K', 'M'].includes(star.spectralClass) ? 'url(#chart-glow-warm)' : 'url(#chart-glow)' }" class="preview__halo" />
            <path class="preview__rays" :d="`M ${star.x * world - 38 * scale} ${star.y * world} h ${76 * scale} M ${star.x * world} ${star.y * world - 38 * scale} v ${76 * scale}`" />
            <circle :cx="star.x * world" :cy="star.y * world" :r="18 * scale" class="preview__highlight" />
            <circle :cx="star.x * world" :cy="star.y * world" :r="(star.magnitude < 1.8 ? 3.5 : 2.5) * scale" class="preview__core" />
            <g v-if="starTraits(star.name).variable || starTraits(star.name).multiple" class="preview__traits" aria-hidden="true" :transform="`translate(${star.x * world + 15 * badgeUnit} ${star.y * world + 15 * badgeUnit})`">
              <g v-if="starTraits(star.name).variable" class="preview__trait preview__trait--variable"><circle :r="6.5 * badgeUnit"/><text :font-size="8 * badgeUnit" dy=".34em">变</text></g>
              <g v-if="starTraits(star.name).multiple" class="preview__trait preview__trait--multiple" :transform="`translate(${starTraits(star.name).variable ? 15 * badgeUnit : 0} 0)`"><circle :r="6.5 * badgeUnit"/><text :font-size="8 * badgeUnit" dy=".34em">双</text></g>
            </g>
            <text v-if="figure.englishName === story.english || hovered === `${figure.englishName}:${star.name}`" :x="safeLabel(figure, star).x" :y="safeLabel(figure, star).y" :text-anchor="safeLabel(figure, star).anchor" class="preview__star-label" :style="{ fontSize: `${10 * scale}px` }"><tspan>{{ starInfo(star.name)?.title ?? star.name }}</tspan><tspan :x="safeLabel(figure, star).x" :dy="12 * scale" class="preview__star-meta">{{ starInfo(star.name)?.magnitude }} 等 · {{ star.spectralClass }} 型{{ directions.get(star.name)![2] <= 0 ? ' · 地平线下' : '' }}</tspan></text>
          </g>
        </g>
        </TransitionGroup>
      </svg>
    </div>
    <div class="preview__legend"><span aria-hidden="true">• ● ✦</span> 星点大小和颜色表示星等与光谱类型　<span class="preview__legend-trait preview__legend-trait--variable">变</span> 变星　<span class="preview__legend-trait preview__legend-trait--multiple">双</span> 多星系统<br>标识尚未覆盖全部恒星 · 拖动和视差为视觉演示</div>
    <span class="preview__sr" aria-live="polite">{{ selectedInfo ? `已选择 ${selectedInfo.title}，视星等 ${selectedInfo.magnitude}` : '' }}</span>
  </section>
</template>

<style scoped>
.preview__figure{transform-box:fill-box;transform-origin:center}
.preview__figure.preview-arrival-enter-active,.preview__figure.preview-arrival-leave-active{transition:opacity 850ms cubic-bezier(.22,1,.36,1),transform 850ms cubic-bezier(.22,1,.36,1)}
.preview__figure.preview-arrival-enter-from{opacity:0;transform:translateY(18px) scale(.96)}
.preview__figure.preview-arrival-leave-to{opacity:0;transform:translateY(-16px) scale(1.035)}
.preview-arrival-leave-active{pointer-events:none}
.preview-arrival-enter-active line{stroke-dasharray:1;transition:stroke-dashoffset 900ms cubic-bezier(.22,1,.36,1)}
.preview-arrival-enter-from line{stroke-dashoffset:1}
@media(prefers-reduced-motion:reduce){.preview__figure.preview-arrival-enter-active,.preview__figure.preview-arrival-leave-active,.preview-arrival-enter-active line{transition:none}}
.preview__chart, .preview__chart text, .preview__chart tspan { -webkit-user-select: none; user-select: none; }
.preview{position:relative;isolation:isolate;min-height:690px;background:transparent}.preview__caption{position:absolute;z-index:2;top:32px;left:20px;width:52%;padding-bottom:22px;border-bottom:1px solid #ffffff24;display:grid;gap:10px;pointer-events:none}.preview__caption strong{font-size:clamp(28px,3vw,40px);font-weight:400;line-height:1.15;white-space:nowrap}.preview__caption small{color:#aaa69e;font-size:12px}.preview__viewport{position:absolute;inset:7% -8% 7% -8%;overflow:hidden}.preview__chart{width:100%;height:100%;overflow:hidden;touch-action:pan-y;cursor:grab;transition:transform .6s cubic-bezier(.22,1,.36,1)}.preview__chart:focus-visible{outline:2px solid #d9c48d;outline-offset:-4px}.preview__chart--dragging{cursor:grabbing;transition:none}.preview__figure{opacity:.18;transition:opacity .7s cubic-bezier(.22,1,.36,1)}.preview__figure--active{opacity:1}.preview__chart line{stroke:#e5d2a6;stroke-width:1.15;opacity:.8;pointer-events:none}.preview__group-label{fill:#c6ad7c;font:12px Geist,system-ui,sans-serif;pointer-events:none}.preview__star{cursor:pointer;outline:none}.preview__star-label{fill:#e4ded1;font-family:Newsreader,Georgia,'PingFang SC',serif;font-style:italic;paint-order:stroke;stroke:#05060a;stroke-width:1px;stroke-linejoin:round;pointer-events:none}.preview__star-meta{font-family:Geist,system-ui,sans-serif;font-size:.72em;font-style:normal;fill:#b2aea5}.preview__star:hover .preview__star-label,.preview__star--selected .preview__star-label{fill:#fff6e1}.preview__hit{fill:transparent}.preview__halo{fill:url(#chart-glow);animation:glint 3.5s ease-in-out var(--delay) infinite;pointer-events:none}.preview__rays{stroke:currentColor;stroke-width:.7;opacity:.2;pointer-events:none}.preview__core{fill:#fffdf6;filter:drop-shadow(0 0 5px #d7e7ff);pointer-events:none}.preview__star:hover .preview__halo,.preview__star--selected .preview__halo{filter:brightness(1.3)}.preview__legend{position:absolute;left:20px;right:0;bottom:25px;color:#a8a49c;font-size:11px;line-height:1.4;pointer-events:none}.preview__legend span:first-child{color:#f8e8c3;font-size:15px;letter-spacing:3px}.preview__sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}@keyframes glint{0%,100%{opacity:.48}50%{opacity:1}}@media(max-width:700px){.preview{min-height:280px}.preview__caption{top:14px;left:4px;width:75%;gap:4px;padding-bottom:10px}.preview__caption strong{font-size:min(18px,5vw)}.preview__caption small{font-size:10px}.preview__viewport{inset:5% -12% 0% -12%}.preview__star-label{opacity:0}.preview__star--selected .preview__star-label{opacity:1}.preview__legend{left:4px;bottom:10px;font-size:9px}.preview__legend span:first-child{font-size:11px}}@media(prefers-reduced-motion:reduce){.preview__chart,.preview__figure{transition:none}.preview__halo{animation:none}}

@media(max-width:700px){
  .preview{min-height:clamp(320px,48dvh,400px)}
  .preview__viewport{inset:8% 0 8% 0}
  .preview__legend{bottom:12px;line-height:1.5}
}

/* Keep the chart centered between its heading and the lower legend. */
@media (min-width: 701px) {
  .preview { height: clamp(520px, calc(100dvh - 100px), 920px); min-height: 0; }
  .preview__viewport { inset: clamp(100px, 17%, 150px) 0 55px; }
  .preview__legend { bottom: 8px; }
}

/* A small constellation trace beneath the chart heading. */
.preview__caption{border-bottom:0;background-image:radial-gradient(circle at 32% 100%,#dac496 0 1.5px,transparent 2px),radial-gradient(circle at 76% 100%,#bed1e7 0 1px,transparent 1.5px),linear-gradient(90deg,transparent,#d3bf9366 32%,#b7c9df55 76%,transparent);background-repeat:no-repeat;background-position:bottom;background-size:100% 3px,100% 3px,100% 1px}
.preview__viewport,.preview__chart{overflow:visible}
.preview__chart:focus:not(:focus-visible){outline:none}
.preview__star{cursor:grab;touch-action:none}
.preview__star:active{cursor:grabbing}
.preview__traits{pointer-events:none}.preview__trait circle{fill:#12121a;stroke-width:1;vector-effect:non-scaling-stroke}.preview__trait text{text-anchor:middle;font-family:Geist,system-ui,sans-serif;font-style:normal;paint-order:normal;stroke:none}.preview__trait--variable circle{stroke:#eb9a86}.preview__trait--variable text{fill:#ffb8a5}.preview__trait--multiple circle{stroke:#9cbada}.preview__trait--multiple text{fill:#c1ddf5}
.preview__legend-trait{display:inline-grid;place-items:center;width:15px;height:15px;border:1px solid;border-radius:50%;font-size:9px;line-height:1}.preview__legend-trait--variable{color:#ffb8a5;border-color:#eb9a86}.preview__legend-trait--multiple{color:#c1ddf5;border-color:#9cbada}
.preview__controls{position:absolute;z-index:3;top:32px;right:4px;display:flex;align-items:center;gap:8px}
.preview__controls button{min-height:36px;border:1px solid #d6bb805c;border-radius:24px;padding:6px 12px;color:#ead8b6;background:#0a0c12b8;font-size:11px;transition:border-color 300ms,color 300ms,background 300ms}
.preview__controls button:hover:not(:disabled),.preview__controls button:focus-visible{border-color:#edcb8c;color:#fff6df;background:#3b3029d9}
.preview__depth-toggle[aria-pressed=true]{border-color:#e5bd79;color:#f6dfaf}
.preview__restore span{display:inline-block;color:#e9ca8c;font-size:18px;line-height:1;vertical-align:-2px;transition:transform 500ms cubic-bezier(.22,1,.36,1)}
.preview__restore:hover:not(:disabled) span{transform:rotate(90deg)}
.preview__restore:disabled{opacity:.42;cursor:default}
.preview__highlight{fill:rgba(244,126,111,.06);stroke:#f28d80;stroke-width:1.5;vector-effect:non-scaling-stroke;opacity:0;pointer-events:none;transition:opacity 300ms cubic-bezier(.22,1,.36,1)}
.preview__star:hover .preview__highlight,.preview__star--selected .preview__highlight{opacity:1}
.preview__star:hover .preview__star-label,.preview__star--selected .preview__star-label{fill:#f3a195}
.preview__star:hover .preview__core,.preview__star--selected .preview__core{filter:drop-shadow(0 0 5px #f28d80) drop-shadow(0 0 8px #e76b60)}
@media(prefers-reduced-motion:reduce){.preview__highlight{transition:none}}
@media(max-width:700px){.preview__controls{top:14px;right:4px;gap:4px}.preview__controls button{font-size:10px;min-height:32px;padding:5px 8px}.preview__caption{width:58%}.preview__caption small{font-size:9px}}
@media(prefers-reduced-motion:reduce){.preview__controls button,.preview__restore span{transition:none}}
</style>

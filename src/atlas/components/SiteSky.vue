<template>
  <div ref="rootEl" class="site-sky" :class="{ 'site-sky--chartInteractive': chartInteractive, 'site-sky--dragging': dragging }"
    :aria-hidden="chartInteractive ? undefined : 'true'" :role="chartInteractive ? 'group' : undefined"
    :aria-label="chartInteractive ? '交互星图。拖动可倾斜星空，使用方向键选择星点，Escape 清除选择。' : undefined"
    :tabindex="chartInteractive ? 0 : undefined"
    @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerUp" @pointercancel="onPointerCancel"
    @pointerleave="onPointerLeave" @keydown="onKeyDown">
    <span v-if="chartInteractive" class="site-sky__sr" aria-live="polite">{{ activeGroup && activeStar ? `已选择${activeGroup.name}，${activeStar.name}` : "" }}</span>
    <canvas ref="backEl" class="site-sky__back" />
    <div ref="frontEl" class="site-sky__front">
      <canvas ref="frontCanvasEl" class="site-sky__canvas" />
      <svg v-if="chartInteractive && active" class="site-sky__selection" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
        <line v-for="([from, to], i) in activeGroup?.edges" :key="i"
          :x1="activeGroup!.stars[from].x * 100" :y1="activeGroup!.stars[from].y * 100"
          :x2="activeGroup!.stars[to].x * 100" :y2="activeGroup!.stars[to].y * 100" vector-effect="non-scaling-stroke" />
      </svg>
      <span v-for="group in groups" :key="group.englishName" class="site-sky__constellation" :style="groupLabelStyle(group)" aria-hidden="true">{{ group.name }}</span>
      <span v-if="chartInteractive && activeStar && activeGroup" class="site-sky__marker" :style="activeStyle" aria-hidden="true"><span class="site-sky__label" :class="{ 'site-sky__label--left': activeStar.x > .65 }">{{ activeGroup.name }} · {{ activeStar.name }}</span></span>
      <i
        v-for="(s, i) in sprites"
        :key="i"
        class="site-sky__star"
        :style="{ left: `${s[0]}px`, top: `${s[1]}px`, '--s': `${(s[2] * 2).toFixed(1)}px`, '--c': s[3], '--dl': `${(-(i * 1.7) % 5).toFixed(2)}s`, '--du': `${(1.8 + ((i * 0.73) % 2.2)).toFixed(2)}s` }"
      >
        <svg viewBox="-24 -24 48 48"><path :d="TWINKLE" /></svg>
      </i>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { createStarChart, type ChartGroup } from "@/atlas/data/starChart";
import type { SkyConfig } from "@/atlas/engine/skyConfig";
import { paintSky, sizeSkyCanvas, type SkyCanvas, type SkySprite } from "@/atlas/engine/skyPaint";
import { tonightInstant } from "@/atlas/engine/skyMath";

const props = withDefaults(defineProps<{
  /** The page's scroller: the layers drift with its scrolling. */
  config: SkyConfig;
  scroller?: HTMLElement | null;
  /** Enable recurring shooting stars. */
  meteors?: boolean;
  /** Enable hover, drag, touch and keyboard interaction for a standalone star chart. */
  interactive?: boolean;
  backgroundOnly?: boolean;
}>(), { scroller: null, meteors: false, interactive: false, backgroundOnly: false });

/** The logo's eight points, drawn slim, for the twinkling bright stars. */
const TWINKLE =
  "M0 -23Q0.41 -11.68 0.88 -2.12Q3.86 -4.44 7.42 -7.42Q4.44 -3.86 2.12 -0.88Q7.73 -0.41 14.5 0Q7.73 0.41 2.12 0.88Q4.44 3.86 7.42 7.42Q3.86 4.44 0.88 2.12Q0.41 9.36 0 18Q-0.41 9.36 -0.88 2.12Q-3.86 4.44 -7.42 7.42Q-4.44 3.86 -2.12 0.88Q-7.73 0.41 -14.5 0Q-7.73 -0.41 -2.12 -0.88Q-4.44 -3.86 -7.42 -7.42Q-3.86 -4.44 -0.88 -2.12Q-0.41 -11.68 0 -23Z";
const BLEED = 40;

const rootEl = ref<HTMLElement | null>(null);
const backEl = ref<SkyCanvas | null>(null);
const frontEl = ref<HTMLElement | null>(null);
const frontCanvasEl = ref<SkyCanvas | null>(null);
const sprites = shallowRef<SkySprite[]>([]);
const groups = shallowRef<ChartGroup[]>([]);
const lightTheme = shallowRef(false);
const chartInteractive = computed(() => props.interactive && !lightTheme.value);
const motionPreference = typeof window !== "undefined" ? window.matchMedia?.("(prefers-reduced-motion: reduce)") : undefined;
let still = !!motionPreference?.matches;

let painted = "";
function paint(): void {
  const sky = props.config, root = rootEl.value, back = backEl.value, front = frontCanvasEl.value;
  if (!sky || !root || !back || !front) return;
  const W = root.clientWidth, H = root.clientHeight;
  if (!W || !H) return;
  const light = document.documentElement.dataset.theme === "light";
  lightTheme.value = light;
  if (light) { active.value = null; aimX = aimY = baseX = baseY = 0; tiltX = tiltY = 0; place(); }
  const at = tonightInstant(Date.now(), sky.place, sky.hour);
  const key = `${W}x${H}:${light}:${at}:${sky.place.lat}:${sky.place.lon}:${sky.faces}:${sky.land}`;
  if (key === painted) return;
  painted = key;
  groups.value = light || props.backgroundOnly ? [] : createStarChart(W, H);
  // Bound each canvas's backing store on large, high-density desktop displays.
  const dpr = window.devicePixelRatio || 1, maxScale = Math.sqrt(8_000_000 / (W * (H + 2 * BLEED)));
  const backScale = Math.min(1.5, dpr, maxScale), frontScale = Math.min(2, dpr, maxScale);
  sprites.value = paintSky(sizeSkyCanvas(back, W, H, BLEED, backScale), sizeSkyCanvas(front, W, H, BLEED, frontScale), {
    width: W,
    height: H,
    bleedY: BLEED,
    backScale,
    frontScale,
    light,
    place: sky.place,
    at,
    faces: sky.faces,
    land: sky.land,
    seed: 7,
    backgroundOnly: props.backgroundOnly,
  });
}

// ── depth: while the page scrolls the layers trail along with it, near stars further, and settle when it stops ──
let lastY = 0, lastT = 0, off = 0, target = 0, raf = 0, scrollAmount = 0;
let settle: ReturnType<typeof setTimeout> | undefined;
let tiltX = 0, tiltY = 0, aimX = 0, aimY = 0, baseX = 0, baseY = 0, tiltRaf = 0;
const dragging = shallowRef(false);
const active = shallowRef<{ group: number; star: number } | null>(null);
const activeGroup = computed(() => active.value ? groups.value[active.value.group] : undefined);
const activeStar = computed(() => active.value ? activeGroup.value?.stars[active.value.star] : undefined);
const activeStyle = computed(() => activeStar.value ? { left: `${activeStar.value.x * 100}%`, top: `${activeStar.value.y * 100}%` } : {});
function groupLabelStyle(group: ChartGroup) {
  const xs = group.stars.map(star => star.x), ys = group.stars.map(star => star.y);
  return { left: `${(Math.min(...xs) + Math.max(...xs)) * 50}%`, top: `${Math.min(...ys) * 100}%` };
}
let startX = 0, startY = 0, startBaseX = 0, startBaseY = 0, pointerId = -1;
const clamp = (n: number, limit: number) => Math.max(-limit, Math.min(limit, n));
function place(): void {
  const back = backEl.value, front = frontEl.value;
  const depth = (chartInteractive.value ? 1.06 : 1) + scrollAmount * .025;
  const foregroundScale = (chartInteractive.value ? 1.025 : 1) + scrollAmount * .065;
  if (front) front.style.transform = `translate3d(${tiltX.toFixed(2)}px,${(tiltY + off).toFixed(2)}px,0) scale(${foregroundScale.toFixed(4)})`;
  if (back) back.style.transform = `translate3d(${(tiltX * .35).toFixed(2)}px,${(tiltY * .35 + off * .35).toFixed(2)}px,0) scale(${depth.toFixed(4)})`;
}
function animateTilt(): void {
  tiltX += (aimX - tiltX) * .12; tiltY += (aimY - tiltY) * .12;
  if (Math.abs(aimX - tiltX) < .05 && Math.abs(aimY - tiltY) < .05) {
    tiltX = aimX; tiltY = aimY; tiltRaf = 0; place(); return;
  }
  place(); tiltRaf = requestAnimationFrame(animateTilt);
}
function moveTo(x: number, y: number): void {
  aimX = clamp(x, 18); aimY = clamp(y, 18);
  if (still) { tiltX = aimX; tiltY = aimY; place(); return; }
  if (!tiltRaf) tiltRaf = requestAnimationFrame(animateTilt);
}
function pick(clientX: number, clientY: number): void {
  const front = frontEl.value;
  if (!front) return;
  const rect = front.getBoundingClientRect();
  const x = (clientX - rect.left) / rect.width, y = (clientY - rect.top) / rect.height;
  let best = 26, selected: { group: number; star: number } | null = null;
  groups.value.forEach((group, gi) => group.stars.forEach((star, si) => {
    const distance = Math.hypot((x - star.x) * rect.width, (y - star.y) * rect.height);
    if (distance < best) { best = distance; selected = { group: gi, star: si }; }
  }));
  active.value = selected;
}
function onPointerDown(event: PointerEvent): void {
  if (!chartInteractive.value || event.button !== 0) return;
  pointerId = event.pointerId; startX = event.clientX; startY = event.clientY;
  startBaseX = baseX; startBaseY = baseY; dragging.value = true;
  rootEl.value?.setPointerCapture(event.pointerId); pick(event.clientX, event.clientY);
}
function onPointerMove(event: PointerEvent): void {
  if (!chartInteractive.value) return;
  if (dragging.value && event.pointerId === pointerId) {
    baseX = clamp(startBaseX + (event.clientX - startX) * .16, 18);
    baseY = clamp(startBaseY + (event.clientY - startY) * .16, 18);
    moveTo(baseX, baseY); return;
  }
  if (event.pointerType !== "mouse") return;
  const rect = rootEl.value?.getBoundingClientRect();
  if (!rect) return;
  moveTo(baseX + ((event.clientX - rect.left) / rect.width - .5) * 12, baseY + ((event.clientY - rect.top) / rect.height - .5) * 12);
  pick(event.clientX, event.clientY);
}
function onPointerUp(event: PointerEvent): void {
  if (event.pointerId !== pointerId) return;
  dragging.value = false; pointerId = -1;
  if (rootEl.value?.hasPointerCapture(event.pointerId)) rootEl.value.releasePointerCapture(event.pointerId);
  pick(event.clientX, event.clientY);
}
function onPointerCancel(event: PointerEvent): void {
  if (event.pointerId !== pointerId) return;
  dragging.value = false; pointerId = -1;
  if (rootEl.value?.hasPointerCapture(event.pointerId)) rootEl.value.releasePointerCapture(event.pointerId);
  active.value = null;
}
function onPointerLeave(): void {
  if (!chartInteractive.value || dragging.value) return;
  active.value = null; moveTo(baseX, baseY);
}
function onKeyDown(event: KeyboardEvent): void {
  if (!chartInteractive.value) return;
  if (event.key === "Escape") { active.value = null; baseX = baseY = 0; moveTo(0, 0); return; }
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  const all = groups.value.flatMap((group, gi) => group.stars.map((_, si) => ({ group: gi, star: si })));
  const index = active.value ? all.findIndex(x => x.group === active.value?.group && x.star === active.value?.star) : -1;
  const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
  active.value = all[(index < 0 ? (delta > 0 ? 0 : all.length - 1) : (index + delta + all.length) % all.length)];
}
function onMotionPreference(): void {
  still = !!motionPreference?.matches;
  if (still) { cancelAnimationFrame(tiltRaf); tiltRaf = 0; tiltX = aimX; tiltY = aimY; cancelAnimationFrame(raf); raf = 0; clearTimeout(settle); off = target = scrollAmount = 0; rootEl.value?.querySelectorAll(".site-sky__meteor").forEach(el => el.remove()); place(); }
  else updateScrollProgress();
  scheduleMeteors(true);
}
function step(): void {
  off += (target - off) * 0.14;
  if (target === 0 && Math.abs(off) < 0.08) { off = 0; place(); raf = 0; return; }
  place();
  raf = requestAnimationFrame(step);
}
function updateScrollProgress(): void {
  const el = props.scroller;
  scrollAmount = el && !still ? Math.max(0, Math.min(1, el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight))) : 0;
  place();
}
function onScroll(): void {
  const el = props.scroller;
  if (!el) return;
  updateScrollProgress();
  if (still) return;
  const y = el.scrollTop, t = performance.now(), dt = Math.max(8, t - lastT);
  const v = ((y - lastY) / dt) * 16;
  lastY = y;
  lastT = t;
  if (Math.abs(v) > 200) return; // a jump, not a scroll
  target = Math.max(-26, Math.min(26, -v * 1.1));
  if (!raf) raf = requestAnimationFrame(step);
  clearTimeout(settle);
  settle = setTimeout(() => { target = 0; if (!raf) raf = requestAnimationFrame(step); }, 120);
}
watch(() => props.scroller, (el, old) => {
  old?.removeEventListener("scroll", onScroll);
  if (el) { lastY = el.scrollTop; lastT = performance.now(); el.addEventListener("scroll", onScroll, { passive: true }); }
  updateScrollProgress();
}, { immediate: true });

// ── shooting stars ──
let meteorTimer: ReturnType<typeof setTimeout> | undefined;
let secondMeteorTimer: ReturnType<typeof setTimeout> | undefined;
function shoot(): void {
  const root = rootEl.value;
  if (!root || document.hidden) return;
  const W = root.clientWidth, H = root.clientHeight, k = H / 868;
  const m = document.createElement("i");
  m.className = "site-sky__meteor";
  const x = W * (0.35 + Math.random() * 0.6), y = H * (0.02 + Math.random() * 0.26);
  const ang = 144 + Math.random() * 22, len = (210 + Math.random() * 130) * k, dur = 760 + Math.random() * 420;
  m.style.left = `${x.toFixed(0)}px`;
  m.style.top = `${y.toFixed(0)}px`;
  root.insertBefore(m, frontEl.value);
  const a = m.animate([
    { transform: `rotate(${ang}deg) translateX(0) scaleX(.12)`, opacity: 0 },
    { opacity: 1, offset: 0.18 },
    { opacity: 0.9, offset: 0.7 },
    { transform: `rotate(${ang}deg) translateX(${len.toFixed(0)}px) scaleX(1)`, opacity: 0 },
  ], { duration: dur, easing: "cubic-bezier(.35,.1,.55,1)" });
  a.onfinish = () => m.remove();
}
function scheduleMeteors(first: boolean): void {
  clearTimeout(meteorTimer);
  clearTimeout(secondMeteorTimer);
  if (!props.meteors || still) return;
  meteorTimer = setTimeout(() => {
    shoot();
    if (Math.random() < .65) secondMeteorTimer = setTimeout(shoot, 350 + Math.random() * 650);
    meteorTimer = setTimeout(() => scheduleMeteors(false), 1200);
  }, first ? 1200 : 2500 + Math.random() * 2500);
}
watch(() => props.meteors, () => scheduleMeteors(true));

watch(() => props.config, paint, { deep: true });

// ── repaint when the screen, the theme or the night changes ──
let resize: ResizeObserver | undefined, themeWatch: MutationObserver | undefined;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;
const later = (fn: () => void) => ("requestIdleCallback" in window ? window.requestIdleCallback(fn, { timeout: 400 }) : setTimeout(fn, 60));
const onVisible = () => { if (!document.hidden) paint(); };
onMounted(() => {
  later(paint);
  place();
  motionPreference?.addEventListener("change", onMotionPreference);
  resize = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(paint, 150); });
  if (rootEl.value) resize.observe(rootEl.value);
  themeWatch = new MutationObserver(paint);
  themeWatch.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", onVisible);
  scheduleMeteors(true);
});
onBeforeUnmount(() => {
  motionPreference?.removeEventListener("change", onMotionPreference);
  cancelAnimationFrame(tiltRaf);
  resize?.disconnect();
  themeWatch?.disconnect();
  document.removeEventListener("visibilitychange", onVisible);
  props.scroller?.removeEventListener("scroll", onScroll);
  clearTimeout(meteorTimer);
  clearTimeout(secondMeteorTimer);
  clearTimeout(resizeTimer);
  clearTimeout(settle);
  cancelAnimationFrame(raf);
});
</script>

<style scoped>
.site-sky {
  position: absolute;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
}
.site-sky--chartInteractive { z-index: 0; pointer-events: auto; touch-action: pan-y; cursor: grab; outline: none; }
.site-sky--chartInteractive:focus-visible { outline: 2px solid #e4cf9c; outline-offset: -5px; }
.site-sky__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.site-sky--dragging { cursor: grabbing; }
.site-sky__selection { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.site-sky__selection line { fill: none; stroke: rgba(243, 213, 149, .8); stroke-width: 1.4; }
.site-sky__constellation { position: absolute; transform: translate(-50%, calc(-100% - 8px)); color: rgba(234, 207, 147, .75); font: 10px system-ui, sans-serif; letter-spacing: .08em; white-space: nowrap; pointer-events: none; }
.site-sky__marker { position: absolute; width: 30px; height: 30px; border: 1px solid #f4d79a; border-radius: 50%; transform: translate(-50%, -50%); pointer-events: none; box-shadow: 0 0 16px rgba(252, 218, 153, .3); }
.site-sky__label { position: absolute; left: 25px; top: -19px; white-space: nowrap; padding: 5px 8px; background: rgba(5, 6, 10, .82); border: 1px solid rgba(232, 203, 142, .45); border-radius: 4px; color: #f4deb1; font: 12px system-ui, sans-serif; }
.site-sky__label--left { left: auto; right: 25px; }
.site-sky__back,
.site-sky__canvas {
  position: absolute;
  left: 0;
}
.site-sky__front {
  position: absolute;
  inset: 0;
}
.site-sky__star {
  position: absolute;
  width: var(--s);
  height: var(--s);
  margin: calc(var(--s) / -2) 0 0 calc(var(--s) / -2);
  color: var(--c);
  border-radius: 50%;
  background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 42%, transparent), transparent);
  filter: drop-shadow(0 0 4px var(--c)) drop-shadow(0 0 10px color-mix(in srgb, var(--c) 55%, transparent));
  animation: site-sky-twinkle var(--du) ease-in-out var(--dl) infinite;
}
:root[data-theme="light"] .site-sky__star {
  background: radial-gradient(closest-side, color-mix(in srgb, var(--c) 16%, transparent), transparent);
}
.site-sky__star::before, .site-sky__star::after {
  content: "";
  position: absolute;
  left: 50%; top: 50%;
  pointer-events: none;
  background: linear-gradient(90deg, transparent, color-mix(in srgb, var(--c) 68%, transparent), transparent);
  transform: translate(-50%, -50%);
}
.site-sky__star::before { width: 240%; height: 1px; }
.site-sky__star::after { width: 1px; height: 240%; background: linear-gradient(transparent, color-mix(in srgb, var(--c) 68%, transparent), transparent); }
:root[data-theme="light"] .site-sky__star { filter: none; }
:root[data-theme="light"] .site-sky__star::before, :root[data-theme="light"] .site-sky__star::after { display: none; }
.site-sky__star svg {
  display: block;
  width: 100%;
  height: 100%;
  fill: currentColor;
}
@keyframes site-sky-twinkle {
  0%, 100% { opacity: 0.23; transform: scale(0.64); }
  36% { opacity: 1; transform: scale(1.18); }
  64% { opacity: 0.46; transform: scale(0.82); }
}
/* A meteor: its head leads, its tail grows behind it. */
.site-sky :deep(.site-sky__meteor) {
  position: absolute;
  width: 190px;
  height: 2.6px;
  margin: -1.3px 0 0 -190px;
  transform-origin: 100% 50%;
  border-radius: 2px;
  opacity: 0;
  background: linear-gradient(90deg, transparent, rgba(170, 190, 255, 0.32) 45%, #fff);
}
.site-sky :deep(.site-sky__meteor)::after {
  content: "";
  position: absolute;
  right: -3px;
  top: -2.7px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 14px 5px rgba(190, 205, 255, 0.75);
}
:root[data-theme="light"] .site-sky :deep(.site-sky__meteor) {
  background: linear-gradient(90deg, transparent, rgba(99, 102, 241, 0.25) 50%, rgba(67, 56, 202, 0.9));
}
:root[data-theme="light"] .site-sky :deep(.site-sky__meteor)::after {
  background: #4338ca;
  box-shadow: 0 0 8px 2px rgba(99, 102, 241, 0.4);
}
@media (max-width: 600px) {
  .site-sky__constellation { font-size: 9px; letter-spacing: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .site-sky__star { animation: none; }
}
</style>

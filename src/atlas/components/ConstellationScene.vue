<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, shallowRef, watch } from "vue";
import { createStarChart, type ChartGroup, type ChartStar } from "@/atlas/data/starChart";
import { createSkyWeave } from "@/atlas/engine/skyWeave";
import { projectStar, starDepth } from "@/atlas/engine/starDepth";

const props = defineProps<{ selectedName?: string; compact?: boolean; scatterProgress?: number; animatedDepth?: boolean }>();
const emit = defineEmits<{ tilt: [x: number, y: number]; open: [name: string, star?: string] }>();

const scene = ref<HTMLElement | null>(null);
const groups = shallowRef<ChartGroup[]>([]);
const size = shallowRef({ width: 1, height: 1 });
const revealed = shallowRef(new Set<number>());
const ready = shallowRef(false);
const preferStill = shallowRef(false);
const active = shallowRef<{ group: number; star: number } | null>(null);
const hovered = shallowRef<number | null>(null);
const focusedGroup = computed(() => active.value?.group ?? hovered.value);
const links = computed(() => createSkyWeave(groups.value, size.value.width, size.value.height));
const lineFade = computed(() => preferStill.value || (props.scatterProgress ?? 0) <= 0 ? 1 : 0);
const neighbors = computed(() => {
  const current = focusedGroup.value;
  return new Set(current === null ? [] : links.value.flatMap(link => link.from === current ? [link.to] : link.to === current ? [link.from] : []));
});
const activeGroup = computed(() => active.value ? groups.value[active.value.group] : undefined);
const activeStar = computed(() => active.value ? activeGroup.value?.stars[active.value.star] : undefined);
const selectionText = computed(() => activeGroup.value && activeStar.value ? `${activeGroup.value.name} · ${activeStar.value.name}` : "");
const field = ref<HTMLElement | null>(null);
const dragging = shallowRef(false);
const depthTilt = shallowRef({ x: 0, y: 0 });
const depthPhase = shallowRef(0);
let pointerId = -1, startX = 0, startY = 0, baseX = 0, baseY = 0, beforeX = 0, beforeY = 0;
let pointerRaf = 0, motionX = 0, motionY = 0;
function positionField(x: number, y: number) {
  motionX = x; motionY = y;
  if (pointerRaf) return;
  pointerRaf = requestAnimationFrame(() => {
    pointerRaf = 0;
    depthTilt.value = { x: motionX, y: motionY };
    if (field.value) field.value.style.transform = `translate3d(${motionX.toFixed(1)}px,${motionY.toFixed(1)}px,0)`;
    emit("tilt", motionX, motionY);
  });
}
function onPointerDown(event: PointerEvent) {
  if (event.button !== 0 || (event.target as HTMLElement).closest("button")) return;
  active.value = null;
  pointerId = event.pointerId; startX = event.clientX; startY = event.clientY;
  beforeX = baseX; beforeY = baseY; dragging.value = true;
  scene.value?.setPointerCapture(event.pointerId);
}
function onPointerMove(event: PointerEvent) {
  if (dragging.value && event.pointerId === pointerId) {
    baseX = Math.max(-18, Math.min(18, beforeX + (event.clientX - startX) * .16));
    baseY = Math.max(-18, Math.min(18, beforeY + (event.clientY - startY) * .16));
    positionField(baseX, baseY);
  } else if (event.pointerType === "mouse" && !preferStill.value) {
    positionField(baseX + (event.clientX / window.innerWidth - .5) * 12, baseY + (event.clientY / window.innerHeight - .5) * 9);
  }
}
function onPointerEnd(event: PointerEvent) {
  if (event.pointerId !== pointerId) return;
  dragging.value = false; pointerId = -1;
  if (scene.value?.hasPointerCapture(event.pointerId)) scene.value.releasePointerCapture(event.pointerId);
}
function onPointerLeave() {
  if (dragging.value) return;
  hovered.value = null;
  positionField(baseX, baseY);
}

interface Frame { left: number; top: number; width: number; height: number }
interface StaticStarStyle {
  colour: string;
  size: string;
  duration: string;
  delay: string;
  scatterX: number;
  scatterY: number;
}
const frames = computed<Frame[]>(() => groups.value.map(group => {
  const xs = group.stars.map(star => star.x * size.value.width), ys = group.stars.map(star => star.y * size.value.height);
  const left = Math.min(...xs) - 15, top = Math.min(...ys) - 15;
  return { left, top, width: Math.max(...xs) - left + 15, height: Math.max(...ys) - top + 15 };
}));
const staticStarStyles = computed<StaticStarStyle[][]>(() => groups.value.map((group, groupIndex) => group.stars.map((star, starIndex) => ({
  colour: ["K", "M", "G"].includes(star.spectralClass) ? "#ffe0b0" : "#e0ecff",
  size: `${((star.magnitude < 1.8 ? 5 : 3) * (1 + starDepth(star.name) * .22)).toFixed(1)}px`,
  duration: `${(1.9 + ((groupIndex * 7 + starIndex * 3) % 16) / 10).toFixed(1)}s`,
  delay: `${-((groupIndex * 11 + starIndex * 7) % 27) / 10}s`,
  scatterX: (star.x - .5) * 380,
  scatterY: (star.y - .4) * 310,
}))));
function frameStyle(index: number) {
  const frame = frames.value[index];
  return { left: `${frame.left}px`, top: `${frame.top}px`, width: `${frame.width}px`, height: `${frame.height}px` };
}
const projectedStars = computed(() => groups.value.map((group, index) => {
  const frame = frames.value[index];
  const cx = frame.left + frame.width / 2, cy = frame.top + frame.height / 2;
  const depthRange = Math.max(16, Math.min(85, Math.max(frame.width, frame.height) * .8));
  const phase = depthPhase.value * .55 + index * .77;
  const ambientYaw = props.animatedDepth ? Math.sin(phase) * .28 : 0;
  const ambientPitch = props.animatedDepth ? Math.cos(phase * .83) * .18 : 0;
  const yaw = preferStill.value ? 0 : .08 + ambientYaw + depthTilt.value.x / 18 * .50;
  const pitch = preferStill.value ? 0 : -.06 + ambientPitch - depthTilt.value.y / 18 * .42;
  return new Map(group.stars.map(star => [star.name, projectStar(star.x * size.value.width, star.y * size.value.height, cx, cy, starDepth(star.name) * depthRange, yaw, pitch, 650)]));
}));
function x(star: ChartStar, index: number) { return projectedStars.value[index].get(star.name)!.x - frames.value[index].left; }
function y(star: ChartStar, index: number) { return projectedStars.value[index].get(star.name)!.y - frames.value[index].top; }
function starStyle(star: ChartStar, group: number, index: number) {
  const cached = staticStarStyles.value[group][index];
  const scatter = preferStill.value ? 0 : Math.min(1, (props.scatterProgress ?? 0) * 1.4);
  return { "--scatter-x": `${(cached.scatterX * scatter).toFixed(1)}px`, "--scatter-y": `${(cached.scatterY * scatter).toFixed(1)}px`, "--scatter-scale": (1 + scatter * .5).toFixed(2), left: `${x(star, group)}px`, top: `${y(star, group)}px`,
    "--star-colour": cached.colour, "--star-size": cached.size, "--duration": cached.duration, "--delay": cached.delay };
}
function groupMotion(index: number) {
  return { "--drift-time": `${11 + index % 7}s`, "--drift-delay": `${-(index * 1.7 % 12)}s` };
}
function select(group: number, star: number) { active.value = { group, star }; }
function clearSelection(group: number) { if (active.value?.group === group) active.value = null; }
function onStarEnter(event: PointerEvent, group: number, star: number) {
  if (event.pointerType !== "touch") select(group, star);
}
function onStarLeave(event: PointerEvent, group: number) {
  if (event.pointerType !== "touch") clearSelection(group);
}
function onKeydown(event: KeyboardEvent, group: number) {
  if (event.key === "Enter" || event.key === " ") { event.preventDefault(); emit("open", groups.value[group].englishName, active.value?.group === group ? groups.value[group].stars[active.value.star].name : undefined); return; }
  if (event.key === "Escape") { active.value = null; return; }
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
  event.preventDefault();
  const count = groups.value[group].stars.length;
  const current = active.value?.group === group ? active.value.star : -1;
  const delta = event.key === "ArrowRight" || event.key === "ArrowDown" ? 1 : -1;
  select(group, current < 0 ? (delta > 0 ? 0 : count - 1) : (current + delta + count) % count);
}

let observer: IntersectionObserver | undefined;
let resize: ResizeObserver | undefined;
let motionPreference: MediaQueryList | undefined;
let depthObserver: IntersectionObserver | undefined;
let depthFrame = 0, lastDepthUpdate = 0, depthVisible = false;
function animateDepth(time: number) {
  if (!depthVisible || preferStill.value || document.hidden) { depthFrame = 0; return; }
  if (time - lastDepthUpdate >= 40) { depthPhase.value = time / 1000; lastDepthUpdate = time; }
  depthFrame = requestAnimationFrame(animateDepth);
}
function syncDepthAnimation() {
  if (!props.animatedDepth || !depthVisible || preferStill.value || document.hidden) {
    cancelAnimationFrame(depthFrame); depthFrame = 0;
  } else if (!depthFrame) depthFrame = requestAnimationFrame(animateDepth);
}
function syncMotionPreference() { preferStill.value = !!motionPreference?.matches; syncDepthAnimation(); }
function updateSize() {
  const el = scene.value;
  if (!el || !el.clientWidth || !el.clientHeight) return;
  const width = el.clientWidth, height = el.clientHeight;
  if (size.value.width === width && size.value.height === height) return;
  size.value = { width, height };
  groups.value = createStarChart(width, height, props.compact ? width : window.innerHeight);
}
async function observeGroups() {
  await nextTick();
  if (!observer) { revealed.value = new Set(groups.value.map((_, i) => i)); return; }
  observer.disconnect();
  revealed.value = new Set();
  scene.value?.querySelectorAll(".constellation").forEach(element => observer?.observe(element));
}
watch(groups, observeGroups);
onMounted(() => {
  motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  syncMotionPreference();
  motionPreference.addEventListener("change", syncMotionPreference);
  if ("IntersectionObserver" in window) {
    observer = new IntersectionObserver(entries => {
      const next = new Set(revealed.value);
      for (const entry of entries) {
        const index = Number((entry.target as HTMLElement).dataset.index);
        if (entry.isIntersecting) next.add(index); else next.delete(index);
      }
      revealed.value = next;
      ready.value = true;
    }, { threshold: .12, rootMargin: "0px 0px -6% 0px" });
  }
  if (props.animatedDepth) {
    if ('IntersectionObserver' in window) {
      depthObserver = new IntersectionObserver(entries => { depthVisible = entries[0]?.isIntersecting ?? false; syncDepthAnimation(); });
      if (scene.value) depthObserver.observe(scene.value);
    } else { depthVisible = true; syncDepthAnimation(); }
    document.addEventListener('visibilitychange', syncDepthAnimation);
  }
  resize = new ResizeObserver(updateSize);
  if (scene.value) resize.observe(scene.value);
  updateSize();
});
onBeforeUnmount(() => { motionPreference?.removeEventListener("change", syncMotionPreference); document.removeEventListener("visibilitychange", syncDepthAnimation); cancelAnimationFrame(depthFrame); cancelAnimationFrame(pointerRaf); depthObserver?.disconnect(); observer?.disconnect(); resize?.disconnect(); });
</script>

<template>
  <section ref="scene" class="constellation-scene" :class="{ 'constellation-scene--observing': ready, 'constellation-scene--dragging': dragging, 'constellation-scene--compact': compact }" aria-label="星座图，滚动浏览更多星座"
    @pointerdown="onPointerDown" @pointermove="onPointerMove" @pointerup="onPointerEnd" @pointercancel="onPointerEnd" @pointerleave="onPointerLeave">
    <span class="constellation-scene__sr" aria-live="polite">{{ selectionText }}</span>
    <div ref="field" class="constellation-scene__field">
    <svg class="sky-weave" :style="{ opacity: lineFade }" :viewBox="`0 0 ${size.width} ${size.height}`" aria-hidden="true">
      <path v-for="(link, index) in links" :key="`${link.from}-${link.to}`" :d="link.path"
        class="sky-weave__link" :class="{ 'sky-weave__link--visible': revealed.has(link.from) || revealed.has(link.to), 'sky-weave__link--active': focusedGroup === link.from || focusedGroup === link.to }"
        :style="{ '--link-delay': `${-index * .5}s` }" />
    </svg>
    <div v-for="(group, gi) in groups" :key="group.englishName"  :data-index="gi"
      class="constellation" :class="{ 'constellation--visible': revealed.has(gi), 'constellation--active': focusedGroup === gi || props.selectedName === group.englishName, 'constellation--neighbor': neighbors.has(gi) }"
      :style="{ ...frameStyle(gi), '--scatter-fade': 1 - (preferStill ? 0 : (props.scatterProgress ?? 0)), '--line-scatter-fade': lineFade }" role="group" tabindex="0" :aria-label="`${group.name}，使用方向键选择恒星，按回车查看详情`" @keydown="onKeydown($event, gi)"
      @pointerenter="hovered = gi" @pointerleave="hovered = null" @focusin="hovered = gi" @focusout="hovered = null">
      <div class="constellation__body" :style="groupMotion(gi)">
      <button class="constellation__name" type="button" :aria-label="`查看${group.name}详情`" @click.stop="emit('open', group.englishName)">{{ group.name }}</button>
      <svg class="constellation__lines" :viewBox="`0 0 ${frames[gi].width} ${frames[gi].height}`" aria-hidden="true">
        <line v-for="([from, to], edge) in group.edges" :key="edge" :x1="x(group.stars[from], gi)" :y1="y(group.stars[from], gi)" :x2="x(group.stars[to], gi)" :y2="y(group.stars[to], gi)" />
      </svg>
      <button v-for="(star, si) in group.stars" :key="star.name" class="constellation__star" type="button" tabindex="-1"
        :style="starStyle(star, gi, si)" :aria-label="`${group.name} ${star.name}`" @pointerenter="onStarEnter($event, gi, si)"
        @pointerleave="onStarLeave($event, gi)" @click.stop="select(gi, si); emit('open', group.englishName, star.name)">
        <span class="constellation__shine" />
        <span v-if="active?.group === gi && active.star === si" class="constellation__tooltip" :class="{ 'constellation__tooltip--left': star.x > .65 }">{{ group.name }} · {{ star.name }}</span>
      </button>
      </div>
    </div>
    </div>
  </section>
</template>

<style scoped>
.constellation-scene, .constellation-scene button { -webkit-user-select: none; user-select: none; }
.constellation-scene { position: relative; min-height: max(2000px, 200vh); width: 100%; touch-action: pan-y; cursor: grab; }
.constellation-scene--dragging { cursor: grabbing; }
.constellation-scene--compact { min-height: 0 !important; height: 100%; }
.constellation-scene--compact .constellation__name { font-size: 9px; background: transparent; padding: 4px; }
.constellation-scene__field { position: absolute; inset: 0; transition: transform 260ms cubic-bezier(.22,1,.36,1); }
.constellation-scene--dragging .constellation-scene__field { transition: none; }
.constellation-scene__sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
.sky-weave { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; pointer-events: none; }
.sky-weave__link { fill: none; stroke: rgba(174,191,224,.27); stroke-width: .8; stroke-dasharray: 2 8; opacity: 0; transition: opacity 900ms ease, stroke 500ms ease; animation: weave-flow 14s linear var(--link-delay) infinite; }
.sky-weave__link--visible { opacity: .6; }
.sky-weave__link--active { opacity: 1; stroke: rgba(238,209,153,.8); }
@keyframes weave-flow { to { stroke-dashoffset: -50; } }
.constellation { position: absolute; pointer-events: none; transform: translateY(20px) scale(.83); opacity: 0; transition: transform 750ms cubic-bezier(.22,1,.36,1), opacity 650ms cubic-bezier(.22,1,.36,1); }
.constellation--visible, .constellation:focus-visible, .constellation:focus-within { transform: translateY(0) scale(1); opacity: 1; pointer-events: auto; }
.constellation-scene:not(.constellation-scene--observing) .constellation { transform: none; opacity: 1; pointer-events: auto; }
.constellation:focus-visible { outline: 1px solid rgba(244,215,154,.65); outline-offset: 5px; border-radius: 4px; }
.constellation__body { position: absolute; inset: 0; animation: constellation-drift var(--drift-time) ease-in-out var(--drift-delay) infinite; }
.constellation:not(.constellation--visible) .constellation__body { animation-play-state: paused; }
@keyframes constellation-drift { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(2px,-3px,0); } }
.constellation__name { opacity: var(--scatter-fade, 1); transition: opacity 120ms ease-out, color 400ms; position: absolute; left: 50%; top: -20px; transform: translateX(-50%); color: rgba(234,207,147,.65); font: 10px system-ui, sans-serif; letter-spacing: .08em; white-space: nowrap; background: rgba(5, 7, 15, .55); border: 0; padding: 6px 10px; border-radius: 20px; pointer-events: auto; cursor: pointer; }
.constellation--active .constellation__name, .constellation--neighbor .constellation__name { color: #ffe6b6; }
.constellation__lines { opacity: var(--line-scatter-fade, 1); transition: opacity 0ms; position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; }
.constellation__lines line { stroke: rgba(201,172,112,.42); stroke-width: 1; transition: stroke 300ms; }
.constellation--active .constellation__lines line { stroke: rgba(248,220,163,.95); }
.constellation--neighbor .constellation__lines line { stroke: rgba(219,225,245,.75); }
.constellation__star { position: absolute; width: 24px; height: 24px; padding: 0; border: 0; background: transparent; transform: translate(calc(-50% + var(--scatter-x, 0px)),calc(-50% + var(--scatter-y, 0px))) scale(var(--scatter-scale, 1)); transition: transform 180ms cubic-bezier(.22,1,.36,1); pointer-events: auto; cursor: pointer; touch-action: pan-y; }
.constellation__shine { position: absolute; width: var(--star-size); height: var(--star-size); left: 50%; top: 50%; border-radius: 50%; background: #fffdf6; color: var(--star-colour); box-shadow: 0 0 4px 2px currentColor, 0 0 13px 5px color-mix(in srgb,currentColor 40%,transparent); animation: star-pulse var(--duration) ease-in-out var(--delay) infinite; }
.constellation-scene--observing .constellation:not(.constellation--visible):not(:focus-within) .constellation__shine { animation-play-state: paused; }
.constellation--active .constellation__shine, .constellation--neighbor .constellation__shine { box-shadow: 0 0 6px 3px currentColor, 0 0 22px 7px color-mix(in srgb,currentColor 55%,transparent); }
.constellation__shine::before, .constellation__shine::after { content: ""; position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); background: linear-gradient(90deg,transparent,currentColor,transparent); }
.constellation__shine::before { width: 30px; height: 1px; }
.constellation__shine::after { width: 1px; height: 30px; background: linear-gradient(transparent,currentColor,transparent); }
@keyframes star-pulse { 0%,100% { opacity: .36; transform: translate(-50%,-50%) scale(.7); } 40% { opacity: 1; transform: translate(-50%,-50%) scale(1.18); } 70% { opacity: .55; transform: translate(-50%,-50%) scale(.9); } }
.constellation__tooltip { position: absolute; left: 23px; top: -19px; padding: 5px 8px; white-space: nowrap; color: #f4deb1; background: rgba(5,6,10,.88); border: 1px solid rgba(232,203,142,.45); border-radius: 4px; font: 12px system-ui,sans-serif; z-index: 2; }
.constellation__tooltip--left { left: auto; right: 23px; }
@media (max-width: 600px) { .constellation-scene { min-height: 3000px; } .constellation__name { font-size: 11px; letter-spacing: 0; color: #e3c99b; background: rgba(5, 7, 15, .78); } .constellation__lines line { stroke: rgba(225, 195, 136, .66); } }
@media (prefers-reduced-motion: reduce) { .constellation { opacity: 1; transform: none; transition: none; pointer-events: auto; } .constellation-scene__field { transition: none; } .constellation__body, .sky-weave__link { animation: none; } .sky-weave__link { opacity: .5; transition: none; } .constellation__shine { animation: none; transform: translate(-50%,-50%); } .constellation__star, .constellation__lines, .constellation__name { transition: none; } }
</style>

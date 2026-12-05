<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { SKY_STARS } from '@/atlas/data/skyCatalogue';
import { paintMilkyWay, paintObservedBackground, type BackgroundStar } from '@/atlas/engine/observedBackground';
import { OBSERVATION_AT } from '@/atlas/engine/observation';

const canvas = ref<HTMLCanvasElement | null>(null);
const galaxy = ref<HTMLCanvasElement | null>(null);
const galaxyDrift = ref<HTMLCanvasElement | null>(null);
let stars: BackgroundStar[] = SKY_STARS.map(([, ra, dec, magnitude]) => [ra, dec, magnitude, null]);
let resize: ResizeObserver | undefined;
let resizeTimer: ReturnType<typeof setTimeout> | undefined;
let alive = true;
let ready = false;
const controller = new AbortController();
function paint() {
  const element = canvas.value;
  if (!element || !ready) return;
  const width = element.clientWidth, height = element.clientHeight;
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2, Math.sqrt(8_000_000 / (width * height)));
  element.width = Math.round(width * scale); element.height = Math.round(height * scale);
  const galaxyScale = Math.min(scale, 1);
  // Pre-render the nebula once per resize. CSS composites the two layers instead of
  // recalculating its noise, or the observed star positions, on every frame.
  for (const layer of [galaxy.value, galaxyDrift.value]) {
    if (!layer) continue;
    layer.width = Math.round(width * galaxyScale); layer.height = Math.round(height * galaxyScale);
    const layerContext = layer.getContext('2d');
    if (!layerContext) continue;
    layerContext.setTransform(galaxyScale, 0, 0, galaxyScale, 0, 0);
    if (layer === galaxy.value) paintMilkyWay(layerContext, width, height);
    else if (galaxy.value) layerContext.drawImage(galaxy.value, 0, 0, width, height);
  }
  const ctx = element.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  paintObservedBackground(ctx, stars, OBSERVATION_AT, width, height);
}
onMounted(async () => {
  resize = new ResizeObserver(() => { clearTimeout(resizeTimer); resizeTimer = setTimeout(paint, 150); });
  if (canvas.value) resize.observe(canvas.value);
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}catalogue/hyg-v40-bright.json`, { signal: controller.signal });
    if (!response.ok) throw new Error(`Star catalogue HTTP ${response.status}`);
    const data: BackgroundStar[] = await response.json();
    if (!Array.isArray(data) || !data.length) throw new Error('Empty star catalogue');
    if (alive) stars = data;
  } catch (error) {
    if (alive) console.warn('Background star catalogue unavailable; using the built-in catalogue.', error);
  }
  if (alive) { ready = true; paint(); }
});
onBeforeUnmount(() => { alive = false; controller.abort(); resize?.disconnect(); clearTimeout(resizeTimer); });
</script>

<template>
  <div class="observed-sky-background" aria-hidden="true">
    <canvas ref="galaxy" class="observed-sky__galaxy observed-sky__galaxy--far" />
    <canvas ref="galaxyDrift" class="observed-sky__galaxy observed-sky__galaxy--near" />
    <canvas ref="canvas" class="observed-sky" />
  </div>
</template>

<style scoped>
.observed-sky-background{position:relative;width:100%;height:100%;overflow:hidden;background:#05070e;pointer-events:none}
.observed-sky,.observed-sky__galaxy{position:absolute;inset:0;display:block;width:100%;height:100%}
.observed-sky__galaxy{transform-origin:center;will-change:transform,opacity}
.observed-sky__galaxy--far{opacity:.82;animation:galaxy-drift-far 38s ease-in-out infinite alternate}
.observed-sky__galaxy--near{opacity:.22;mix-blend-mode:screen;animation:galaxy-drift-near 27s ease-in-out infinite alternate}
@keyframes galaxy-drift-far{from{transform:translate3d(-1%,-.6%,0) scale(1.06);opacity:.8}to{transform:translate3d(1%,.6%,0) scale(1.09);opacity:.9}}
@keyframes galaxy-drift-near{from{transform:translate3d(1%,.5%,0) scale(1.1);opacity:.12}to{transform:translate3d(-1.2%,-.7%,0) scale(1.05);opacity:.28}}
@media(prefers-reduced-motion:reduce){.observed-sky__galaxy--far{animation:none;opacity:1}.observed-sky__galaxy--near{animation:none;display:none}}
</style>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from "vue";

interface DustStar { x: number; y: number; size: number; duration: number; delay: number; colour: string }
const root = ref<HTMLElement | null>(null);
const stars = shallowRef<DustStar[]>([]);
let resize: ResizeObserver | undefined;

/** Seeded points keep the sky stable between resizes and refreshes. */
function makeStars(count: number): DustStar[] {
  let seed = 0x524b12;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: count }, () => {
    const tone = random();
    return {
      x: random() * 100, y: random() * 100,
      size: .8 + Math.pow(random(), 2) * 1.8,
      duration: 2.3 + random() * 4.7, delay: -random() * 7,
      colour: tone < .2 ? "#ffd9a4" : tone < .55 ? "#c4d8ff" : "#f7f6ff",
    };
  });
}
function updateStars() {
  const element = root.value;
  if (!element) return;
  const count = Math.max(85, Math.min(220, Math.round(element.clientWidth * element.clientHeight / 5200)));
  if (count !== stars.value.length) stars.value = makeStars(count);
}
onMounted(() => {
  resize = new ResizeObserver(updateStars);
  if (root.value) resize.observe(root.value);
  updateStars();
});
onBeforeUnmount(() => resize?.disconnect());
</script>

<template>
  <div ref="root" class="ambient-stars" aria-hidden="true">
    <i v-for="(star, index) in stars" :key="index" class="ambient-stars__point"
      :style="{ left: `${star.x}%`, top: `${star.y}%`, '--size': `${star.size}px`, '--duration': `${star.duration}s`, '--delay': `${star.delay}s`, '--colour': star.colour }" />
  </div>
</template>

<style scoped>
.ambient-stars { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.ambient-stars__point { position: absolute; width: var(--size); height: var(--size); border-radius: 50%; background: var(--colour); box-shadow: 0 0 5px 1px color-mix(in srgb, var(--colour) 60%, transparent); animation: dust-twinkle var(--duration) ease-in-out var(--delay) infinite; }
@keyframes dust-twinkle { 0%, 100% { opacity: .08; transform: scale(.55); } 40% { opacity: .95; transform: scale(1.12); } 70% { opacity: .32; transform: scale(.8); } }
@media (prefers-reduced-motion: reduce) { .ambient-stars__point { animation: none; opacity: .45; } }
</style>

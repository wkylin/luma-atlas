<script setup lang="ts">
defineProps<{ progress: number }>();
let seed = 45231;
const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
const points = Array.from({ length: 72 }, () => {
  const x = 8 + random() * 84, y = 8 + random() * 83;
  return { x, y, size: 1.1 + random() * 2.7, dx: (x - 50) * (1.6 + random()), dy: (y - 35) * (1.2 + random()), delay: -random() * 5, duration: 2.8 + random() * 3.8 };
});
</script>

<template>
  <div class="sky-passage" aria-hidden="true">
    <svg viewBox="0 0 1000 180" preserveAspectRatio="none" focusable="false"><path d="M55 125 C195 45 265 140 397 92 S610 30 740 80 892 108 990 35"/><path d="M80 150 C235 80 310 161 470 105 S705 68 868 130"/></svg>
    <i v-for="(point, index) in points" :key="index" class="sky-passage__star" :style="{ left: `${point.x}%`, top: `${point.y}%`, '--dx': `${(point.dx * progress).toFixed(1)}px`, '--dy': `${(point.dy * progress).toFixed(1)}px`, '--size': `${point.size}px`, '--delay': `${point.delay}s`, '--duration': `${point.duration}s` }"><span /></i>
  </div>
</template>

<style scoped>
.sky-passage{position:absolute;top:-105px;left:0;right:0;height:210px;overflow:hidden;pointer-events:none;z-index:0;mask-image:linear-gradient(transparent,#000 24%,#000 74%,transparent)}
.sky-passage svg{position:absolute;inset:0;width:100%;height:100%;opacity:.78}.sky-passage path{fill:none;stroke:#e4cda3;stroke-width:1.25;stroke-dasharray:3 9;vector-effect:non-scaling-stroke}
.sky-passage__star{position:absolute;width:var(--size);height:var(--size);transform:translate3d(var(--dx),var(--dy),0);transition:transform 500ms cubic-bezier(.22,1,.36,1)}.sky-passage__star span{display:block;width:100%;height:100%;border-radius:50%;background:#f8ebd4;box-shadow:0 0 8px 2px #ecd4a8a6;animation:passage-twinkle var(--duration) ease-in-out var(--delay) infinite}
@keyframes passage-twinkle{0%,100%{opacity:.42}50%{opacity:1}}
@media(max-width:700px){.sky-passage{top:-70px;height:140px;opacity:.75}}
@media(prefers-reduced-motion:reduce){.sky-passage__star{transition:none}.sky-passage__star span{animation:none;opacity:.5}}
</style>

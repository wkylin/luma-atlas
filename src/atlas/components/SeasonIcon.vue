<script setup lang="ts">
import { computed } from 'vue';
import { createStarChart } from '@/atlas/data/starChart';

const props = defineProps<{ index: number }>();
const groups = createStarChart(1200, 1800, 900);
const names = ['Boötes', 'Cygnus', 'Pegasus', 'Orion', 'Andromeda'];
const highlights = ['Arcturus', 'Deneb', 'Markab', 'Betelgeuse', 'Mirach'];
const figure = computed(() => groups.find(group => group.englishName === names[props.index])!);
const stars = computed(() => {
  const points = figure.value.stars;
  const xs = points.map(point => point.x * 1200), ys = points.map(point => point.y * 1800);
  const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
  const w = Math.max(1, maxX - minX), h = Math.max(1, maxY - minY);
  const scale = Math.min(90 / w, 64 / h);
  return points.map((point, i) => ({ ...point, x: 80 + (xs[i] - (minX + maxX) / 2) * scale, y: 50 + (ys[i] - (minY + maxY) / 2) * scale }));
});
</script>

<template>
  <svg :class="['season-icon', `season-icon--${index}`]" viewBox="0 0 160 112" aria-hidden="true" focusable="false">
    <ellipse v-if="index === 0" class="season-icon__orbit season-icon__orbit--spring" cx="80" cy="51" rx="60" ry="29" transform="rotate(-20 80 51)" />
    <g v-else-if="index === 1" class="season-icon__river"><path d="M4 78 C34 67 55 47 85 41 S135 25 156 17" /><path d="M3 88 C38 72 63 62 92 55 S132 40 157 30" /></g>
    <g v-else-if="index === 2" class="season-icon__autumn"><path d="M15 70 C26 35 55 17 80 14" /><circle cx="25" cy="70" r="1.5" /><circle cx="42" cy="30" r="1.2" /><circle cx="133" cy="69" r="1.6" /></g>
    <g v-else class="season-icon__winter"><path d="M25 20v9 M20.5 24.5h9 M135 72v9 M130.5 76.5h9" /><circle cx="29" cy="75" r="1.2" /><circle cx="126" cy="24" r="1.3" /></g>
    <line v-for="([a,b], i) in figure.edges" :key="`edge-${i}`" class="season-icon__line" :x1="stars[a].x" :y1="stars[a].y" :x2="stars[b].x" :y2="stars[b].y" />
    <g v-for="(star, i) in stars" :key="star.name" :style="{ '--delay': `${-i * .55}s` }" class="season-icon__star">
      <circle v-if="star.name === highlights[index]" class="season-icon__glow" :cx="star.x" :cy="star.y" r="7" />
      <circle :cx="star.x" :cy="star.y" :r="star.name === highlights[index] ? 2.8 : 1.7" />
    </g>
    <text x="80" y="106" text-anchor="middle">{{ names[index] }}</text>
  </svg>
</template>

<style scoped>
.season-icon{display:block;width:min(100%,160px);height:112px;overflow:visible;color:#e6c697;filter:drop-shadow(0 0 5px #d9bd8655)}
.season-icon--1{color:#c3dfff}.season-icon--2{color:#e7c49c}.season-icon--3{color:#d4e6ff}
.season-icon__line{stroke:currentColor;stroke-width:1;opacity:.7}.season-icon__star{fill:#fff9ee;animation:season-star 3.7s cubic-bezier(.4,0,.2,1) var(--delay) infinite}.season-icon__glow{fill:currentColor;opacity:.18}.season-icon__orbit,.season-icon__river path,.season-icon__autumn path,.season-icon__winter path{fill:none;stroke:currentColor;stroke-width:.7;opacity:.38}.season-icon__autumn circle,.season-icon__winter circle{fill:currentColor;opacity:.65}.season-icon__orbit--spring{stroke-dasharray:3 5;animation:season-orbit 18s linear infinite;transform-origin:80px 51px}.season-icon__river{animation:season-river 5s cubic-bezier(.4,0,.2,1) infinite}.season-icon__autumn{animation:season-autumn 5.8s cubic-bezier(.4,0,.2,1) infinite}.season-icon__winter{animation:season-star 3.4s cubic-bezier(.4,0,.2,1) infinite}.season-icon text{fill:currentColor;font:9px Geist,system-ui,sans-serif;letter-spacing:.16em;opacity:.7}
@keyframes season-star{0%,100%{opacity:.42}50%{opacity:1}}@keyframes season-orbit{from{transform:rotate(-20deg)}to{transform:rotate(340deg)}}@keyframes season-river{0%,100%{opacity:.35;transform:translateY(2px)}50%{opacity:.9;transform:translateY(-2px)}}@keyframes season-autumn{0%,100%{opacity:.4}50%{opacity:1}}
@media(prefers-reduced-motion:reduce){.season-icon__star,.season-icon__orbit--spring,.season-icon__river,.season-icon__autumn,.season-icon__winter{animation:none}}
</style>

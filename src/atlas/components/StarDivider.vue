<script setup lang="ts">
defineProps<{ variant: 'bright' | 'explore' | 'seasons' | 'questions' | 'closing' | 'footer' }>();
</script>

<template>
  <svg class="star-divider" :class="`star-divider--${variant}`" viewBox="0 0 1200 54" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs><linearGradient :id="`divider-${variant}`"><stop stop-color="#d9bf8b" stop-opacity="0"/><stop offset=".25" stop-color="#d9bf8b" stop-opacity=".65"/><stop offset=".68" stop-color="#bdcce9" stop-opacity=".6"/><stop offset="1" stop-color="#bdcce9" stop-opacity="0"/></linearGradient></defs>
    <g :stroke="`url(#divider-${variant})`" fill="none" vector-effect="non-scaling-stroke">
      <template v-if="variant === 'bright'"><path d="M0 38 Q260 -8 500 25 T1200 24"/><path class="star-divider__echo" d="M110 44 Q300 9 500 32 T1080 30"/></template>
      <template v-else-if="variant === 'explore'"><path d="M0 34 H250 L320 13 385 39 448 19 510 31 H1200"/><path class="star-divider__echo" d="M240 43 L320 22 385 48 448 28 530 39"/></template>
      <template v-else-if="variant === 'seasons'"><path d="M0 32 C220 32 295 8 430 21 S700 49 845 30 1060 19 1200 28"/><ellipse class="star-divider__echo" cx="660" cy="27" rx="115" ry="17"/></template>
      <template v-else-if="variant === 'questions'"><path d="M0 35 H345 L400 18 452 32 512 14 565 31 H1200"/><path class="star-divider__echo" d="M390 40 L452 41 512 23 570 41"/></template>
      <template v-else-if="variant === 'closing'"><path d="M0 38 C250 42 480 42 680 27 S1000 5 1200 18"/><path class="star-divider__echo" d="M320 46 C530 48 800 27 1010 18"/></template>
      <template v-else><path d="M0 25 C210 25 310 39 500 28 S860 13 1200 29"/><path class="star-divider__echo" d="M90 32 C300 32 360 46 520 36 S890 21 1110 37"/></template>
    </g>
    <g class="star-divider__points" fill="#f2dbad"><template v-if="variant === 'bright'"><circle cx="195" cy="25" r="2"/><circle cx="495" cy="25" r="2.5"/><circle cx="930" cy="37" r="1.8"/></template><template v-else-if="variant === 'explore'"><circle cx="320" cy="13" r="2.4"/><circle cx="385" cy="39" r="1.8"/><circle cx="448" cy="19" r="2.6"/></template><template v-else-if="variant === 'seasons'"><circle cx="430" cy="21" r="2.2"/><circle cx="660" cy="10" r="2.5"/><circle cx="845" cy="30" r="2"/></template><template v-else-if="variant === 'questions'"><circle cx="400" cy="18" r="2"/><circle cx="452" cy="32" r="2.6"/><circle cx="512" cy="14" r="2"/></template><template v-else-if="variant === 'closing'"><circle cx="460" cy="39" r="1.7"/><circle cx="880" cy="20" r="3"/><circle cx="1020" cy="14" r="1.8"/></template><template v-else><circle cx="240" cy="28" r="1.8"/><circle cx="500" cy="28" r="2.5"/><circle cx="950" cy="22" r="1.7"/></template></g>
  </svg>
</template>

<style scoped>
.star-divider{position:absolute;top:0;left:0;width:100%;height:54px;overflow:visible;pointer-events:none;z-index:1}.star-divider path,.star-divider ellipse{stroke-width:1;vector-effect:non-scaling-stroke}.star-divider__echo{opacity:.32;stroke-dasharray:3 8}.star-divider__points{filter:drop-shadow(0 0 5px #ddc390);animation:divider-shine 4.5s ease-in-out infinite}.star-divider--explore .star-divider__points,.star-divider--closing .star-divider__points{animation-delay:-1.5s}.star-divider--seasons .star-divider__points,.star-divider--footer .star-divider__points{animation-delay:-3s}@keyframes divider-shine{0%,100%{opacity:.45}50%{opacity:1}}@media(max-width:700px){.star-divider{height:40px}}@media(prefers-reduced-motion:reduce){.star-divider__points{animation:none}}
</style>

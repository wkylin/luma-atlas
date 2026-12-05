<script setup lang="ts">
defineProps<{ index: number }>();
</script>

<template>
  <svg class="explore-icon" viewBox="0 0 88 88" aria-hidden="true" focusable="false">
    <g v-if="index === 0" class="outline-icon">
      <path class="icon-line icon-draw" d="M13 58 L29 35 L48 45 L66 20 L77 38" />
      <circle class="icon-star icon-twinkle" cx="13" cy="58" r="2.5" />
      <circle class="icon-star icon-twinkle icon-delay-a" cx="29" cy="35" r="3.2" />
      <circle class="icon-star icon-twinkle icon-delay-b" cx="48" cy="45" r="2.5" />
      <circle class="icon-star icon-twinkle icon-delay-a" cx="66" cy="20" r="3.5" />
      <circle class="icon-star icon-twinkle" cx="77" cy="38" r="2.5" />
    </g>
    <g v-else-if="index === 1">
      <circle class="icon-line icon-subtle" cx="44" cy="44" r="28" />
      <path class="icon-line icon-subtle" d="M44 9v7 M44 72v7 M9 44h7 M72 44h7" />
      <g class="icon-compass"><path class="icon-fill" d="M44 18 50 44 44 40 38 44Z" /><path class="icon-line" d="M44 70 50 44 44 48 38 44Z" /><circle class="icon-star" cx="44" cy="44" r="2.5" /></g>
      <path class="icon-spark icon-twinkle" d="M69 10v8 M65 14h8" />
    </g>
    <g v-else-if="index === 2" class="icon-galaxy">
      <ellipse class="icon-line icon-subtle" cx="44" cy="44" rx="34" ry="12" transform="rotate(-28 44 44)" />
      <ellipse class="icon-line" cx="44" cy="44" rx="27" ry="8" transform="rotate(-28 44 44)" />
      <g class="icon-orbit"><circle class="icon-star" cx="72" cy="29" r="3" /></g>
      <circle class="icon-star icon-twinkle" cx="44" cy="44" r="4" />
      <circle class="icon-star icon-twinkle icon-delay-a" cx="24" cy="59" r="1.8" />
    </g>
    <g v-else-if="index === 3" class="icon-bright">
      <path class="icon-spark icon-rays" d="M44 5v20 M44 63v20 M5 44h20 M63 44h20 M17 17l13 13 M58 58l13 13 M71 17 58 30 M30 58 17 71" />
      <path class="icon-fill icon-twinkle" d="M44 24 C46 36 48 39 60 44 C48 46 46 49 44 64 C42 49 40 46 28 44 C40 39 42 36 44 24Z" />
      <circle class="icon-star" cx="44" cy="44" r="3" />
    </g>
    <g v-else-if="index === 4">
      <circle class="icon-line icon-subtle" cx="44" cy="44" r="27" />
      <g class="icon-seasons"><path class="icon-line" d="M44 17a27 27 0 0 1 27 27" /><circle class="icon-star" cx="44" cy="17" r="3" /><circle class="icon-star icon-delay-a" cx="71" cy="44" r="2" /></g>
      <circle class="icon-fill icon-twinkle" cx="44" cy="44" r="7" />
      <path class="icon-spark icon-subtle" d="M44 28v-5 M44 65v-5 M28 44h-5 M65 44h-5 M33 33l-4-4 M59 59l-4-4 M59 29l-4 4 M33 55l-4 4" />
    </g>
    <g v-else>
      <circle class="icon-line icon-subtle" cx="44" cy="44" r="19" />
      <ellipse class="icon-line icon-planet-ring" cx="44" cy="44" rx="34" ry="10" transform="rotate(-22 44 44)" />
      <path class="icon-fill icon-twinkle" d="M44 36 46 42 52 44 46 46 44 52 42 46 36 44 42 42Z" />
      <g class="icon-orbit icon-orbit--slow"><circle class="icon-star" cx="72" cy="29" r="2.7" /></g>
      <path class="icon-spark icon-twinkle icon-delay-b" d="M18 15v8 M14 19h8" />
    </g>
  </svg>
</template>

<style scoped>
.explore-icon{display:block;width:76px;height:76px;overflow:visible;color:#dbc18d;filter:drop-shadow(0 0 8px #d5bb8655)}
.icon-line,.icon-spark{fill:none;stroke:currentColor;stroke-width:1.35;stroke-linecap:round;stroke-linejoin:round}.icon-subtle{opacity:.46}.icon-fill,.icon-star{fill:currentColor}.icon-star{filter:drop-shadow(0 0 4px #e9d8b1)}.icon-twinkle{animation:icon-twinkle 3.4s cubic-bezier(.4,0,.2,1) infinite}.icon-delay-a{animation-delay:-1.1s}.icon-delay-b{animation-delay:-2.2s}.icon-draw{stroke-dasharray:140;animation:icon-draw 5s cubic-bezier(.4,0,.2,1) infinite}.icon-compass{transform-origin:44px 44px;animation:icon-compass 6s cubic-bezier(.4,0,.2,1) infinite}.icon-orbit,.icon-seasons{transform-origin:44px 44px;animation:icon-orbit 16s linear infinite}.icon-orbit--slow{animation-duration:22s;animation-direction:reverse}.icon-rays{transform-origin:44px 44px;animation:icon-rays 5s cubic-bezier(.4,0,.2,1) infinite}.icon-planet-ring{opacity:.7}
@keyframes icon-twinkle{0%,100%{opacity:.45}50%{opacity:1}}@keyframes icon-draw{0%,100%{stroke-dashoffset:0;opacity:.55}50%{stroke-dashoffset:35;opacity:1}}@keyframes icon-compass{0%,100%{transform:rotate(-8deg)}50%{transform:rotate(8deg)}}@keyframes icon-orbit{to{transform:rotate(360deg)}}@keyframes icon-rays{0%,100%{opacity:.3;transform:scale(.85)}50%{opacity:.9;transform:scale(1.08)}}
@media(max-width:700px){.explore-icon{width:64px;height:64px}}
@media(prefers-reduced-motion:reduce){.icon-twinkle,.icon-draw,.icon-compass,.icon-orbit,.icon-seasons,.icon-rays{animation:none}}
</style>

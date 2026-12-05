<script setup lang="ts">
import AmbientStars from '@/atlas/components/AmbientStars.vue';

defineProps<{ stars: { name: string; latin: string }[]; selected: number }>();
const emit = defineEmits<{ select: [index: number] }>();
const positions = [
  { x: 19, y: 42, color: '#d3e4ff' },
  { x: 39, y: 20, color: '#ffd29a' },
  { x: 70, y: 25, color: '#d7e9ff' },
  { x: 82, y: 55, color: '#ffe3a7' },
  { x: 58, y: 77, color: '#ffa087' },
  { x: 27, y: 74, color: '#ffac93' },
];
</script>

<template>
  <div class="bright-sky" aria-label="选择亮星">
    <div class="bright-sky__field" aria-hidden="true"><AmbientStars /></div>
    <svg class="bright-sky__paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path d="M19 42 Q 26 24 39 20 T70 25 T82 55 T58 77 T27 74 T19 42" />
      <path d="M8 68 Q 40 43 93 39 M30 8 Q 45 47 69 92" />
    </svg>
    <span class="bright-sky__caption" aria-hidden="true">A FIELD OF LIGHT <i>✧</i></span>
    <button v-for="(star, index) in stars" :key="star.latin" class="bright-sky__star" :class="{ 'is-active': selected === index }" type="button" :style="{ left: `${positions[index].x}%`, top: `${positions[index].y}%`, '--star-color': positions[index].color, '--delay': `${index * -.7}s` }" :aria-label="`选择${star.name}`" :aria-pressed="selected === index" @click="emit('select', index)" @focus="emit('select', index)" @mouseenter="emit('select', index)">
      <span class="bright-sky__glow" aria-hidden="true"></span><span class="bright-sky__label">{{ star.name }} <small>{{ star.latin }}</small></span>
    </button>
    <span class="bright-sky__note">星点位置为艺术化编排</span>
  </div>
</template>

<style scoped>
.bright-sky{position:relative;min-height:500px;isolation:isolate;background:radial-gradient(ellipse at 50% 50%,#18233255 0,transparent 64%);}
.bright-sky__field{position:absolute;inset:0;z-index:-1;opacity:.55;overflow:hidden;mask-image:radial-gradient(ellipse,black 35%,transparent 77%);pointer-events:none}
.bright-sky__paths{position:absolute;inset:0;width:100%;height:100%;overflow:visible;pointer-events:none}.bright-sky__paths path{fill:none;stroke:#d9bc83;stroke-width:1;stroke-dasharray:3 6;opacity:.32;vector-effect:non-scaling-stroke}.bright-sky__paths path+path{opacity:.15;stroke-width:.7}
.bright-sky__caption,.bright-sky__note{position:absolute;color:#a8997e;font-size:9px;letter-spacing:.2em}.bright-sky__caption{top:8%;left:7%}.bright-sky__caption i{font-style:normal;margin-left:8px}.bright-sky__note{bottom:3%;right:6%;letter-spacing:.08em;opacity:.7}
.bright-sky__star{position:absolute;transform:translate(-50%,-50%);width:44px;height:44px;border:0;padding:0;background:transparent;color:#eee;cursor:pointer;z-index:1}.bright-sky__star:focus-visible{outline:1px solid #e8d5ab;outline-offset:5px;border-radius:50%}.bright-sky__glow{display:block;position:absolute;left:50%;top:50%;width:9px;height:9px;border-radius:50%;background:#fff;transform:translate(-50%,-50%);box-shadow:0 0 7px 3px var(--star-color),0 0 22px 7px var(--star-color),0 0 48px 12px color-mix(in srgb,var(--star-color),transparent 75%);animation:bright-twinkle 3.8s ease-in-out var(--delay) infinite}.bright-sky__glow::before,.bright-sky__glow::after{content:'';position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);background:linear-gradient(90deg,transparent,var(--star-color),transparent);width:64px;height:1px;opacity:.55}.bright-sky__glow::after{transform:translate(-50%,-50%) rotate(90deg)}
.bright-sky__star::before{content:'';position:absolute;inset:0;border:1px solid var(--star-color);border-radius:50%;opacity:0;transform:scale(.65);transition:opacity .4s,transform .4s}.bright-sky__star.is-active::before,.bright-sky__star:hover::before{opacity:.65;transform:scale(1)}.bright-sky__star.is-active .bright-sky__glow{box-shadow:0 0 9px 5px var(--star-color),0 0 32px 12px var(--star-color),0 0 70px 20px color-mix(in srgb,var(--star-color),transparent 72%)}
.bright-sky__label{position:absolute;left:31px;top:20px;white-space:nowrap;text-align:left;color:#e9dfca;font-size:12px;text-shadow:0 1px 6px #000,0 0 8px #000;transition:color .3s}.bright-sky__label small{display:block;color:#a79d8d;font:italic 11px Georgia,serif;margin-top:3px}.bright-sky__star.is-active .bright-sky__label{color:#f9dba1}.bright-sky__star:nth-of-type(4) .bright-sky__label{text-align:right;left:auto;right:31px}
@keyframes bright-twinkle{0%,100%{opacity:.72}50%{opacity:1}}
@media(max-width:700px){.bright-sky{min-height:340px;margin-inline:-10px}.bright-sky__label{font-size:11px}.bright-sky__label small{font-size:10px}.bright-sky__caption{top:5%}.bright-sky__note{bottom:0}}
@media(prefers-reduced-motion:reduce){.bright-sky__glow{animation:none}.bright-sky__star::before,.bright-sky__label{transition:none}}
</style>

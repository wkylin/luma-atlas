<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import StarDivider from '@/atlas/components/StarDivider.vue';
import ConstellationScene from '@/atlas/components/ConstellationScene.vue';
import AmbientStars from '@/atlas/components/AmbientStars.vue';
const emit = defineEmits<{ open: [name: string, star?: string]; directory: [] }>();
function forwardOpen(name: string, star?: string) { emit('open', name, star); }
const closingSky = ref<HTMLElement | null>(null);
const closingMotion = ref<HTMLElement | null>(null);
let scrollFrame = 0, lastScrollY = 0, lastFrameTime = 0, scrollOffset = 0, scrollTarget = 0;
let motionPreference: MediaQueryList | undefined;
function animateClosingSky(time: number) {
  const elapsed = lastFrameTime ? Math.min(time - lastFrameTime, 50) : 16;
  lastFrameTime = time;
  scrollOffset += (scrollTarget - scrollOffset) * (1 - Math.exp(-elapsed / 165));
  scrollTarget *= Math.exp(-elapsed / 600);
  if (closingMotion.value) closingMotion.value.style.transform = `translate3d(0, ${scrollOffset.toFixed(2)}px, 0)`;
  if (Math.abs(scrollOffset) > .05 || Math.abs(scrollTarget) > .05) scrollFrame = requestAnimationFrame(animateClosingSky);
  else { scrollFrame = 0; lastFrameTime = 0; if (closingMotion.value) closingMotion.value.style.transform = ''; }
}
function onClosingScroll() {
  const delta = window.scrollY - lastScrollY;
  lastScrollY = window.scrollY;
  const bounds = closingSky.value?.getBoundingClientRect();
  if (!bounds || motionPreference?.matches || bounds.bottom < 0 || bounds.top > window.innerHeight) return;
  scrollTarget = Math.max(-64, Math.min(64, scrollTarget + delta * .38));
  if (!scrollFrame) scrollFrame = requestAnimationFrame(animateClosingSky);
}
function syncClosingMotion() {
  if (!motionPreference?.matches) { lastScrollY = window.scrollY; return; }
  cancelAnimationFrame(scrollFrame); scrollFrame = 0; lastFrameTime = 0; scrollOffset = 0; scrollTarget = 0;
  if (closingMotion.value) closingMotion.value.style.transform = '';
}
onMounted(() => {
  lastScrollY = window.scrollY;
  motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
  motionPreference.addEventListener('change', syncClosingMotion);
  window.addEventListener('scroll', onClosingScroll, { passive: true });
});
onBeforeUnmount(() => {
  cancelAnimationFrame(scrollFrame);
  window.removeEventListener('scroll', onClosingScroll);
  motionPreference?.removeEventListener('change', syncClosingMotion);
});
</script>

<template>
<section class="ref-closing ref-shell trail-section" aria-labelledby="closing-title"><StarDivider variant="closing" />
    <div ref="closingSky" class="ref-closing__sky">
      <div class="closing-sky-fade">
        <div class="ref-closing__field" aria-hidden="true"><AmbientStars /></div>
        <div ref="closingMotion" class="ref-closing__motion"><ConstellationScene compact @open="forwardOpen" /></div>
        <div class="ref-closing__horizon" aria-hidden="true"></div>
      </div>
      <div class="ref-closing__horizon ref-closing__horizon--sun" aria-hidden="true"><div class="closing-sunrise"><span class="closing-sunrise__disc"></span></div></div>
    </div>
    <div class="ref-closing__copy"><h2 id="closing-title">选一颗星<svg class="closing-spark" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1C13.8 7.4 16.6 10.2 23 12c-6.4 1.8-9.2 4.6-11 11C10.2 16.6 7.4 13.8 1 12 7.4 10.2 10.2 7.4 12 1Z" /></svg><br>开始探索<svg class="closing-spark closing-spark--second" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1C13.8 7.4 16.6 10.2 23 12c-6.4 1.8-9.2 4.6-11 11C10.2 16.6 7.4 13.8 1 12 7.4 10.2 10.2 7.4 12 1Z" /></svg></h2><p>从熟悉的星光出发，沿着星座的轮廓，寻找夜空里属于你的故事</p><div class="ref-closing__actions"><button class="ref-pill" type="button" @click="emit('directory')">探索星座 →</button><a class="ref-pill ref-pill--outline" href="#guide">观星指南</a></div></div>
  </section>
</template>

<style scoped>
.ref-closing__sky{mask-image:none;-webkit-mask-image:none}
.closing-sky-fade{position:absolute;inset:0;mask-image:radial-gradient(ellipse 78% 70% at 58% 48%,#000 35%,transparent 100%),linear-gradient(to bottom,#000 0%,#000 70%,transparent 100%);mask-composite:intersect;-webkit-mask-composite:source-in}
.ref-closing__horizon--sun{border:0;background:transparent;box-shadow:none}
.ref-closing__horizon--sun::before{content:"";position:absolute;inset:0;border-radius:inherit;border-top:1px solid #bfffe5;box-shadow:0 -4px 18px #b4f6e899;mask-image:radial-gradient(ellipse 210px 60px at 50% 0,#000,transparent)}
.closing-sunrise{position:absolute;left:50%;bottom:100%;width:clamp(200px,22vw,320px);height:clamp(120px,13vw,190px);transform:translateX(-50%) scale(.35);transform-origin:50% 100%;overflow:hidden;pointer-events:none;background:radial-gradient(ellipse at 50% 100%,#ffeac185 0%,#dcbf8b4d 23%,#d0a9761c 48%,transparent 74%);mask-image:radial-gradient(ellipse 50% 100% at 50% 100%,#000 30%,transparent 100%)}
.closing-sunrise__disc{position:absolute;left:50%;top:100%;width:clamp(24px,2.4vw,34px);aspect-ratio:1;transform:translate(-50%,-62%);border-radius:50%;background:radial-gradient(circle,#fff 0%,#fffef5 35%,#fff6dc 65%,#ffedc300 100%);filter:blur(2px);box-shadow:0 0 14px 7px #fffdf1ed,0 0 42px 19px #ffe8b59e,0 0 90px 34px #eac28b50}
@media(max-width:700px){.closing-sky-fade{mask-image:radial-gradient(ellipse 78% 70% at 50% 45%,#000 35%,transparent 100%),linear-gradient(to bottom,#000 0%,#000 70%,transparent 100%)}.closing-sunrise{left:48%;width:160px;height:100px}.closing-sunrise__disc{width:26px}}
</style>

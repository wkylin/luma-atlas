<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, shallowRef } from 'vue';
import AtlasLayout from '@/atlas/layouts/AtlasLayout.vue';
import SkyHero from '@/atlas/sections/SkyHero.vue';
import ConstellationDirectory from '@/atlas/sections/ConstellationDirectory.vue';
import SkySections from '@/atlas/components/SkySections.vue';
import { constellationStories } from '@/atlas/data/constellationStories';

const directory = ref<InstanceType<typeof ConstellationDirectory> | null>(null);
const selectedName = ref(constellationStories[0].english);
const heroScatter = shallowRef(0);
const reduced = shallowRef(false);
function openFromSky(name: string, star?: string) { void directory.value?.openFromSky(name, star); }
function goDirectory() { directory.value?.goDirectory(); }
let frame = 0;
let preference: MediaQueryList | undefined;
function onScroll() {
  if (frame) return;
  frame = requestAnimationFrame(() => {
    frame = 0;
    heroScatter.value = reduced.value ? 0 : Math.max(0, Math.min(1, window.scrollY / (Math.min(window.innerHeight, 900) * .8)));
  });
}
function syncPreference() { reduced.value = !!preference?.matches; onScroll(); }
onMounted(() => {
  document.title = '星空图鉴 · 在星光之间相遇';
  document.documentElement.lang = 'zh-CN';
  preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  syncPreference();
  preference.addEventListener('change', syncPreference);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
});
onBeforeUnmount(() => {
  preference?.removeEventListener('change', syncPreference);
  window.removeEventListener('scroll', onScroll);
  cancelAnimationFrame(frame);
});
</script>

<template>
  <AtlasLayout @directory="goDirectory">
    <SkyHero :selected-name="selectedName" :scatter-progress="heroScatter" @open="openFromSky" @directory="goDirectory" />
    <ConstellationDirectory ref="directory" :reduced="reduced" :scatter-progress="heroScatter" @selection="selectedName = $event" />
    <SkySections @open="openFromSky" @directory="goDirectory" />
  </AtlasLayout>
</template>

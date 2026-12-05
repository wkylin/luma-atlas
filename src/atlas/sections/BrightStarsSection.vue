<script setup lang="ts">
import { computed, ref } from 'vue';
import BrightSky from '@/atlas/components/BrightSky.vue';
import StarDivider from '@/atlas/components/StarDivider.vue';
import { starInfo } from '@/atlas/data/starStories';
const emit = defineEmits<{ open: [name: string, star?: string] }>();
const bright = [
  { name: '天狼星', latin: 'Sirius', group: 'Canis Major', description: '大犬座 · −1.46 等' },
  { name: '大角星', latin: 'Arcturus', group: 'Boötes', description: '牧夫座 · −0.05 等' },
  { name: '织女一', latin: 'Vega', group: 'Lyra', description: '天琴座 · 0.03 等' },
  { name: '五车二', latin: 'Capella', group: 'Auriga', description: '御夫座 · 0.08 等' },
  { name: '参宿四', latin: 'Betelgeuse', group: 'Orion', description: '猎户座 · 亮度变化' },
  { name: '心宿二', latin: 'Antares', group: 'Scorpius', description: '天蝎座 · 1.06 等' },
];
const selectedBright = ref(0);
const currentBright = computed(() => bright[selectedBright.value]);
const currentBrightStory = computed(() => starInfo(currentBright.value.latin));
</script>

<template>
<section id="bright-stars" class="ref-spotlight ref-shell trail-section"><StarDivider variant="bright" />
    <BrightSky :stars="bright" :selected="selectedBright" @select="selectedBright = $event" />
    <div class="bright-copy"><p class="ref-kicker">夜空中的路标</p><h2>每束星光，<br>都有名字</h2><p>从一束光开始，看看它的颜色、故事与所属星座</p>
      <div class="bright-story" aria-live="polite"><span class="bright-story__eyebrow">✦ &nbsp; 星光档案 · {{ currentBright.description }}</span><h3>{{ currentBright.name }} <em>{{ currentBright.latin }}</em></h3><p>{{ currentBrightStory?.description }}</p><button type="button" class="ref-link" @click="emit('open', currentBright.group, currentBright.latin)">认识这颗星 ↗</button></div>
      <p class="bright-copy__hint">选择星光，发现它的故事 <span aria-hidden="true">✳</span></p>
    </div>
  </section>
</template>

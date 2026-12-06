<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import ConstellationPreview from '@/atlas/components/ConstellationPreview.vue';
import SkyPassage from '@/atlas/components/SkyPassage.vue';
import ConstellationStoryItem from '@/atlas/sections/ConstellationStoryItem.vue';
import { constellationStories } from '@/atlas/data/constellationStories';
import { starInfo } from '@/atlas/data/starStories';
import { createStarChart } from '@/atlas/data/starChart';
const props = defineProps<{ reduced: boolean; scatterProgress: number }>();
const emit = defineEmits<{ selection: [english: string] }>();
const search = ref('');
const category = ref('all');
const skyGroups = createStarChart(1600, 1600, 900);
const previewIndex = ref(0);
const defaultStars: Record<string, string> = {
  'Big Dipper · Ursa Major': 'Dubhe',
  Orion: 'Betelgeuse',
  Cassiopeia: 'Schedar',
  Cygnus: 'Deneb',
  Leo: 'Regulus',
  Gemini: 'Pollux',
  Scorpius: 'Antares',
  Lyra: 'Vega',
  Taurus: 'Aldebaran',
  Auriga: 'Capella',
  'Canis Major': 'Sirius',
  Cancer: 'Tarf',
  Virgo: 'Spica',
  'Boötes': 'Arcturus',
  'Corona Borealis': 'Alphecca',
  Aquila: 'Altair',
  Sagittarius: 'Nunki',
  Pegasus: 'Markab',
  Andromeda: 'Mirach',
  Perseus: 'Algol',
  Aries: 'Hamal',
  Libra: 'Zubenelgenubi',
  Capricornus: 'DenebAlgedi',
  Aquarius: 'Sadalmelik',
  Pisces: 'Alrescha',
  Ophiuchus: 'Rasalhague',
  Hercules: 'Kornephoros',
  Cetus: 'Diphda',
  Hydra: 'Alphard',
  Crux: 'Acrux',
};
const selectedStars = ref<Record<string, string>>(Object.fromEntries(constellationStories.map(story => [story.english, defaultStars[story.english] ?? skyGroups.find(group => group.englishName === story.english)?.stars[0]?.name ?? ''])));
const previewStory = computed(() => constellationStories[previewIndex.value]);
const results = computed(() => {
  const query = search.value.trim().toLowerCase();
  return constellationStories.filter(item => (category.value === 'all' || item.english === category.value) && (!query || `${item.name} ${item.english} ${item.highlights} ${skyGroups.find(group => group.englishName === item.english)?.stars.map(star => `${star.name} ${starInfo(star.name)?.title}`).join(' ')}`.toLowerCase().includes(query)));
});
async function openFromSky(english: string, star?: string) {
  const index = constellationStories.findIndex(item => item.english === english);
  if (index < 0) return;
  search.value = '';
  category.value = 'all';
  if (star) selectedStars.value = { ...selectedStars.value, [english]: star };
  previewIndex.value = index;
  await nextTick();
  document.getElementById(`story-${index}`)?.scrollIntoView({ behavior: props.reduced ? 'instant' : 'smooth', block: 'start' });
}
function selectStar(name: string) {
  const story = previewStory.value;
  selectedStars.value = { ...selectedStars.value, [story.english]: name };
}
function allStarsFor(english: string) {
  return skyGroups.find(group => group.englishName === english)?.stars ?? [];
}
function starsFor(english: string) {
  const figure = skyGroups.find(item => item.englishName === english);
  const query = search.value.trim().toLowerCase();
  const story = constellationStories.find(item => item.english === english)!;
  if (!query || `${story.name} ${story.english}`.toLowerCase().includes(query)) return figure?.stars ?? [];
  const matched = figure?.stars.filter(star => `${star.name} ${starInfo(star.name)?.title}`.toLowerCase().includes(query)) ?? [];
  return matched.length ? matched : figure?.stars ?? [];
}
function highlightStar(english: string, star: string) {
  const index = constellationStories.findIndex(item => item.english === english);
  if (index < 0) return;
  previewIndex.value = index;
  selectedStars.value = { ...selectedStars.value, [english]: star };
}
function chooseCategory(value: string) { category.value = value; }

function goDirectory() { document.getElementById('directory')?.scrollIntoView({ behavior: props.reduced ? 'instant' : 'smooth' }); }
defineExpose({ openFromSky, goDirectory });
watch(previewStory, story => emit('selection', story.english), { immediate: true });
let storyFrame = 0;
let storyObserver: IntersectionObserver | undefined;
function updateStoryFromScroll() {
  if (storyFrame) return;
  storyFrame = requestAnimationFrame(() => {
    storyFrame = 0;
    const entries = [...document.querySelectorAll<HTMLElement>('.story-item')];
    const threshold = window.innerHeight * (window.innerWidth <= 700 ? .55 : .42);
    const atLine = entries.filter(el => el.getBoundingClientRect().top <= threshold).at(-1);
    if (atLine && atLine.getBoundingClientRect().bottom > 0) previewIndex.value = Number(atLine.dataset.index);
  });
}
async function observeStories() {
  await nextTick();
  storyObserver?.disconnect();
  document.querySelectorAll<HTMLElement>('.story-item').forEach(item => storyObserver?.observe(item));
}
watch(results, value => {
  if (value.length && !value.includes(constellationStories[previewIndex.value])) previewIndex.value = constellationStories.indexOf(value[0]);
  void observeStories();
});
onMounted(() => {
  window.addEventListener('scroll', updateStoryFromScroll, { passive: true });
  if ('IntersectionObserver' in window) {
    storyObserver = new IntersectionObserver(entries => {
      for (const entry of entries) entry.target.classList.toggle('is-visible', entry.isIntersecting);
    }, { rootMargin: '0px 0px -6% 0px', threshold: .08 });
    void observeStories();
  }
  updateStoryFromScroll();
  if (window.location.hash === '#directory') void nextTick(goDirectory);
});
onBeforeUnmount(() => {
  window.removeEventListener('scroll', updateStoryFromScroll);
  cancelAnimationFrame(storyFrame);
  storyObserver?.disconnect();
});
</script>

<template>
<section id="directory" class="directory" aria-labelledby="directory-title">
      <SkyPassage :progress="scatterProgress" />
      <div class="directory__layout">
        <div class="directory__reading">
          <div class="directory__heading">
            <div>
              <h2 id="directory-title">{{ constellationStories.length }} 组星座，<br>一片星空</h2>
              <p>每一组星座都有自己的形状和故事。向下滚动，星图会跟随你的阅读；选择星点，认识其中的恒星</p>
            </div><label class="search"><span>⌕</span><input v-model="search" type="search" placeholder="搜索星座或亮星"
                aria-label="搜索星座或亮星"></label>
          </div>
          <div class="constellation-filters" aria-label="筛选星座"><button type="button" :aria-pressed="category === 'all'"
              @click="chooseCategory('all')">全部</button><button v-for="story in constellationStories"
              :key="story.english" type="button" :aria-pressed="category === story.english"
              @click="chooseCategory(story.english)">{{ story.name }}</button></div>
          <p class="directory__count">{{ results.length }} / {{ constellationStories.length }} 组星座 <span> · 滚动时星图会跟随</span></p>
          <div v-if="results.length" class="story-list">
            <ConstellationStoryItem v-for="story in results" :key="story.english"
              :story="story" :index="constellationStories.indexOf(story)" :selected-star="selectedStars[story.english]"
              :all-stars="allStarsFor(story.english)" :visible-stars="starsFor(story.english)"
              @select-star="name => highlightStar(story.english, name)" />
          </div>
          <p v-else class="empty">没有找到相关星座，换一个名字试试。</p>
        </div>
        <div class="directory__map">
          <ConstellationPreview :story="previewStory" :selected-star="selectedStars[previewStory.english]"
            @select-star="selectStar" @select-group="openFromSky" />
        </div>
      </div>
    </section>
</template>

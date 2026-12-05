<script setup lang="ts">
import { starInfo } from '@/atlas/data/starStories';
import { starTraits } from '@/atlas/data/starTraits';
import type { ConstellationStory } from '@/atlas/data/constellationStories';
import type { ChartStar } from '@/atlas/data/starChart';
defineProps<{ story: ConstellationStory; index: number; selectedStar: string; allStars: ChartStar[]; visibleStars: ChartStar[] }>();
const emit = defineEmits<{ 'select-star': [name: string] }>();
</script>

<template>
<article  :id="`story-${index}`"
              class="story-item" :data-index="index">
              <div class="story-row">
                <span class="story-row__number">{{ String(index + 1).padStart(2, '0')
                  }}</span><span class="story-row__name"><strong>{{ story.name }}</strong><small>{{ story.english
                    }}</small></span><span class="story-row__subtitle">{{ story.subtitle }}</span><span
                  class="story-row__arrow" aria-hidden="true">✧</span>
              </div>
              <div class="story-detail__content">
                <p class="story-detail__subtitle">{{ story.subtitle }}</p>
                <div>
                  <h3>星空里的故事</h3>
                  <p>{{ story.story }}</p>
                </div>
                <div>
                  <h3>如何寻找</h3>
                  <p>{{ story.observe }}</p>
                </div>
                <div>
                  <h3>值得留意</h3>
                  <p>{{ story.highlights }}</p>
                </div>
                <div v-if="starInfo(selectedStar)" class="star-story" aria-live="polite">
                  <h3>认识这颗星</h3>
                  <div class="star-story__body">
                    <div v-for="star in allStars" :key="star.name"
                      class="star-story__content star-story__content--measure" aria-hidden="true"><strong>{{
                        starInfo(star.name)?.title }}</strong>
                      <p v-if="starTraits(star.name).variable || starTraits(star.name).multiple" class="star-traits">
                        <span v-if="starTraits(star.name).variable" class="star-traits__variable">变 · 变星：亮度会随时间变化</span>
                        <span v-if="starTraits(star.name).multiple" class="star-traits__multiple">双 · 多星系统：包含两颗或更多恒星</span>
                      </p>
                      <p>{{ starInfo(star.name)?.description }}</p>
                      <p class="star-story__facts">视星等 {{ starInfo(star.name)?.magnitude }} · 光谱 {{
                        starInfo(star.name)?.spectral }}<br>{{ starInfo(star.name)?.coordinates }}（J2000）</p>
                      <p v-if="starInfo(star.name)?.reviewNotice" class="star-story__hint">该星的{{
                        starInfo(star.name)?.reviewNotice }}与参考星表存在差异，可能与变光或多星系统的分量有关，需进一步核实。</p>
                    </div>
                    <div class="star-story__content"><strong>{{ starInfo(selectedStar)?.title
                        }}</strong>
                      <p v-if="starTraits(selectedStar).variable || starTraits(selectedStar).multiple" class="star-traits">
                        <span v-if="starTraits(selectedStar).variable" class="star-traits__variable">变 · 变星：亮度会随时间变化</span>
                        <span v-if="starTraits(selectedStar).multiple" class="star-traits__multiple">双 · 多星系统：包含两颗或更多恒星</span>
                      </p>
                      <p>{{ starInfo(selectedStar)?.description }}</p>
                      <p class="star-story__facts">视星等 {{ starInfo(selectedStar)?.magnitude }} · 光谱 {{
                        starInfo(selectedStar)?.spectral }}<br>{{
                          starInfo(selectedStar)?.coordinates }}（J2000）</p>
                      <p v-if="starInfo(selectedStar)?.reviewNotice" class="star-story__hint">该星的{{
                        starInfo(selectedStar)?.reviewNotice }}与参考星表存在差异，可能与变光或多星系统的分量有关，需进一步核实。</p>
                    </div>
                  </div>
                  <p class="star-story__hint">视星等越小通常看起来越亮；数值和位置为图鉴所用近似数据。</p>
                </div>
                <div class="star-rows">
                  <div class="star-rows__head"><span>恒星</span><span>视星等</span><span>光谱</span></div><button
                    v-for="star in visibleStars" :key="star.name" type="button" class="star-rows__row"
                    :class="{ 'star-rows__row--active': selectedStar === star.name }"
                    @pointerenter="emit('select-star', star.name)"
                    @focus="emit('select-star', star.name)"
                    @click="emit('select-star', star.name)"><span>{{ starInfo(star.name)?.title ?? star.name
                      }}</span><span>{{ starInfo(star.name)?.magnitude }}</span><span>{{ star.spectralClass
                      }}</span></button>
                </div>
              </div>
            </article>
</template>

<style scoped>
.star-traits{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0!important;font-size:11px!important;line-height:1.5!important}
.star-traits span{border:1px solid;padding:4px 9px;border-radius:20px}
.star-traits__variable{color:#f1b1a0;border-color:#db8b7955}
.star-traits__multiple{color:#bad2e9;border-color:#8aafce55}
.star-rows__head span:not(:first-child){text-align:right}
</style>

<script setup lang="ts">
import SeasonIcon from '@/atlas/components/SeasonIcon.vue';
import StarDivider from '@/atlas/components/StarDivider.vue';
import SectionSky from '@/atlas/components/SectionSky.vue';
const emit = defineEmits<{ open: [name: string] }>();
const seasons = [
  { name: '春夜', summary: '沿着北斗斗柄的弧线', group: 'Boötes', stars: '大角星 · 轩辕十四', constellation: '牧夫座 / 狮子座' },
  { name: '夏夜', summary: '在银河里寻找大三角', group: 'Cygnus', stars: '织女一 · 天津四', constellation: '天琴座 / 天鹅座' },
  { name: '秋夜', summary: '从飞马四边形出发', group: 'Pegasus', stars: '室宿一 · 奎宿九', constellation: '飞马座 / 仙女座' },
  { name: '冬夜', summary: '跟随猎户腰带三星', group: 'Orion', stars: '参宿四 · 毕宿五', constellation: '猎户座 / 金牛座' },
];
</script>

<template>
<section id="seasons" class="ref-section ref-shell trail-section"><StarDivider variant="seasons" /><div class="ref-heading section-intro"><div><p class="ref-kicker">四季夜空</p><h2>随着季节，<br>换一个方向抬头</h2></div><SectionSky variant="seasons" /><p>以下是北半球的常见观星线索；实际可见情况取决于纬度、日期、时间与天气</p></div><div class="ref-seasons"><article v-for="(season, index) in seasons" :key="season.name"><div class="ref-seasons__star"><SeasonIcon :index="index" /></div><h3>{{ season.name }}</h3><p>{{ season.summary }}</p><dl><div><dt>星座</dt><dd>{{ season.constellation }}</dd></div><div><dt>亮星</dt><dd>{{ season.stars }}</dd></div></dl><button type="button" @click="emit('open', season.group)">探索星座 ↗</button></article></div></section>
</template>

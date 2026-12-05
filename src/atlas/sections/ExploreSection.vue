<script setup lang="ts">
import ExploreIcon from '@/atlas/components/ExploreIcon.vue';
import StarDivider from '@/atlas/components/StarDivider.vue';
import SectionSky from '@/atlas/components/SectionSky.vue';
const emit = defineEmits<{ open: [name: string] }>();
const paths = [
  { title: '看见轮廓', text: '从几颗明亮的星开始，将散落的光点连成熟悉的图案', tags: ['星座连线', '明亮恒星', '夜空方向'], group: 'Orion' },
  { title: '寻找北方', text: '循着北斗斗口的两颗星，尝试找到北极星', tags: ['北斗七星', '指极星', '方向'], group: 'Big Dipper · Ursa Major' },
  { title: '追随银河', text: '沿着横贯夜空的银河，寻找天鹅、天鹰与人马', tags: ['夏季大三角', '银河', '星云'], group: 'Cygnus' },
  { title: '遇见亮星', text: '留意恒星的亮度与颜色，了解每一点星光的不同', tags: ['视星等', '光谱', '恒星'], group: 'Canis Major' },
  { title: '辨认季节', text: '不同季节、不同纬度，夜空呈现的星座也有所不同', tags: ['季节', '纬度', '夜空'], group: 'Leo' },
  { title: '继续探索', text: '从星座出发，寻找星团、星云以及更遥远的星系', tags: ['昴星团', '仙女座星系', '深空'], group: 'Andromeda' },
];
</script>

<template>
<section id="explore" class="ref-section ref-shell trail-section"><StarDivider variant="explore" /><div class="ref-heading section-intro"><div><p class="ref-kicker">探索夜空</p><h2>一片星空，<br>许多种相遇</h2></div><SectionSky variant="explore" /><p>从轮廓、方向、亮星与银河出发，用自己的方式认识这二十组星座</p></div><div class="ref-features"><article v-for="(item, index) in paths" :key="item.title"><ExploreIcon :index="index" /><h3>{{ item.title }}</h3><p>{{ item.text }}</p><div class="ref-tags"><span v-for="tag in item.tags" :key="tag">{{ tag }}</span></div><button type="button" @click="emit('open', item.group)">开始探索 <span>↗</span></button></article></div></section>
</template>

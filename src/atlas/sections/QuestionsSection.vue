<script setup lang="ts">
import { ref } from 'vue';
import ExploreIcon from '@/atlas/components/ExploreIcon.vue';
import SeasonIcon from '@/atlas/components/SeasonIcon.vue';
import StarDivider from '@/atlas/components/StarDivider.vue';
const emit = defineEmits<{ open: [name: string]; directory: [] }>();
const questions = [
  { question: '这些星座是实时位置吗？', answer: '图鉴以打开页面时的上海时间和地点计算近似位置，不会持续更新。地平线下的星点仍会显示并注明；视差和拖动是展示效果，可用归位星图恢复。背景星点采用同一时刻的南向投影，银河柔光和首页连线为艺术示意。', icon: 0 },
  { question: '视星等是什么意思？', answer: '视星等表示天体从地球看起来有多亮，数字越小通常越亮；负值表示非常明亮。', icon: 3 },
  { question: '北斗七星是一个星座吗？', answer: '北斗七星是大熊座中的著名星群，而非国际天文学联合会划分的独立星座。', icon: 1 },
  { question: '怎样了解一颗星？', answer: '选择星图中的星点，介绍会随之更新；也可以拖动星图探索附近的星座。', icon: 5 },
];
const recommendations = [
  { tag: '冬季星空', title: '猎户腰带三星，认识夜空的起点', group: 'Orion', icon: 3 },
  { tag: '沿着银河', title: '天鹅座与它的北十字', group: 'Cygnus', icon: 1 },
  { tag: '远方的光', title: '从仙女座出发，寻找邻近星系', group: 'Andromeda', icon: 4 },
];
const openQuestions = ref<string[]>([]);
function toggleQuestion(question: string) {
  openQuestions.value = openQuestions.value.includes(question)
    ? openQuestions.value.filter(item => item !== question)
    : [...openQuestions.value, question];
}
</script>

<template>
<section id="questions" class="ref-questions ref-shell trail-section"><StarDivider variant="questions" />
    <div class="ref-heading"><div><p class="ref-kicker">关于星空</p><h2>你可能想知道</h2><p class="faq-intro">每一个问题，都是通往夜空的一条线索</p></div><button class="ref-link" type="button" @click="emit('directory')">探索全部星座 ↗</button></div>
    <div class="ref-questions__body"><div class="faq-list"><div v-for="(item, index) in questions" :key="item.question" class="faq-item" :class="{ 'is-open': openQuestions.includes(item.question) }"><button class="faq-item__trigger" type="button" :aria-expanded="openQuestions.includes(item.question)" :aria-controls="`faq-answer-${index}`" @click="toggleQuestion(item.question)"><span class="faq-item__icon"><ExploreIcon :index="item.icon" /></span><span class="faq-item__title">{{ item.question }}</span><span class="faq-item__toggle" aria-hidden="true">+</span></button><div :id="`faq-answer-${index}`" class="faq-item__reveal" :aria-hidden="!openQuestions.includes(item.question)" :inert="!openQuestions.includes(item.question)"><div class="faq-item__reveal-inner"><div class="faq-item__answer"><p>{{ item.answer }}</p></div></div></div></div></div>
      <aside class="faq-recommend"><div class="faq-recommend__heading"><span>星空来信</span><h3>值得一看</h3><p>沿着这几束光，继续往前</p></div><button v-for="item in recommendations" :key="item.title" type="button" @click="emit('open', item.group)"><span class="faq-recommend__art"><SeasonIcon :index="item.icon" /></span><span class="faq-recommend__text"><small>{{ item.tag }}</small><strong>{{ item.title }}</strong></span><span class="faq-recommend__arrow" aria-hidden="true">↗</span></button></aside>
    </div>
  </section>
</template>

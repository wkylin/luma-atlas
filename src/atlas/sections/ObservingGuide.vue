<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import GuideChart from '@/atlas/components/GuideChart.vue';
const emit = defineEmits<{ directory: [] }>();
const tab = ref(0);
const guideStep = ref(0);
const copied = ref(false);
let copiedTimer: ReturnType<typeof setTimeout> | undefined;
onBeforeUnmount(() => clearTimeout(copiedTimer));
const ways = [
  { label: '北斗指北', lines: ['找到北斗七星的斗身', '连接天璇与天枢', '向天枢方向延长约五倍', '找到北极星'] },
  { label: '寻找猎户', lines: ['先寻找排列成直线的三星', '向两侧寻找猎户的肩与脚', '对比橙红色与蓝白色的亮星', '继续寻找猎户座大星云'] },
  { label: '夏季大三角', lines: ['找到天琴座的织女一', '寻找天鹅座的天津四', '再找到天鹰座的河鼓二', '连接三颗亮星，望向银河'] },
];
function selectGuide(index: number) { tab.value = index; guideStep.value = 0; copied.value = false; }
function guideTabKey(event: KeyboardEvent, index: number) {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? ways.length - 1 : (index + (event.key === 'ArrowRight' ? 1 : -1) + ways.length) % ways.length;
  selectGuide(next); document.getElementById(`guide-tab-${next}`)?.focus();
}
async function copyWay() {
  try { await navigator.clipboard.writeText(ways[tab.value].lines.join('\n')); copied.value = true; clearTimeout(copiedTimer); copiedTimer = setTimeout(() => { copied.value = false; }, 2000); }
  catch { copied.value = false; }
}
</script>

<template>
<div class="guide-trail ref-shell" aria-hidden="true"><svg viewBox="0 0 1200 72" preserveAspectRatio="none" focusable="false"><defs><linearGradient id="guide-trail-gradient"><stop stop-color="#e1c58c" stop-opacity="0"/><stop offset=".28" stop-color="#e1c58c" stop-opacity=".65"/><stop offset=".68" stop-color="#c5d4ec" stop-opacity=".7"/><stop offset="1" stop-color="#c5d4ec" stop-opacity="0"/></linearGradient></defs><path class="guide-trail__line" d="M0 51 C205 52 315 15 498 31 S815 76 1200 17"/><path class="guide-trail__echo" d="M85 58 C270 55 383 31 522 40 S805 70 1095 30"/><g class="guide-trail__stars"><circle cx="204" cy="45" r="2"/><circle cx="405" cy="28" r="2.8"/><circle cx="642" cy="45" r="2"/><circle cx="879" cy="42" r="2.6"/><circle cx="1060" cy="29" r="1.8"/></g></svg></div>
  <section id="guide" class="ref-guide ref-shell">
    <div class="ref-guide__intro"><div><p class="ref-kicker">从一颗星开始</p><h2>认识夜空，<br>从这里开始</h2></div><div class="ref-guide__intro-aside"><p>跟着一条找星路线，让散落的星光慢慢连成你熟悉的天空</p><button type="button" class="ref-link" @click="emit('directory')">浏览星座图鉴 ↗</button></div></div>
    <div class="ref-guide__panel">
      <div class="ref-guide__tabs" role="tablist" aria-label="找星路线"><button v-for="(way, i) in ways" :id="`guide-tab-${i}`" :key="way.label" type="button" role="tab" :aria-selected="tab === i" :tabindex="tab === i ? 0 : -1" aria-controls="guide-panel" @click="selectGuide(i)" @keydown="guideTabKey($event, i)">{{ way.label }}</button><button type="button" class="ref-copy" @click="copyWay">{{ copied ? '已复制' : '复制路线' }}</button></div>
      <div id="guide-panel" :key="tab" class="ref-guide__body" role="tabpanel" :aria-labelledby="`guide-tab-${tab}`">
        <GuideChart :route="tab" :step="guideStep" />
        <div class="guide-steps"><div class="guide-steps__heading"><span>找星路线</span><span aria-live="polite">{{ String(guideStep + 1).padStart(2, '0') }} / 04</span></div><ol><li v-for="(line, index) in ways[tab].lines" :key="line"><button type="button" :class="{ 'is-active': guideStep === index }" :aria-current="guideStep === index ? 'step' : undefined" @click="guideStep = index"><span class="guide-steps__dot">{{ String(index + 1).padStart(2, '0') }}</span><span>{{ line }}</span></button></li></ol><div class="guide-steps__nav"><button type="button" :disabled="guideStep === 0" @click="guideStep--">← 上一步</button><button type="button" :disabled="guideStep === ways[tab].lines.length - 1" @click="guideStep++">下一步 →</button></div></div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import StarDivider from '@/atlas/components/StarDivider.vue';
const emit = defineEmits<{ open: [name: string] }>();
</script>

<template>
<footer class="ref-footer ref-shell trail-section"><StarDivider variant="footer" /><div class="ref-footer__intro"><a class="ref-footer__brand" href="#top">✳ 星空图鉴</a><p>循着星光，认识夜空</p></div><nav aria-label="探索"><h3>探索</h3><a href="#directory">星座图鉴</a><a href="#bright-stars">明亮恒星</a><a href="#seasons">四季星空</a></nav><nav aria-label="指南"><h3>指南</h3><a href="#guide">找星路线</a><a href="#questions">常见问题</a><a href="#explore">探索方式</a></nav><nav aria-label="星空"><h3>星空</h3><button type="button" @click="emit('open', 'Orion')">猎户座</button><button type="button" @click="emit('open', 'Lyra')">天琴座</button><button type="button" @click="emit('open', 'Andromeda')">仙女座</button></nav><div class="ref-footer__bottom"><span>背景星点按上海观测时刻近似投影；银河和首页连线为艺术示意。</span><a class="ref-footer__top" href="#top" aria-label="回到星空顶部"><svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><path class="footer-top__trail" d="M20 30V11 M14 17l6-6 6 6"/><path class="footer-top__spark" d="M29 7c.45 1.8 1.2 2.55 3 3-1.8.45-2.55 1.2-3 3-.45-1.8-1.2-2.55-3-3 1.8-.45 2.55-1.2 3-3Z"/><circle class="footer-top__dust" cx="11" cy="27" r="1"/></svg></a></div></footer>
</template>

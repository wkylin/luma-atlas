<script setup lang="ts">
import ConstellationScene from '@/atlas/components/ConstellationScene.vue';
import { constellationStories } from '@/atlas/data/constellationStories';
defineProps<{ selectedName: string; scatterProgress: number }>();
const emit = defineEmits<{ open: [name: string, star?: string]; tilt: [x: number, y: number]; directory: [] }>();
</script>

<template>
<section id="top" class="sky-stage" aria-labelledby="hero-title">
      <div class="hero-art">
        <ConstellationScene compact animated-depth :selected-name="selectedName" :scatter-progress="scatterProgress" @tilt="(x, y) => emit('tilt', x, y)" @open="(name, star) => emit('open', name, star)" />
      </div>
      <p class="hero-art__hint">上海南向星空模拟 · 星座连线为艺术示意</p>
      <div class="atlas-intro">
        <h1 id="hero-title">每一个星座，<br>都在同一片<br>星空下</h1>
        <p>从北斗的指引，到猎户的腰带。沿着星光与星光之间的连线，探索三十组星座和它们的故事</p>
        <div class="hero-actions"><button type="button" class="hero-primary" @click="emit('directory')">探索星座
            <span>→</span></button><a href="#guide" class="hero-secondary">观星指南</a></div>
        <p class="hero-fine">点击一颗星，了解它在夜空中的故事</p>
      </div>
      <div class="hero-stats">
        <div><strong>{{ constellationStories.length }}</strong><span>组星座图样</span></div>
        <div><strong>{{ constellationStories.length }}</strong><span>段星空故事</span></div>
        <div><strong>多颗</strong><span>可探索的亮星</span></div>
        <div><strong>1</strong><span>片相连的星空</span></div>
      </div>
    </section>
</template>

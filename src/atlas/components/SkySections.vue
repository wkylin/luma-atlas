<script setup lang="ts">
import BrightStarsSection from '@/atlas/sections/BrightStarsSection.vue';
import ExploreSection from '@/atlas/sections/ExploreSection.vue';
import SeasonsSection from '@/atlas/sections/SeasonsSection.vue';
import ObservingGuide from '@/atlas/sections/ObservingGuide.vue';
import QuestionsSection from '@/atlas/sections/QuestionsSection.vue';
import ClosingSection from '@/atlas/sections/ClosingSection.vue';
import SkyFooter from '@/atlas/sections/SkyFooter.vue';
const emit = defineEmits<{ open: [name: string, star?: string]; directory: [] }>();
</script>

<template>
  <div class="ref-page">
    <BrightStarsSection @open="(name, star) => emit('open', name, star)" />
    <ExploreSection @open="name => emit('open', name)" />
    <SeasonsSection @open="name => emit('open', name)" />
    <ObservingGuide @directory="emit('directory')" />
    <QuestionsSection @open="name => emit('open', name)" @directory="emit('directory')" />
    <ClosingSection @open="(name, star) => emit('open', name, star)" @directory="emit('directory')" />
    <SkyFooter @open="name => emit('open', name)" />
  </div>
</template>

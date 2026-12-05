<script setup lang="ts">
import ObservedSkyBackground from '@/atlas/components/ObservedSkyBackground.vue';
import SkyHeader from '@/atlas/sections/SkyHeader.vue';
const emit = defineEmits<{ directory: [] }>();
</script>

<template>
  <main id="main" class="sky-page" aria-label="星空图鉴">
    <div class="sky-page__background" aria-hidden="true">
      <div class="sky-page__motion">
        <ObservedSkyBackground />
      </div>
    </div>
    <div class="announcement"><span>二十组星座，一片值得驻足的夜空</span><button type="button" @click="emit('directory')">探索星座 →</button>
    </div>
    <SkyHeader @directory="emit('directory')" />
    <slot />
  </main>
</template>

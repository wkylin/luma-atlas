<script setup lang="ts">
import { ref } from 'vue';
import ExploreIcon from '@/atlas/components/ExploreIcon.vue';
const emit = defineEmits<{ directory: [] }>();
const menuOpen = ref(false);
const exploreOpen = ref(false);
function closeExploreOnEscape() {
  if (!exploreOpen.value) return;
  exploreOpen.value = false;
  document.getElementById('explore-toggle')?.focus();
}
function closeExploreOnFocusOut(event: FocusEvent) {
  if (!(event.currentTarget as HTMLElement).contains(event.relatedTarget as Node | null)) exploreOpen.value = false;
}
</script>

<template>
<header class="atlas-header" @keydown.esc="menuOpen = false"><a class="atlas-brand" href="#top"
        aria-label="返回星空顶部"><span class="atlas-brand__mark" aria-hidden="true"><svg viewBox="0 0 48 48"
            focusable="false">
            <circle class="brand-star__orbit" cx="24" cy="24" r="18" />
            <path class="brand-star__rays"
              d="M24 2v8 M24 38v8 M2 24h8 M38 24h8 M8.5 8.5l5 5 M34.5 34.5l5 5 M39.5 8.5l-5 5 M13.5 34.5l-5 5" />
            <path class="brand-star__core"
              d="M24 9c1.9 8.8 5.2 12.1 14 15-8.8 2.9-12.1 6.2-14 15-1.9-8.8-5.2-12.1-14-15 8.8-2.9 12.1-6.2 14-15Z" />
            <circle class="brand-star__satellite" cx="38" cy="11" r="1.5" />
          </svg></span><span class="atlas-brand__label">星空图鉴</span></a>
      <nav class="atlas-nav" aria-label="主导航"><a href="#directory">星座</a><a href="#bright-stars">亮星</a><a
          href="#seasons">四季星空</a>
        <div class="nav-dropdown" @mouseenter="exploreOpen = true" @mouseleave="exploreOpen = false"
          @focusout="closeExploreOnFocusOut" @keydown.esc.stop="closeExploreOnEscape"><button id="explore-toggle"
            type="button" :aria-expanded="exploreOpen" aria-controls="explore-menu"
            @click="exploreOpen = !exploreOpen">探索 <svg class="nav-dropdown__arrow" aria-hidden="true"
              viewBox="0 0 16 16">
              <path d="M4 6.5 8 10l4-3.5" />
            </svg></button>
          <Transition name="explore-menu">
            <div v-if="exploreOpen" id="explore-menu" class="nav-dropdown__menu">
              <p class="nav-dropdown__heading"><span>✧</span> 从这里，走进夜空</p><a href="#explore"
                @click="exploreOpen = false"><span class="nav-dropdown__icon">
                  <ExploreIcon :index="0" />
                </span><span class="nav-dropdown__copy"><strong>探索夜空</strong><small>六种认识星空的方式</small></span><span
                  class="nav-dropdown__link-arrow" aria-hidden="true">↗</span></a><a href="#bright-stars"
                @click="exploreOpen = false"><span class="nav-dropdown__icon">
                  <ExploreIcon :index="3" />
                </span><span class="nav-dropdown__copy"><strong>明亮恒星</strong><small>从明亮的星开始</small></span><span
                  class="nav-dropdown__link-arrow" aria-hidden="true">↗</span></a><a href="#seasons"
                @click="exploreOpen = false"><span class="nav-dropdown__icon">
                  <ExploreIcon :index="4" />
                </span><span class="nav-dropdown__copy"><strong>四季星空</strong><small>每个季节的星空线索</small></span><span
                  class="nav-dropdown__link-arrow" aria-hidden="true">↗</span></a>
            </div>
          </Transition>
        </div><a href="#guide">观星指南</a><a href="#questions">常见问题</a>
      </nav><button class="header-cta" type="button" @click="emit('directory')">探索星图 <span>↗</span></button><button
        class="menu-toggle" type="button" :aria-expanded="menuOpen" :aria-label="menuOpen ? '关闭导航' : '打开导航'"
        aria-controls="mobile-navigation" @click="menuOpen = !menuOpen"><span></span><span></span></button>
      <Transition name="mobile-menu">
        <nav v-if="menuOpen" id="mobile-navigation" class="mobile-nav" aria-label="移动导航"><a href="#directory"
            @click="menuOpen = false">星座图鉴</a><a href="#bright-stars" @click="menuOpen = false">明亮恒星</a><a
            href="#seasons" @click="menuOpen = false">四季星空</a><a href="#explore" @click="menuOpen = false">探索方式</a><a
            href="#guide" @click="menuOpen = false">观星指南</a><a href="#questions" @click="menuOpen = false">常见问题</a>
        </nav>
      </Transition>
    </header>
</template>

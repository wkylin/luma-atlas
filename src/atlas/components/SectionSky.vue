<script setup lang="ts">
defineProps<{ variant: 'explore' | 'seasons' }>();
</script>

<template>
  <div class="section-sky" :class="`section-sky--${variant}`" aria-hidden="true">
    <svg v-if="variant === 'explore'" viewBox="0 0 260 150" focusable="false">
      <path class="sky-trail" d="M20 111 C64 128 119 120 152 91 S210 31 246 44" />
      <path class="sky-thread" d="M31 93 67 55 111 72 153 33 197 63 232 34" />
      <g class="sky-points"><circle cx="31" cy="93" r="2"/><circle cx="67" cy="55" r="3"/><circle cx="111" cy="72" r="2"/><circle cx="153" cy="33" r="3.2"/><circle cx="197" cy="63" r="2"/><circle cx="232" cy="34" r="2.5"/></g>
      <circle class="sky-dust" cx="45" cy="34" r="1"/><circle class="sky-dust" cx="132" cy="105" r="1.2"/><circle class="sky-dust" cx="214" cy="109" r="1"/>
      <text x="115" y="137" text-anchor="middle">沿着星光出发</text>
    </svg>
    <svg v-else viewBox="0 0 260 150" focusable="false">
      <ellipse class="sky-orbit" cx="130" cy="74" rx="91" ry="48" transform="rotate(-12 130 74)" />
      <ellipse class="sky-trail" cx="130" cy="74" rx="69" ry="36" transform="rotate(18 130 74)" />
      <path class="sky-spark" d="M130 53 C133 66 135 69 148 74 C135 78 133 81 130 95 C127 81 125 78 112 74 C125 69 127 66 130 53Z" />
      <g class="sky-points"><circle cx="49" cy="93" r="2.5"/><circle cx="103" cy="26" r="3"/><circle cx="211" cy="55" r="2.5"/><circle cx="159" cy="122" r="3"/></g>
      <g class="sky-labels"><text x="25" y="86">春</text><text x="95" y="15">夏</text><text x="222" y="59">秋</text><text x="156" y="143">冬</text></g>
    </svg>
  </div>
</template>

<style scoped>
.section-sky{position:relative;width:min(100%,260px);justify-self:center;pointer-events:none;isolation:isolate}
.section-sky::before{content:'';position:absolute;z-index:-1;inset:-35%;background:radial-gradient(ellipse,#53628230,transparent 67%);animation:sky-breathe 6s ease-in-out infinite}
.section-sky--seasons::before{background:radial-gradient(ellipse,#ab88532a,#57729a17 45%,transparent 70%);animation-delay:-2s}
.section-sky svg{display:block;width:100%;height:auto;overflow:visible}.sky-thread,.sky-trail,.sky-orbit{fill:none;stroke:#d7bf8d;stroke-width:.8;opacity:.5}.sky-thread{stroke-dasharray:260;animation:sky-draw 8s ease-in-out infinite}.sky-trail{stroke-dasharray:3 5;opacity:.28}.sky-orbit{opacity:.3}.sky-points circle{fill:#fff3d9;filter:drop-shadow(0 0 5px #e9d5ad);animation:sky-twinkle 3.8s ease-in-out infinite}.sky-points circle:nth-child(even){animation-delay:-1.6s}.sky-dust{fill:#b6c9ed;opacity:.65;animation:sky-twinkle 4s ease-in-out infinite}.sky-spark{fill:#e7cc98;filter:drop-shadow(0 0 12px #e4c492);animation:sky-twinkle 4s ease-in-out infinite}.section-sky text{fill:#b8a883;font:9px Geist,system-ui,sans-serif;letter-spacing:.16em}.sky-labels text{font-size:10px}
@keyframes sky-breathe{0%,100%{opacity:.5;transform:scale(.95)}50%{opacity:1;transform:scale(1.08)}}@keyframes sky-twinkle{0%,100%{opacity:.55}50%{opacity:1}}@keyframes sky-draw{0%,100%{stroke-dashoffset:0;opacity:.5}50%{stroke-dashoffset:45;opacity:.8}}
@media(max-width:700px){.section-sky{width:180px;margin:4px auto 14px}}
@media(prefers-reduced-motion:reduce){.section-sky::before,.sky-thread,.sky-points circle,.sky-dust,.sky-spark{animation:none}}
</style>

<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ route: number; step: number }>();
type Point = { id: string; x: number; y: number; name?: string; warm?: boolean; steps: number[] };
type Edge = { from: string; to: string; after: number; dashed?: boolean };
const routes: { title: string; points: Point[]; edges: Edge[] }[] = [
  { title: '从北斗到北极星', points: [
    { id:'alkaid', x:23, y:118, steps:[0] }, { id:'mizar', x:46, y:100, steps:[0] }, { id:'alioth', x:67, y:95, steps:[0] },
    { id:'megrez', x:91, y:89, steps:[0] }, { id:'phecda', x:106, y:105, steps:[0] },
    { id:'merak', x:130, y:106, name:'天璇', steps:[0,1] }, { id:'dubhe', x:140, y:92, name:'天枢', steps:[0,1,2] },
    { id:'polaris', x:190, y:22, name:'北极星', warm:true, steps:[3] },
  ], edges: [
    {from:'alkaid',to:'mizar',after:0},{from:'mizar',to:'alioth',after:0},{from:'alioth',to:'megrez',after:0},
    {from:'megrez',to:'phecda',after:0},{from:'phecda',to:'merak',after:0},{from:'merak',to:'dubhe',after:1},
    {from:'dubhe',to:'megrez',after:0},{from:'dubhe',to:'polaris',after:2,dashed:true},
  ]},
  { title: '猎户的腰带与四肢', points: [
    { id:'bellatrix', x:74,y:25,name:'参宿五',steps:[1] }, { id:'betelgeuse',x:158,y:19,name:'参宿四',warm:true,steps:[1,2] },
    { id:'mintaka',x:101,y:69,steps:[0] },{ id:'alnilam',x:119,y:65,steps:[0] },{ id:'alnitak',x:137,y:61,steps:[0] },
    { id:'rigel',x:74,y:127,name:'参宿七',steps:[1,2] },{ id:'saiph',x:169,y:123,steps:[1] },
    { id:'nebula',x:121,y:96,name:'猎户座大星云',steps:[3] },
  ], edges: [
    {from:'mintaka',to:'alnilam',after:0},{from:'alnilam',to:'alnitak',after:0},
    {from:'bellatrix',to:'betelgeuse',after:1},{from:'bellatrix',to:'mintaka',after:1},{from:'betelgeuse',to:'alnitak',after:1},
    {from:'mintaka',to:'rigel',after:1},{from:'alnitak',to:'saiph',after:1},{from:'alnilam',to:'nebula',after:3,dashed:true},
  ]},
  { title: '夏夜里的三颗亮星', points: [
    {id:'vega',x:61,y:31,name:'织女一',steps:[0]}, {id:'deneb',x:177,y:35,name:'天津四',steps:[1]},
    {id:'altair',x:120,y:129,name:'河鼓二',steps:[2]},
  ], edges: [ {from:'vega',to:'deneb',after:3},{from:'deneb',to:'altair',after:3},{from:'altair',to:'vega',after:3} ] },
];
const currentRoute = computed(() => routes[props.route]);
function point(id: string) { return currentRoute.value.points.find(item => item.id === id)!; }
</script>

<template>
  <div class="guide-chart" :class="`guide-chart--${props.route}`" aria-hidden="true">
    <div class="guide-chart__dust" />
    <svg :key="props.route" viewBox="0 0 240 160" class="guide-chart__svg">
      <line v-for="edge in currentRoute.edges" :key="`${edge.from}-${edge.to}`" class="guide-chart__line" :class="{ 'is-on': props.step >= edge.after, 'is-dashed': edge.dashed }" :x1="point(edge.from).x" :y1="point(edge.from).y" :x2="point(edge.to).x" :y2="point(edge.to).y" />
      <g v-for="star in currentRoute.points" :key="star.id" class="guide-chart__star" :class="{ 'is-active': star.steps.includes(props.step), 'is-warm': star.warm }">
        <circle class="guide-chart__halo" :cx="star.x" :cy="star.y" r="8" />
        <path class="guide-chart__rays" :d="`M ${star.x-11} ${star.y} h 22 M ${star.x} ${star.y-11} v 22`" />
        <circle class="guide-chart__core" :cx="star.x" :cy="star.y" r="2.5" />
        <text v-if="star.name" :x="star.x + 7" :y="star.y - 7">{{ star.name }}</text>
      </g>
    </svg>
    <div class="guide-chart__caption"><span>✧</span> {{ currentRoute.title }}</div>
    <span class="guide-chart__note">示意星图</span>
  </div>
</template>

<style scoped>
.guide-chart{position:relative;min-height:250px;overflow:hidden;isolation:isolate;background:radial-gradient(ellipse at 65% 45%,#192540 0%,#0a101a 55%,#080c12 100%)}.guide-chart__dust{position:absolute;inset:0;opacity:.7;background-image:radial-gradient(1px 1px at 14% 28%,#e7d5ac 95%,transparent),radial-gradient(1px 1px at 69% 16%,#d9eaff 95%,transparent),radial-gradient(1px 1px at 87% 70%,#d9eaff 95%,transparent),radial-gradient(1px 1px at 36% 83%,#e7d5ac 95%,transparent),radial-gradient(1px 1px at 55% 55%,#d9eaff 95%,transparent);background-size:94px 91px,123px 103px,141px 121px,131px 137px,173px 113px;animation:guide-dust 5s cubic-bezier(.4,0,.2,1) infinite alternate}.guide-chart__svg{position:absolute;inset:25px 10px 20px;width:calc(100% - 20px);height:calc(100% - 45px);overflow:visible}.guide-chart__line{stroke:#e0c18a;stroke-width:1;opacity:.12;transition:opacity .65s cubic-bezier(.22,1,.36,1)}.guide-chart__line.is-on{opacity:.8}.guide-chart__line.is-dashed{stroke-dasharray:4 4}.guide-chart__star{color:#dce9ff;opacity:.45;transition:opacity .5s,filter .5s}.guide-chart__star.is-active{opacity:1;filter:drop-shadow(0 0 4px #d2e3ff)}.guide-chart__star.is-warm{color:#ffe1ab}.guide-chart__core{fill:currentColor}.guide-chart__halo{fill:currentColor;opacity:.13}.guide-chart__rays{stroke:currentColor;stroke-width:.6;opacity:.35}.guide-chart__star text{fill:#ccc4b0;font:7px system-ui,sans-serif;opacity:.7}.guide-chart__star.is-active text{opacity:1}.guide-chart__caption,.guide-chart__note{position:absolute;font-size:10px;color:#c6b48d;letter-spacing:.06em}.guide-chart__caption{top:16px;left:18px}.guide-chart__caption span{margin-right:5px}.guide-chart__note{right:15px;bottom:12px;color:#8f9bab}.guide-chart__star.is-active .guide-chart__halo{animation:guide-pulse 3s cubic-bezier(.4,0,.2,1) infinite alternate}@keyframes guide-dust{to{opacity:.3}}@keyframes guide-pulse{to{opacity:.3}}@media(max-width:700px){.guide-chart{min-height:220px}}@media(prefers-reduced-motion:reduce){.guide-chart__dust,.guide-chart__star.is-active .guide-chart__halo{animation:none}.guide-chart__line,.guide-chart__star{transition:none}}

/* Let the diagram dissolve into the surrounding night sky. */
.guide-chart{min-height:330px;overflow:visible;background:radial-gradient(ellipse at 52% 50%,#24365375 0%,#111b2a50 42%,transparent 76%)}
.guide-chart__dust{mask-image:radial-gradient(ellipse at center,#000 20%,transparent 75%)}
.guide-chart__svg{inset:30px 15px 25px;width:calc(100% - 30px);height:calc(100% - 55px)}
.guide-chart__caption{top:12px;left:12px}.guide-chart__note{bottom:12px;right:12px}
@media(max-width:700px){.guide-chart{min-height:270px}}
</style>

<script setup>
defineProps({marca:String})
</script>
<template>
<svg viewBox="0 0 100 100" aria-hidden="true" fill="#fafafa" stroke="#050509" stroke-linejoin="round">
 <g v-if="marca==='✕'">
  <path stroke-width="1.6" d="M50 97C19 86 13 48 39 6Q45 0 42 13C30 63 70 63 58 13Q55 0 61 6C87 48 81 86 50 97Z"/>
  <ellipse v-for="x in [39,61]" :cx="x" cy="82" rx="3.8" ry="9.5" :transform="'rotate('+(x===39?-39:39)+' '+x+' 82)'" fill="black"/>
 </g>
 <g v-else>
  <path stroke-width="3" d="M22 52C3 44 6 13 29 7L24 15L30 18Q14 29 28 44Q50 40 72 44Q87 28 70 16L74 13L65 6C93 7 100 38 78 52C82 87 73 94 50 94S18 87 22 52Z"/>
  <circle v-for="x in [35,65]" :cx="x" cy="75" r="7.5" fill="black"/>
 </g>
</svg>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({ name: { type: String, required: true } })

// Lets long homebrew names such as "botchomebrew.wiki" wrap after punctuation.
// style.css uses --longest to shrink names whose longest part would not fit.
const parts = computed(() => props.name.match(/[^\s._/-]*[\s._/-]*/g).filter(Boolean))
const longest = computed(() => Math.max(...parts.value.map((part) => part.trim().length)))
</script>

<template>
  <span class="character-name" :style="{ '--longest': longest }">
    <template v-for="(part, i) in parts" :key="i">{{ part }}<wbr /></template>
  </span>
</template>

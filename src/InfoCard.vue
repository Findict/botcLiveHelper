<script setup>
import { computed } from 'vue'
import { artUrl } from './cardArt'
import { keptUrl } from './keptImages'

// `sync` shows the image from memory in the same frame as the card, for opening one full screen
const props = defineProps({ card: { type: Object, required: true }, sync: Boolean })

const image = computed(() => artUrl(`${props.card.drawing}-${props.card.colour}`))
// Odd parts were between asterisks
const parts = computed(() => props.card.text.split('*'))
</script>

<template>
  <span class="info-card">
    <img :decoding="sync ? 'sync' : 'async'" :src="sync ? keptUrl(image) : image" alt="" />
    <span class="words">
      <template v-for="(part, i) in parts" :key="i"><strong v-if="i % 2" :class="{ number: /^\d+$/.test(part) }">{{ part }}</strong><template v-else>{{ part }}</template></template>
    </span>
  </span>
</template>

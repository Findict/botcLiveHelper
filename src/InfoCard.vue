<script setup>
import { computed } from 'vue'
import { drawings } from './drawings'

const props = defineProps({ card: { type: Object, required: true } })

// Odd parts were between asterisks
const parts = computed(() => props.card.text.split('*'))
</script>

<template>
  <span class="info-card" :class="card.colour">
    <svg viewBox="0 0 100 160" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <g class="frame">
        <path d="M13 5H87L95 13V147L87 155H13L5 147V13Z" />
        <path d="M5 21C13 21 21 13 21 5M95 21C87 21 79 13 79 5M5 139C13 139 21 147 21 155M95 139C87 139 79 147 79 155" />
        <path d="M8 8l6 6M92 8l-6 6M8 152l6-6M92 152l-6-6" />
      </g>
      <g filter="url(#token-ink)" transform="translate(7.5 8.5) scale(0.85)">
        <path
          v-for="(shape, i) in drawings[card.drawing]"
          :key="i"
          :class="shape.kind"
          :d="shape.d"
          :transform="shape.transform"
          :fill="shape.kind === 'paper' ? undefined : `url(#ink-${card.colour})`"
          fill-rule="evenodd"
        />
      </g>
    </svg>
    <span class="words">
      <template v-for="(part, i) in parts" :key="i"><strong v-if="i % 2" :class="{ number: /^\d+$/.test(part) }">{{ part }}</strong><template v-else>{{ part }}</template></template>
    </span>
  </span>
</template>

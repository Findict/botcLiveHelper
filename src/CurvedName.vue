<script setup>
import { computed, useId } from 'vue'

const props = defineProps({ name: { type: String, required: true } })
const id = useId()

// The name dips under the art, as on the character tokens. Units are hundredths
// of the card's width inside the frame.
const width = 98
const dip = 9
const radius = ((width / 2) ** 2 + dip ** 2) / (2 * dip)
const arc = 2 * radius * Math.asin(width / 2 / radius)
const largest = 14
const smallest = 7.5 // below this, a name with spaces takes two lines

// Measured, because letters differ too much in width to go by their number
const canvas = document.createElement('canvas').getContext('2d')
canvas.font = 'bold 100px Georgia, serif' // as in style.css
const measure = (text) => canvas.measureText(text).width / 100 // for a font size of 1
const fit = (lines) => Math.min(largest, ...lines.map((text) => (arc * 0.97) / measure(text)))

const lines = computed(() => {
  const words = props.name.trim().split(/\s+/)
  const whole = [words.join(' ')]
  if (fit(whole) >= smallest || words.length === 1) return whole
  const splits = words.slice(1).map((_, i) => [words.slice(0, i + 1).join(' '), words.slice(i + 1).join(' ')])
  return splits.reduce((best, split) => (fit(split) > fit(best) ? split : best))
})
const size = computed(() => fit(lines.value))
const line = (i) => size.value * (0.8 + i * 1.05) // baseline at the ends of the arc
const height = computed(() => line(lines.value.length - 1) + dip + size.value * 0.3)
// Short names do not reach the raised ends, so that space is cut off
const top = computed(() =>
  Math.min(
    ...lines.value.map((text, i) => {
      const rise = radius * (1 - Math.cos((measure(text) * size.value) / 2 / radius))
      return line(i) - size.value * 0.8 + dip - rise
    }),
  ),
)
const start = (100 - width) / 2
</script>

<template>
  <svg class="curved-name" :viewBox="`0 ${top} 100 ${height - top}`" role="img" :aria-label="name">
    <template v-for="(text, i) in lines" :key="i">
      <path :id="`${id}-${i}`" :d="`M${start} ${line(i)}A${radius} ${radius} 0 0 0 ${start + width} ${line(i)}`" fill="none" />
      <text :font-size="size" text-anchor="middle">
        <textPath :href="`#${id}-${i}`" startOffset="50%">{{ text }}</textPath>
      </text>
    </template>
  </svg>
</template>

<script setup>
// Shared ink colours and texture for the card drawings, light to dark
const inks = {
  red: ['#d3262b', '#a5141b', '#5d0a10'],
  blue: ['#25a3dd', '#1470b8', '#0b3f86'],
  purple: ['#a04fc4', '#71309a', '#3f1764'],
  orange: ['#e2761b', '#b54c0c', '#6d2806'],
}
</script>

<template>
  <svg width="0" height="0" style="position: absolute" aria-hidden="true">
    <defs>
      <template v-for="(stops, name) in inks" :key="name">
        <linearGradient :id="`ink-${name}`" gradientUnits="objectBoundingBox" x1="0.3" y1="0" x2="0.6" y2="1">
          <stop v-for="(colour, i) in stops" :key="i" :offset="i / 2" :stop-color="colour" />
        </linearGradient>
      </template>
      <filter id="token-ink" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <!-- Rough, hand-cut edges -->
        <feTurbulence type="fractalNoise" baseFrequency="0.16" numOctaves="2" seed="4" result="grain" />
        <feDisplacementMap in="SourceGraphic" in2="grain" scale="1.5" xChannelSelector="R" yChannelSelector="G" result="shape" />
        <!-- Mottled ink: colour burn darkens the ink but leaves the paper clean -->
        <feTurbulence type="fractalNoise" baseFrequency="0.09" numOctaves="4" seed="11" />
        <feColorMatrix values="1.1 0 0 0 0.33  1.1 0 0 0 0.33  1.1 0 0 0 0.33  0 0 0 0 1" result="stain" />
        <feBlend in="stain" in2="shape" mode="color-burn" />
        <feComposite in2="shape" operator="in" result="inked" />
        <!-- Paper border around the whole drawing -->
        <feMorphology in="shape" operator="dilate" radius="0.6" result="grown" />
        <feFlood flood-color="#f7ecd8" />
        <feComposite in2="grown" operator="in" result="border" />
        <feDropShadow in="border" dx="0.5" dy="1" stdDeviation="1" flood-color="#000" flood-opacity="0.55" result="backing" />
        <feMerge>
          <feMergeNode in="backing" />
          <feMergeNode in="inked" />
        </feMerge>
      </filter>
    </defs>
  </svg>
</template>

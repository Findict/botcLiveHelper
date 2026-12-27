<script setup>
import { ref } from 'vue'
import { script } from './currentScript'
import ScriptPicker from './ScriptPicker.vue'

defineProps({ pages: { type: Array, required: true }, page: { type: String, required: true } })
const emit = defineEmits(['go'])

// The panel that is open: 'scripts', 'menu' or none
const open = ref(null)
const toggle = (panel) => (open.value = open.value === panel ? null : panel)

function go(page) {
  open.value = null
  emit('go', page)
}
</script>

<template>
  <div v-if="open" class="backdrop" @click="open = null"></div>
  <header @keydown.esc="open = null">
    <div class="bar">
      <button class="current-script" :aria-expanded="open === 'scripts'" @click="toggle('scripts')">
        <span>{{ script.name }}</span>
        <svg viewBox="0 0 24 24" aria-label="Change script" role="img"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <button class="menu" :aria-label="`Menu, now on ${page}`" :aria-expanded="open === 'menu'" @click="toggle('menu')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        <span>{{ page }}</span>
      </button>
    </div>
    <!-- Only hidden, so that a half-pasted script survives closing the panel -->
    <div v-show="open === 'scripts'" class="panel"><ScriptPicker @done="open = null" /></div>
    <nav v-show="open === 'menu'" class="panel">
      <button v-for="name in pages" :key="name" :aria-current="page === name ? 'page' : null" @click="go(name)">
        {{ name }}
      </button>
    </nav>
  </header>
</template>

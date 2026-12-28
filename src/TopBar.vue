<script setup>
import { computed, ref } from 'vue'
import { script } from './currentScript'
import { draft } from './savedScripts'
import ScriptPicker from './ScriptPicker.vue'

const props = defineProps({
  pages: { type: Array, required: true },
  page: { type: String, required: true },
  editing: Boolean, // the script editor is on screen
})
const emit = defineEmits(['go', 'chosen', 'edit', 'share', 'join'])

const title = computed(() => (props.editing ? draft.value?.name.trim() || 'New script' : script.value.name))

// The panel that is open: 'scripts', 'menu' or none
const open = ref(null)
const toggle = (panel) => (open.value = open.value === panel ? null : panel)

function close(...event) {
  open.value = null
  emit(...event)
}
</script>

<template>
  <div v-if="open" class="backdrop" @click="open = null"></div>
  <header @keydown.esc="open = null">
    <div class="bar">
      <button class="current-script" :aria-expanded="open === 'scripts'" @click="toggle('scripts')">
        <span>{{ title }}</span>
        <svg viewBox="0 0 24 24" aria-label="Change script" role="img"><path d="M6 9l6 6 6-6" /></svg>
      </button>
      <button class="menu" :aria-label="`Menu, now on ${page}`" :aria-expanded="open === 'menu'" @click="toggle('menu')">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" /></svg>
        <span>{{ page }}</span>
      </button>
    </div>
    <!-- Only hidden, so that a half-pasted script survives closing the panel -->
    <div v-show="open === 'scripts'" class="panel">
      <ScriptPicker
        :editing="editing"
        @done="close('chosen')"
        @edit="close('edit')"
        @share="close('share')"
        @join="close('join')"
      />
    </div>
    <nav v-show="open === 'menu'" class="panel">
      <button v-for="name in pages" :key="name" :aria-current="page === name ? 'page' : null" @click="close('go', name)">
        {{ name }}
      </button>
    </nav>
  </header>
</template>

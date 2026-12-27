<script setup>
import { ref } from 'vue'
import ScriptImport from './ScriptImport.vue'
import { script } from './currentScript'
import { officialScripts } from './official'
import { hiddenSteps, savedScripts, saveFailed, selectedId } from './savedScripts'

const adding = ref(false)

function add(parsed) {
  const id = `custom-${Date.now()}`
  savedScripts.value = [...savedScripts.value, { id, ...parsed }]
  selectedId.value = id
  adding.value = false
}

function remove() {
  if (!confirm(`Delete "${script.value.name}" from this device? This cannot be undone.`)) return
  const { id } = script.value
  savedScripts.value = savedScripts.value.filter((s) => s.id !== id)
  const { [id]: _, ...rest } = hiddenSteps.value
  hiddenSteps.value = rest
  selectedId.value = officialScripts[0].id
}
</script>

<template>
  <header>
    <div class="scripts">
      <button v-for="s in officialScripts" :key="s.id" :aria-pressed="script.id === s.id" @click="selectedId = s.id">
        <img :src="s.logo" :alt="s.name" />
      </button>
    </div>
    <div class="custom-scripts">
      <button v-for="s in savedScripts" :key="s.id" :aria-pressed="script.id === s.id" @click="selectedId = s.id">
        {{ s.name }}
      </button>
      <button v-if="!adding" class="add" @click="adding = true">+ Add a script</button>
      <button v-if="!script.edition" class="delete" :aria-label="`Delete ${script.name}`" @click="remove">Delete</button>
    </div>
    <p v-if="saveFailed" class="error" role="alert">
      This browser could not save your scripts. They will be gone when you close the page.
    </p>

    <ScriptImport v-if="adding" @add="add" @cancel="adding = false" />
  </header>
</template>

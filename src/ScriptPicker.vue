<script setup>
import { computed, nextTick, ref } from 'vue'
import ScriptImport from './ScriptImport.vue'
import { customScript, script, sheet } from './currentScript'
import { officialScripts } from './official'
import { bags, draft, hiddenSteps, savedScripts, saveScript, selectedId } from './savedScripts'

const props = defineProps({ editing: Boolean })
const emit = defineEmits(['done', 'edit', 'share', 'join'])
// The script on screen, which is missing here when it is a new one
const shownId = computed(() => (props.editing ? draft.value?.id : script.value.id))
const adding = ref(false)

function choose(id) {
  selectedId.value = id
  emit('done')
}

function add(parsed) {
  saveScript({ id: `custom-${Date.now()}`, ...parsed })
  adding.value = false
  emit('done')
}

// Opens `changes` in the editor, on top of an empty script
async function edit(changes) {
  const open = draft.value
  const same = open && changes.id && open.id === changes.id
  if (!same) {
    if (open?.touched && !confirm(`Drop your unsaved changes to "${open.name || 'My script'}"?`)) return
    draft.value = null // so that the editor starts afresh
    await nextTick()
    draft.value = { name: '', author: '', logo: '', firstNight: [], otherNight: [], entries: [], ...changes }
  }
  emit('edit')
}

function editCurrent() {
  if (!script.value.edition) return edit({ firstNight: undefined, otherNight: undefined, ...script.value })
  edit({ ...customScript(), name: `${script.value.name} copy` })
}

function remove() {
  if (!confirm(`Delete "${script.value.name}" from this device? This cannot be undone.`)) return
  const { id } = script.value
  savedScripts.value = savedScripts.value.filter((s) => s.id !== id)
  for (const perScript of [hiddenSteps, bags]) {
    const { [id]: _, ...rest } = perScript.value
    perScript.value = rest
  }
  selectedId.value = officialScripts[0].id
}
</script>

<template>
  <div>
    <div class="scripts">
      <button v-for="s in officialScripts" :key="s.id" :aria-pressed="shownId === s.id" @click="choose(s.id)">
        <img :src="s.logo" :alt="s.name" />
      </button>
    </div>
    <div class="custom-scripts">
      <button v-for="s in savedScripts" :key="s.id" :aria-pressed="shownId === s.id" @click="choose(s.id)">
        {{ s.name }}
      </button>
    </div>
    <ScriptImport v-if="adding" @add="add" @cancel="adding = false" />
    <div v-else class="custom-scripts">
      <button class="add" @click="edit({})">+ Create a script</button>
      <button class="add" @click="adding = true">+ Import a script</button>
      <button class="add" @click="emit('join')">Enter a code</button>
    </div>

    <h2 v-if="!editing">{{ script.name }}</h2>
    <div v-if="!editing" class="script-tools">
      <button :disabled="!sheet" @click="editCurrent">{{ script.edition ? 'Edit a copy' : 'Edit' }}</button>
      <button @click="emit('share')">Share</button>
      <button v-if="!script.edition" class="delete" @click="remove">Delete</button>
    </div>
  </div>
</template>

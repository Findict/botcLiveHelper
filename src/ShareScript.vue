<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { customScript, script, sheet } from './currentScript'
import { scriptJson } from './scripts'
import { share } from './share'

const emit = defineEmits(['close'])
const dialog = ref(null)
const { state, retry, stop } = share(script.value)

// A locked phone cannot send the script
const wakeLock = navigator.wakeLock?.request('screen').catch(() => {})

onMounted(() => dialog.value.showModal())
onUnmounted(async () => {
  stop()
  const lock = await wakeLock
  lock?.release()
})

function download() {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([scriptJson(customScript())], { type: 'application/json' }))
  link.download = `${script.value.name}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 60_000)
}
</script>

<template>
  <dialog ref="dialog" class="sheet" @close="emit('close')">
    <div>
      <h2>Share {{ script.name }}</h2>
      <p>Players open this app, tap the script name at the top, choose “Enter a code” and type:</p>
      <template v-if="state.error">
        <p class="error" role="alert">{{ state.error }}</p>
        <button @click="retry">Try again</button>
      </template>
      <output v-else class="code" :class="{ waiting: !state.code }">{{ state.code || 'Getting a code…' }}</output>
      <p class="hint" role="status">
        <strong v-if="state.accepted">{{ state.accepted }} {{ state.accepted === 1 ? 'player has' : 'players have' }} it. </strong>
        Keep this open until everyone has the script.
      </p>
      <div class="sheet-actions">
        <button :disabled="!sheet" @click="download">Save as JSON</button>
        <button class="ready" @click="emit('close')">Done</button>
      </div>
    </div>
  </dialog>
</template>

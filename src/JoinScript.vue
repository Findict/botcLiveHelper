<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { savedScripts, saveScript, selectedId } from './savedScripts'
import { cleanCode, codeLength, join } from './share'

const emit = defineEmits(['close', 'accept'])
const dialog = ref(null)
const code = ref('')
const error = ref('')
const connecting = ref(false)
// What the Storyteller sent, until the player accepts it
const offer = ref(null)
const known = computed(() => savedScripts.value.some((s) => s.id === offer.value?.script?.id))
let request = null

onMounted(() => dialog.value.showModal())
onUnmounted(() => {
  if (!accepted) request?.stop()
})

function type(event) {
  code.value = event.target.value = cleanCode(event.target.value)
  error.value = ''
  if (code.value.length === codeLength) connect()
}

function connect() {
  if (connecting.value || code.value.length < codeLength) return
  error.value = ''
  connecting.value = true
  request = join(code.value, {
    onScript(received) {
      connecting.value = false
      offer.value = received
    },
    onError(message) {
      connecting.value = false
      error.value = message
    },
  })
}

let accepted = false
function accept() {
  accepted = true
  request.accept()
  const { official, script } = offer.value
  if (official) selectedId.value = official.id
  else saveScript(script)
  emit('accept')
}
</script>

<template>
  <dialog ref="dialog" class="sheet" @close="emit('close')">
    <div v-if="offer">
      <p>The Storyteller is sharing</p>
      <img v-if="offer.official" class="offer-logo" :src="offer.official.logo" :alt="offer.official.name" />
      <template v-else>
        <h2>{{ offer.script.name }}</h2>
        <p v-if="offer.script.author">by {{ offer.script.author }}</p>
        <p>{{ offer.script.entries.length }} characters</p>
      </template>
      <p v-if="known" class="hint">You have this script already. Accepting replaces your copy.</p>
      <div class="sheet-actions">
        <button @click="emit('close')">No thanks</button>
        <button class="ready" @click="accept">Accept</button>
      </div>
    </div>
    <form v-else @submit.prevent="connect">
      <h2>Enter a code</h2>
      <p>The Storyteller has a code of {{ codeLength }} letters on their screen.</p>
      <input
        class="code"
        :value="code"
        :readonly="connecting"
        aria-label="Code"
        autofocus
        autocomplete="off"
        autocapitalize="characters"
        spellcheck="false"
        @input="type"
      />
      <p v-if="error" class="error" role="alert">{{ error }}</p>
      <p v-else class="hint" role="status">{{ connecting ? 'Getting the script…' : '' }}&nbsp;</p>
      <div class="sheet-actions">
        <button type="button" @click="emit('close')">Cancel</button>
        <button class="ready" :disabled="connecting || code.length < codeLength">Get the script</button>
      </div>
    </form>
  </dialog>
</template>

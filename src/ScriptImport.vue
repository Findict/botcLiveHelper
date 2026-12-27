<script setup>
import { ref } from 'vue'
import { parseScript } from './scripts'

const emit = defineEmits(['add', 'cancel'])
const json = ref('')
const error = ref('')

function add(content, name) {
  try {
    emit('add', parseScript(content, name))
  } catch (e) {
    error.value = e.message
  }
}

async function addFile(event) {
  const [file] = event.target.files
  if (file) add(await file.text(), file.name.replace(/\.[^.]*$/, ''))
  event.target.value = '' // so the same file can be chosen again
}
</script>

<template>
  <form class="import" @submit.prevent="add(json)">
    <h2>Add a script</h2>
    <p>Use the JSON from the official script tool. Homebrew characters in it work too.</p>
    <label class="file">
      Choose a JSON file
      <input type="file" accept=".json,application/json,text/plain" @change="addFile" />
    </label>
    <label>
      Or paste the JSON
      <textarea v-model="json" rows="5" spellcheck="false" autocapitalize="off"></textarea>
    </label>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="actions">
      <button type="button" @click="emit('cancel')">Cancel</button>
      <button type="submit" :disabled="!json.trim()">Add script</button>
    </div>
  </form>
</template>

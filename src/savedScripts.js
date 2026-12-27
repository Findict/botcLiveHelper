import { ref, watch } from 'vue'

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback
  } catch {
    return fallback
  }
}

// Scripts the user added and the one on screen, kept in this browser
export const savedScripts = ref(read('scripts', []))
export const selectedId = ref(read('selectedScript', 'tb'))
// True when the browser refused to store the scripts, for example when full
export const saveFailed = ref(false)

const store = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}
watch(savedScripts, (scripts) => (saveFailed.value = !store('scripts', scripts)))
watch(selectedId, (id) => store('selectedScript', id))

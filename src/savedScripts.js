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
// Night order steps the Storyteller hid, as { script ID: [step ID] }, and whether
// the list leaves them out. Kept so that a reload mid-game does not lose them.
export const hiddenSteps = ref(read('hiddenSteps', {}))
export const compactNight = ref(read('compactNight', false))
// What the Storyteller put in the bag, as { script ID: { players, counts } }
export const bags = ref(read('bags', {}))
// The script in the editor until it is saved, or null. `id` is missing for a new one.
export const draft = ref(read('draft', null))
// True when the browser refused to store the scripts, for example when full
export const saveFailed = ref(false)

// Adds a script, or replaces the one with its ID, and shows it
export function saveScript(script) {
  const others = savedScripts.value
  savedScripts.value = others.some((s) => s.id === script.id)
    ? others.map((s) => (s.id === script.id ? script : s))
    : [...others, script]
  selectedId.value = script.id
}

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
watch(hiddenSteps, (steps) => store('hiddenSteps', steps))
watch(compactNight, (compact) => store('compactNight', compact))
watch(bags, (value) => store('bags', value))
watch(draft, (value) => store('draft', value))

import { computed, ref } from 'vue'
import { loadOfficial, officialScripts } from './official'
import { savedScripts, selectedId } from './savedScripts'
import { resolveScript } from './scripts'

export const official = ref(null)
export const failed = ref(false)

export async function load() {
  failed.value = false
  try {
    official.value = await loadOfficial()
  } catch {
    failed.value = true
  }
}

// The chosen script, and once the official data is in, everything on it
export const script = computed(
  () => [...officialScripts, ...savedScripts.value].find((s) => s.id === selectedId.value) ?? officialScripts[0],
)
export const sheet = computed(() => official.value && resolveScript(script.value, official.value))

<script setup>
import { computed, ref } from 'vue'
import { keepImage } from './keptImages'
import { useGenericArt } from './official'
import { compactNight, hiddenSteps } from './savedScripts'

const props = defineProps({
  scriptId: { type: String, required: true },
  nights: { type: Object, required: true },
  outdated: Boolean,
})
const emit = defineEmits(['open'])

const tabs = [
  { id: 'firstNight', name: 'First night' },
  { id: 'otherNight', name: 'Other nights' },
]
const night = ref('firstNight')
const order = computed(() => props.nights[night.value])

// One selection per script, for both nights: who is in play does not change overnight
const hidden = computed(() => new Set(hiddenSteps.value[props.scriptId]))
const hide = (ids) => (hiddenSteps.value = { ...hiddenSteps.value, [props.scriptId]: [...ids] })
const compact = computed(() => compactNight.value && hidden.value.size > 0)
const steps = computed(() => order.value.filter((step) => !compact.value || !hidden.value.has(step.id)))
const hiddenCount = computed(() => order.value.filter((step) => hidden.value.has(step.id)).length)

function toggle(id) {
  const ids = new Set(hidden.value)
  if (!ids.delete(id)) ids.add(id)
  hide(ids)
}

function clear() {
  if (!confirm('Bring back everyone you have hidden on this script?')) return
  hide([])
  compactNight.value = false
}

// Every night starts and ends the same way
const canHide = (step) => !['dusk', 'dawn'].includes(step.id)

// Official reminders mark the names of tokens to show with *stars*, and write
// :reminder: where a reminder token goes down
const parts = (text) => text.split(/(\*[^*]+\*|:reminder:)/).filter(Boolean)
</script>

<template>
  <div>
    <div class="nights">
      <button v-for="t in tabs" :key="t.id" :aria-pressed="night === t.id" @click="night = t.id">{{ t.name }}</button>
    </div>
    <div class="night-tools">
      <button :disabled="!hidden.size" @click="compactNight = !compact">
        {{ compact ? `Show all (${hiddenCount} hidden)` : 'Compact' }}
      </button>
      <button :disabled="!hidden.size" @click="clear">Clear selection</button>
    </div>
    <p v-if="outdated" class="error">
      This script was saved before the app had night orders, so its homebrew characters are missing here. Delete it and
      add it again to fix this.
    </p>
    <ol class="night-order">
      <li v-for="step in steps" :key="`${night}-${step.id}`" :class="[step.team?.id, { hidden: hidden.has(step.id) }]">
        <component :is="step.character ? 'button' : 'div'" class="step" @click="step.character && emit('open', step.character)">
          <img
            v-if="step.art"
            :src="step.art"
            alt=""
            loading="lazy"
            @load="keepImage($event.target.src)"
            @error="useGenericArt($event, step.team)"
          />
          <svg v-else viewBox="0 0 24 24" aria-hidden="true">
            <path v-if="step.id === 'dusk'" d="M15 3a9 9 0 1 0 6 13A8 8 0 0 1 15 3Z" />
            <path v-else d="M12 7a5 5 0 1 0 0 10a5 5 0 1 0 0-10ZM11 1h2v3h-2ZM11 20h2v3h-2ZM1 11h3v2H1ZM20 11h3v2h-3ZM3.5 4.9l1.4-1.4 2.1 2.1-1.4 1.4ZM17 18.4l1.4-1.4 2.1 2.1-1.4 1.4ZM3.5 19.1l2.1-2.1 1.4 1.4-2.1 2.1ZM17 5.6l2.1-2.1 1.4 1.4-2.1 2.1Z" />
          </svg>
          <span>
            <span class="step-name">{{ step.name }}</span>
            <span v-if="step.reminder && !hidden.has(step.id)" class="reminder">
              <template v-for="(part, i) in parts(step.reminder)" :key="i">
                <span v-if="part === ':reminder:'" class="marker" role="img" aria-label="Place a reminder token." />
                <strong v-else-if="part.startsWith('*')">{{ part.slice(1, -1) }}</strong>
                <template v-else>{{ part }}</template>
              </template>
            </span>
          </span>
        </component>
        <button v-if="canHide(step)" class="hide" :aria-pressed="hidden.has(step.id)" :aria-label="`Hide ${step.name}`" @click="toggle(step.id)">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12C6 5.5 18 5.5 22 12C18 18.5 6 18.5 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            <path v-if="hidden.has(step.id)" d="M4 20L20 4" />
          </svg>
        </button>
      </li>
    </ol>
  </div>
</template>

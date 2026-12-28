<script setup>
import { computed } from 'vue'
import { bagTeams, checkBag, fewestPlayers, mostPlayers } from './bag'
import CharacterName from './CharacterName.vue'
import { useGenericArt } from './official'
import { bags } from './savedScripts'

const props = defineProps({ scriptId: { type: String, required: true }, teams: { type: Array, required: true } })
const emit = defineEmits(['confirm'])

// `counts` is how many of each character are picked, as { character ID: number }
const bag = computed(() => bags.value[props.scriptId] ?? { players: 7, counts: {} })
const change = (changes) => (bags.value = { ...bags.value, [props.scriptId]: { ...bag.value, ...changes } })
const count = (c) => bag.value.counts[c.id] ?? 0
const setCount = (c, n) => change({ counts: { ...bag.value.counts, [c.id]: Math.max(0, n) } })

const picks = computed(() =>
  props.teams.flatMap((team) => team.characters.filter(count).map((character) => ({ character, count: count(character) }))),
)
const check = computed(() => checkBag(bag.value.players, picks.value))
const summary = computed(() =>
  bagTeams.map((id) => {
    const [have, target] = [check.value.counts[id], check.value.targets[id]]
    const team = props.teams.find((t) => t.id === id)
    return { id, name: team?.plural ?? id, have, target, done: have === target }
  }),
)
const ready = computed(
  () => check.value.tokens === bag.value.players && (check.value.flexible || summary.value.every((team) => team.done)),
)

function clear() {
  if (confirm('Take every character out of the bag?')) change({ counts: {} })
}
</script>

<template>
  <div>
    <div class="players">
      <span>Players</span>
      <button aria-label="One player fewer" :disabled="bag.players <= fewestPlayers" @click="change({ players: bag.players - 1 })">−</button>
      <output>{{ bag.players }}</output>
      <button aria-label="One player more" :disabled="bag.players >= mostPlayers" @click="change({ players: bag.players + 1 })">+</button>
    </div>
    <p class="hint">Press the characters in play. Travellers do not count as players here.</p>

    <section v-for="team in teams" :key="team.id" :class="team.id">
      <h2>{{ team.plural }}<small v-if="!bagTeams.includes(team.id)"> (not in the bag)</small></h2>
      <div class="tokens picking">
        <div v-for="c in team.characters" :key="`${c.id}-${c.art}`">
          <button :aria-pressed="count(c) > 0" @click="setCount(c, count(c) ? 0 : 1)">
            <img :src="c.art" alt="" loading="lazy" @error="useGenericArt($event, c.team)" />
            <CharacterName :name="c.name" />
          </button>
          <div v-if="c.bag === 'duplicate' && count(c)" class="copies">
            <button :aria-label="`One ${c.name} fewer`" @click="setCount(c, count(c) - 1)">−</button>
            <output>{{ count(c) }}</output>
            <button :aria-label="`One ${c.name} more`" @click="setCount(c, count(c) + 1)">+</button>
          </div>
        </div>
      </div>
    </section>

    <div class="bottom-bar">
      <ul v-if="check.notes.length" class="bag-notes">
        <li v-for="note in check.notes" :key="note.name"><strong>{{ note.name }}:</strong> {{ note.text }}</li>
      </ul>
      <ul class="bag-counts">
        <li v-for="team in summary" :key="team.id" :class="[team.id, { done: team.done }]">
          <strong>{{ team.have }}/{{ team.target }}</strong> {{ team.name }}
        </li>
      </ul>
      <div class="bag-actions">
        <button :disabled="!picks.length" @click="clear">Clear</button>
        <button :class="{ ready }" :disabled="!picks.length" @click="emit('confirm', bag.players, picks)">
          Confirm bag ({{ check.tokens }} of {{ bag.players }})
        </button>
      </div>
    </div>
  </div>
</template>

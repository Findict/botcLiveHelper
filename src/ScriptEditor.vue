<script setup>
import { computed, nextTick, ref } from 'vue'
import { official } from './currentScript'
import { teams, useGenericArt } from './official'
import { draft, savedScripts, selectedId } from './savedScripts'
import { entryKey, normaliseId, resolveScript } from './scripts'

const emit = defineEmits(['done'])

// `usual` is how many a full script has
const tabs = [
  { id: 'townsfolk', name: 'Townsfolk', teams: ['townsfolk'], usual: 13 },
  { id: 'outsider', name: 'Outsiders', teams: ['outsider'], usual: 4 },
  { id: 'minion', name: 'Minions', teams: ['minion'], usual: 4 },
  { id: 'demon', name: 'Demons', teams: ['demon'], usual: 4 },
  { id: 'other', name: 'Other', teams: ['traveller', 'fabled', 'loric'] },
]
// A tab, or 'chosen' for everything on the script
const view = ref('townsfolk')
const search = ref('')
const list = ref(null)

const change = (changes) => (draft.value = { ...draft.value, ...changes, touched: true })

// Every official character, and the homebrew in this script and the other saved ones
const homebrew = computed(() =>
  [...draft.value.entries, ...savedScripts.value.flatMap((s) => s.entries)].filter((entry) => entry.name),
)
const pool = computed(() => {
  const own = new Set(draft.value.entries.map(entryKey))
  const byId = new Map(official.value.roles.map((role) => [role.id, role]))
  for (const team of resolveScript({ entries: homebrew.value }, official.value).teams) {
    for (const c of team.characters) if (c.homebrew || own.has(c.id)) byId.set(c.id, c)
  }
  return [...byId.values()].sort((a, b) => a.name.localeCompare(b.name))
})

const chosenIds = computed(() => new Set(draft.value.entries.map(entryKey)))
const chosen = computed(() => pool.value.filter((c) => chosenIds.value.has(c.id)))
const count = (tab) => chosen.value.filter((c) => tab.teams.includes(c.team.id)).length

const groups = computed(() => {
  const text = search.value.trim().toLowerCase()
  if (text) {
    const id = normaliseId(text)
    const named = pool.value.filter((c) => id && normaliseId(c.name).includes(id))
    const rest = pool.value.filter((c) => !named.includes(c) && c.ability.toLowerCase().includes(text))
    return [
      { id: 'names', title: 'Found by name', characters: named },
      { id: 'abilities', title: 'Found in the ability', characters: rest },
    ].filter((group) => group.characters.length)
  }
  const shown = view.value === 'chosen' ? chosen.value : pool.value
  const ids = tabs.find((tab) => tab.id === view.value)?.teams
  return teams
    .filter((team) => !ids || ids.includes(team.id))
    .map((team) => ({ id: team.id, title: team.plural, characters: shown.filter((c) => c.team.id === team.id) }))
    .filter((group) => group.characters.length)
})

async function show(id) {
  view.value = id
  search.value = ''
  await nextTick()
  if (list.value.getBoundingClientRect().top < 0) list.value.scrollIntoView()
}

function toggle(c) {
  const { entries } = draft.value
  if (chosenIds.value.has(c.id)) return change({ entries: entries.filter((entry) => entryKey(entry) !== c.id) })
  const entry = c.homebrew && homebrew.value.find((e) => entryKey(e) === c.id)
  change({ entries: [...entries, entry || { id: c.id }] })
}

function save() {
  const { touched, ...script } = draft.value
  script.name = script.name.trim() || 'My script'
  script.author = script.author.trim()
  script.id ??= `custom-${Date.now()}`
  const others = savedScripts.value
  savedScripts.value = others.some((s) => s.id === script.id)
    ? others.map((s) => (s.id === script.id ? script : s))
    : [...others, script]
  selectedId.value = script.id
  close()
}

function cancel() {
  if (!draft.value.touched || confirm('Leave without saving your changes?')) close()
}

function close() {
  draft.value = null
  emit('done')
}
</script>

<template>
  <div class="editor">
    <h2>{{ draft.id ? 'Edit script' : 'New script' }}</h2>
    <label>
      Name
      <input :value="draft.name" placeholder="My script" maxlength="80" @input="change({ name: $event.target.value })" />
    </label>
    <label>
      Author (optional)
      <input :value="draft.author" maxlength="80" @input="change({ author: $event.target.value })" />
    </label>
    <p class="hint">
      A full script usually has 13 Townsfolk, 4 Outsiders, 4 Minions and 4 Demons. A small one, for 5 or 6 players, has
      6, 2, 2 and 1.
    </p>
    <label>
      Find a character
      <input v-model="search" type="search" placeholder="Name or ability" autocapitalize="off" autocomplete="off" />
    </label>

    <div ref="list" class="choices">
      <section v-for="group in groups" :key="group.id" :class="group.id">
        <h2>{{ group.title }}</h2>
        <button
          v-for="c in group.characters"
          :key="c.id"
          :class="c.team.id"
          :aria-pressed="chosenIds.has(c.id)"
          @click="toggle(c)"
        >
          <img :src="c.art" alt="" loading="lazy" @error="useGenericArt($event, c.team)" />
          <span>
            <strong>{{ c.name }}</strong>
            {{ c.ability }}
          </span>
        </button>
      </section>
      <p v-if="!groups.length">{{ search.trim() ? 'No character found.' : 'No characters chosen yet.' }}</p>
    </div>

    <div class="bottom-bar">
      <div class="tabs">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          :class="tab.id"
          :aria-pressed="!search.trim() && view === tab.id"
          @click="show(tab.id)"
        >
          <strong>{{ count(tab) }}{{ tab.usual ? `/${tab.usual}` : '' }}</strong>
          {{ tab.name }}
        </button>
      </div>
      <div class="editor-actions">
        <button @click="cancel">Cancel</button>
        <button :aria-pressed="!search.trim() && view === 'chosen'" @click="show('chosen')">Chosen ({{ chosen.length }})</button>
        <button class="ready" :disabled="!chosen.length" @click="save">Save</button>
      </div>
    </div>
  </div>
</template>

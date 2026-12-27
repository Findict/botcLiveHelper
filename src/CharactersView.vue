<script setup>
import { computed, ref } from 'vue'
import { artUrl } from './cardArt'
import CharacterName from './CharacterName.vue'
import CurvedName from './CurvedName.vue'
import FullScreen from './FullScreen.vue'
import ScriptImport from './ScriptImport.vue'
import { keepImage, keptUrl } from './keptImages'
import { genericArt, loadRoles, officialScripts } from './official'
import { savedScripts, saveFailed, selectedId } from './savedScripts'
import { resolveScript } from './scripts'

const roles = ref(null)
const failed = ref(false)
const adding = ref(false)
const character = ref(null)

// The leather and frame behind a character, from memory
const cardStyle = computed(() =>
  Object.fromEntries(['leather', 'frame'].map((name) => [`--${name}-image`, `url('${keptUrl(artUrl(name))}')`])),
)

const script = computed(
  () => [...officialScripts, ...savedScripts.value].find((s) => s.id === selectedId.value) ?? officialScripts[0],
)
const sheet = computed(() => roles.value && resolveScript(script.value, roles.value))

async function load() {
  failed.value = false
  try {
    roles.value = await loadRoles()
  } catch {
    failed.value = true
  }
}
load()

function add(parsed) {
  const id = `custom-${Date.now()}`
  savedScripts.value = [...savedScripts.value, { id, ...parsed }]
  selectedId.value = id
  adding.value = false
}

function remove() {
  if (!confirm(`Delete "${script.value.name}" from this device? This cannot be undone.`)) return
  savedScripts.value = savedScripts.value.filter((s) => s.id !== script.value.id)
  selectedId.value = officialScripts[0].id
}

// Homebrew art can be missing or offline
function useGenericArt(event, team) {
  const fallback = genericArt(team)
  if (event.target.src !== fallback) event.target.src = fallback
}
</script>

<template>
  <main>
    <div class="scripts">
      <button v-for="s in officialScripts" :key="s.id" :aria-pressed="script.id === s.id" @click="selectedId = s.id">
        <img :src="s.logo" :alt="s.name" />
      </button>
    </div>
    <div class="custom-scripts">
      <button v-for="s in savedScripts" :key="s.id" :aria-pressed="script.id === s.id" @click="selectedId = s.id">
        {{ s.name }}
      </button>
      <button v-if="!adding" class="add" @click="adding = true">+ Add a script</button>
    </div>
    <p v-if="saveFailed" class="error" role="alert">
      This browser could not save your scripts. They will be gone when you close the page.
    </p>

    <ScriptImport v-if="adding" @add="add" @cancel="adding = false" />

    <img v-if="!script.edition && script.logo" :key="script.id" class="logo" :src="script.logo" alt="" @error="$event.target.remove()" />
    <div class="title">
      <h1>{{ script.name }}</h1>
      <button v-if="!script.edition" class="delete" :aria-label="`Delete ${script.name}`" @click="remove">Delete</button>
    </div>
    <p v-if="script.author" class="author">by {{ script.author }}</p>

    <p v-if="failed">
      Could not load the characters. Check your connection.
      <button @click="load">Try again</button>
    </p>
    <p v-else-if="!sheet">Loading characters…</p>
    <template v-else>
      <p v-if="sheet.unknown.length" class="error">Not recognised, so not shown: {{ sheet.unknown.join(', ') }}</p>
      <section v-for="team in sheet.teams" :key="team.id" :class="team.id">
        <h2>{{ team.plural }}</h2>
        <div class="tokens">
          <button v-for="c in team.characters" :key="`${script.id}-${c.id}`" @click="character = c">
            <img :src="c.art" alt="" loading="lazy" @load="keepImage($event.target.src)" @error="useGenericArt($event, c.team)" />
            <CharacterName :name="c.name" />
          </button>
        </div>
      </section>
    </template>
  </main>

  <FullScreen
    v-if="character"
    :class="['character', character.team.id, { long: character.ability.length > 130, 'own-art': character.ownArt }]"
    :style="cardStyle"
    @close="character = null"
  >
    <img decoding="sync" :src="keptUrl(character.art)" alt="" @error="useGenericArt($event, character.team)" />
    <h1><CurvedName :name="character.name" /></h1>
    <p>{{ character.ability }}</p>
    <h2>{{ character.team.name }}</h2>
  </FullScreen>
</template>

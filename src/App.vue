<script setup>
import { ref } from 'vue'
import FullScreen from './FullScreen.vue'
import InkDefs from './InkDefs.vue'
import InfoCard from './InfoCard.vue'
import { cards, plainText, selectCard, selectCards, selectCounts } from './cards'
import { communityLogo, loadCharacters, scripts } from './official'

const tab = ref('Cards')
const card = ref(null)
const character = ref(null)

const script = ref(scripts[0])
const characters = ref(null)
const failed = ref(false)

async function load() {
  failed.value = false
  try {
    characters.value = await loadCharacters()
  } catch {
    failed.value = true
  }
}
load()
</script>

<template>
  <InkDefs />
  <nav>
    <button v-for="name in ['Cards', 'Characters']" :key="name" :aria-pressed="tab === name" @click="tab = name">
      {{ name }}
    </button>
  </nav>

  <main v-if="tab === 'Cards'">
    <h1>Cards</h1>
    <section v-for="noun in selectCards" :key="noun">
      <h2>Select {{ noun }}s</h2>
      <div class="counts">
        <button
          v-for="n in selectCounts"
          :key="n"
          :aria-label="plainText(selectCard(n, noun))"
          @click="card = selectCard(n, noun)"
        >
          {{ n }}
        </button>
      </div>
    </section>
    <h2>Messages</h2>
    <div class="deck">
      <button v-for="c in cards" :key="c.text" @click="card = c">
        <InfoCard :card="c" />
      </button>
    </div>
  </main>

  <main v-else>
    <div class="scripts">
      <button v-for="s in scripts" :key="s.id" :aria-pressed="script.id === s.id" @click="script = s">
        <img :src="s.logo" :alt="s.name" />
      </button>
    </div>
    <h1>{{ script.name }}</h1>

    <p v-if="failed">
      Could not load the characters. Check your connection.
      <button @click="load">Try again</button>
    </p>
    <p v-else-if="!characters">Loading characters…</p>
    <section v-for="team in characters?.[script.id]" :key="team.id" :class="team.id">
      <h2>{{ team.plural }}</h2>
      <div class="tokens">
        <button v-for="c in team.characters" :key="c.id" @click="character = c">
          <img :src="c.art" alt="" loading="lazy" />
          <span>{{ c.name }}</span>
        </button>
      </div>
    </section>
  </main>

  <footer>
    <img :src="communityLogo" alt="Community Created Content" loading="lazy" />
    <p>
      Unofficial fan project, not made or endorsed by The Pandemonium Institute. Blood on the Clocktower art and
      character text belong to The Pandemonium Institute.
    </p>
  </footer>

  <FullScreen v-if="card" @close="card = null">
    <InfoCard :card="card" />
  </FullScreen>

  <FullScreen v-if="character" :class="character.team.id" @close="character = null">
    <img :src="character.art" alt="" />
    <h2>{{ character.team.name }}</h2>
    <h1><small>You are the</small> {{ character.name }}</h1>
    <p>{{ character.ability }}</p>
  </FullScreen>
</template>

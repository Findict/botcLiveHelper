<script setup>
import { ref } from 'vue'
import FullScreen from './FullScreen.vue'
import { cards, selectCards, selectCounts, selectText } from './cards'
import { troubleBrewing } from './troubleBrewing'

const tab = ref('Cards')
const card = ref(null)
const character = ref(null)
</script>

<template>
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
        <button v-for="n in selectCounts" :key="n" :aria-label="selectText(n, noun)" @click="card = selectText(n, noun)">
          {{ n }}
        </button>
      </div>
    </section>
    <h2>Messages</h2>
    <div class="grid">
      <button v-for="text in cards" :key="text" @click="card = text">{{ text }}</button>
    </div>
  </main>

  <main v-else>
    <h1>Trouble Brewing</h1>
    <section v-for="{ team, characters } in troubleBrewing" :key="team" :class="team.toLowerCase()">
      <h2>{{ team }}</h2>
      <div class="grid">
        <button v-for="c in characters" :key="c.name" @click="character = { ...c, team }">{{ c.name }}</button>
      </div>
    </section>
  </main>

  <FullScreen v-if="card" @close="card = null">
    <p class="card-text">{{ card }}</p>
  </FullScreen>

  <FullScreen v-if="character" :class="character.team.toLowerCase()" @close="character = null">
    <h2>{{ character.team }}</h2>
    <h1>{{ character.name }}</h1>
    <p>{{ character.description }}</p>
  </FullScreen>
</template>

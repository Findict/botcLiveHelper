<script setup>
import { ref } from 'vue'
import CharacterCard from './CharacterCard.vue'
import CharactersView from './CharactersView.vue'
import FullScreen from './FullScreen.vue'
import InfoCard from './InfoCard.vue'
import NightOrder from './NightOrder.vue'
import ScriptPicker from './ScriptPicker.vue'
import { cards, plainText, selectCard, selectCards, selectCounts } from './cards'
import { failed, load, script, sheet } from './currentScript'
import { communityLogo } from './official'

const tab = ref('Cards')
const card = ref(null)
const character = ref(null)

load()
</script>

<template>
  <ScriptPicker />

  <nav>
    <button v-for="name in ['Cards', 'Characters', 'Night order']" :key="name" :aria-pressed="tab === name" @click="tab = name">
      {{ name }}
    </button>
  </nav>

  <main v-show="tab === 'Cards'">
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

  <!-- Stays mounted, so characters survive a lost connection -->
  <main v-show="tab !== 'Cards'">
    <img v-if="!script.edition && script.logo" :key="script.id" class="logo" :src="script.logo" alt="" @error="$event.target.remove()" />
    <h1>{{ script.name }}</h1>
    <p v-if="script.author" class="author">by {{ script.author }}</p>

    <p v-if="failed">
      Could not load the characters. Check your connection.
      <button @click="load">Try again</button>
    </p>
    <p v-else-if="!sheet">Loading characters…</p>
    <template v-else>
      <p v-if="sheet.unknown.length" class="error">Not recognised, so not shown: {{ sheet.unknown.join(', ') }}</p>
      <CharactersView v-show="tab === 'Characters'" :teams="sheet.teams" @open="character = $event" />
      <NightOrder
        v-show="tab === 'Night order'"
        :script-id="script.id"
        :nights="sheet.nights"
        :outdated="sheet.outdated"
        @open="character = $event"
      />
    </template>
  </main>

  <footer>
    <img :src="communityLogo" alt="Community Created Content" loading="lazy" />
    <p>
      Unofficial fan project, not made or endorsed by The Pandemonium Institute. Blood on the Clocktower art and
      character text belong to The Pandemonium Institute.
    </p>
  </footer>

  <FullScreen v-if="card" @close="card = null">
    <InfoCard :card="card" sync />
  </FullScreen>
  <CharacterCard v-if="character" :character="character" @close="character = null" />
</template>

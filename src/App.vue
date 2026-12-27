<script setup>
import { ref } from 'vue'
import CharactersView from './CharactersView.vue'
import FullScreen from './FullScreen.vue'
import InkDefs from './InkDefs.vue'
import InfoCard from './InfoCard.vue'
import { cards, plainText, selectCard, selectCards, selectCounts } from './cards'
import { communityLogo } from './official'

const tab = ref('Cards')
const card = ref(null)
</script>

<template>
  <InkDefs />
  <nav>
    <button v-for="name in ['Cards', 'Characters']" :key="name" :aria-pressed="tab === name" @click="tab = name">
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

  <!-- Stays mounted, so characters load at the start and survive a lost connection -->
  <div v-show="tab === 'Characters'"><CharactersView /></div>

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
</template>

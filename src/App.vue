<script setup>
import { computed, nextTick, ref, shallowRef, watch } from 'vue'
import { stepsNotInPlay } from './bag'
import BagBuilder from './BagBuilder.vue'
import CharacterCard from './CharacterCard.vue'
import CharactersView from './CharactersView.vue'
import FullScreen from './FullScreen.vue'
import InfoCard from './InfoCard.vue'
import JoinScript from './JoinScript.vue'
import NightOrder from './NightOrder.vue'
import { compactNight, draft, hiddenSteps, saveFailed } from './savedScripts'
import ScriptEditor from './ScriptEditor.vue'
import ShareScript from './ShareScript.vue'
import TopBar from './TopBar.vue'
import { cards, plainText, selectCard, selectCards, selectCounts } from './cards'
import { failed, load, script, sheet } from './currentScript'
import { communityLogo } from './official'

// The editor is only a page while a script is open in it
const editor = 'Script editor'
const pages = computed(() => ['Characters', 'Bag', 'Night order', 'Cards', ...(draft.value ? [editor] : [])])
const page = ref('Characters')
const card = ref(null)
// 'share' or 'join' while that dialog is open
const sharing = ref(null)
const character = shallowRef(null)
// Swiping is only for reading the script. On the night order it could show a player
// who else is in play.
const deck = shallowRef([])
function show(c, characters = []) {
  deck.value = characters
  character.value = c
}

load()

// Each page keeps its place, for a quick look at a card in the middle of a night
let places = {}
async function go(name) {
  places[page.value] = window.scrollY
  page.value = name
  await nextTick()
  window.scrollTo(0, places[name] ?? 0)
}
watch(
  () => script.value.id,
  () => {
    places = {}
    window.scrollTo(0, 0)
  },
)

function openEditor() {
  delete places[editor]
  go(editor)
}
function leaveEditor() {
  if (page.value === editor) go('Characters')
}

function showAccepted() {
  sharing.value = null
  delete places.Characters
  go('Characters')
}

// Leaves only the characters in the bag on the night order, and shows it
function useBag(players, picks) {
  const steps = stepsNotInPlay(players, picks, sheet.value.nights)
  hiddenSteps.value = { ...hiddenSteps.value, [script.value.id]: steps }
  compactNight.value = true
  delete places['Night order']
  go('Night order')
}
</script>

<template>
  <TopBar
    :pages="pages"
    :page="page"
    :editing="page === editor"
    @go="go"
    @edit="openEditor"
    @chosen="leaveEditor"
    @share="sharing = 'share'"
    @join="sharing = 'join'"
  />
  <p v-if="saveFailed" class="error" role="alert">
    This browser could not save your scripts. They will be gone when you close the page.
  </p>

  <main v-show="page === 'Cards'">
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
  <main v-show="page !== 'Cards'">
    <div v-show="page === 'Characters'">
      <img v-if="script.logo && !script.edition" :key="script.id" class="logo" :src="script.logo" alt="" @error="$event.target.remove()" />
      <p v-if="script.author" class="author">{{ script.name }} by {{ script.author }}</p>
    </div>

    <p v-if="failed">
      Could not load the characters. Check your connection.
      <button @click="load">Try again</button>
    </p>
    <p v-else-if="!sheet">Loading characters…</p>
    <template v-else>
      <p v-if="sheet.unknown.length && page !== editor" class="error">Not recognised, so not shown: {{ sheet.unknown.join(', ') }}</p>
      <CharactersView v-show="page === 'Characters'" :teams="sheet.teams" @open="show($event, sheet.teams.flatMap((team) => team.characters))" />
      <BagBuilder v-show="page === 'Bag'" :script-id="script.id" :teams="sheet.teams" @confirm="useBag" />
      <NightOrder
        v-show="page === 'Night order'"
        :script-id="script.id"
        :nights="sheet.nights"
        :outdated="sheet.outdated"
        @open="show"
      />
      <ScriptEditor v-if="draft" v-show="page === editor" @done="leaveEditor" />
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
  <ShareScript v-if="sharing === 'share'" @close="sharing = null" />
  <JoinScript v-if="sharing === 'join'" @accept="showAccepted" @close="sharing = null" />
  <CharacterCard v-if="character" v-model:character="character" :deck="deck" @close="character = null" />
</template>

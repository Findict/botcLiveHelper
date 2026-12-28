<script setup>
import { computed, watchEffect } from 'vue'
import { artUrl } from './cardArt'
import CurvedName from './CurvedName.vue'
import FullScreen from './FullScreen.vue'
import { keepImage, keptUrl } from './keptImages'
import { useGenericArt } from './official'
import { useSwipe } from './swipe'

// `deck` has the characters to swipe through, if any
const props = defineProps({ deck: { type: Array, default: () => [] } })
const character = defineModel('character', { type: Object, required: true })
const emit = defineEmits(['close'])

const place = computed(() => props.deck.indexOf(character.value))
const neighbour = (step) => (place.value < 0 ? undefined : props.deck[place.value + step])
const swipe = useSwipe(neighbour, (step) => (character.value = neighbour(step)))
const hint = computed(() =>
  props.deck.length > 1 ? `Swipe for more (${place.value + 1} of ${props.deck.length}), tap to close` : undefined,
)
// So that the art is there when the card turns
watchEffect(() => [1, -1].forEach((step) => neighbour(step) && keepImage(neighbour(step).art)))

// The leather and frame behind a character, from memory
const style = computed(() =>
  Object.fromEntries(['leather', 'frame'].map((name) => [`--${name}-image`, `url('${keptUrl(artUrl(name))}')`])),
)
</script>

<template>
  <FullScreen
    :class="['character', character.team.id, { long: character.ability.length > 130, 'own-art': character.ownArt }]"
    :style="style"
    :hint="hint"
    v-on="swipe"
    @close="emit('close')"
  >
    <img :key="character.id" draggable="false" decoding="sync" :src="keptUrl(character.art)" alt="" @error="useGenericArt($event, character.team)" />
    <h1><CurvedName :name="character.name" /></h1>
    <p>{{ character.ability }}</p>
    <h2>{{ character.team.name }}</h2>
  </FullScreen>
</template>

<script setup>
import { computed } from 'vue'
import { artUrl } from './cardArt'
import CurvedName from './CurvedName.vue'
import FullScreen from './FullScreen.vue'
import { keptUrl } from './keptImages'
import { useGenericArt } from './official'

defineProps({ character: { type: Object, required: true } })
const emit = defineEmits(['close'])

// The leather and frame behind a character, from memory
const style = computed(() =>
  Object.fromEntries(['leather', 'frame'].map((name) => [`--${name}-image`, `url('${keptUrl(artUrl(name))}')`])),
)
</script>

<template>
  <FullScreen
    :class="['character', character.team.id, { long: character.ability.length > 130, 'own-art': character.ownArt }]"
    :style="style"
    @close="emit('close')"
  >
    <img decoding="sync" :src="keptUrl(character.art)" alt="" @error="useGenericArt($event, character.team)" />
    <h1><CurvedName :name="character.name" /></h1>
    <p>{{ character.ability }}</p>
    <h2>{{ character.team.name }}</h2>
  </FullScreen>
</template>

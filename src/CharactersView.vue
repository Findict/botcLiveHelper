<script setup>
import CharacterName from './CharacterName.vue'
import { keepImage } from './keptImages'
import { useGenericArt } from './official'

defineProps({ teams: { type: Array, required: true } })
const emit = defineEmits(['open'])
</script>

<template>
  <div>
    <section v-for="team in teams" :key="team.id" :class="team.id">
      <h2>{{ team.plural }}</h2>
      <div class="tokens">
        <button v-for="c in team.characters" :key="`${c.id}-${c.art}`" @click="emit('open', c)">
          <img :src="c.art" alt="" loading="lazy" @load="keepImage($event.target.src)" @error="useGenericArt($event, c.team)" />
          <CharacterName :name="c.name" />
        </button>
      </div>
    </section>
  </div>
</template>

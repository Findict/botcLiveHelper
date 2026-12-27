<script setup>
import { onMounted, ref } from 'vue'

const emit = defineEmits(['close'])
const dialog = ref(null)

onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog ref="dialog" @click="emit('close')" @close="emit('close')">
    <div class="content"><slot /></div>
    <button class="close">Tap anywhere to close</button>
  </dialog>
</template>

<script setup>
import { onMounted, ref } from 'vue'

defineProps({ hint: { type: String, default: 'Tap anywhere to close' } })
const emit = defineEmits(['close'])
const dialog = ref(null)

onMounted(() => dialog.value.showModal())
</script>

<template>
  <dialog ref="dialog" @click="emit('close')" @close="emit('close')">
    <div class="content"><slot /></div>
    <button class="close">{{ hint }}</button>
  </dialog>
</template>

<script setup lang="ts">
import ItemEntry from './ItemEntry.vue'
import type { Item } from '../types'

defineProps<{
  items: Item[]
}>()

// Reicht die Events aus ItemEntry an App.vue weiter
const emit = defineEmits<{
  toggle: [item: Item]
  delete: [item: Item]
  update: [item: Item]
}>()
</script>

<template>
  <ItemEntry
    v-for="item in items"
    :key="item.id"
    :item="item"
    @toggle="emit('toggle', item)"
    @delete="emit('delete', item)"
    @update="emit('update', $event)"
  />
</template>

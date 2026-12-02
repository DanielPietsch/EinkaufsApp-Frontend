<script setup lang="ts">
import ItemEntry from './ItemEntry.vue'
import type { Item } from '../types'

defineProps<{
  items: Item[]
}>()
</script>

<template>
  <ItemEntry v-for="item in items" :key="item.id" :item="item" />
</template>
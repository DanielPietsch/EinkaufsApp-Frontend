<script setup lang="ts">
import { computed } from 'vue'
import ItemEntry from './ItemEntry.vue'
import { CATEGORIES, type Item } from '../types'

const props = defineProps<{
  items: Item[]
}>()

// Reicht die Events aus ItemEntry an App.vue weiter
const emit = defineEmits<{
  toggle: [item: Item]
  delete: [item: Item]
  update: [item: Item]
}>()

// Gruppen in der Reihenfolge von CATEGORIES. Eine Kategorie, die dort fehlt,
// kommt ans Ende, damit kein Artikel verschwindet. Leere Gruppen fallen weg.
const groups = computed(() => {
  const categories = [...CATEGORIES]
  for (const item of props.items) {
    if (!categories.includes(item.category)) {
      categories.push(item.category)
    }
  }
  return categories
    .map((category) => ({
      category,
      items: props.items.filter((item) => item.category === category),
    }))
    .filter((group) => group.items.length > 0)
})
</script>

<template>
  <!-- Pro Kategorie eine Überschrift, darunter ihre Artikel (verschachteltes v-for) -->
  <section v-for="group in groups" :key="group.category" class="category-group">
    <h2 class="category-title">{{ group.category }}</h2>
    <ItemEntry
      v-for="item in group.items"
      :key="item.id"
      :item="item"
      @toggle="emit('toggle', item)"
      @delete="emit('delete', item)"
      @update="emit('update', $event)"
    />
  </section>
</template>

<style scoped>
.category-title {
  margin: 16px 0 8px;
  font-size: 1rem;
  font-weight: 600;
}
</style>

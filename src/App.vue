<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ItemList from './components/ItemList.vue'
import ItemForm from './components/ItemForm.vue'
import { loadItems } from './api'
import type { Item } from './types'

// Die Liste startet leer und wird beim Laden der Seite vom Backend gefüllt
const items = ref<Item[]>([])

// onMounted lädt die Items per GET, sobald die Seite im Browser angezeigt wird
onMounted(async () => {
  try {
    items.value = await loadItems()
  } catch (error) {
    console.log('Fehler beim Laden:', error)
  }
})
</script>

<template>
  <main style="max-width: 500px; margin: 40px auto; font-family: sans-serif">
    <h1>🛒 EinkaufsApp</h1>
    <ItemForm @created="(item) => items.push(item)" />
    <ItemList :items="items" />
  </main>
</template>
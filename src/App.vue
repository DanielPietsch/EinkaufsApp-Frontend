<script setup lang="ts">
import { ref, onMounted } from 'vue'
import ItemList from './components/ItemList.vue'
import ItemForm from './components/ItemForm.vue'
import { loadItems, updateItem, deleteItem } from './api'
import type { Item } from './types'

// Die Liste startet leer und wird beim Laden der Seite vom Backend gefüllt
const items = ref<Item[]>([])

// Meldung, wenn Abhaken oder Löschen im Backend nicht geklappt hat
const errorMessage = ref('')

// onMounted lädt die Items per GET, sobald die Seite im Browser angezeigt wird
onMounted(async () => {
  try {
    items.value = await loadItems()
  } catch (error) {
    console.log('Fehler beim Laden:', error)
  }
})

// Abhaken: Haken sofort umschalten und per PUT speichern. Klappt das nicht, Haken zurücksetzen.
async function toggleItem(item: Item) {
  errorMessage.value = ''
  item.done = !item.done
  try {
    await updateItem(item)
  } catch (error) {
    console.log('Fehler beim Abhaken:', error)
    item.done = !item.done
    errorMessage.value = `„${item.name}“ konnte nicht gespeichert werden.`
  }
}

// Löschen: erst im Backend per DELETE, danach aus der Liste entfernen
async function removeItem(item: Item) {
  errorMessage.value = ''
  try {
    await deleteItem(item.id)
    items.value = items.value.filter((it) => it.id !== item.id)
  } catch (error) {
    console.log('Fehler beim Löschen:', error)
    errorMessage.value = `„${item.name}“ konnte nicht gelöscht werden.`
  }
}

// Bearbeiten: Das Formular hat schon gespeichert, hier wird nur die Liste aktualisiert
function replaceItem(saved: Item) {
  errorMessage.value = ''
  items.value = items.value.map((it) => (it.id === saved.id ? saved : it))
}
</script>

<template>
  <main style="max-width: 500px; margin: 40px auto; font-family: sans-serif">
    <h1>🛒 EinkaufsApp</h1>
    <ItemForm @created="(item) => items.push(item)" />

    <!-- role="alert": Screenreader lesen die Meldung sofort vor -->
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

    <ItemList :items="items" @toggle="toggleItem" @delete="removeItem" @update="replaceItem" />
  </main>
</template>

<style scoped>
/* Gleiche Optik wie die Fehlermeldung im Formular */
.error {
  margin: 0 0 12px;
  padding: 6px 10px;
  border: 1px solid #ffc9c9;
  border-radius: 6px;
  background-color: #fff5f5;
  color: #c92a2a;
}
</style>

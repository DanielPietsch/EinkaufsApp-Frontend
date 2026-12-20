<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import ItemList from './components/ItemList.vue'
import ItemForm from './components/ItemForm.vue'
import FilterBar from './components/FilterBar.vue'
import { loadItems, updateItem, deleteItem } from './api'
import type { Item } from './types'

// Die Liste startet leer und wird beim Laden der Seite vom Backend gefüllt
const items = ref<Item[]>([])

// Meldung, wenn Abhaken oder Löschen im Backend nicht geklappt hat
const errorMessage = ref('')

// Beim Öffnen der Seite: Die Liste lädt noch, oder das Laden ist fehlgeschlagen
const isLoading = ref(true)
const loadFailed = ref(false)

// Suchtext und Filter, FilterBar ändert beide per v-model
const search = ref('')
const hideDone = ref(false)

// Ohne Suchtext passt jeder Artikel, sonst muss der Name den Suchtext enthalten,
// egal ob groß oder klein geschrieben. Ist "Erledigte ausblenden" an, fallen abgehakte weg.
const visibleItems = computed(() => {
  const crit = search.value.trim().toLowerCase()
  return items.value
    .filter((it) => crit.length < 1 || it.name.toLowerCase().includes(crit))
    .filter((it) => !hideDone.value || !it.done)
})

// Für "x von y erledigt": zählt alle Artikel, auch die ausgeblendeten
const doneCount = computed(() => items.value.filter((it) => it.done).length)

// onMounted lädt die Items per GET, sobald die Seite im Browser angezeigt wird
onMounted(async () => {
  try {
    items.value = await loadItems()
  } catch (error) {
    console.log('Fehler beim Laden:', error)
    loadFailed.value = true
  } finally {
    isLoading.value = false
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

    <!-- Formular erst nach dem Laden: Sonst könnte die Liste einen neuen Artikel überschreiben. -->
    <p v-if="isLoading" role="status">
      Lade Einkaufsliste … Nach längerer Pause kann das bis zu zwei Minuten dauern.
    </p>
    <p v-else-if="loadFailed" class="error" role="alert">
      Die Einkaufsliste konnte nicht geladen werden. Bitte die Seite neu laden.
    </p>
    <template v-else>
      <ItemForm @created="(item) => items.push(item)" />

      <!-- role="alert": Screenreader lesen die Meldung sofort vor -->
      <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

      <FilterBar v-model:search="search" v-model:hide-done="hideDone" />
      <p v-if="items.length > 0" class="counter">{{ doneCount }} von {{ items.length }} erledigt</p>

      <ItemList
        :items="visibleItems"
        @toggle="toggleItem"
        @delete="removeItem"
        @update="replaceItem"
      />

      <!-- Noch gar keine Artikel, oder keiner passt zu Suche oder Filter -->
      <p v-if="items.length === 0" class="hint">Noch keine Artikel. Oben legst du den ersten an.</p>
      <p v-else-if="visibleItems.length === 0" class="hint">Keine passenden Artikel.</p>
    </template>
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

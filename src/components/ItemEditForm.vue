<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { updateItem } from '../api'
import { CATEGORIES, type Item } from '../types'

const props = defineProps<{ item: Item }>()

const emit = defineEmits<{
  saved: [item: Item]
  cancel: []
}>()

// Arbeitskopie der Felder: Das Item in der Liste ändert sich erst, wenn das Backend gespeichert hat
const name = ref(props.item.name)
const quantity = ref(props.item.quantity)
const category = ref(props.item.category)
const errorMessage = ref('')

// Beim Öffnen steht der Cursor im Namensfeld, so kann man sofort tippen
const nameInput = ref<HTMLInputElement | null>(null)
onMounted(() => nameInput.value?.focus())

async function save() {
  errorMessage.value = ''

  // Gleiche Regeln wie im Hinzufügen-Formular und im Backend (@NotBlank, @Min(1))
  if (name.value.trim() === '' || !Number.isInteger(quantity.value) || quantity.value < 1) {
    errorMessage.value = 'Bitte einen Namen und eine ganze Menge ab 1 angeben.'
    return
  }

  try {
    // PUT ersetzt das ganze Item: id und done kommen unverändert mit
    const saved = await updateItem({
      ...props.item,
      name: name.value.trim(),
      quantity: quantity.value,
      category: category.value,
    })
    emit('saved', saved)
  } catch (error) {
    console.log('Fehler beim Bearbeiten:', error)
    errorMessage.value = 'Speichern fehlgeschlagen. Bitte Eingaben prüfen.'
  }
}
</script>

<template>
  <!-- Escape bricht ab, egal in welchem Feld der Cursor gerade steht -->
  <form class="edit-form" @submit.prevent="save" @keydown.esc="emit('cancel')">
    <div class="field field-name">
      <label :for="`edit-name-${item.id}`">Artikel</label>
      <input :id="`edit-name-${item.id}`" ref="nameInput" v-model="name" required />
    </div>

    <div class="field">
      <label :for="`edit-quantity-${item.id}`">Menge</label>
      <input
        :id="`edit-quantity-${item.id}`"
        v-model.number="quantity"
        class="quantity"
        type="number"
        min="1"
        required
      />
    </div>

    <div class="field">
      <label :for="`edit-category-${item.id}`">Kategorie</label>
      <select :id="`edit-category-${item.id}`" v-model="category">
        <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <!-- Beide Buttons als Gruppe, damit sie bei wenig Platz gemeinsam in die nächste Zeile rutschen -->
    <div class="actions">
      <button type="submit">Speichern</button>
      <button type="button" @click="emit('cancel')">Abbrechen</button>
    </div>

    <!-- role="alert": Screenreader lesen die Meldung sofort vor -->
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
  </form>
</template>

<style scoped>
/* Gleicher Kasten wie eine Zeile der Liste, der blaue Rand zeigt den Bearbeiten-Modus */
.edit-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px;
  padding: 10px 14px;
  margin-bottom: 8px;
  background-color: #f8f9fa;
  border: 1px solid #4dabf7;
  border-radius: 6px;
  color: #212529;
}

.field {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.field-name {
  flex: 1 1 120px;
  min-width: 0;
}

.quantity {
  width: 4.5em;
}

.actions {
  display: flex;
  gap: 8px;
}

input,
select,
button {
  box-sizing: border-box;
  height: 2.25rem;
  padding: 0 8px;
  font: inherit;
}

.error {
  width: 100%;
  margin: 0;
  padding: 6px 10px;
  border: 1px solid #ffc9c9;
  border-radius: 6px;
  background-color: #fff5f5;
  color: #c92a2a;
}
</style>

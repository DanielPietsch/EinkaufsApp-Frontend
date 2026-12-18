<script setup lang="ts">
import { ref } from 'vue'
import { createItem } from '../api'
import { CATEGORIES, type Item, type Product } from '../types'
import BarcodeSearch from './BarcodeSearch.vue'

const emit = defineEmits<{ created: [item: Item] }>()

const name = ref('')
const nameInput = ref<HTMLInputElement | null>(null)

// Übernimmt das Ergebnis der Barcode-Suche. Der Cursor springt in den Namen,
// damit man ihn vor dem Hinzufügen prüfen kann.
function applyProduct(product: Product) {
  errorMessage.value = ''
  name.value = product.name
  category.value = product.category
  nameInput.value?.focus()
}

const quantity = ref(1)
const category = ref('Sonstiges')
const errorMessage = ref('')

async function save() {
  errorMessage.value = ''

  // Gleiche Regeln wie im Backend (@NotBlank, @Min(1)), damit kein ungültiger Request rausgeht
  if (name.value.trim() === '' || !Number.isInteger(quantity.value) || quantity.value < 1) {
    errorMessage.value = 'Bitte einen Namen und eine ganze Menge ab 1 angeben.'
    return
  }

  try {
    const item = await createItem({
      name: name.value.trim(),
      quantity: quantity.value,
      category: category.value,
      done: false,
    })
    emit('created', item)
    name.value = ''
    quantity.value = 1
  } catch (error) {
    console.log('Fehler beim Speichern:', error)
    errorMessage.value = 'Speichern fehlgeschlagen. Bitte Eingaben prüfen.'
  }
}
</script>

<template>
  <form class="item-form" @submit.prevent="save">
    <BarcodeSearch @found="applyProduct" />
    <div class="field field-name">
      <label for="item-name">Artikel</label>
      <input id="item-name" ref="nameInput" v-model="name" placeholder="z. B. Milch" required />
    </div>

    <div class="field">
      <label for="item-quantity">Menge</label>
      <input id="item-quantity" v-model.number="quantity" type="number" min="1" required />
    </div>

    <div class="field">
      <label for="item-category">Kategorie</label>
      <select id="item-category" v-model="category">
        <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
      </select>
    </div>

    <button type="submit">Hinzufügen</button>

    <!-- role="alert": Screenreader lesen die Meldung sofort vor -->
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
  </form>
</template>

<style scoped>
.item-form {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px;
  margin-bottom: 16px;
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

#item-quantity {
  width: 4.5em;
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

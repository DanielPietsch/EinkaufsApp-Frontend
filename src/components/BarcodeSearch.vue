<script setup lang="ts">
import { ref } from 'vue'
import { loadProduct } from '../api'
import type { Product } from '../types'

const emit = defineEmits<{ found: [product: Product] }>()

const barcode = ref('')
const searching = ref(false)
const errorMessage = ref('')
async function search() {
  // Läuft schon eine Suche, keine zweite starten
  if (searching.value) {
    return
  }
  errorMessage.value = ''

  // Auf der Packung stehen oft Leerzeichen zwischen den Ziffern
  const digits = barcode.value.replace(/\s/g, '')
  // Gleiche Regel wie im Backend (@Pattern), damit kein ungültiger Request rausgeht
  if (!/^\d{8,14}$/.test(digits)) {
    errorMessage.value = 'Ein Barcode hat 8 bis 14 Ziffern.'
    return
  }

  searching.value = true
  try {
    const product = await loadProduct(digits)
    if (product) {
      emit('found', product)
      barcode.value = ''
    } else {
      errorMessage.value = 'Kein Produkt gefunden. Bitte den Artikel selbst eintragen.'
    }
  } catch (error) {
    console.log('Fehler bei der Barcode-Suche:', error)
    errorMessage.value = 'Die Suche klappt gerade nicht. Bitte den Artikel selbst eintragen.'
  } finally {
    searching.value = false
  }
}
</script>
<template>
  <div class="barcode-search">
    <div class="field">
      <label for="barcode">Barcode (optional)</label>
      <!-- Enter startet hier die Suche, statt das Formular abzuschicken -->
      <input
        id="barcode"
        v-model="barcode"
        inputmode="numeric"
        placeholder="z. B. 4008400402222"
        @keydown.enter.prevent="search"
      />
    </div>

    <!-- type="button": Ohne das würde der Klick das Formular abschicken -->
    <button type="button" @click="search">{{ searching ? 'Suche …' : 'Nachschlagen' }}</button>

    <!-- role="alert": Screenreader lesen die Meldung sofort vor -->
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>

    <!-- Open Food Facts verlangt, dass Quelle und Lizenz genannt werden -->
    <p class="credit">
      Produktdaten von <a href="https://world.openfoodfacts.org">Open Food Facts</a>, Lizenz
      <a href="https://opendatacommons.org/licenses/odbl/1-0/">ODbL</a>
    </p>
  </div>
</template>

<style scoped>
.barcode-search {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px;
  width: 100%;
}

.field {
  display: flex;
  flex: 1 1 160px;
  flex-direction: column;
  gap: 4px;
}

input,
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

.credit {
  width: 100%;
  margin: 0;
  font-size: 0.8rem;
}

.credit a {
  padding: 0;
  color: inherit;
  text-decoration: underline;
}
</style>

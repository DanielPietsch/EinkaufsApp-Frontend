<script setup lang="ts">
import { nextTick, ref } from 'vue'
import ItemEditForm from './ItemEditForm.vue'
import type { Item } from '../types'

// Erwartet genau das Item-Objekt aus dem Backend/App.vue
defineProps<{
  item: Item
}>()

// Abhaken und Löschen meldet die Zeile nur nach oben, App.vue spricht dafür mit dem Backend.
// Beim Bearbeiten speichert ItemEditForm selbst, die Zeile meldet danach das neue Item als 'update'.
const emit = defineEmits<{
  toggle: [item: Item]
  delete: [item: Item]
  update: [item: Item]
}>()

// true, solange die Zeile als Bearbeiten-Formular angezeigt wird
const editing = ref(false)
const editButton = ref<HTMLButtonElement | null>(null)

// Formular schließen, danach Fokus zurück auf Bearbeiten (sonst landet die Tastatur im Nichts)
async function closeEditor() {
  editing.value = false
  await nextTick()
  editButton.value?.focus()
}

async function onSaved(saved: Item) {
  emit('update', saved)
  await closeEditor()
}
</script>

<template>
  <!-- Bearbeiten-Modus: Statt der Zeile steht dort das Formular -->
  <ItemEditForm v-if="editing" :item="item" @saved="onSaved" @cancel="closeEditor" />

  <div v-else class="item-row" :class="{ 'is-done': item.done }">
    <!-- Checkbox spiegelt das boolean-Feld 'done' wider, ein Klick meldet 'toggle' -->
    <input
      type="checkbox"
      :checked="item.done"
      :aria-label="`${item.name} erledigt`"
      @change="emit('toggle', item)"
    />

    <!-- Menge und Name des Artikels -->
    <span class="item-quantity">{{ item.quantity }}×</span>
    <span class="item-name">{{ item.name }}</span>

    <!-- Kategorie als kleines Etikett rechts -->
    <span class="item-category">{{ item.category }}</span>

    <!-- Die Buttons zeigen nur ein Symbol, deshalb sagt aria-label dem Screenreader, was sie tun -->
    <button
      ref="editButton"
      type="button"
      class="icon-button edit-button"
      :aria-label="`${item.name} bearbeiten`"
      title="Bearbeiten"
      @click="editing = true"
    >
      ✏️
    </button>
    <button
      type="button"
      class="icon-button delete-button"
      :aria-label="`${item.name} löschen`"
      title="Löschen"
      @click="emit('delete', item)"
    >
      🗑️
    </button>
  </div>
</template>

<style scoped>
.item-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 14px;
  margin-bottom: 8px;
  background-color: #f8f9fa;
  border: 1px solid #dee2e6;
  border-radius: 6px;
  color: #212529;
}

.item-quantity {
  font-weight: 600;
  color: #495057;
}

.item-name {
  font-size: 1rem;
}

.item-category {
  margin-left: auto;
  padding: 2px 8px;
  border-radius: 999px;
  background-color: #e9ecef;
  font-size: 0.8rem;
  color: #495057;
}

.is-done .item-name {
  text-decoration: line-through;
  color: #6c757d;
}

/* Gemeinsame Optik für die Symbol-Buttons Bearbeiten und Löschen */
.icon-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: none;
  border-radius: 6px;
  background: none;
  font-size: 1rem;
  cursor: pointer;
}

.edit-button:hover,
.edit-button:focus-visible {
  background-color: #d0ebff;
}

.delete-button:hover,
.delete-button:focus-visible {
  background-color: #ffe3e3;
}
</style>

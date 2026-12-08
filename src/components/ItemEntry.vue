<script setup lang="ts">
import type { Item } from '../types'
// Erwartet genau das Item-Objekt aus dem Backend/App.vue
defineProps<{
  item: Item
}>()
// Die Zeile ändert nichts selbst, sie meldet Klicks nach oben. App.vue spricht mit dem Backend.
const emit = defineEmits<{
  toggle: [item: Item]
  delete: [item: Item]
}>()
</script>
<template>
  <div class="item-row" :class="{ 'is-done': item.done }">
    <!-- Checkbox spiegelt das boolean-Feld 'done' wider, ein Klick meldet
'toggle' -->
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
    <!-- Der Button zeigt nur ein Symbol, deshalb sagt aria-label dem
Screenreader, was er tut -->
    <button
      type="button"
      class="delete-button"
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
.delete-button {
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
.delete-button:hover,
.delete-button:focus-visible {
  background-color: #ffe3e3;
}
</style>

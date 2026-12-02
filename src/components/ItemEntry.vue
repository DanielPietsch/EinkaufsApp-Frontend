<script setup lang="ts">
import type { Item } from '../types'

// Erwartet genau das Item-Objekt aus dem Backend/App.vue
defineProps<{
  item: Item
}>()
</script>

<template>
  <div class="item-row" :class="{ 'is-done': item.done }">
    <!-- Checkbox spiegelt das boolean-Feld 'done' wider -->
    <input type="checkbox" :checked="item.done" />

    <!-- Menge und Name des Artikels -->
    <span class="item-quantity">{{ item.quantity }}×</span>
    <span class="item-name">{{ item.name }}</span>

    <!-- Kategorie als kleines Etikett rechts -->
    <span class="item-category">{{ item.category }}</span>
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
</style>
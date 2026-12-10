<script setup lang="ts">
// Suchtext und Haken gehören App.vue, die Leiste ändert sie nur per v-model.
// defineModel ist die Kurzform für eine Prop plus das Event update:…, das v-model braucht.
const search = defineModel<string>('search', { required: true })
const hideDone = defineModel<boolean>('hideDone', { required: true })
</script>

<template>
  <!-- role="search": Screenreader finden die Suche als eigenen Bereich -->
  <div class="filter-bar" role="search">
    <div class="field">
      <label for="filter-search">Suchen</label>
      <input id="filter-search" v-model="search" type="search" placeholder="Artikelname" />
    </div>

    <!-- Das Label umschließt die Checkbox, so ist auch der Text anklickbar -->
    <label class="hide-done">
      <input id="filter-hide-done" v-model="hideDone" type="checkbox" />
      Erledigte ausblenden
    </label>
  </div>
</template>

<style scoped>
.filter-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 8px 16px;
  margin-bottom: 8px;
}

.field {
  display: flex;
  flex: 1 1 160px;
  flex-direction: column;
  gap: 4px;
}

#filter-search {
  box-sizing: border-box;
  height: 2.25rem;
  padding: 0 8px;
  font: inherit;
}

.hide-done {
  display: flex;
  align-items: center;
  gap: 6px;
  height: 2.25rem;
}
</style>

<script setup lang="ts">
import LoginForm from './components/LoginForm.vue'
import ShoppingList from './components/ShoppingList.vue'
import { logout, user } from './auth'
</script>
<template>
  <main style="max-width: 500px; margin: 40px auto; font-family: sans-serif">
    <h1>🛒 EinkaufsApp</h1>

    <!-- Ohne Anmeldung nur das Formular. Beim Abmelden verschwindet die Liste samt Daten. -->
    <LoginForm v-if="!user" />
    <template v-else>
      <p class="account">
        Angemeldet als {{ user.username }}
        <button type="button" @click="logout">Abmelden</button>
      </p>
      <ShoppingList />
    </template>
  </main>
</template>

<style scoped>
.account {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin: 0 0 12px;
}

button {
  box-sizing: border-box;
  height: 2.25rem;
  padding: 0 8px;
  font: inherit;
}
</style>

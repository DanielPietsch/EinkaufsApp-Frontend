<script setup lang="ts">
import { ref } from 'vue'
import { ApiError, login, register } from '../api'
import { setUser } from '../auth'

const username = ref('')
const password = ref('')
// Ein Formular für beides: false = anmelden, true = neues Konto anlegen
const isNewAccount = ref(false)
const isLoading = ref(false)
const errorMessage = ref('')

function switchMode() {
  isNewAccount.value = !isNewAccount.value
  errorMessage.value = ''
}

// Übersetzt den Status in eine Meldung. Ohne Status (0) war das Backend nicht erreichbar.
function messageFor(error: unknown): string {
  const status = error instanceof ApiError ? error.status : 0
  switch (status) {
    case 400:
      return 'Bitte einen Namen und ein Passwort mit 8 bis 72 Zeichen angeben.'
    case 401:
      return 'Name oder Passwort ist falsch.'
    case 409:
      return 'Der Name ist schon vergeben.'
    default:
      return 'Das Backend antwortet nicht. Bitte später noch einmal versuchen.'
  }
}

async function submit() {
  errorMessage.value = ''
  isLoading.value = true
  try {
    const action = isNewAccount.value ? register : login
    // Sobald setUser das Konto gespeichert hat, zeigt App.vue die Liste statt des Formulars
    setUser(await action(username.value, password.value))
  } catch (error) {
    errorMessage.value = messageFor(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <form class="login-form" @submit.prevent="submit">
    <h2>{{ isNewAccount ? 'Konto anlegen' : 'Anmelden' }}</h2>

    <div class="field">
      <label for="login-username">Name</label>
      <input
        id="login-username"
        v-model="username"
        autocomplete="username"
        autocapitalize="none"
        maxlength="30"
        required
      />
    </div>

    <div class="field">
      <label for="login-password">
        Passwort {{ isNewAccount ? '(mindestens 8 Zeichen)' : '' }}
      </label>
      <!-- autocomplete: sagt dem Passwortmanager, ob das Passwort neu oder gespeichert ist -->
      <input
        id="login-password"
        v-model="password"
        type="password"
        :autocomplete="isNewAccount ? 'new-password' : 'current-password'"
        :minlength="isNewAccount ? 8 : undefined"
        required
      />
    </div>

    <button type="submit" :disabled="isLoading">
      {{ isNewAccount ? 'Registrieren' : 'Anmelden' }}
    </button>
    <button type="button" class="switch" :disabled="isLoading" @click="switchMode">
      {{ isNewAccount ? 'Ich habe schon ein Konto' : 'Neues Konto anlegen' }}
    </button>

    <!-- role="status" und role="alert": Screenreader lesen beides vor -->
    <p v-if="isLoading" role="status">
      Einen Moment bitte. Nach einer Pause braucht das Backend bis zu zwei Minuten.
    </p>
    <p v-if="errorMessage" class="error" role="alert">{{ errorMessage }}</p>
  </form>
</template>

<style scoped>
.login-form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 320px;
}
.field {
  display: flex;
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

/* Gleiche Optik wie die Fehlermeldung in der Liste */
.error {
  margin: 0;
  padding: 6px 10px;
  border: 1px solid #ffc9c9;
  border-radius: 6px;
  background-color: #fff5f5;
  color: #c92a2a;
}
</style>

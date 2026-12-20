import { ref } from 'vue'

// Das angemeldete Konto, wie es das Backend nach Registrierung und Login zurückgibt
export interface User {
  username: string
  token: string
}

// localStorage behält die Anmeldung auch nach dem Neuladen der Seite
const STORAGE_KEY = 'einkaufsapp-user'

// null heißt: niemand ist angemeldet
export const user = ref<User | null>(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null'))

export function setUser(newUser: User) {
  user.value = newUser
  localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser))
}

export function logout() {
  user.value = null
  localStorage.removeItem(STORAGE_KEY)
}

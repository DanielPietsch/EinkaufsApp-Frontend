import { logout, user, type User } from './auth'
import type { Item, NewItem, Product } from './types'

// Basis-URL aus .env.development bzw. .env.production
const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL

// Fehler mit Status, damit zum Beispiel das Anmeldeformular 401 und 409 unterscheiden kann
export class ApiError extends Error {
  constructor(readonly status: number) {
    super(`Backend antwortet mit Status ${status}`)
  }
}

// Alle Aufrufe laufen hier durch: Adresse, Token und Fehlerprüfung an einer Stelle
async function request(path: string, options: RequestInit = {}): Promise<Response> {
  const headers: Record<string, string> = {}
  if (options.body) {
    headers['Content-Type'] = 'application/json'
  }
  if (user.value) {
    headers.Authorization = `Bearer ${user.value.token}`
  }
  const response = await fetch(baseUrl + path, { ...options, headers })
  // 401 trotz Anmeldung: Das Token ist abgelaufen, also zurück zum Anmeldeformular
  if (response.status === 401 && user.value) {
    logout()
  }
  if (!response.ok) {
    throw new ApiError(response.status)
  }
  return response
}

// POST /register: Konto anlegen, das Backend antwortet mit 201, Name und Token
export async function register(username: string, password: string): Promise<User> {
  const body = JSON.stringify({ username, password })
  const response = await request('/register', { method: 'POST', body })
  return response.json()
}

// POST /login: anmelden, bei falschem Namen oder Passwort kommt 401
export async function login(username: string, password: string): Promise<User> {
  const body = JSON.stringify({ username, password })
  const response = await request('/login', { method: 'POST', body })
  return response.json()
}

// GET /items: alle Artikel des angemeldeten Kontos laden
export async function loadItems(): Promise<Item[]> {
  const response = await request('/items')
  return response.json()
}

// POST /items: neuen Artikel speichern, das Backend antwortet mit 201 und dem Artikel samt id
export async function createItem(item: NewItem): Promise<Item> {
  const response = await request('/items', { method: 'POST', body: JSON.stringify(item) })
  return response.json()
}

// PUT /items/{id}: den ganzen Artikel ersetzen (Abhaken und Bearbeiten)
export async function updateItem(item: Item): Promise<Item> {
  const response = await request('/items/' + item.id, { method: 'PUT', body: JSON.stringify(item) })
  return response.json()
}

// DELETE /items/{id}: Artikel löschen, das Backend antwortet mit 204 ohne Inhalt
export async function deleteItem(id: number): Promise<void> {
  await request('/items/' + id, { method: 'DELETE' })
}

// GET /products/{barcode}: Name und Kategorie zu einem Barcode, null wenn es kein Produkt gibt
export async function loadProduct(barcode: string): Promise<Product | null> {
  try {
    const response = await request('/products/' + barcode)
    return await response.json()
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      return null
    }
    throw error
  }
}

import type { Item, NewItem } from './types'

// Basis-URL aus .env.development bzw. .env.production
const baseUrl = import.meta.env.VITE_BACKEND_BASE_URL

// Wirft einen Fehler, wenn das Backend nicht mit 2xx antwortet (z. B. 400 bei ungültiger Eingabe)
function checkResponse(response: Response) {
  if (!response.ok) {
    throw new Error(`Backend antwortet mit Status ${response.status}`)
  }
}

// GET /items: alle Artikel laden
export async function loadItems(): Promise<Item[]> {
  const response = await fetch(baseUrl + '/items')
  checkResponse(response)
  return response.json()
}

// POST /items: neuen Artikel speichern, das Backend antwortet mit 201 und dem Artikel samt id
export async function createItem(item: NewItem): Promise<Item> {
  const response = await fetch(baseUrl + '/items', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  })
  checkResponse(response)
  return response.json()
}
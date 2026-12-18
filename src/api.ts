import type { Item, NewItem, Product } from './types'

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
// PUT /items/{id}: den ganzen Artikel ersetzen (zum Abhaken, später auch zum Bearbeiten)
export async function updateItem(item: Item): Promise<Item> {
  const response = await fetch(baseUrl + '/items/' + item.id, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(item),
  })
  checkResponse(response)
  return response.json()
}
// DELETE /items/{id}: Artikel löschen, das Backend antwortet mit 204 ohne Inhalt
export async function deleteItem(id: number): Promise<void> {
  const response = await fetch(baseUrl + '/items/' + id, { method: 'DELETE' })
  checkResponse(response)
}
// GET /products/{barcode}: Name und Kategorie zu einem Barcode, null wenn es kein Produkt gibt
export async function loadProduct(barcode: string): Promise<Product | null> {
  const response = await fetch(baseUrl + '/products/' + barcode)
  if (response.status === 404) {
    return null
  }
  checkResponse(response)
  return response.json()
}

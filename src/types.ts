// Ein neuer Artikel, wie ihn das Formular ans Backend schickt (noch ohne id)
export interface NewItem {
  name: string
  quantity: number
  category: string
  done: boolean
}

// Ein gespeicherter Artikel, wie ihn das Backend zurückgibt (mit id)
export interface Item extends NewItem {
  id: number
}

// Feste Kategorien für die Auswahl im Formular (später auch für die Gruppierung)
export const CATEGORIES = [
  'Obst & Gemüse',
  'Backwaren',
  'Milchprodukte',
  'Fleisch & Fisch',
  'Vorrat',
  'Getränke',
  'Haushalt',
  'Sonstiges',
]
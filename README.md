# EinkaufsApp – Frontend

Eine Fullstack-Webanwendung zur Organisation und Verwaltung von Einkäufen und Vorräten. Nutzer können Artikel erfassen, nach Kategorien strukturieren, Mengen verwalten und erledigte Posten dynamisch abhaken.

Dieses Repo enthält die Oberfläche mit Vue. Die Artikel speichert das Backend, eine REST-API mit Spring Boot im Repo [EinkaufsApp-Backend](https://github.com/DanielPietsch/EinkaufsApp-Backend).

**App:** https://einkaufsapp-frontend.onrender.com

Das Backend läuft auf einer kostenlosen Render-Instanz, die bei Inaktivität einschläft. Der erste Aufruf kann deshalb bis zu zwei Minuten dauern, die App zeigt so lange einen Hinweis an.

## Bedienung

Alle, die die App öffnen, arbeiten an derselben Liste.

### Artikel hinzufügen

1. Unter „Artikel“ den Namen eintragen.
2. „Menge“ und „Kategorie“ anpassen, voreingestellt sind 1 und „Sonstiges“.
3. „Hinzufügen“ anklicken.

Der Name darf nicht leer sein, und die Menge muss eine ganze Zahl ab 1 sein. Als Kategorien gibt es Obst & Gemüse, Backwaren, Milchprodukte, Fleisch & Fisch, Vorrat, Getränke, Haushalt und Sonstiges.

### Artikel per Barcode ausfüllen

1. Unter „Barcode (optional)“ die Ziffern unter dem Strichcode eintragen, zum Beispiel `4008400402222`.
2. „Nachschlagen“ anklicken. Die App füllt Name und Kategorie aus.
3. Beides prüfen, bei Bedarf ändern und „Hinzufügen“ anklicken.

Die Produktdaten kommen von Open Food Facts. Kennt Open Food Facts den Barcode nicht, meldet die App das, und man trägt den Artikel von Hand ein.

### Abhaken, bearbeiten und löschen

| Aktion | Bedienung |
| --- | --- |
| Abhaken | Kästchen vor dem Artikel anklicken. Ein zweiter Klick nimmt den Haken zurück. |
| Bearbeiten | ✏️ anklicken, Name, Menge oder Kategorie ändern und „Speichern“ anklicken. „Abbrechen“ oder die Escape-Taste verwirft die Änderungen. |
| Löschen | 🗑️ anklicken. Der Artikel wird sofort und ohne Rückfrage gelöscht. |

### Suchen und filtern

- Die Liste ist nach Kategorien gruppiert. Darüber steht, wie viele Artikel schon erledigt sind, zum Beispiel „2 von 5 erledigt“.
- „Suchen“ zeigt nur Artikel, deren Name den Suchtext enthält. Groß- und Kleinschreibung ist egal.
- „Erledigte ausblenden“ zeigt nur, was noch fehlt.

## Technik

- Vue 3 mit TypeScript, gebaut mit Vite
- Tests mit Vitest und Vue Test Utils
- ESLint, Oxlint und Prettier für einheitlichen Code
- GitHub Actions für die Tests, Deployment auf Render
- Produktdaten für die Barcode-Suche von [Open Food Facts](https://world.openfoodfacts.org), Lizenz [ODbL](https://opendatacommons.org/licenses/odbl/1-0/)

## Aufbau

Alle Dateien liegen in `src`, die Komponenten in `src/components`.

| Datei | Aufgabe |
| --- | --- |
| `App.vue` | lädt die Liste, sucht und filtert, hakt ab und löscht |
| `ItemForm.vue` | Formular für neue Artikel, prüft die Eingaben |
| `BarcodeSearch.vue` | Barcode-Suche im Formular |
| `FilterBar.vue` | Suchfeld und „Erledigte ausblenden“ |
| `ItemList.vue` | gruppiert die Artikel nach Kategorie |
| `ItemEntry.vue` | eine Zeile der Liste |
| `ItemEditForm.vue` | Formular zum Bearbeiten, steht so lange anstelle der Zeile |
| `api.ts` | alle Aufrufe ans Backend |
| `types.ts` | Datentypen und die festen Kategorien |

## Lokal starten

Voraussetzungen: Node.js ab Version 24.12 und für das Backend JDK 25.

1. Im Repo [EinkaufsApp-Backend](https://github.com/DanielPietsch/EinkaufsApp-Backend) das Backend starten. Dieser Befehl nimmt eine leere Testdatenbank im Arbeitsspeicher und braucht keine Zugangsdaten. Beim Beenden sind die Daten wieder weg.

   ```bash
   ./gradlew bootTestRun
   ```

2. In diesem Repo das Frontend starten:

   ```bash
   npm install
   npm run dev
   ```

3. http://localhost:5173 im Browser öffnen.

Die Adresse des Backends steht in `.env.development`. Das Backend erlaubt lokal nur Aufrufe von `http://localhost:5173`, der Port 5173 muss also frei sein.

## Tests

```bash
npm run test:unit -- --run
```

Die Tests brauchen kein Backend, seine Antworten sind simuliert. GitHub Actions führt sie bei jedem Push und Pull Request auf `main` aus (`.github/workflows/npm.yml`). `npm run build` prüft zusätzlich die Typen, `npm run lint` sucht nach typischen Fehlern im Code.

## Deployment

Render veröffentlicht die App bei jedem Push auf `main` neu. Die Adresse des Backends steht dafür in `.env.production`.

# Projektstand Kochbuch-App (Übergabe an Claude)

Stand: 22.12.2026. Diese Datei ist öffentlich (Repository und Webseite): keine persönlichen Angaben oder Schlüssel eintragen.

## Ziel
Digitales Kochbuch für das iPhone 16 (läuft auch unter Android), einfach zu bedienen, für privaten Gebrauch und eine Freundesgruppe.
Alle Rezepte im gleichen Layout. Keine Zusatzkosten, keine Werbung. Der Nutzer ist Anfänger.

## Entscheidungen
- Web-App aus reinem HTML, CSS und JavaScript, ohne Build-Schritt (Entwicklung unter Windows, Node ist nicht installiert).
- Keine Datenbank und keine Konten (dem Nutzer zu unsicher). Rezepte liegen lokal in IndexedDB.
- KI per Kopieren und Einfügen (ChatGPT, Claude oder Gemini), keine API.
- Beim Erstellen ist „Vegan“ vorausgewählt. Gluten/Laktose immer mit Warnhinweis.
- Gemeinsame Rezepte pflegt nur der Nutzer, in `rezepte.js`. Nur eigene oder frei weitergebbare Inhalte.

## Fertig
- Startseite (Willkommen); die Rezeptliste liegt unter `#kochbuch`.
- Rezeptliste mit Filtern, Rezeptansicht mit Markierung „KI ergänzt“, Platzhalter- oder eigenes Bild.
- Neues Rezept: Foto, Website-Link, Idee, selbst schreiben. Vorschau vor dem Speichern.
- Rezept per KI an eine Ernährungsform anpassen (wird als neues Rezept gespeichert), löschen.
- Gemeinsame Rezepte auswählen (`start: true` = schon beim ersten Öffnen im Kochbuch).
- Datensicherung speichern und laden.
- ⓘ-Erklärung auf jeder Seite.

## Offen
- Test auf einem echten iPhone und Android-Gerät (Home-Bildschirm, Einfügen, Teilen-Menü der Sicherung).
- Ideen, noch nicht beauftragt: Rezept bearbeiten, Suche, Kategorien, offline nutzen (Service Worker), „Rezept teilen“.
- Geänderte gemeinsame Rezepte aktualisieren bereits übernommene Kopien nicht.

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst, Info-Fenster, Versionsnummern `?v=` |
| `app.js` | alle Seiten; Navigation über den Teil hinter `#` |
| `ki.js` | Prompts, Ernährungsformen, Einlesen der KI-Antwort |
| `speicher.js` | IndexedDB |
| `sicherung.js` | Sichern und Wiederherstellen |
| `anleitung.js` | Texte der ⓘ-Fenster |
| `rezepte.js` | gemeinsame Rezepte |
| `style.css`, `symbol*.png`, `manifest.webmanifest` | Aussehen, App-Symbole, Angaben zur Installation |

## Veröffentlichen
- https://torben-z.github.io/kochbuch/ (GitHub Pages, Zweig `main`).
- Vor jedem Hochladen von App-Dateien `?v=` in `index.html` erhöhen.
- `CLAUDE.md` und `.claude/` bleiben lokal (`.gitignore`).

## Testen
- `index.html` im Browser öffnen. Handy-Ansicht in Edge: F12, dann Strg+Umschalt+M, 393 × 852.
- Es gibt keine Tests im Repository. Bisher wurde mit einem temporären Skript über das ferngesteuerte Edge geprüft.
- Eingegebene Texte immer mit `textContent` einfügen, nie als HTML.

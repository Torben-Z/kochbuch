# Projektstand Kochbuch-App (Übergabe an Claude)

Stand: 22.12.2026. Diese Datei ist öffentlich (Repository und Webseite): keine persönlichen Angaben oder Schlüssel eintragen.

## Ziel
Digitales Kochbuch für das iPhone 16 (läuft auch unter Android), einfach zu bedienen, für privaten Gebrauch und eine Freundesgruppe.
Alle Rezepte im gleichen Layout. Keine Zusatzkosten, keine Werbung. Der Nutzer ist Anfänger.

## Entscheidungen
- Web-App aus reinem HTML, CSS und JavaScript, ohne Build-Schritt (Entwicklung unter Windows, Node ist nicht installiert).
- Keine Datenbank und keine Konten (dem Nutzer zu unsicher). Rezepte liegen lokal in IndexedDB.
- KI per Kopieren und Einfügen (ChatGPT, Claude oder Gemini), keine API.
- Alle Rezepte sollen vegan sein: Die Prompts verlangen das immer. Wählbar sind Glutenfrei, Sojafrei, Nussfrei (inkl. Erdnüsse), Sesamfrei, Selleriefrei, Senffrei (`FREI` in `ki.js`, immer mit Warnhinweis, nie an Wörtern geraten); selbst geschriebene Rezepte werden nicht verändert.
- Gemeinsame Rezepte pflegt nur der Nutzer, in `rezepte.js`. Nur eigene oder frei weitergebbare Inhalte.

## Fertig
- Startseite (Willkommen); die Rezeptliste liegt unter `#kochbuch`.
- Rezeptliste mit Filtern, Rezeptansicht mit Markierung „KI ergänzt“, Platzhalter- oder eigenes Bild.
- Weitere Filter hinter dem Knopf „Filter“ (Favoriten, Schnell, vier Jahreszeiten, Mahlzeit, Gericht und Zutaten), mehrere gleichzeitig. Definiert in `kategorien.js`: Die KI ordnet einen Teil zu, den Rest erkennt die App an Wörtern und Zeit.
- Neues Rezept: Foto, Website-Link, Idee, selbst schreiben. Vorschau vor dem Speichern.
- Rezept per KI allergenfrei anpassen (wird als neues Rezept gespeichert), löschen.
- Gemeinsame Rezepte auswählen (`start: true` = schon beim ersten Öffnen im Kochbuch).
- Datensicherung: herunterladen, am Handy auch teilen, und wieder laden (Dateiauswahl bewusst ohne `accept`, wegen Android).
- Als App installierbar (Manifest, Symbole); Erklärtexte für iPhone und Android.
- Die Allergen-Haken in der Rezeptansicht tauschen nur die Anzeige aus, ohne die Seite neu aufzubauen.
- ⓘ-Erklärung auf jeder Seite.

## Offen
- Der Nutzer bzw. die Freunde testen unter Android: Die zuletzt geänderte Sicherung (Download und Laden) ist dort noch nicht bestätigt.
- Auf einem echten iPhone noch nicht getestet (Home-Bildschirm, Einfügen, Sicherung).
- Ideen, noch nicht beauftragt: Rezept bearbeiten, Suche, offline nutzen (Service Worker), „Rezept teilen“.
- Geänderte gemeinsame Rezepte aktualisieren bereits übernommene Kopien nicht.

## Dateien
| Datei | Inhalt |
|---|---|
| `index.html` | Gerüst, Info-Fenster, Versionsnummern `?v=` |
| `app.js` | alle Seiten; Navigation über den Teil hinter `#` |
| `ki.js` | Prompts, Ernährungsformen, Einlesen der KI-Antwort |
| `kategorien.js` | Filter hinter dem Knopf „Filter“ |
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

## Stolpersteine aus der bisherigen Arbeit
- Eigene `display`-Regeln überschreiben `hidden`; dafür steht `[hidden] { display: none !important; }` in `style.css`.
- Python ist nicht nutzbar. Größere Ersetzungen mit `sed`/`head` danach immer mit `git diff` prüfen: Zweimal ging dabei Code verloren oder wurde verdoppelt.
- Nach dem Hochladen dauert es einige Minuten, bis GitHub Pages die neue Version ausliefert. Am PC mit Strg+F5 neu laden.
- Jedes Gerät und jeder Browser speichert seine Rezepte getrennt.

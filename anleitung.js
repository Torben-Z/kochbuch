// Texte für das Info-Fenster, je Weg Schritt für Schritt.
const PROMPT_ERKLAERT =
  "Tippe auf „Prompt erstellen“. Ein Prompt ist die Anweisung an ChatGPT. Die App schreibt ihn für dich und kopiert ihn, du siehst dann „Kopiert“.";
const ERNAEHRUNG_WAEHLEN =
  "Wähle oben die Ernährungsform. „Vegan“ ist schon ausgewählt. Soll das Rezept so bleiben, wie es ist, tippe „Vegan“ an, um es abzuwählen.";
const ABSCHLUSS = [
  "Warte, bis ChatGPT fertig ist. Tippe dann am grauen Kasten mit der Antwort auf „Kopieren“.",
  "Geh zurück ins Kochbuch. Tippe lange in das Feld „Antwort von ChatGPT“ und wähle „Einfügen“.",
  "Tippe auf „Vorschau anzeigen“ und lies das Rezept durch. „KI ergänzt“ heißt: Diese Angabe hat ChatGPT selbst hinzugefügt.",
  "Passt alles, tippe auf „Speichern“. Das Rezept steht dann in deinem Kochbuch.",
];

const ANLEITUNGEN = {
  "neu/foto": [
    "Fotografiere das Rezept mit der Kamera. Der Text sollte scharf und vollständig zu sehen sein.",
    ERNAEHRUNG_WAEHLEN,
    PROMPT_ERKLAERT,
    "Öffne ChatGPT, tippe auf das „+“ und wähle dein Foto aus.",
    "Tippe lange ins Textfeld, wähle „Einfügen“ und schicke alles ab.",
    ...ABSCHLUSS,
  ],
  "neu/link": [
    "Öffne die Webseite mit dem Rezept und kopiere ihre Adresse (den Link).",
    "Geh ins Kochbuch, tippe lange in das Feld „Link zum Rezept“ und wähle „Einfügen“.",
    ERNAEHRUNG_WAEHLEN,
    PROMPT_ERKLAERT,
    "Öffne ChatGPT, tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab.",
    ...ABSCHLUSS,
  ],
  "neu/idee": [
    "Schreibe in das Feld „Deine Idee“, worauf du Lust hast, zum Beispiel „etwas Schnelles mit Kürbis“.",
    ERNAEHRUNG_WAEHLEN,
    PROMPT_ERKLAERT,
    "Öffne ChatGPT, tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab.",
    ...ABSCHLUSS,
  ],
  "neu/selbst": [
    "Gib dem Gericht einen Namen.",
    "Trage Portionen und Zeit ein, wenn du sie weißt.",
    "Schreibe jede Zutat in eine eigene Zeile.",
    "Schreibe jeden Kochschritt in eine eigene Zeile.",
    "Hake an, welche Ernährungsform zutrifft.",
    "Tippe auf „Speichern“.",
  ],
  anpassen: [
    "Wähle aus, wie das Rezept werden soll, zum Beispiel vegan.",
    PROMPT_ERKLAERT,
    "Öffne ChatGPT, tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab.",
    ...ABSCHLUSS,
    "Dein ursprüngliches Rezept bleibt dabei erhalten.",
  ],
};

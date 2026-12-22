// Texte für das Info-Fenster, je Weg Schritt für Schritt.
const PROMPT_ERKLAERT =
  "Tippe auf „Prompt erstellen“. Ein Prompt ist die Anweisung an eine KI, zum Beispiel ChatGPT, Claude oder Gemini. Die App schreibt ihn für dich und kopiert ihn, du siehst dann „Kopiert“.";
const ERNAEHRUNG_WAEHLEN =
  "Wähle oben die Ernährungsform. „Vegan“ ist schon ausgewählt. Soll das Rezept so bleiben, wie es ist, tippe „Vegan“ an, um es abzuwählen.";
const ABSCHLUSS = [
  "Warte, bis die KI fertig ist. Tippe dann am grauen Kasten mit der Antwort auf „Kopieren“.",
  "Geh zurück ins Kochbuch. Tippe lange in das Feld „Antwort der KI“ und wähle „Einfügen“.",
  "Tippe auf „Vorschau anzeigen“ und lies das Rezept durch. „KI ergänzt“ heißt: Diese Angabe hat die KI selbst hinzugefügt.",
  "Passt alles, tippe auf „Speichern“. Das Rezept steht dann in deinem Kochbuch.",
];

const ANLEITUNGEN = {
  "neu/foto": [
    "Fotografiere das Rezept mit der Kamera. Der Text sollte scharf und vollständig zu sehen sein.",
    ERNAEHRUNG_WAEHLEN,
    PROMPT_ERKLAERT,
    "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe auf das „+“ und wähle dein Foto aus.",
    "Tippe lange ins Textfeld, wähle „Einfügen“ und schicke alles ab.",
    ...ABSCHLUSS,
  ],
  "neu/link": [
    "Öffne die Webseite mit dem Rezept und kopiere ihre Adresse (den Link).",
    "Geh ins Kochbuch, tippe lange in das Feld „Link zum Rezept“ und wähle „Einfügen“.",
    ERNAEHRUNG_WAEHLEN,
    PROMPT_ERKLAERT,
    "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab.",
    ...ABSCHLUSS,
  ],
  "neu/idee": [
    "Schreibe in das Feld „Deine Idee“, worauf du Lust hast, zum Beispiel „etwas Schnelles mit Kürbis“.",
    ERNAEHRUNG_WAEHLEN,
    PROMPT_ERKLAERT,
    "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab.",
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
    "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab.",
    ...ABSCHLUSS,
    "Dein ursprüngliches Rezept bleibt dabei erhalten.",
  ],
};

// Erklärungen zu den übrigen Seiten. Das sind keine festen Schritte, sondern Hinweise.
const ERKLAERUNGEN = {
  start: [
    "Das ist dein digitales Kochbuch. Alle Rezepte sind gleich aufgebaut und liegen nur auf deinem Gerät.",
    "„Mein Kochbuch“: alle Rezepte, die du gespeichert hast.",
    "„+ Neues Rezept“: ein Rezept aus einem Foto, von einer Website, aus einer Idee oder selbst geschrieben hinzufügen.",
    "„Gemeinsame Rezepte“: fertige Rezepte ansehen und in dein Kochbuch übernehmen.",
    "„Datensicherung“: deine Rezepte als Datei aufbewahren, damit sie nicht verloren gehen.",
    "Als App aufs Handy (iPhone): in Safari öffnen, auf das Teilen-Symbol tippen und „Zum Home-Bildschirm“ wählen.",
    "Als App aufs Handy (Android): in Chrome öffnen, auf das Menü (⋮) tippen und „Zum Startbildschirm hinzufügen“ wählen.",
    "Lege deine Rezepte danach immer über das neue Symbol an.",
  ],
  kochbuch: [
    "Hier stehen alle deine Rezepte nach dem Alphabet.",
    "Tippe auf ein Rezept, um es zu öffnen.",
    "„+ Neues Rezept“ fügt ein weiteres hinzu.",
    "„Alle“, „Vegan“, „Vegetarisch“, „Glutenfrei“ und „Laktosefrei“ filtern deine Liste.",
    "Unter „Filter“ findest du weitere, zum Beispiel „Schnell“, „Frühstück“ oder „Nudeln“. Du kannst mehrere wählen, nochmal antippen wählt einen wieder ab.",
    "„Saison“ zeigt Rezepte mit Obst oder Gemüse, das gerade Saison hat.",
    "Die Zuordnung passiert automatisch und kann sich gelegentlich irren.",
  ],
  neu: [
    "Hier wählst du, woher dein neues Rezept kommt.",
    "Foto: für Rezepte aus Kochbüchern, Zeitschriften oder von Zetteln.",
    "Website: für ein Rezept, das du im Internet gefunden hast.",
    "Idee: du sagst, worauf du Lust hast, und die KI entwickelt ein Rezept.",
    "Selbst schreiben: du tippst alles selbst ein, ganz ohne KI.",
  ],
  rezept: [
    "Hier siehst du Zeit, Portionen, Zutaten und Zubereitung.",
    "„KI ergänzt“ heißt: Diese Angabe stand nicht in der Vorlage, die KI hat sie hinzugefügt oder geändert. Prüfe sie vor dem Kochen.",
    "Ernährungsform: Haken setzen oder entfernen. Danach richtet sich der Filter auf der Startseite.",
    "„Ernährungsform anpassen“: Die KI macht daraus zum Beispiel eine vegane Version. Dein Original bleibt erhalten.",
    "„Als Favorit merken“: Danach findest du das Rezept unter „Filter“ bei den Favoriten.",
    "„Eigenes Bild wählen“: ein Foto von deinem Gericht hinterlegen.",
    "„Bild-Prompt kopieren“: in ChatGPT oder Gemini einfügen (Claude erzeugt keine Fotos), das Bild erzeugen lassen, speichern und dann als eigenes Bild wählen.",
    "„Rezept löschen“: entfernt das Rezept von deinem Gerät. Vorher wirst du noch einmal gefragt.",
  ],
  gemeinsam: [
    "Diese Rezepte stehen allen zur Verfügung, die die App nutzen.",
    "Tippe ein Rezept an, um es anzusehen.",
    "„Zu meinem Kochbuch hinzufügen“ legt eine Kopie bei dir ab. Was du daran änderst, sieht niemand sonst.",
    "Neue gemeinsame Rezepte erscheinen hier, wenn du die App neu öffnest.",
  ],
  sicherung: [
    "Deine Rezepte liegen nur auf diesem Gerät. Gehen die App oder das Handy verloren, sind sie ohne Sicherung weg.",
    "„Auf dem Gerät speichern“ lädt eine Datei mit allen Rezepten und Bildern herunter.",
    "„Teilen oder senden“ (nur am Handy) schickt die Datei zum Beispiel per Mail oder in deine Cloud. Eine Kopie außerhalb des Handys schützt auch bei Verlust.",
    "„Sicherung laden“ holt fehlende Rezepte aus der Datei zurück. Vorhandene werden nicht überschrieben.",
    "So kannst du Rezepte auch auf ein neues Handy mitnehmen.",
  ],
};

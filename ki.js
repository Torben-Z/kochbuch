// Die vorgefertigten Prompts und das Einlesen der KI-Antwort.

// Die wählbaren Ernährungsformen.
const FORMEN = {
  vegan: "Vegan",
  vegetarisch: "Vegetarisch",
  glutenfrei: "Glutenfrei",
  laktosefrei: "Laktosefrei",
  sojafrei: "Sojafrei",
  nussfrei: "Nussfrei",
  sesamfrei: "Sesamfrei",
  selleriefrei: "Selleriefrei",
  senffrei: "Senffrei",
};


// Die wählbaren Angaben. Vegan ist immer dabei und wird deshalb nicht angeboten.
const FREI = ["glutenfrei", "sojafrei", "nussfrei", "sesamfrei", "selleriefrei", "senffrei"];
const NUSS_HINWEIS = "Nussfrei heißt ohne Nüsse und ohne Erdnüsse.";

const WARNUNG = "Achtung: Die KI kann sich bei Allergenen irren. Bitte Zutaten und Verpackungen selbst prüfen.";

// Ergänzt, was sich von selbst ergibt, und entfernt Unbekanntes.
function alsFormen(werte) {
  const liste = (Array.isArray(werte) ? werte : []).map((w) => String(w).toLowerCase());
  if (liste.includes("vegan")) liste.push("vegetarisch", "laktosefrei");
  return Object.keys(FORMEN).filter((f) => liste.includes(f));
}

const FORMAT = `Antworte NUR mit einem Codeblock, der genau dieses JSON enthält:
{
  "titel": "Name des Gerichts",
  "symbol": "ein passendes Essens-Emoji",
  "ernaehrung": ${JSON.stringify(Object.keys(FORMEN))},
  "kategorien": ${JSON.stringify(KI_KATEGORIEN)},
  "portionen": { "text": "4 Portionen", "ki": false },
  "zeit": { "text": "30 Minuten", "ki": false },
  "zutaten": [ { "text": "250 g Mehl", "ki": false } ],
  "schritte": [ { "text": "Ein Kochschritt.", "ki": false } ]
}

Regeln:
- Schreibe auf Deutsch, mit metrischen Einheiten.
- Nenne unter "ernaehrung" nur die Werte, die sicher auf alle Zutaten zutreffen, sonst eine leere Liste. ${NUSS_HINWEIS}
- Nenne unter "kategorien" nur die Werte, die das Gericht prägen (eine Prise Stärke zählt nicht), sonst eine leere Liste. "suess" heißt Süßes, "fruehstueck" heißt Frühstück.
- Ergänze fehlende Angaben, Mengen, Zutaten und Kochschritte sinnvoll.
- Setze "ki": true bei allem, was du ergänzt oder geschätzt hast, sonst "ki": false.`;

const PROMPTS = {
  foto: () =>
    `Lies das Rezept auf dem angehängten Foto und übertrage es in das Format unten.
Wenn auf dem Foto kein Rezept zu erkennen ist, sage das und erfinde nichts.

${FORMAT}`,
  link: (link) =>
    `Öffne diese Webseite und übertrage das Rezept in das Format unten: ${link}
Wenn du die Seite nicht öffnen kannst, sage das und erfinde nichts.

${FORMAT}`,
  idee: (idee) =>
    `Entwickle aus dieser Idee ein alltagstaugliches Rezept: ${idee}
Da du das Rezept entwickelst, setze "ki": true bei allem, was nicht in der Idee genannt ist.

${FORMAT}`,
  anpassen: (rezept, formen) =>
    `Wandle dieses Rezept so ab, dass es vegan und ${formen.join(", ")} ist.${formen.includes("nussfrei") ? " " + NUSS_HINWEIS : ""} Ersetze nur, was nötig ist, und passe Mengen und Kochschritte an.
Setze "ki": true bei allem, was du änderst oder ergänzt, und hänge "(${formen.join(", ")})" an den Titel.
Wenn das nicht sinnvoll möglich ist, sage das.

Rezept:
${JSON.stringify({ ...rezept, id: undefined, bild: undefined, favorit: undefined })}

${FORMAT}`,
};

// Zusatz am Anfang des Prompts, wenn eine Ernährungsform gewählt wurde.
function ernaehrungsWunsch(formen) {
  if (!formen.length) return "";
  const namen = formen.map((f) => FORMEN[f].toLowerCase()).join(", ");
  const nuss = formen.includes("nussfrei") ? NUSS_HINWEIS + " " : "";
  return `Wichtig: Das Rezept muss ${namen} sein. ${nuss}Ersetze unpassende Zutaten, passe Mengen und Kochschritte an und setze bei allen Änderungen "ki": true. Ist das nicht sinnvoll möglich, sage das.\n\n`;
}

function bildPrompt(rezept) {
  return `Erzeuge ein appetitliches, realistisches Foto von "${rezept.titel}", von schräg oben, ohne Text, im Querformat.`;
}

// Macht aus einer Angabe immer die Form { text, ki }.
function alsEintrag(wert) {
  if (typeof wert === "string") return { text: wert.trim(), ki: false };
  return { text: String(wert?.text ?? "").trim(), ki: wert?.ki === true };
}

function alsListe(werte) {
  return (Array.isArray(werte) ? werte : []).map(alsEintrag).filter((e) => e.text);
}

// Liest das Rezept aus der eingefügten Antwort. Wirft einen Fehler mit verständlicher Meldung.
function leseAntwort(antwort) {
  const anfang = antwort.indexOf("{");
  const ende = antwort.lastIndexOf("}");
  let daten;
  try {
    daten = JSON.parse(antwort.slice(anfang, ende + 1));
  } catch {
    throw new Error("Die Antwort konnte nicht gelesen werden. Bitte kopiere die komplette Antwort aus deiner KI-App.");
  }
  const rezept = {
    titel: String(daten.titel ?? "").trim(),
    symbol: String(daten.symbol ?? "").trim(),
    formen: alsFormen(daten.ernaehrung),
    kategorien: alsKategorien(daten.kategorien),
    portionen: alsEintrag(daten.portionen),
    zeit: alsEintrag(daten.zeit),
    zutaten: alsListe(daten.zutaten),
    schritte: alsListe(daten.schritte),
  };
  if (!rezept.titel || !rezept.zutaten.length || !rezept.schritte.length) {
    throw new Error("In der Antwort fehlen Titel, Zutaten oder Kochschritte.");
  }
  return rezept;
}

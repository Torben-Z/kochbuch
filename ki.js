// Die vorgefertigten Prompts und das Einlesen der KI-Antwort.

const FORMAT = `Antworte NUR mit einem Codeblock, der genau dieses JSON enthält:
{
  "titel": "Name des Gerichts",
  "symbol": "ein passendes Essens-Emoji",
  "portionen": { "text": "4 Portionen", "ki": false },
  "zeit": { "text": "30 Minuten", "ki": false },
  "zutaten": [ { "text": "250 g Mehl", "ki": false } ],
  "schritte": [ { "text": "Ein Kochschritt.", "ki": false } ]
}

Regeln:
- Schreibe auf Deutsch, mit metrischen Einheiten.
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
};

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
    throw new Error("Die Antwort konnte nicht gelesen werden. Bitte kopiere die komplette Antwort aus ChatGPT.");
  }
  const rezept = {
    titel: String(daten.titel ?? "").trim(),
    symbol: String(daten.symbol ?? "").trim(),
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

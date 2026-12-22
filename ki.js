// Die vorgefertigten Prompts und das Einlesen der KI-Antwort.

// Die wählbaren Ernährungsformen.
const FORMEN = {
  vegan: "Vegan",
  vegetarisch: "Vegetarisch",
  glutenfrei: "Glutenfrei",
  laktosefrei: "Laktosefrei",
};

// Die weiteren Filter. Die KI ordnet neue Rezepte selbst zu.
// "muster" sind die Wörter, an denen die App es sonst erkennt.
const KATEGORIEN = {
  nudeln: { name: "Nudeln", muster: /nudel|spaghetti|penne|fusilli|tagliatelle|makkaroni|tortellini|lasagne|spätzle|gnocchi|\bpasta\b/ },
  kartoffeln: { name: "Kartoffeln", muster: /kartoffel(?!stärke|mehl)|pommes/ },
  reis: { name: "Reis", muster: /reis\b|risotto/ },
  suppe: { name: "Suppe", muster: /suppe|eintopf/, nurTitel: true },
  salat: { name: "Salat", muster: /salat/, nurTitel: true },
  suess: { name: "Süßes", muster: /(?<!zwiebel|flamm)kuchen|torte(?!ll)|muffin|keks|plätzchen|dessert|pudding|waffel|brownie|milchreis|\beis\b/, nurTitel: true },
};

const WARNUNG ="Achtung: Die KI kann sich bei Gluten und Laktose irren. Bitte Zutaten und Verpackungen selbst prüfen.";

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
  "ernaehrung": ["vegan", "vegetarisch", "glutenfrei", "laktosefrei"],
  "kategorien": ["nudeln", "kartoffeln", "reis", "suppe", "salat", "suess"],
  "portionen": { "text": "4 Portionen", "ki": false },
  "zeit": { "text": "30 Minuten", "ki": false },
  "zutaten": [ { "text": "250 g Mehl", "ki": false } ],
  "schritte": [ { "text": "Ein Kochschritt.", "ki": false } ]
}

Regeln:
- Schreibe auf Deutsch, mit metrischen Einheiten.
- Nenne unter "ernaehrung" nur die Werte, die sicher auf alle Zutaten zutreffen, sonst eine leere Liste.
- Nenne unter "kategorien" nur die Werte, die das Gericht prägen (eine Prise Stärke zählt nicht), sonst eine leere Liste.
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
  anpassen: (rezept, form) =>
    `Wandle dieses Rezept so ab, dass es ${FORMEN[form].toLowerCase()} ist. Ersetze nur, was nötig ist, und passe Mengen und Kochschritte an.
Setze "ki": true bei allem, was du änderst oder ergänzt, und hänge "(${FORMEN[form].toLowerCase()})" an den Titel.
Wenn das nicht sinnvoll möglich ist, sage das.

Rezept:
${JSON.stringify({ ...rezept, id: undefined, bild: undefined })}

${FORMAT}`,
};

// Zusatz am Anfang des Prompts, wenn eine Ernährungsform gewählt wurde.
function ernaehrungsWunsch(formen) {
  if (!formen.length) return "";
  const namen = formen.map((f) => FORMEN[f].toLowerCase()).join(" und ");
  return `Wichtig: Das Rezept muss ${namen} sein. Ersetze unpassende Zutaten, passe Mengen und Kochschritte an und setze bei allen Änderungen "ki": true. Ist das nicht sinnvoll möglich, sage das.\n\n`;
}

function bildPrompt(rezept) {
  return `Erzeuge ein appetitliches, realistisches Foto von "${rezept.titel}", von schräg oben, ohne Text, im Querformat.`;
}

// Entfernt Unbekanntes. Ohne Angabe bleibt es "undefined", dann erkennt die App selbst.
function alsKategorien(werte) {
  if (!Array.isArray(werte)) return undefined;
  const liste = werte.map((w) => String(w).toLowerCase());
  return Object.keys(KATEGORIEN).filter((k) => liste.includes(k));
}

// Die Kategorien eines Rezepts. Selbst geschriebene und ältere Rezepte haben keine,
// dann werden sie an Wörtern in Titel und Zutaten erkannt.
function kategorienVon(rezept) {
  if (rezept.kategorien) return rezept.kategorien;
  const name = rezept.titel.toLowerCase();
  const alles = [name, ...rezept.zutaten.map((z) => z.text.toLowerCase())].join("\n");
  return Object.keys(KATEGORIEN).filter((k) => {
    const { muster, nurTitel } = KATEGORIEN[k];
    return muster.test(nurTitel ? name : alles);
  });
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

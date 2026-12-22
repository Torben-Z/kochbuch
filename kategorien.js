// Die weiteren Filter hinter dem Knopf „Filter“.
// "ki: true" heißt: Die KI ordnet neue Rezepte selbst zu. Fehlt ihre Angabe,
// entscheidet wie bei allen anderen Filtern die Funktion "passt".

// Titel, Zutaten und Kochschritte eines Rezepts als kleingeschriebener Text.
const titelText = (r) => r.titel.toLowerCase();
const zutatenText = (r) => [r.titel, ...r.zutaten.map((z) => z.text)].join("\n").toLowerCase();
const allesText = (r) => [zutatenText(r), ...(r.schritte || []).map((s) => s.text.toLowerCase())].join("\n");

// Rechnet eine Zeitangabe wie "1 Stunde 30 Minuten" oder "25–30 Min." in Minuten um.
// Ohne erkennbare Angabe kommt 0 heraus.
function minuten(text = "") {
  const muster = /(\d+(?:[.,]\d+)?)(?:\s*(?:[–-]|bis)\s*(\d+(?:[.,]\d+)?))?\s*(stunde|std|h\b|min)/g;
  let summe = 0;
  for (const [, von, bis, einheit] of text.toLowerCase().matchAll(muster)) {
    // Bei einer Spanne zählt der größere Wert.
    summe += parseFloat((bis || von).replace(",", ".")) * (einheit === "min" ? 1 : 60);
  }
  return summe;
}

// Was in welcher Jahreszeit wächst. Die Reihenfolge ist Frühling, Sommer, Herbst, Winter.
const SAISONEN = [
  { name: "Frühling", muster: /spargel|rhabarber|bärlauch|radieschen|erdbeer|spinat|kohlrabi/ },
  { name: "Sommer", muster: /zucchini|aubergine|paprikaschote|gurke(?!nwasser)|kirschtomate|himbeer|heidelbeer|pfirsich|wassermelone|grill/ },
  { name: "Herbst", muster: /kürbis(?!kern)|pilz|champignon|pfifferling|äpfel|apfel(?!essig|saft|mus)|birne|zwetschge|pflaume|maronen/ },
  { name: "Winter", muster: /grünkohl|rosenkohl|wirsing|rotkohl|feldsalat|pastinake|schwarzwurzel|lauch(?!zwiebel)(?<!knoblauch|schnittlauch|bärlauch)|mandarine|clementine/ },
];


// Der Filter für eine Jahreszeit.
function saison(name) {
  const { muster } = SAISONEN.find((s) => s.name === name);
  return { name, gruppe: "Saison", passt: (r) => muster.test(zutatenText(r)) };
}

// Der Filter für eine Angabe wie "Sojafrei". Es zählt nur, was am Rezept angehakt ist,
// bei Allergenen wird nichts an Wörtern geraten.
function ohne(name, form) {
  return { name, gruppe: "Ohne Allergene", passt: (r) => !!r.formen?.includes(form) };
}

const KATEGORIEN = {
  favorit: { name: "⭐ Favoriten", gruppe: "Schnellauswahl", passt: (r) => r.favorit === true },
  schnell: {
    name: "Schnell (bis 30 Min.)",
    gruppe: "Schnellauswahl",
    passt: (r) => minuten(r.zeit?.text) > 0 && minuten(r.zeit?.text) <= 30,
  },

  sojafrei: ohne("Sojafrei", "sojafrei"),
  nussfrei: ohne("Nussfrei", "nussfrei"),
  sesamfrei: ohne("Sesamfrei", "sesamfrei"),
  selleriefrei: ohne("Selleriefrei", "selleriefrei"),
  senffrei: ohne("Senffrei", "senffrei"),

  fruehling: saison("Frühling"),
  sommer: saison("Sommer"),
  herbst: saison("Herbst"),
  winter: saison("Winter"),

  fruehstueck: {
    name: "Frühstück",
    gruppe: "Mahlzeit",
    ki: true,
    passt: (r) => /frühstück|müsli|porridge|granola|overnight|pancake/.test(titelText(r)),
  },
  hauptgericht: {
    name: "Hauptgericht",
    gruppe: "Mahlzeit",
    ki: true,
    passt: (r) => /curry|eintopf|auflauf|lasagne|pfanne(?!nkuchen)|risotto|burger|gulasch|bolognese|pizza|spaghetti|nudeln|braten/.test(titelText(r)),
  },
  snack: {
    name: "Snack",
    gruppe: "Mahlzeit",
    ki: true,
    passt: (r) => /snack|\bdip\b|hummus|aufstrich|fingerfood|energy.?ball/.test(titelText(r)),
  },

  nudeln: {
    name: "Nudeln",
    gruppe: "Gericht und Zutaten",
    ki: true,
    passt: (r) => /nudel|spaghetti|penne|fusilli|tagliatelle|makkaroni|tortellini|lasagne|spätzle|gnocchi|\bpasta\b/.test(zutatenText(r)),
  },
  kartoffeln: {
    name: "Kartoffeln",
    gruppe: "Gericht und Zutaten",
    ki: true,
    passt: (r) => /kartoffel(?!stärke|mehl)|pommes/.test(zutatenText(r)),
  },
  reis: { name: "Reis", gruppe: "Gericht und Zutaten", ki: true, passt: (r) => /reis\b|risotto/.test(zutatenText(r)) },
  protein: {
    name: "Proteinreich",
    gruppe: "Gericht und Zutaten",
    passt: (r) => /linsen|(?<!vanille|kaffee|kakao)bohne|kichererbse|tofu|tempeh|seitan|edamame|soja(hack|schnetzel)|\bhack\b|hackfleisch|hähnchen|hühnchen|\bpute|rinder|rindfleisch|lachs|thunfisch|quark|skyr/.test(zutatenText(r)),
  },
  suppe: { name: "Suppe", gruppe: "Gericht und Zutaten", ki: true, passt: (r) => /suppe|eintopf/.test(titelText(r)) },
  salat: { name: "Salat", gruppe: "Gericht und Zutaten", ki: true, passt: (r) => /salat/.test(titelText(r)) },
  suess: {
    name: "Süßes",
    gruppe: "Gericht und Zutaten",
    ki: true,
    passt: (r) => /(?<!zwiebel|flamm)kuchen|torte(?!ll)|muffin|keks|plätzchen|dessert|pudding|waffel|brownie|milchreis|\beis\b/.test(titelText(r)),
  },
  backen: {
    name: "Backen",
    gruppe: "Gericht und Zutaten",
    ki: true,
    passt: (r) => /(?<!pfann|pfannen)kuchen|torte(?!ll)|muffin|keks|plätzchen|brownie|brot\b|brötchen/.test(titelText(r)),
  },
  ofen: {
    name: "Ofengericht",
    gruppe: "Gericht und Zutaten",
    passt: (r) => /backofen|\bofen\b|backblech|auflauf|überback/.test(allesText(r)),
  },
};

// Die Filter, die die KI zuordnen darf.
const KI_KATEGORIEN = Object.keys(KATEGORIEN).filter((k) => KATEGORIEN[k].ki);

// Entfernt Unbekanntes. Ohne Angabe bleibt es "undefined", dann erkennt die App selbst.
function alsKategorien(werte) {
  if (!Array.isArray(werte)) return undefined;
  const liste = werte.map((w) => String(w).toLowerCase());
  return KI_KATEGORIEN.filter((k) => liste.includes(k));
}

// Alle Filter, die auf ein Rezept zutreffen.
function kategorienVon(rezept) {
  return Object.keys(KATEGORIEN).filter((k) =>
    KATEGORIEN[k].ki && rezept.kategorien ? rezept.kategorien.includes(k) : KATEGORIEN[k].passt(rezept)
  );
}

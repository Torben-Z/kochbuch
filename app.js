// Zeigt die Seiten der App an: Liste, Rezept und "Neues Rezept".
const inhalt = document.getElementById("inhalt");
const titel = document.getElementById("titel");
const zurueck = document.getElementById("zurueck");

// Hilfsfunktion: erzeugt ein HTML-Element.
// Texte werden nur als Text eingefügt, nie als HTML (sicher bei eingefügten Inhalten).
function element(tag, text, klasse) {
  const el = document.createElement(tag);
  if (text) el.textContent = text;
  if (klasse) el.className = klasse;
  return el;
}

function knopf(text, beiKlick, klasse = "knopf") {
  const el = element("button", text, klasse);
  el.type = "button";
  el.addEventListener("click", beiKlick);
  return el;
}

function knopfLink(text, ziel) {
  const el = element("a", text, "knopf");
  el.href = ziel;
  return el;
}

// Ein Eingabefeld mit Beschriftung. zeilen = 1 ergibt ein einzeiliges Feld.
function feld(beschriftung, zeilen = 1, platzhalter = "") {
  const eingabe = element(zeilen > 1 ? "textarea" : "input");
  if (zeilen > 1) eingabe.rows = zeilen;
  eingabe.placeholder = platzhalter;
  const rahmen = element("label", beschriftung);
  rahmen.append(eingabe);
  return { rahmen, eingabe };
}

// Eine Angabe, bei Bedarf mit dem Hinweis "KI ergänzt".
function angabe(tag, eintrag) {
  const el = element(tag, eintrag.text);
  if (eintrag.ki) el.append(" ", element("span", "KI ergänzt", "ki"));
  return el;
}

// Das Bild eines Rezepts. Ohne eigenes Foto erscheint ein Essenssymbol.
function bild(rezept, klasse) {
  if (rezept.bild) {
    const foto = element("img", "", klasse);
    foto.src = rezept.bild;
    foto.alt = rezept.titel;
    return foto;
  }
  return element("div", rezept.symbol || "🍽️", klasse + " platzhalter");
}

// Kopiert den Text. Klappt das nicht, wird er zum Kopieren von Hand angezeigt.
function kopierKnopf(beschriftung, holeText) {
  const meldung = element("div", "", "meldung");
  const taste = knopf(beschriftung, async () => {
    const text = holeText();
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      meldung.replaceChildren("✓ Kopiert. Weiter mit deiner KI-App.");
    } catch {
      const kasten = element("textarea");
      kasten.rows = 6;
      kasten.value = text;
      meldung.replaceChildren("Bitte von Hand kopieren:", kasten);
      kasten.select();
    }
  });
  const gruppe = element("div");
  gruppe.append(taste, meldung);
  return gruppe;
}

// Verkleinert ein gewähltes Foto, damit es wenig Speicher braucht.
async function verkleinere(datei) {
  const adresse = URL.createObjectURL(datei);
  const original = new Image();
  original.src = adresse;
  await original.decode();
  const faktor = Math.min(1, 1000 / Math.max(original.width, original.height));
  const flaeche = document.createElement("canvas");
  flaeche.width = Math.round(original.width * faktor);
  flaeche.height = Math.round(original.height * faktor);
  flaeche.getContext("2d").drawImage(original, 0, 0, flaeche.width, flaeche.height);
  URL.revokeObjectURL(adresse);
  return flaeche.toDataURL("image/jpeg", 0.8);
}

// Kästchen zum Ankreuzen der Ernährungsformen.
function formenWahl(gewaehlt, beiAenderung) {
  const gruppe = element("div", "", "formen");
  for (const [form, name] of Object.entries(FORMEN)) {
    const kasten = element("input");
    kasten.type = "checkbox";
    kasten.value = form;
    kasten.checked = gewaehlt.includes(form);
    kasten.addEventListener("change", () => {
      // Ohne "vegetarisch" oder "laktosefrei" kann es auch nicht vegan sein.
      if (!kasten.checked && (form === "vegetarisch" || form === "laktosefrei")) {
        gruppe.querySelector('input[value="vegan"]').checked = false;
      }
      // Was sich von selbst ergibt, sofort mit anhaken.
      const formen = holeFormen();
      gruppe.querySelectorAll("input").forEach((k) => (k.checked = formen.includes(k.value)));
      beiAenderung?.();
    });
    const rahmen = element("label", "", "haken");
    rahmen.append(kasten, name);
    gruppe.append(rahmen);
  }
  const holeFormen = () => alsFormen([...gruppe.querySelectorAll("input:checked")].map((k) => k.value));
  return { gruppe, holeFormen };
}

// Zeigt die Ernährungsformen eines Rezepts, bei Gluten und Laktose mit Warnung.
function formenAnzeige(formen = []) {
  const anzeige = element("div", "", "formenanzeige");
  const marken = element("p");
  marken.append(...formen.flatMap((f) => [element("span", FORMEN[f], "marke"), " "]));
  anzeige.append(marken);
  if (formen.includes("glutenfrei") || formen.includes("laktosefrei")) {
    anzeige.append(element("p", WARNUNG, "warnung"));
  }
  return anzeige;
}

// Das einheitliche Layout für jedes Rezept (auch für die Vorschau).
function rezeptAnsicht(rezept) {
  const eckdaten = element("div", "", "eckdaten");
  eckdaten.append(...[rezept.zeit, rezept.portionen].filter((e) => e.text).map((e) => angabe("p", e)));

  const zutaten = element("ul");
  zutaten.append(...rezept.zutaten.map((z) => angabe("li", z)));

  const schritte = element("ol");
  schritte.append(...rezept.schritte.map((s) => angabe("li", s)));

  const ansicht = element("div");
  ansicht.append(
    bild(rezept, "grossbild"),
    eckdaten,
    formenAnzeige(rezept.formen),
    element("h2", "Zutaten"),
    zutaten,
    element("h2", "Zubereitung"),
    schritte
  );
  return ansicht;
}

async function speichernUndOeffnen(rezept) {
  rezept.id = Date.now().toString(36);
  try {
    await speichereRezept(rezept);
  } catch {
    alert("Speichern hat nicht geklappt. Eventuell ist der Speicher voll.");
    return;
  }
  // Ersetzt die Eingabeseite, damit "Zurück" nicht wieder dorthin führt.
  location.replace("#rezept/" + rezept.id);
}

// Merkt sich die gewählten Filter, solange die App offen ist.
let filter = "";
const gewaehlt = new Set(); // die weiteren Filter, mehrere gleichzeitig möglich
let filterOffen = false;

// Ein runder Filterknopf, der zeigt, ob er ausgewählt ist.
function chip(text, aktiv, beiKlick) {
  const taste = knopf(text, beiKlick, aktiv ? "chip aktiv" : "chip");
  taste.setAttribute("aria-pressed", aktiv);
  return taste;
}

async function zeigeListe() {
  const rezepte = await alleRezepte();
  rezepte.sort((a, b) => a.titel.localeCompare(b.titel, "de"));

  const filterleiste = element("div", "", "filterleiste");
  for (const [form, name] of [["", "Alle"], ["vegan", FORMEN.vegan], ["glutenfrei", FORMEN.glutenfrei]]) {
    // "Alle" hebt auch die weiteren Filter auf.
    const aktiv = form === filter && (form !== "" || !gewaehlt.size);
    filterleiste.append(chip(name, aktiv, () => {
      filter = form;
      if (!form) gewaehlt.clear();
      anzeigen();
    }));
  }

  // Die weiteren Filter liegen hinter einem Knopf, damit die Seite übersichtlich bleibt.
  const weitere = element("div", "", "weitere");
  weitere.hidden = !filterOffen;
  const gruppen = {};
  for (const [schluessel, { name, gruppe }] of Object.entries(KATEGORIEN)) {
    if (!gruppen[gruppe]) {
      gruppen[gruppe] = element("div", "", "filterleiste");
      weitere.append(element("small", gruppe), gruppen[gruppe]);
    }
    gruppen[gruppe].append(chip(name, gewaehlt.has(schluessel), () => {
      // Nochmal antippen wählt den Filter wieder ab.
      if (!gewaehlt.delete(schluessel)) {
        // Es gilt immer nur eine Jahreszeit.
        if (gruppe === "Saison") {
          for (const k of gewaehlt) if (KATEGORIEN[k].gruppe === "Saison") gewaehlt.delete(k);
        }
        gewaehlt.add(schluessel);
      }
      anzeigen(true);
    }));
  }
  let beschriftung = "Filter";
  if (gewaehlt.size === 1) beschriftung += ": " + KATEGORIEN[[...gewaehlt][0]].name;
  if (gewaehlt.size > 1) beschriftung += ` (${gewaehlt.size})`;
  const mehr = knopf("", () => {
    filterOffen = !filterOffen;
    weitere.hidden = !filterOffen;
    zeigePfeil();
  }, gewaehlt.size ? "chip aktiv" : "chip");
  const zeigePfeil = () => {
    mehr.textContent = beschriftung + (filterOffen ? " ▴" : " ▾");
    mehr.setAttribute("aria-expanded", filterOffen);
  };
  zeigePfeil();
  filterleiste.append(mehr);

  const passende = rezepte.filter((r) => {
    if (filter && !r.formen?.includes(filter)) return false;
    const treffer = kategorienVon(r);
    return [...gewaehlt].every((k) => treffer.includes(k));
  });

  const hinweise = element("div");
  if (filter === "glutenfrei") hinweise.append(element("p", WARNUNG, "warnung"));
  if (!passende.length) hinweise.append(element("p", "Noch keine passenden Rezepte."));

  const liste = element("ul", "", "rezeptliste");
  for (const rezept of passende) {
    const text = element("span");
    text.append(
      element("strong", (rezept.favorit ? "⭐ " : "") + rezept.titel),
      element("small", [rezept.zeit.text, rezept.portionen.text].filter(Boolean).join(" · "))
    );
    const link = element("a");
    link.href = "#rezept/" + rezept.id;
    link.append(bild(rezept, "kleinbild"), text);
    const punkt = element("li");
    punkt.append(link);
    liste.append(punkt);
  }
  return ["Mein Kochbuch", knopfLink("+ Neues Rezept", "#neu"), filterleiste, weitere, hinweise, liste];
}

async function zeigeRezept(id) {
  const rezept = await holeRezept(id);
  if (!rezept) return zeigeListe();

  const dateiwahl = element("input");
  dateiwahl.type = "file";
  dateiwahl.accept = "image/*";
  dateiwahl.hidden = true;
  dateiwahl.addEventListener("change", async () => {
    if (!dateiwahl.files[0]) return;
    try {
      rezept.bild = await verkleinere(dateiwahl.files[0]);
      await speichereRezept(rezept);
      anzeigen();
    } catch {
      alert("Dieses Bild konnte nicht übernommen werden.");
    }
  });

  // Kennzeichnung nachtragen oder korrigieren.
  const wahl = formenWahl(rezept.formen || [], async () => {
    rezept.formen = wahl.holeFormen();
    // Nur die Anzeige austauschen, nicht die ganze Seite neu aufbauen.
    inhalt.querySelector(".formenanzeige").replaceWith(formenAnzeige(rezept.formen));
    try {
      await speichereRezept(rezept);
    } catch {
      alert("Speichern hat nicht geklappt. Eventuell ist der Speicher voll.");
    }
  });

  const stern = knopf("", async () => {
    rezept.favorit = !rezept.favorit;
    zeigeStern();
    try {
      await speichereRezept(rezept);
    } catch {
      alert("Speichern hat nicht geklappt. Eventuell ist der Speicher voll.");
    }
  }, "chip");
  const zeigeStern = () => {
    stern.textContent = rezept.favorit ? "⭐ Favorit" : "☆ Als Favorit merken";
    stern.classList.toggle("aktiv", !!rezept.favorit);
    stern.setAttribute("aria-pressed", !!rezept.favorit);
  };
  zeigeStern();

  return [
    rezept.titel,
    stern,
    rezeptAnsicht(rezept),
    element("h2", "Ernährungsform"),
    wahl.gruppe,
    knopfLink("Ernährungsform anpassen (mit KI)", "#anpassen/" + rezept.id),
    element("h2", "Bild"),
    knopf(rezept.bild ? "Bild ändern" : "Eigenes Bild wählen", () => dateiwahl.click()),
    dateiwahl,
    kopierKnopf("Bild-Prompt kopieren", () => bildPrompt(rezept)),
    knopf("Rezept löschen", async () => {
      if (!confirm(`"${rezept.titel}" wirklich löschen?`)) return;
      await loescheRezept(rezept.id);
      location.replace("#kochbuch");
    }, "knopf leise"),
  ];
}

function zeigeAuswahl() {
  return [
    "Neues Rezept",
    knopfLink("📷 Aus einem Foto", "#neu/foto"),
    knopfLink("🔗 Von einer Website", "#neu/link"),
    knopfLink("💡 Aus einer Idee", "#neu/idee"),
    knopfLink("✏️ Selbst schreiben", "#neu/selbst"),
  ];
}

// Die KI-Wege: Prompt kopieren, Antwort einfügen, Vorschau, speichern.
function zeigeKiWeg(art, original) {
  const wege = {
    foto: { name: "Aus einem Foto", hinweis: "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe auf das „+“ und wähle dein Rezeptfoto aus. Tippe dann lange ins Textfeld, wähle „Einfügen“ und schicke alles ab." },
    link: { name: "Von einer Website", frage: "Link zum Rezept", beispiel: "https://…", hinweis: "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab." },
    idee: { name: "Aus einer Idee", frage: "Deine Idee", beispiel: "z. B. etwas Schnelles mit Kürbis", hinweis: "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab." },
    anpassen: { name: "Rezept anpassen", hinweis: "Öffne deine KI-App (zum Beispiel ChatGPT, Claude oder Gemini), tippe lange ins Textfeld, wähle „Einfügen“ und schicke die Nachricht ab." },
  };
  const weg = wege[art];
  // Der Eingabebereich wird ausgeblendet, sobald die Vorschau erscheint.
  const eingabe = element("div");

  let angabeFeld;
  if (weg.frage) {
    angabeFeld = feld(weg.frage, art === "idee" ? 3 : 1, weg.beispiel);
    eingabe.append(angabeFeld.rahmen);
  }

  let zielform;
  if (original) {
    zielform = element("select");
    // Auch hier steht Vegan als Erstes und ist damit vorausgewählt.
    for (const [form, name] of Object.entries(FORMEN)) zielform.add(new Option(name, form));
    const rahmen = element("label", `"${original.titel}" soll werden:`);
    rahmen.append(zielform);
    eingabe.append(rahmen, element("p", WARNUNG, "warnung"));
  }

  // Knöpfe für die Ernährungsform, die in den Prompt übernommen wird.
  // Vegan ist der Standard und lässt sich durch Antippen abwählen.
  const wunsch = new Set(["vegan"]);
  if (!original) {
    const leiste = element("div", "", "filterleiste");
    const hinweis = element("p", WARNUNG, "warnung");
    hinweis.hidden = true;
    for (const [form, name] of Object.entries(FORMEN)) {
      const taste = knopf(name, () => {
        if (!wunsch.delete(form)) wunsch.add(form);
        const an = wunsch.has(form);
        taste.classList.toggle("aktiv", an);
        taste.setAttribute("aria-pressed", an);
        hinweis.hidden = !wunsch.has("glutenfrei") && !wunsch.has("laktosefrei");
      }, wunsch.has(form) ? "chip aktiv" : "chip");
      taste.setAttribute("aria-pressed", wunsch.has(form));
      leiste.append(taste);
    }
    eingabe.append(element("h2", "Ernährungsform"), leiste, hinweis);
  }

  const antwort = feld("Antwort der KI", 6, "Hier die komplette Antwort einfügen");
  const vorschau = element("div");

  eingabe.append(
    element("h2", "1. Prompt erstellen"),
    element("p", "Tippe auf den Knopf. Er erstellt die Anweisung für die KI (den „Prompt“) und kopiert sie automatisch."),
    kopierKnopf("Prompt erstellen", () => {
      const wert = angabeFeld ? angabeFeld.eingabe.value.trim() : "";
      if (angabeFeld && !wert) {
        alert("Bitte zuerst das Feld oben ausfüllen.");
        return "";
      }
      if (original) return PROMPTS.anpassen(original, zielform.value);
      return ernaehrungsWunsch([...wunsch]) + PROMPTS[art](wert);
    }),
    element("h2", "2. In deiner KI-App"),
    element("p", weg.hinweis),
    element("p", "Warte auf die Antwort und tippe dann am grauen Kasten auf „Kopieren“."),
    element("h2", "3. Antwort einfügen"),
    element("p", "Komm hierher zurück, tippe lange in das Feld, wähle „Einfügen“ und dann „Vorschau anzeigen“."),
    antwort.rahmen,
    knopf("Vorschau anzeigen", () => {
      try {
        const rezept = leseAntwort(antwort.eingabe.value);
        vorschau.replaceChildren(
          element("h2", "Vorschau: " + rezept.titel),
          rezeptAnsicht(rezept),
          knopf("Speichern", () => speichernUndOeffnen(rezept)),
          knopf("Zurück zur Eingabe", () => {
            vorschau.replaceChildren();
            eingabe.hidden = false;
          }, "knopf leise")
        );
        eingabe.hidden = true;
        window.scrollTo(0, 0);
      } catch (fehler) {
        vorschau.replaceChildren(element("p", fehler.message, "fehler"));
        // Die Fehlermeldung liegt oft unterhalb des Bildschirms.
        vorschau.scrollIntoView({ behavior: "smooth" });
      }
    })
  );
  return [weg.name, eingabe, vorschau];
}

function zeigeFormular() {
  const name = feld("Name des Gerichts");
  const portionen = feld("Portionen", 1, "z. B. 4 Portionen");
  const zeit = feld("Zeit", 1, "z. B. 30 Minuten");
  const zutaten = feld("Zutaten (eine pro Zeile)", 6);
  const schritte = feld("Zubereitung (ein Schritt pro Zeile)", 6);
  const zeilen = (f) => alsListe(f.eingabe.value.split("\n"));
  const wahl = formenWahl([]);

  return [
    "Selbst schreiben",
    name.rahmen, portionen.rahmen, zeit.rahmen, zutaten.rahmen, schritte.rahmen,
    element("h2", "Ernährungsform"), wahl.gruppe,
    knopf("Speichern", () => {
      const rezept = {
        titel: name.eingabe.value.trim(),
        portionen: alsEintrag(portionen.eingabe.value),
        zeit: alsEintrag(zeit.eingabe.value),
        zutaten: zeilen(zutaten),
        schritte: zeilen(schritte),
        formen: wahl.holeFormen(),
      };
      if (!rezept.titel) return alert("Bitte gib dem Rezept einen Namen.");
      speichernUndOeffnen(rezept);
    }),
  ];
}

// Das Info-Fenster: je nach Seite eine Anleitung oder eine Erklärung.
const info = document.getElementById("info");
const anleitung = document.getElementById("anleitung");

function infoText() {
  const [seite, wert] = location.hash.slice(1).split("/");
  const schritte = ANLEITUNGEN[seite === "neu" ? seite + "/" + wert : seite];
  if (schritte) return { ueberschrift: "So geht’s", punkte: schritte, klasse: "" };
  return { ueberschrift: "Wofür ist das?", punkte: ERKLAERUNGEN[seite || "start"] || ERKLAERUNGEN.start, klasse: "hinweise" };
}

info.addEventListener("click", () => {
  const { ueberschrift, punkte, klasse } = infoText();
  const liste = document.getElementById("anleitungsschritte");
  anleitung.querySelector("h2").textContent = ueberschrift;
  liste.className = klasse;
  liste.replaceChildren(...punkte.map((p) => element("li", p)));
  anleitung.showModal();
  anleitung.scrollTop = 0;
});

// Die Auswahl der gemeinsamen Rezepte, die mit der App ausgeliefert werden.
async function zeigeGemeinsame() {
  const vorhanden = new Set((await alleRezepte()).map((r) => r.id));
  const liste = element("ul", "", "rezeptliste");
  for (const rezept of [...BEISPIELREZEPTE].sort((a, b) => a.titel.localeCompare(b.titel, "de"))) {
    const text = element("span");
    text.append(
      element("strong", rezept.titel),
      element("small", vorhanden.has(rezept.id) ? "✓ In deinem Kochbuch" : "Antippen zum Ansehen")
    );
    const link = element("a");
    link.href = "#gemeinsam/" + rezept.id;
    link.append(bild(rezept, "kleinbild"), text);
    const punkt = element("li");
    punkt.append(link);
    liste.append(punkt);
  }
  return ["Gemeinsame Rezepte", liste];
}

// Ein gemeinsames Rezept ansehen und ins eigene Kochbuch übernehmen.
async function zeigeGemeinsames(rezept) {
  const aktion = (await holeRezept(rezept.id))
    ? knopfLink("✓ Schon in deinem Kochbuch – öffnen", "#rezept/" + rezept.id)
    : knopf("Zu meinem Kochbuch hinzufügen", async () => {
        try {
          await speichereRezept(rezept);
        } catch {
          alert("Speichern hat nicht geklappt. Eventuell ist der Speicher voll.");
          return;
        }
        location.hash = "#rezept/" + rezept.id;
      });
  return [rezept.titel, aktion, rezeptAnsicht(rezept)];
}

// Die Startseite zum Ankommen.
function zeigeStart() {
  const logo = element("img", "", "logo");
  logo.src = "symbol.png";
  logo.alt = "";
  const begruessung = element("div", "", "willkommen");
  begruessung.append(logo, element("p", "Schön, dass du da bist. Was möchtest du tun?"));

  return [
    "Willkommen",
    begruessung,
    knopfLink("📖 Mein Kochbuch", "#kochbuch"),
    knopfLink("+ Neues Rezept", "#neu"),
    knopfLink("📚 Gemeinsame Rezepte", "#gemeinsam"),
    knopfLink("💾 Datensicherung", "#sicherung"),
  ];
}

// Wohin der Zurück-Link auf der jeweiligen Seite führt.
function zurueckZiel(seite, wert) {
  if (seite === "rezept") return ["#kochbuch", "‹ Mein Kochbuch"];
  if (seite === "anpassen") return ["#rezept/" + wert, "‹ Zum Rezept"];
  if (seite === "neu" && wert) return ["#neu", "‹ Neues Rezept"];
  if (seite === "gemeinsam" && wert) return ["#gemeinsam", "‹ Gemeinsame Rezepte"];
  return ["#", "‹ Startseite"];
}

// Der Teil hinter "#" in der Adresse bestimmt, was angezeigt wird.
async function anzeigen(bleiben) {
  const hoehe = window.scrollY;
  const [seite, wert] = location.hash.slice(1).split("/");
  let teile;
  if (seite === "rezept") teile = await zeigeRezept(wert);
  else if (seite === "gemeinsam") {
    const rezept = BEISPIELREZEPTE.find((r) => r.id === wert);
    teile = rezept ? await zeigeGemeinsames(rezept) : await zeigeGemeinsame();
  }
  else if (seite === "sicherung") teile = await zeigeSicherung();
  else if (seite === "anpassen") {
    const original = await holeRezept(wert);
    teile = original ? zeigeKiWeg("anpassen", original) : await zeigeListe();
  }
  else if (seite === "neu" && wert === "selbst") teile = zeigeFormular();
  else if (seite === "neu" && ["foto", "link", "idee"].includes(wert)) teile = zeigeKiWeg(wert);
  else if (seite === "neu") teile = zeigeAuswahl();
  else if (seite === "kochbuch") teile = await zeigeListe();
  else teile = zeigeStart();

  const [ueberschrift, ...elemente] = teile;
  titel.textContent = ueberschrift;
  zurueck.hidden = ueberschrift === "Willkommen";
  [zurueck.href, zurueck.textContent] = zurueckZiel(seite, wert);
  anleitung.close();
  info.hidden = false;
  inhalt.replaceChildren(...elemente);
  window.scrollTo(0, bleiben === true ? hoehe : 0);
}

window.addEventListener("hashchange", anzeigen);
anzeigen().catch(() => {
  inhalt.textContent = "Die Rezepte konnten nicht geladen werden. Bitte die App neu öffnen.";
});

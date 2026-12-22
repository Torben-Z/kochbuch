// Zeigt entweder die Rezeptliste oder ein einzelnes Rezept an.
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

// Eine Angabe, bei Bedarf mit dem Hinweis "KI ergänzt".
function angabe(tag, eintrag) {
  const el = element(tag, eintrag.text);
  if (eintrag.ki) el.append(" ", element("span", "KI ergänzt", "ki"));
  return el;
}

function zeigeListe() {
  titel.textContent = "Mein Kochbuch";
  zurueck.hidden = true;

  const liste = element("ul", "", "rezeptliste");
  for (const rezept of BEISPIELREZEPTE) {
    const link = element("a");
    link.href = "#" + rezept.id;
    link.append(
      element("strong", rezept.titel),
      element("small", rezept.zeit.text + " · " + rezept.portionen.text)
    );
    const punkt = element("li");
    punkt.append(link);
    liste.append(punkt);
  }
  inhalt.replaceChildren(liste);
}

// Das einheitliche Layout für jedes Rezept.
function zeigeRezept(rezept) {
  titel.textContent = rezept.titel;
  zurueck.hidden = false;

  const eckdaten = element("div", "", "eckdaten");
  eckdaten.append(angabe("p", rezept.zeit), angabe("p", rezept.portionen));

  const zutaten = element("ul");
  zutaten.append(...rezept.zutaten.map((z) => angabe("li", z)));

  const schritte = element("ol");
  schritte.append(...rezept.schritte.map((s) => angabe("li", s)));

  inhalt.replaceChildren(
    eckdaten,
    element("h2", "Zutaten"),
    zutaten,
    element("h2", "Zubereitung"),
    schritte
  );
}

// Der Teil hinter "#" in der Adresse bestimmt, was angezeigt wird.
function anzeigen() {
  const id = location.hash.slice(1);
  const rezept = BEISPIELREZEPTE.find((r) => r.id === id);
  if (rezept) zeigeRezept(rezept);
  else zeigeListe();
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", anzeigen);
anzeigen();

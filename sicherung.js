// Datensicherung: alle Rezepte als Datei speichern und wieder einlesen.

// Liest eine Sicherungsdatei. Es werden nur bekannte Felder übernommen.
function leseSicherung(text) {
  let daten;
  try {
    daten = JSON.parse(text);
  } catch {
    daten = null;
  }
  if (daten?.app !== "kochbuch" || !Array.isArray(daten.rezepte)) {
    throw new Error("Das ist keine Sicherungsdatei dieses Kochbuchs.");
  }
  return daten.rezepte
    .map((r) => ({
      id: String(r?.id ?? ""),
      titel: String(r?.titel ?? ""),
      symbol: String(r?.symbol ?? ""),
      formen: alsFormen(r?.formen),
      kategorien: alsKategorien(r?.kategorien),
      favorit: r?.favorit === true,
      portionen: alsEintrag(r?.portionen),
      zeit: alsEintrag(r?.zeit),
      zutaten: alsListe(r?.zutaten),
      schritte: alsListe(r?.schritte),
      bild: String(r?.bild ?? "").startsWith("data:image/") ? r.bild : undefined,
    }))
    .filter((r) => r.id && r.titel);
}

// Fügt nur fehlende Rezepte hinzu, vorhandene werden nie überschrieben.
async function stelleWiederHer(text) {
  const vorhanden = new Set((await alleRezepte()).map((r) => r.id));
  const neue = leseSicherung(text).filter((r) => !vorhanden.has(r.id));
  for (const rezept of neue) await speichereRezept(rezept);
  return neue.length;
}

async function zeigeSicherung() {
  const rezepte = await alleRezepte();
  // Die Datei wird schon jetzt vorbereitet, damit das Teilen-Menü am iPhone sofort aufgeht.
  const datum = new Date().toLocaleDateString("sv");
  const datei = new File([JSON.stringify({ app: "kochbuch", rezepte })], `kochbuch-sicherung-${datum}.txt`, { type: "text/plain" });
  const meldung = element("p", "", "meldung");

  const speichern = knopf("Auf dem Gerät speichern", () => {
    const link = element("a");
    link.href = URL.createObjectURL(datei);
    link.download = datei.name;
    document.body.append(link);
    link.click();
    link.remove();
    meldung.textContent = `Gespeichert als „${datei.name}“. Du findest die Datei bei deinen Downloads.`;
  });

  // Das Teilen-Menü gibt es nur am Handy.
  const teilenMoeglich = matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [datei] });
  const teilen = knopf("Teilen oder senden", async () => {
    try {
      await navigator.share({ files: [datei] });
    } catch (fehler) {
      if (fehler.name !== "AbortError") meldung.textContent = "Das Teilen hat nicht geklappt.";
    }
  }, "knopf leise");
  teilen.hidden = !teilenMoeglich;

  const wahl = element("input");
  wahl.type = "file";
  // Bewusst ohne "accept": Android bietet sonst teils nur Bilder an. Geprüft wird beim Lesen.
  wahl.hidden = true;
  wahl.addEventListener("change", async () => {
    if (!wahl.files[0]) return;
    try {
      const anzahl = await stelleWiederHer(await wahl.files[0].text());
      meldung.textContent = `${anzahl} Rezept(e) wiederhergestellt.`;
    } catch (fehler) {
      meldung.textContent = fehler.message;
    }
    wahl.value = "";
  });

  return [
    "Datensicherung",
    element("p", "Deine Rezepte liegen nur auf diesem Gerät. Speichere ab und zu eine Sicherung, vor allem nach neuen Rezepten."),
    element("h2", "Sichern"),
    element("p", `Speichert alle Rezepte aus deinem Kochbuch (zurzeit ${rezepte.length}) mit Bildern in einer Datei. „Auf dem Gerät speichern“ legt sie bei deinen Downloads ab. Am iPhone kannst du auch „Teilen oder senden“ und dann „In Dateien sichern“ wählen.`),
    speichern,
    teilen,
    element("h2", "Wiederherstellen"),
    element("p", "Wähle eine gespeicherte Sicherungsdatei. Fehlende Rezepte werden ergänzt, vorhandene bleiben unverändert."),
    knopf("Sicherung laden", () => wahl.click()),
    wahl,
    meldung,
  ];
}

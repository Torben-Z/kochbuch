// Speichert die Rezepte in der App (IndexedDB, eine Datenbank im Browser).
let datenbank;

function oeffneDatenbank() {
  return new Promise((fertig, fehler) => {
    const anfrage = indexedDB.open("kochbuch", 1);
    anfrage.onupgradeneeded = () => {
      const lager = anfrage.result.createObjectStore("rezepte", { keyPath: "id" });
      // Beim allerersten Start kommen die Start-Rezepte hinein.
      for (const rezept of BEISPIELREZEPTE.filter((r) => r.start)) lager.put(rezept);
    };
    anfrage.onsuccess = () => fertig(anfrage.result);
    anfrage.onerror = () => fehler(anfrage.error);
  });
}

// Führt eine Aktion auf dem Rezeptlager aus und wartet, bis sie abgeschlossen ist.
async function mitLager(modus, aktion) {
  datenbank = datenbank || (await oeffneDatenbank());
  return new Promise((fertig, fehler) => {
    const vorgang = datenbank.transaction("rezepte", modus);
    const anfrage = aktion(vorgang.objectStore("rezepte"));
    vorgang.oncomplete = () => fertig(anfrage.result);
    vorgang.onerror = vorgang.onabort = () => fehler(vorgang.error);
  });
}

const alleRezepte = () => mitLager("readonly", (lager) => lager.getAll());
const holeRezept = (id) => mitLager("readonly", (lager) => lager.get(id));
const speichereRezept = (rezept) => mitLager("readwrite", (lager) => lager.put(rezept));
const loescheRezept = (id) => mitLager("readwrite", (lager) => lager.delete(id));

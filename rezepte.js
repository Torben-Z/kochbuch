// Gemeinsame Rezepte, die alle über die App auswählen können. So ist jedes Rezept aufgebaut.
// "start: true" heißt: Es liegt beim ersten Öffnen schon im Kochbuch.
// "ki: true" heißt: Diese Angabe hat die KI ergänzt.
const BEISPIELREZEPTE = [
  {
    id: "vegane-pfannkuchen",
    titel: "Vegane Pfannkuchen",
    symbol: "🥞",
    start: true,
    formen: ["vegan", "vegetarisch", "laktosefrei"],
    portionen: { text: "4 Portionen" },
    zeit: { text: "30 Minuten" },
    zutaten: [
      { text: "250 g Mehl" },
      { text: "1 EL Zucker" },
      { text: "2 TL Backpulver" },
      { text: "1 Prise Salz" },
      { text: "450 ml Haferdrink" },
      { text: "2 EL Rapsöl, dazu etwas Öl zum Ausbacken" },
    ],
    schritte: [
      { text: "Mehl, Zucker, Backpulver und Salz mischen." },
      { text: "Haferdrink und Öl dazugeben und zu einem glatten Teig verrühren." },
      { text: "Den Teig 10 Minuten ruhen lassen." },
      { text: "Öl in der Pfanne erhitzen und die Pfannkuchen nacheinander goldbraun backen." },
    ],
  },
  {
    id: "tomatensuppe",
    titel: "Tomatensuppe",
    symbol: "🍅",
    start: true,
    formen: ["vegan", "vegetarisch", "laktosefrei"],
    portionen: { text: "2 Portionen" },
    zeit: { text: "25 Minuten" },
    zutaten: [
      { text: "1 Zwiebel" },
      { text: "1 EL Olivenöl" },
      { text: "1 Dose gehackte Tomaten (400 g)" },
      { text: "200 ml Gemüsebrühe" },
      { text: "Salz und Pfeffer" },
    ],
    schritte: [
      { text: "Zwiebel würfeln und im Öl glasig dünsten." },
      { text: "Tomaten und Brühe dazugeben und 15 Minuten köcheln lassen." },
      { text: "Pürieren und mit Salz und Pfeffer abschmecken." },
    ],
  },
  {
    id: "kichererbsen-curry",
    titel: "Kichererbsen-Curry",
    symbol: "🍛",
    start: true,
    formen: ["vegan", "vegetarisch", "laktosefrei"],
    portionen: { text: "3 Portionen" },
    zeit: { text: "30 Minuten" },
    zutaten: [
      { text: "1 Zwiebel" },
      { text: "2 Knoblauchzehen" },
      { text: "1 EL Rapsöl" },
      { text: "2 EL Currypulver" },
      { text: "1 Dose Kichererbsen (400 g)" },
      { text: "1 Dose Kokosmilch (400 ml)" },
      { text: "100 g Blattspinat" },
      { text: "Salz" },
    ],
    schritte: [
      { text: "Zwiebel und Knoblauch würfeln und im Öl glasig dünsten." },
      { text: "Currypulver kurz mitrösten." },
      { text: "Kichererbsen abgießen und mit der Kokosmilch dazugeben. 15 Minuten köcheln lassen." },
      { text: "Spinat unterrühren, bis er zusammenfällt, und mit Salz abschmecken." },
    ],
  },
];

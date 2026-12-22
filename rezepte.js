// Beispielrezepte. So ist jedes Rezept aufgebaut.
// "ki: true" heißt: Diese Angabe hat die KI ergänzt.
const BEISPIELREZEPTE = [
  {
    id: "pfannkuchen",
    titel: "Pfannkuchen",
    symbol: "🥞",
    formen: ["vegetarisch"],
    portionen: { text: "4 Portionen" },
    zeit: { text: "30 Minuten", ki: true },
    zutaten: [
      { text: "250 g Mehl" },
      { text: "3 Eier" },
      { text: "500 ml Milch" },
      { text: "1 Prise Salz", ki: true },
      { text: "Butter zum Ausbacken" },
    ],
    schritte: [
      { text: "Mehl, Eier, Milch und Salz zu einem glatten Teig verrühren." },
      { text: "Den Teig 10 Minuten ruhen lassen.", ki: true },
      { text: "Butter in der Pfanne erhitzen und die Pfannkuchen nacheinander goldbraun backen." },
    ],
  },
  {
    id: "tomatensuppe",
    titel: "Tomatensuppe",
    symbol: "🍅",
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
];

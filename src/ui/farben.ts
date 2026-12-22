/**
 * Farben von Sprössling. Rosenholz (Jamals Wahl vom 22.12.2026) trägt alle Aktionen, die Frucht der Woche bringt die Farbe (bilder/fruechte.ts).
 * Alle Textfarben erreichen auf ihrem Grund mindestens 4,5:1, hell und dunkel (geprüft in farben.test.ts).
 * Bildschirme holen die Farben über useThema() oder stile() aus thema.ts, nie direkt von hier.
 */
export const HELL = {
  hintergrund: "#FDF7F4",
  flaeche: "#FFFFFF",
  text: "#3B2D33",
  textLeise: "#75636A",
  akzent: "#85495F",
  akzentDunkel: "#6E3A4D",
  akzentFlaeche: "#F8E6EA",
  akzentText: "#FFFFFF",
  spross: "#DDA3B0",
  sonne: "#F4D49C",
  bluete: "#E9A9B8",
  /** Dunkle Schrift auf sonne und spross, in beiden Fassungen gleich. */
  tinte: "#3B2D33",
  rahmen: "#EEDFDC",
  schalterKnopf: "#FFFFFF",
  /** Antwort "Ja" und richtige Antworten. Immer grün, unabhängig von der Aktionsfarbe. */
  gut: "#3D6B4C",
  gutFlaeche: "#E3EFE0",
  notfall: "#B02A1C",
  notfallFlaeche: "#FDDCCF",
  /** Nur für den Anruf bei der Notrufnummer. */
  notruf: "#B3261E",
  notrufText: "#FFFFFF",
  entwurf: "#765817",
  entwurfFlaeche: "#FAEFD4",
  /** Lernpfad: Ring um die nächste Station und Punkte dazwischen. */
  wegDran: "#F1D2DA",
  wegPunkt: "#E0CCCB",
  /** Platz für eine Karte, die noch fehlt. */
  leer: "#F7EDEA",
  schatten: "rgba(59, 45, 51, 0.12)",
  /** Felder hinter den Bildern, mit normalem Text darauf. */
  felder: {
    butter: "#F9EACF",
    pfirsich: "#FAE0D3",
    rosa: "#F8DDE1",
    mint: "#E5EADB",
    himmel: "#EBE2EF",
    flieder: "#F2DDE8",
  },
};

export type Farben = typeof HELL;

/** Für den Abend: warmes Dunkelbraun mit Rosé statt Schwarz, gedämpfte Felder, helle Knöpfe mit dunkler Schrift. */
export const DUNKEL: Farben = {
  hintergrund: "#1D1719",
  flaeche: "#2A2225",
  text: "#F1E8E6",
  textLeise: "#BDADB1",
  akzent: "#EDB4C3",
  akzentDunkel: "#D99DAD",
  akzentFlaeche: "#4C323B",
  akzentText: "#331922",
  spross: "#CD93A2",
  sonne: "#DEBE84",
  bluete: "#D197A5",
  tinte: "#3B2D33",
  rahmen: "#4C3F43",
  schalterKnopf: "#F1E8E6",
  gut: "#A6CFAE",
  gutFlaeche: "#2F4334",
  notfall: "#FFB59F",
  notfallFlaeche: "#51261A",
  notruf: "#C8362B",
  notrufText: "#FFFFFF",
  entwurf: "#EBD398",
  entwurfFlaeche: "#43381E",
  wegDran: "#6A4351",
  wegPunkt: "#605156",
  leer: "#241D20",
  schatten: "rgba(0, 0, 0, 0.4)",
  felder: {
    butter: "#483C26",
    pfirsich: "#4E362B",
    rosa: "#50333A",
    mint: "#353F31",
    himmel: "#3F3648",
    flieder: "#4B3444",
  },
};

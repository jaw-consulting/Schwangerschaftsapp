/**
 * Farben von Sprössling. Blattgrün trägt alle Aktionen, die Frucht der Woche bringt die Farbe (bilder/fruechte.ts).
 * Alle Textfarben erreichen auf ihrem Grund mindestens 4,5:1, hell und dunkel (geprüft in farben.test.ts).
 * Bildschirme holen die Farben über useThema() oder stile() aus thema.ts, nie direkt von hier.
 */
export const HELL = {
  hintergrund: "#F4F8F0",
  flaeche: "#FFFFFF",
  text: "#1D2E25",
  textLeise: "#586A5F",
  akzent: "#1F6B47",
  akzentDunkel: "#164F34",
  akzentFlaeche: "#DDEFD9",
  akzentText: "#FFFFFF",
  spross: "#7CC46C",
  sonne: "#FFC94A",
  bluete: "#FF9DB5",
  /** Dunkle Schrift auf sonne und spross, in beiden Fassungen gleich. */
  tinte: "#1D2E25",
  rahmen: "#DCE6D7",
  schalterKnopf: "#FFFFFF",
  notfall: "#B3261E",
  notfallFlaeche: "#FDECEA",
  /** Nur für den Anruf bei der Notrufnummer. */
  notruf: "#B3261E",
  notrufText: "#FFFFFF",
  entwurf: "#7A5C00",
  entwurfFlaeche: "#FFF3CC",
  /** Lernpfad: Ring um die nächste Station und Punkte dazwischen. */
  wegDran: "#C6E6BF",
  wegPunkt: "#BFD3B8",
  /** Platz für eine Karte, die noch fehlt. */
  leer: "#E9F0E4",
  schatten: "rgba(29, 46, 37, 0.14)",
  /** Felder hinter den Bildern, mit normalem Text darauf. */
  felder: {
    butter: "#FFE6A6",
    pfirsich: "#FFD5C2",
    rosa: "#FBD3E0",
    mint: "#CDEBC8",
    himmel: "#CBE6F5",
    flieder: "#E0D6F6",
  },
};

export type Farben = typeof HELL;

/** Für den Abend: warmes Dunkelgrün statt Schwarz, gedämpfte Felder, helle Knöpfe mit dunkler Schrift. */
export const DUNKEL: Farben = {
  hintergrund: "#111A15",
  flaeche: "#1C2821",
  text: "#E6EFE7",
  textLeise: "#A6B8AB",
  akzent: "#8CD19A",
  akzentDunkel: "#74BA83",
  akzentFlaeche: "#264233",
  akzentText: "#0E2417",
  spross: "#6DB55E",
  sonne: "#E5B544",
  bluete: "#E58BA3",
  tinte: "#1D2E25",
  rahmen: "#38483E",
  schalterKnopf: "#E6EFE7",
  notfall: "#FFB0A5",
  notfallFlaeche: "#47211D",
  notruf: "#C8362B",
  notrufText: "#FFFFFF",
  entwurf: "#F0D58A",
  entwurfFlaeche: "#423615",
  wegDran: "#2F5A40",
  wegPunkt: "#46594C",
  leer: "#18221C",
  schatten: "rgba(0, 0, 0, 0.45)",
  felder: {
    butter: "#4A3D1C",
    pfirsich: "#523529",
    rosa: "#4F303C",
    mint: "#28452F",
    himmel: "#24404F",
    flieder: "#3D3554",
  },
};

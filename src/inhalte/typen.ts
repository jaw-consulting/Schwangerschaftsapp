export type Land = "CH" | "DE" | "AT";
export const LAENDER: readonly Land[] = ["CH", "DE", "AT"];

export type Pruefstatus = {
  status: "entwurf" | "geprueft";
  geprueftVon: string | null;
  /** ISO-Datum der fachlichen Prüfung. */
  geprueftAm: string | null;
};

export type Wocheninhalt = Pruefstatus & {
  id: string;
  woche: number;
  land: Land | "alle";
  vergleich: string;
  laengeCm: number | null;
  gewichtG: number | null;
  ueberblick: string;
  /** Gleiche Fakten, an die Partnerperson gerichtet (T-4). */
  ueberblickPartner: string;
  /** Ein Satz für die Sammelkarte im Album (F-11). */
  sammelkarte: string;
  quellen: Quelle[];
};

export type Hilfsangebot = { name: string; beschreibung: string; telefon: string | null; url: string | null };

export type Landinfo = Pruefstatus & {
  code: Land;
  name: string;
  notruf: string;
  notrufName: string;
  /** Weitere Notrufnummer, die im Land auch funktioniert (z. B. 112 in der Schweiz). */
  notrufAlternativ: string | null;
  /** Hilfsangebote, wenn eine Schwangerschaft endet (S-1). */
  hilfsangebote: Hilfsangebot[];
  /** Anlaufstellen für Eltern von Frühgeborenen (S-2, F18.4). */
  fruehgeborene: (Hilfsangebot & { quellen: Quelle[] })[];
};

export type Zielgruppe = "schwanger" | "partner";

export type Frage =
  | { typ: "quiz"; frage: string; antworten: string[]; /** 1, 2 oder 3 */ richtig: number; erklaerung: string }
  | { typ: "wahrfalsch"; aussage: string; wahr: boolean; erklaerung: string }
  | { typ: "wischen"; aussage: string; okay: boolean; erklaerung: string };

export type Quelle = { titel: string; url: string | null; abgerufenAm: string | null };

/** Eine Lektion nach Redaktionsleitfaden Abschnitt 2. */
export type Lektion = Pruefstatus & {
  id: string;
  ssw: number;
  reihenfolge: number;
  thema: string;
  zielgruppe: Zielgruppe;
  land: Land | "alle";
  titel: string;
  lernziel: string;
  karten: { text: string }[];
  fragen: Frage[];
  quellen: Quelle[];
  /** Warnzeichen-Inhalt: zeigt immer den Notfall-Hinweis. */
  warnzeichen: boolean;
};

export type Kurzantwort = "ja" | "nein" | "vorsicht";
export type DarfIchKategorie = "essen" | "bewegung" | "alltag" | "medikament";

/** Eintrag für die Suche "Darf ich ...?" (F-05, Redaktionsleitfaden Abschnitt 3). */
export type DarfIch = Pruefstatus & {
  id: string;
  frage: string;
  kurzantwort: Kurzantwort;
  /** Höchstens 60 Wörter. Bei Medikamenten nie Dosierungen. */
  erklaerung: string;
  kategorie: DarfIchKategorie;
  /** Weitere Suchwörter, z. B. "Koffein" für Kaffee. */
  stichworte: string[];
  land: Land | "alle";
  quellen: Quelle[];
};

/** Quelle einer "Was hilft bei"-Karte, mit Stand der Seite (S-9). */
export type QuelleMitStand = Quelle & { stand: string | null };

/** Karte "Was hilft bei ...?" zu einer Alltagsbeschwerde (F-14, S-9, Redaktionsleitfaden Vorlage F-14). */
export type WasHilft = Pruefstatus & {
  id: string;
  nr: string;
  beschwerde: string;
  /** Weitere Suchwörter, z. B. "Kopfweh". */
  stichworte: string[];
  /** Steht immer zuoberst, mit Weg zur Notfallseite. */
  holDirHilfe: string[];
  /** "Kann guttun", nie "heilt". Bei Fieber und Brennen beim Wasserlassen kein Hausmittel, sondern der Weg zur Ärztin. */
  kannGuttun: string[];
  lieberLassenOderFragen: string[];
  quellen: QuelleMitStand[];
  land: Land | "alle";
};

/** F-13 "Brief ans Baby": eine freiwillige Frage pro Woche, je Rolle und für Einlinge oder Mehrlinge. */
export type BriefFrage = Pruefstatus & {
  id: string;
  woche: number;
  schwanger: { einling: string; mehrlinge: string };
  partner: { einling: string; mehrlinge: string };
};

/** Aussehen des Babys in einem Abschnitt der Schwangerschaft (F-02). Das Bild dazu zeichnet ui/bilder/baby.ts. */
export type Entwicklungsstufe = Pruefstatus & {
  id: string;
  /** Erste und letzte SSW dieser Stufe. */
  von: number;
  bis: number;
  bezeichnung: string;
  text: string;
  quellen: Quelle[];
};

export type Person = "mutter" | "vater" | "kind";
export type Fakt = { text: string; quellen: Quelle[] };

/** Je ein Fakt zum Körper von Mutter, Vater und Kind pro Woche (F-02). Den Vater-Fakt zeigt die App nur auf Wunsch. */
export type Wochenfakten = Pruefstatus & { id: string; woche: number } & Record<Person, Fakt>;

/** Woher die App ihre Inhalte bekommt. Heute aus content/, später ggf. von einem Server. */
export interface Inhaltsquelle {
  wochen(): Wocheninhalt[];
  laender(): Landinfo[];
  lektionen(): Lektion[];
  darfIch(): DarfIch[];
  wasHilft(): WasHilft[];
  brief(): BriefFrage[];
  entwicklung(): Entwicklungsstufe[];
  fakten(): Wochenfakten[];
}

/** Wunsch Testkundschaft: Liste zum Abhaken für Kliniktasche und Papiere. Inhalte je Land sind Entwurf. */
export type TaschenPunkt = { id: string; land: Land | "alle"; text: string; /** fällt nach der Geburt weg (T-66) */ nurVorGeburt?: boolean };
export type TaschenGruppe = { id: string; titel: string; /** Überschrift für Partner:innen (T-62). */ titelPartner?: string; unter?: string; unterPartner?: string; unterNachGeburt?: string; punkte: TaschenPunkt[] };
export type Kliniktasche = Pruefstatus & { quellen: Quelle[]; gruppen: TaschenGruppe[] };

/** Wunsch Testkundschaft: Meine Geburtswünsche. Fragen sind Entwurf für die Hebamme. */
export type WunschFrage = { id: string; frage: string; optionen: { id: string; text: string; /** werden beim Wählen abgewählt (T-73) */ schliesstAus?: string[] }[]; /** Platzhalter, wenn es ein Textfeld gibt. */ freitext?: string };
export type Geburtswunschbogen = Pruefstatus & { einleitung: string; fussnote: string; fragen: WunschFrage[] };

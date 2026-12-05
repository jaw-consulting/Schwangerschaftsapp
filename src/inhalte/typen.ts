export type Land = "CH" | "DE" | "AT";
export const LAENDER: readonly Land[] = ["CH", "DE", "AT"];

export type Pruefstatus = {
  status: "entwurf" | "geprueft";
  geprueftVon: string | null;
  /** ISO-Datum der fachlichen Prüfung. */
  geprueftAm: string | null;
};

export type Wocheninhalt = Pruefstatus & {
  woche: number;
  land: Land | "alle";
  vergleich: string;
  laengeCm: number | null;
  gewichtG: number | null;
  ueberblick: string;
};

export type Landinfo = Pruefstatus & {
  code: Land;
  name: string;
  notruf: string;
  notrufName: string;
  /** Weitere Notrufnummer, die im Land auch funktioniert (z. B. 112 in der Schweiz). */
  notrufAlternativ: string | null;
};

/** Woher die App ihre Inhalte bekommt. Heute aus content/*.json, später z. B. aus Supabase. */
export interface Inhaltsquelle {
  wochen(): Wocheninhalt[];
  laender(): Landinfo[];
}

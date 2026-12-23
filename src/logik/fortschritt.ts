import { Lektion } from "../inhalte/typen";

export const PUNKTE_PRO_LEKTION = 10;

export type AbzeichenId = "erste-lektion" | "erstes-wochenpaket" | "trimester-2" | "trimester-3";

export const ABZEICHEN: Record<AbzeichenId, { titel: string; text: string }> = {
  "erste-lektion": { titel: "Erste Lektion", text: "Du hast deine erste Lektion gemacht." },
  "erstes-wochenpaket": { titel: "Erstes Wochenpaket", text: "Ein ganzes Wochenpaket geschafft." },
  "trimester-2": { titel: "Zweites Trimester", text: "Willkommen im zweiten Trimester." },
  "trimester-3": { titel: "Drittes Trimester", text: "Willkommen im dritten Trimester." },
};

/** Lernfortschritt (D-1). Bewusst ohne Serien, Leben oder Verlust-Mechanik (F-08). */
export type Fortschritt = {
  version: 1;
  /** Abgeschlossene Lektionen mit Datum. Bleiben bei Terminänderung erhalten (S-3). */
  lektionen: Record<string, { am: string }>;
  /** Angefangene Lektionen: Schritt, an dem weitergemacht wird. */
  angefangen: Record<string, number>;
  /** Gesammelte Wachstumskarten (Schwangerschaftswochen). */
  karten: number[];
  abzeichen: Partial<Record<AbzeichenId, string>>;
  /** Meilensteine, die noch kurz gefeiert werden (Wochenseite), bis die Person sie wegtippt. */
  ungesehen: AbzeichenId[];
};

export const LEER: Fortschritt = { version: 1, lektionen: {}, angefangen: {}, karten: [], abzeichen: {}, ungesehen: [] };

export type Ereignisse = { punkte: number; karte: number | null; abzeichen: AbzeichenId[] };

export function punkte(f: Fortschritt): number {
  return Object.keys(f.lektionen).length * PUNKTE_PRO_LEKTION;
}

export function istAbgeschlossen(f: Fortschritt, id: string): boolean {
  return id in f.lektionen;
}

export function paketFertig(f: Fortschritt, paket: Lektion[]): boolean {
  return paket.length > 0 && paket.every((l) => istAbgeschlossen(f, l.id));
}

export function schrittMerken(f: Fortschritt, id: string, schritt: number): Fortschritt {
  if (istAbgeschlossen(f, id)) return f;
  // Wer zurückblättert, verliert den weitesten Stand nicht.
  return { ...f, angefangen: { ...f.angefangen, [id]: Math.max(schritt, f.angefangen[id] ?? 0) } };
}

/**
 * Schliesst eine Lektion ab. Punkte gibt es nur beim ersten Mal; Wiederholen ist freiwillig und ohne Druck.
 * Ist damit das Wochenpaket fertig, gibt es die Sammelkarte der Woche.
 */
export function lektionAbschliessen(f: Fortschritt, l: Lektion, paket: Lektion[], am: string): { fortschritt: Fortschritt; ereignisse: Ereignisse } {
  const ereignisse: Ereignisse = { punkte: 0, karte: null, abzeichen: [] };
  if (istAbgeschlossen(f, l.id)) return { fortschritt: f, ereignisse };

  const angefangen = { ...f.angefangen };
  delete angefangen[l.id];
  let neu: Fortschritt = { ...f, lektionen: { ...f.lektionen, [l.id]: { am } }, angefangen };
  ereignisse.punkte = PUNKTE_PRO_LEKTION;

  const vergeben = (id: AbzeichenId) => {
    if (neu.abzeichen[id]) return;
    neu = { ...neu, abzeichen: { ...neu.abzeichen, [id]: am } };
    ereignisse.abzeichen.push(id);
  };
  vergeben("erste-lektion");

  if (paketFertig(neu, paket) && !neu.karten.includes(l.ssw)) {
    neu = { ...neu, karten: [...neu.karten, l.ssw].sort((a, b) => a - b) };
    ereignisse.karte = l.ssw;
    vergeben("erstes-wochenpaket");
  }
  return { fortschritt: neu, ereignisse };
}

/** Trimester-Meilensteine: feiern, dass die Zeit erreicht ist, nicht wie viel gelernt wurde. */
export function meilensteine(f: Fortschritt, woche: number, am: string, einstieg = 0): { fortschritt: Fortschritt; neu: AbzeichenId[] } {
  const neu: AbzeichenId[] = [];
  let abzeichen = f.abzeichen;
  const pruefe = (id: AbzeichenId, ab: number) => {
    if (woche >= ab && !abzeichen[id]) {
      abzeichen = { ...abzeichen, [id]: am };
      neu.push(id);
    }
  };
  pruefe("trimester-2", 13);
  pruefe("trimester-3", 28);
  // Gefeiert wird nur das aktuelle Trimester; ein übersprungenes früheres Abzeichen kommt still dazu (QA Q-12).
  const aktuell: AbzeichenId | null = woche >= 28 ? "trimester-3" : woche >= 13 ? "trimester-2" : null;
  // Testkunden T-11: Wer schon im Trimester einsteigt, bekommt das Abzeichen still; gefeiert wird nur ein Wechsel danach.
  const ab: Record<string, number> = { "trimester-2": 13, "trimester-3": 28 };
  const feiern = neu.filter((id) => id === aktuell && einstieg < ab[id]);
  return { fortschritt: neu.length ? { ...f, abzeichen, ungesehen: [...f.ungesehen, ...feiern] } : f, neu };
}

export function gesehen(f: Fortschritt): Fortschritt {
  return f.ungesehen.length ? { ...f, ungesehen: [] } : f;
}

export function serialisiereFortschritt(f: Fortschritt): string {
  return JSON.stringify(f);
}

function nurGueltige(o: unknown, gueltig: (v: unknown) => boolean): Record<string, unknown> {
  if (!o || typeof o !== "object" || Array.isArray(o)) return {};
  return Object.fromEntries(Object.entries(o).filter(([, v]) => gueltig(v)));
}

export function deserialisiereFortschritt(text: string | null): Fortschritt {
  if (!text) return LEER;
  try {
    const f = JSON.parse(text) as Partial<Fortschritt>;
    if (f.version !== 1) return LEER;
    return {
      version: 1,
      // Robustheit: einzelne kaputte Einträge weglassen statt später an ihnen zu scheitern.
      lektionen: nurGueltige(f.lektionen, (v) => !!v && typeof v === "object" && typeof (v as { am?: unknown }).am === "string") as Fortschritt["lektionen"],
      angefangen: nurGueltige(f.angefangen, (v) => Number.isInteger(v) && (v as number) >= 0) as Fortschritt["angefangen"],
      karten: Array.isArray(f.karten) ? f.karten.filter((k) => Number.isInteger(k)) : [],
      abzeichen: nurGueltige(f.abzeichen, (v) => typeof v === "string") as Fortschritt["abzeichen"],
      ungesehen: Array.isArray(f.ungesehen) ? f.ungesehen.filter((a): a is AbzeichenId => a in ABZEICHEN) : [],
    };
  } catch {
    return LEER;
  }
}

/**
 * Wochen, die das Album zeigt (F-11): ab der Einstiegswoche bis SSW 42.
 * Frühere Karten erscheinen nur, wenn ein früheres Wochenpaket freiwillig gemacht wurde.
 */
export function albumWochen(einstiegswoche: number, karten: number[], erste: number, letzte: number): number[] {
  const start = Math.max(erste, Math.min(einstiegswoche, ...karten));
  return Array.from({ length: Math.max(0, letzte - start + 1) }, (_, i) => start + i);
}

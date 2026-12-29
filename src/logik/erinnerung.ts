import { Kalenderdatum, plusTage, tagesnummer } from "./datum";
import { LETZTE_ANZEIGEWOCHE, TRAGZEIT_TAGE } from "./schwangerschaft";

/**
 * Sanfte Erinnerungen (F-09, A-5). Standard aus; nur auf dem Gerät eingeplant, kein Server.
 */
export type Erinnerung = {
  /** Tägliche Erinnerung zur gewählten Uhrzeit. */
  taeglich: boolean;
  stunde: number;
  minute: number;
  /** Hinweis, wenn eine neue Schwangerschaftswoche beginnt. */
  neueWoche: boolean;
};

export const ERINNERUNG_AUS: Erinnerung = { taeglich: false, stunde: 19, minute: 0, neueWoche: false };

/**
 * Eingeplant wird nur ein Fenster von 28 Tagen; bei jedem Öffnen der App wird es neu berechnet.
 * Wer die App länger nicht öffnet, bekommt danach keine Nachrichten mehr: kein Nachbohren (Kernnutzen, kein Druck).
 * Bleibt zudem unter der iOS-Grenze von 64 geplanten Benachrichtigungen.
 */
export const FENSTER_TAGE = 28;

export type Geplant = { art: "taeglich" | "woche"; datum: Kalenderdatum; stunde: number; minute: number; titel: string; text: string };

export type PlanEingabe = {
  einstellung: Erinnerung;
  termin: Kalenderdatum;
  /** S-1: nach dem Ende nie mehr eine Erinnerung. */
  beendet: boolean;
  /** Jetzt, als Kalendertag und Uhrzeit des Geräts. */
  heute: Kalenderdatum;
  stunde: number;
  minute: number;
  /** Testrunde 10, T-57: Wochen, deren Paket fertig ist. Dort keine täglichen Texte, die eine Lektion versprechen. */
  fertigeWochen?: number[];
};

/**
 * Tägliche Texte im Wechsel. Einladend, ohne Vorwurf, ohne Serie oder "verpasst".
 * Sie stehen auf dem Sperrbildschirm: kein Hinweis auf Schwangerschaft, Baby oder SSW (QA Q-19),
 * und sie passen für beide Rollen (Q-20).
 */
export const ERINNERUNG_TITEL = "Hallo";
export const TAGESTEXTE = [
  "Lust auf ein paar ruhige Minuten? Schau gern vorbei.",
  "Wenn du magst: Etwas Neues zum Lesen ist bereit.",
  "Ein kurzer Gruss. Wann immer es dir passt, ist etwas für dich da.",
  "Neugierig? Eine kleine Lektion wartet, ganz ohne Eile.",
];
export const WOCHEN_TEXT = "Neues für dich ist da.";

const istSpaeter = (st: number, mi: number, jetztSt: number, jetztMi: number) => st * 60 + mi > jetztSt * 60 + jetztMi;

/** Erster Tag der Woche w (w+0). */
export function wochenbeginn(termin: Kalenderdatum, woche: number): Kalenderdatum {
  return plusTage(termin, woche * 7 - TRAGZEIT_TAGE);
}

/** Alle Benachrichtigungen im Fenster, nach Zeit sortiert. Leer, wenn aus oder beendet. */
export function erinnerungsplan(e: PlanEingabe): Geplant[] {
  const { einstellung: s } = e;
  if (e.beendet || (!s.taeglich && !s.neueWoche)) return [];
  const start = tagesnummer(e.heute);
  const ende = Math.min(start + FENSTER_TAGE, tagesnummer(wochenbeginn(e.termin, LETZTE_ANZEIGEWOCHE + 1)));
  const plan: Geplant[] = [];
  const wochenTage = new Set<number>();

  if (s.neueWoche) {
    for (let w = 5; w <= LETZTE_ANZEIGEWOCHE; w++) {
      const d = wochenbeginn(e.termin, w);
      const n = tagesnummer(d);
      if (n < start || n >= ende) continue;
      if (n === start && !istSpaeter(s.stunde, s.minute, e.stunde, e.minute)) continue;
      plan.push({ art: "woche", datum: d, stunde: s.stunde, minute: s.minute, titel: ERINNERUNG_TITEL, text: WOCHEN_TEXT });
      wochenTage.add(n);
    }
  }

  if (s.taeglich) {
    const fertig = new Set(e.fertigeWochen ?? []);
    const nullterTag = tagesnummer(wochenbeginn(e.termin, 0));
    for (let n = start; n < ende; n++) {
      // Am Tag eines Wochenhinweises nur eine Nachricht.
      if (wochenTage.has(n)) continue;
      // T-57: Ist das Wochenpaket fertig, bleibt es bis zur neuen Woche still.
      if (fertig.has(Math.floor((n - nullterTag) / 7))) continue;
      if (n === start && !istSpaeter(s.stunde, s.minute, e.stunde, e.minute)) continue;
      plan.push({ art: "taeglich", datum: plusTage(e.heute, n - start), stunde: s.stunde, minute: s.minute, titel: ERINNERUNG_TITEL, text: TAGESTEXTE[n % TAGESTEXTE.length] });
    }
  }

  return plan.sort((a, b) => tagesnummer(a.datum) - tagesnummer(b.datum));
}

export function uhrzeitText(stunde: number, minute: number): string {
  return `${String(stunde).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/** Uhrzeit in 15-Minuten-Schritten verschieben, über Mitternacht hinweg. */
export function uhrzeitVerschieben(stunde: number, minute: number, minuten: number): { stunde: number; minute: number } {
  const t = (((stunde * 60 + minute + minuten) % 1440) + 1440) % 1440;
  return { stunde: Math.floor(t / 60), minute: t % 60 };
}

export function serialisiereErinnerung(e: Erinnerung): string {
  return JSON.stringify({ version: 1, ...e });
}

export function deserialisiereErinnerung(text: string | null): Erinnerung {
  if (!text) return ERINNERUNG_AUS;
  try {
    const g = JSON.parse(text) as Partial<Erinnerung> & { version?: number };
    const zahl = (x: unknown, max: number) => typeof x === "number" && Number.isInteger(x) && x >= 0 && x <= max;
    if (g.version !== 1 || !zahl(g.stunde, 23) || !zahl(g.minute, 59)) return ERINNERUNG_AUS;
    return { taeglich: g.taeglich === true, stunde: g.stunde as number, minute: g.minute as number, neueWoche: g.neueWoche === true };
  } catch {
    return ERINNERUNG_AUS;
  }
}

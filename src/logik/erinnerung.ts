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
  /** Baby-Grösse der Woche ("ein Apfel"), falls vorhanden. */
  vergleich?: (woche: number) => string | null;
};

/** Tägliche Texte im Wechsel. Einladend, ohne Vorwurf, ohne Serie oder "verpasst". */
export const TAGESTEXTE = [
  "Lust auf ein paar Minuten Kugelzeit? Deine Woche hat Neues für dich.",
  "Wenn du magst: Eine kurze Lektion passend zu deiner Woche ist bereit.",
  "Fünf ruhige Minuten für dich und dein Baby, wann immer es dir passt.",
  "Neugierig, was diese Woche bei euch passiert? Schau gern vorbei.",
];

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
      const vergleich = e.vergleich?.(w);
      plan.push({
        art: "woche",
        datum: d,
        stunde: s.stunde,
        minute: s.minute,
        titel: `SSW ${w} beginnt`,
        text: vergleich ? `Euer Baby ist jetzt etwa so gross wie ${vergleich}. Dein neues Wochenpaket ist da.` : "Dein neues Wochenpaket ist da.",
      });
      wochenTage.add(n);
    }
  }

  if (s.taeglich) {
    for (let n = start; n < ende; n++) {
      // Am Tag eines Wochenhinweises nur eine Nachricht.
      if (wochenTage.has(n)) continue;
      if (n === start && !istSpaeter(s.stunde, s.minute, e.stunde, e.minute)) continue;
      plan.push({ art: "taeglich", datum: plusTage(e.heute, n - start), stunde: s.stunde, minute: s.minute, titel: "Kugelzeit", text: TAGESTEXTE[n % TAGESTEXTE.length] });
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

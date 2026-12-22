// Reine Kalenderdaten (ohne Uhrzeit), damit Zeitzonen und Sommerzeit keine Tage verschieben.

export type Kalenderdatum = { jahr: number; monat: number; tag: number };

const MS_PRO_TAG = 24 * 60 * 60 * 1000;

export function istGueltig(d: Kalenderdatum): boolean {
  if (!Number.isInteger(d.jahr) || !Number.isInteger(d.monat) || !Number.isInteger(d.tag)) return false;
  if (d.monat < 1 || d.monat > 12 || d.tag < 1) return false;
  const letzterTag = new Date(Date.UTC(d.jahr, d.monat, 0)).getUTCDate();
  return d.tag <= letzterTag;
}

/** Tage seit 1970-01-01 für ein Kalenderdatum. */
export function tagesnummer(d: Kalenderdatum): number {
  return Math.round(Date.UTC(d.jahr, d.monat - 1, d.tag) / MS_PRO_TAG);
}

export function ausTagesnummer(n: number): Kalenderdatum {
  const x = new Date(n * MS_PRO_TAG);
  return { jahr: x.getUTCFullYear(), monat: x.getUTCMonth() + 1, tag: x.getUTCDate() };
}

export function plusTage(d: Kalenderdatum, tage: number): Kalenderdatum {
  return ausTagesnummer(tagesnummer(d) + tage);
}

export function heute(jetzt: Date = new Date()): Kalenderdatum {
  return { jahr: jetzt.getFullYear(), monat: jetzt.getMonth() + 1, tag: jetzt.getDate() };
}

/** "TT.MM.JJJJ" (auch "T.M.JJJJ") → Kalenderdatum, sonst null. */
export function ausEingabe(text: string): Kalenderdatum | null {
  const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\s*$/.exec(text);
  if (!m) return null;
  const d = { tag: Number(m[1]), monat: Number(m[2]), jahr: Number(m[3]) };
  return istGueltig(d) ? d : null;
}

export function alsText(d: Kalenderdatum): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `${zwei(d.tag)}.${zwei(d.monat)}.${d.jahr}`;
}

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** "3. Mai 2027" */
export function datumLang(d: Kalenderdatum): string {
  return `${d.tag}. ${MONATE[d.monat - 1]} ${d.jahr}`;
}

/** ISO "JJJJ-MM-TT" für die Speicherung. */
export function alsIso(d: Kalenderdatum): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `${d.jahr}-${zwei(d.monat)}-${zwei(d.tag)}`;
}

export function ausIso(text: string): Kalenderdatum | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return null;
  const d = { jahr: Number(m[1]), monat: Number(m[2]), tag: Number(m[3]) };
  return istGueltig(d) ? d : null;
}

/** Formatiert Ziffern beim Tippen zu "TT.MM.JJJJ" (Punkte kommen von selbst, QA Q-9). */
export function eingabeFormatieren(text: string): string {
  const ziffern = text.replace(/\D/g, "").slice(0, 8);
  if (ziffern.length <= 2) return ziffern;
  if (ziffern.length <= 4) return `${ziffern.slice(0, 2)}.${ziffern.slice(2)}`;
  return `${ziffern.slice(0, 2)}.${ziffern.slice(2, 4)}.${ziffern.slice(4)}`;
}

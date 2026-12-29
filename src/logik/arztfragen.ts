/**
 * F-16 "Fragen für den Arzttermin": eigene Fragen notieren und nach dem Termin abhaken.
 * Nur auf dem Gerät (D-1). Jede Frage liegt unter einem eigenen Schlüssel, damit ein Eintrag klein bleibt (sicherer Speicher, 2 KB).
 */

export const FRAGE_MAX = 200;
/** Antwort aus dem Termin, kurz notiert (Wunsch Testkundschaft). Frage und Antwort bleiben zusammen unter 2 KB. */
export const ANTWORT_MAX = 300;
export const MAX_FRAGEN = 30;

export type Arztfrage = {
  /** Platz 0 bis MAX_FRAGEN − 1, zugleich der Schlüssel im Speicher. */
  platz: number;
  text: string;
  erledigt: boolean;
  /** ISO-Zeitpunkt des Notierens. */
  am: string;
  /** Was im Termin gesagt wurde, leer, wenn nichts notiert ist. */
  antwort?: string;
};

export const frageSchluessel = (platz: number) => `app.frage.${platz}`;

export function frageBereinigen(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, FRAGE_MAX);
}

/** Zeilenumbrüche bleiben, damit man Stichpunkte notieren kann; höchstens zwei Leerzeilen am Stück. */
export function antwortBereinigen(text: string): string {
  return text
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .slice(0, ANTWORT_MAX);
}

export function serialisiereFrage(f: Arztfrage): string {
  return JSON.stringify({ version: 1, platz: f.platz, text: f.text, erledigt: f.erledigt, am: f.am, ...(f.antwort ? { antwort: f.antwort } : {}) });
}

export function deserialisiereFrage(roh: string | null): Arztfrage | null {
  if (!roh) return null;
  try {
    const g = JSON.parse(roh) as Partial<Arztfrage> & { version?: number };
    if (g.version !== 1 || !Number.isInteger(g.platz) || typeof g.text !== "string" || !g.text.trim() || typeof g.am !== "string") return null;
    const antwort = typeof g.antwort === "string" ? antwortBereinigen(g.antwort) : "";
    return { platz: g.platz as number, text: frageBereinigen(g.text), erledigt: g.erledigt === true, am: g.am, ...(antwort ? { antwort } : {}) };
  } catch {
    return null;
  }
}

/** Erster freier Platz, oder null, wenn die Liste voll ist. */
export function freierPlatz(fragen: Arztfrage[]): number | null {
  const belegt = new Set(fragen.map((f) => f.platz));
  for (let p = 0; p < MAX_FRAGEN; p++) if (!belegt.has(p)) return p;
  return null;
}

/** Offene zuerst in der Reihenfolge des Notierens, danach die erledigten. */
export function fragenSortiert(fragen: Arztfrage[]): { offen: Arztfrage[]; erledigt: Arztfrage[] } {
  const nachZeit = [...fragen].sort((a, b) => a.am.localeCompare(b.am) || a.platz - b.platz);
  return { offen: nachZeit.filter((f) => !f.erledigt), erledigt: nachZeit.filter((f) => f.erledigt) };
}

/** Für den Datenexport (D-5). */
export function fragenExportZeilen(fragen: Arztfrage[], datum: (iso: string) => string): string[] {
  if (!fragen.length) return [];
  const { offen, erledigt } = fragenSortiert(fragen);
  return ["", "Fragen für den Arzttermin", ...[...offen, ...erledigt].flatMap((f) => [`- ${f.erledigt ? "[erledigt] " : ""}${f.text} (${datum(f.am)})`, ...(f.antwort ? [`  Antwort: ${f.antwort.replace(/\n/g, " / ")}`] : [])])];
}

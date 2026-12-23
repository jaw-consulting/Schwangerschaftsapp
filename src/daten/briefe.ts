import { BriefEintrag, briefSchluessel, deserialisiereBrief, serialisiereBrief } from "../logik/brief";
import type { Speicher } from "./profil";

/** Alle Wochen, unter denen ein Brief liegen kann (auch ausserhalb 4 bis 42, falls sich der Termin verschoben hat). */
const ALLE_WOCHEN = Array.from({ length: 46 }, (_, i) => i);

export async function briefeLaden(speicher: Speicher): Promise<BriefEintrag[]> {
  const roh = await Promise.all(ALLE_WOCHEN.map((w) => speicher.lesen(briefSchluessel(w)).catch(() => null)));
  return roh.map(deserialisiereBrief).filter((e): e is BriefEintrag => e !== null);
}

export async function briefSpeichern(speicher: Speicher, e: BriefEintrag): Promise<void> {
  await speicher.schreiben(briefSchluessel(e.woche), serialisiereBrief(e));
}

export async function briefLoeschen(speicher: Speicher, woche: number): Promise<void> {
  await speicher.loeschen(briefSchluessel(woche));
}

export async function alleBriefeLoeschen(speicher: Speicher): Promise<void> {
  await Promise.all(ALLE_WOCHEN.map((w) => speicher.loeschen(briefSchluessel(w))));
}

/**
 * F22.1 (vorläufiger CPO-Entscheid 23.12.): Wer nach einem Verlust neu beginnt, kann die Einträge behalten.
 * Sie wandern in ein Archiv "Frühere Einträge", nur lesbar. Jede abgelegte Schwangerschaft hat eine Nummer,
 * jeder Eintrag bleibt ein eigener kleiner Schlüssel (Grenze des sicheren Speichers).
 */
export type BriefArchiv = { nr: number; abgelegtAm: string; beendetAm: string | null; eintraege: BriefEintrag[] };

const ARCHIV_ANZAHL = "app.briefarchiv.anzahl";
const archivSchluessel = (nr: number, woche: number) => `app.briefarchiv.${nr}.${woche}`;
const archivInfo = (nr: number) => `app.briefarchiv.${nr}.info`;
/** Obergrenze beim Lesen und Löschen, falls die Anzahl verloren ginge. */
const MAX_ARCHIVE = 20;

async function archivAnzahl(speicher: Speicher): Promise<number> {
  const n = Number(await speicher.lesen(ARCHIV_ANZAHL).catch(() => null));
  return Number.isInteger(n) && n > 0 ? Math.min(n, MAX_ARCHIVE) : 0;
}

/**
 * Legt die Einträge ab. Reihenfolge gegen Verlust: erst schreiben, dann zurücklesen und vergleichen,
 * dann die Anzahl erhöhen und erst zuletzt die aktuellen Einträge löschen. Bricht etwas ab, bleiben sie, wo sie waren.
 */
export async function briefeArchivieren(speicher: Speicher, eintraege: BriefEintrag[], beendetAm: string | null, jetzt: Date): Promise<void> {
  if (!eintraege.length) return;
  const nr = (await archivAnzahl(speicher)) + 1;
  if (nr > MAX_ARCHIVE) throw new Error("Archiv voll");
  for (const e of eintraege) await speicher.schreiben(archivSchluessel(nr, e.woche), serialisiereBrief(e));
  for (const e of eintraege) {
    const zurueck = deserialisiereBrief(await speicher.lesen(archivSchluessel(nr, e.woche)));
    if (!zurueck || zurueck.text !== e.text || zurueck.frage !== e.frage) throw new Error("Archiv unvollständig");
  }
  await speicher.schreiben(archivInfo(nr), JSON.stringify({ abgelegtAm: jetzt.toISOString(), beendetAm }));
  await speicher.schreiben(ARCHIV_ANZAHL, String(nr));
  await alleBriefeLoeschen(speicher);
}

export async function archivLaden(speicher: Speicher): Promise<BriefArchiv[]> {
  const anzahl = await archivAnzahl(speicher);
  const archive: BriefArchiv[] = [];
  for (let nr = 1; nr <= anzahl; nr++) {
    const roh = await Promise.all(ALLE_WOCHEN.map((w) => speicher.lesen(archivSchluessel(nr, w)).catch(() => null)));
    const eintraege = roh.map(deserialisiereBrief).filter((e): e is BriefEintrag => e !== null);
    if (!eintraege.length) continue;
    let info: { abgelegtAm?: unknown; beendetAm?: unknown } = {};
    try {
      info = JSON.parse((await speicher.lesen(archivInfo(nr))) ?? "{}");
    } catch {
      // Ohne Angaben trotzdem zeigen: Die Einträge selbst sind wichtiger.
    }
    archive.push({
      nr,
      abgelegtAm: typeof info.abgelegtAm === "string" ? info.abgelegtAm : eintraege[0].am,
      beendetAm: typeof info.beendetAm === "string" ? info.beendetAm : null,
      eintraege,
    });
  }
  return archive.reverse();
}

export async function archivLoeschen(speicher: Speicher, nr: number): Promise<void> {
  await Promise.all([...ALLE_WOCHEN.map((w) => speicher.loeschen(archivSchluessel(nr, w))), speicher.loeschen(archivInfo(nr))]);
  // Ist danach nichts mehr abgelegt, bleibt auch kein Zähler zurück (Hinweis QA 37).
  if (!(await archivLaden(speicher)).length) await speicher.loeschen(ARCHIV_ANZAHL);
}

export async function ganzesArchivLoeschen(speicher: Speicher): Promise<void> {
  for (let nr = 1; nr <= MAX_ARCHIVE; nr++) await Promise.all([...ALLE_WOCHEN.map((w) => speicher.loeschen(archivSchluessel(nr, w))), speicher.loeschen(archivInfo(nr))]);
  await speicher.loeschen(ARCHIV_ANZAHL);
}

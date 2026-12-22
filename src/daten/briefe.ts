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

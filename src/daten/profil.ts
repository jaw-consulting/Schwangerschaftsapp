import { Kalenderdatum, ausIso, alsIso } from "../logik/datum";
import { LAENDER, Land } from "../inhalte/typen";

export type Rolle = "schwanger" | "partner";

/**
 * Alles, was Nestwerk über die Person speichert (D-1): Land, Rolle, Geburtstermin.
 * Dazu der Zeitpunkt der Einwilligung als Nachweis (D-2). Nur auf dem Gerät, verschlüsselt.
 */
export type Profil = {
  land: Land;
  rolle: Rolle;
  termin: Kalenderdatum;
  einwilligungAm: string;
};

type Gespeichert = { version: 1; land: string; rolle: string; termin: string; einwilligungAm: string };

export interface Speicher {
  lesen(schluessel: string): Promise<string | null>;
  schreiben(schluessel: string, wert: string): Promise<void>;
  loeschen(schluessel: string): Promise<void>;
}

export const PROFIL_SCHLUESSEL = "nestwerk.profil";

export function serialisiere(p: Profil): string {
  const g: Gespeichert = { version: 1, land: p.land, rolle: p.rolle, termin: alsIso(p.termin), einwilligungAm: p.einwilligungAm };
  return JSON.stringify(g);
}

/** Liest ein gespeichertes Profil. Unlesbare Daten gelten als "kein Profil". */
export function deserialisiere(text: string | null): Profil | null {
  if (!text) return null;
  try {
    const g = JSON.parse(text) as Partial<Gespeichert>;
    const termin = typeof g.termin === "string" ? ausIso(g.termin) : null;
    if (g.version !== 1 || !termin) return null;
    if (!LAENDER.includes(g.land as Land)) return null;
    if (g.rolle !== "schwanger" && g.rolle !== "partner") return null;
    if (typeof g.einwilligungAm !== "string") return null;
    return { land: g.land as Land, rolle: g.rolle, termin, einwilligungAm: g.einwilligungAm };
  } catch {
    return null;
  }
}

export async function profilLaden(s: Speicher): Promise<Profil | null> {
  return deserialisiere(await s.lesen(PROFIL_SCHLUESSEL));
}

export async function profilSpeichern(s: Speicher, p: Profil): Promise<void> {
  await s.schreiben(PROFIL_SCHLUESSEL, serialisiere(p));
}

export async function allesLoeschen(s: Speicher): Promise<void> {
  await s.loeschen(PROFIL_SCHLUESSEL);
}

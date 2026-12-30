import { Kalenderdatum, ausIso, alsIso } from "../logik/datum";
import { Geburt, nameBereinigen } from "../logik/geburt";
import { LAENDER, Land } from "../inhalte/typen";
import { alleFragenLoeschen } from "./arztfragen";
import { TASCHE_SCHLUESSEL } from "../logik/kliniktasche";
import { WUENSCHE_SCHLUESSEL } from "../logik/geburtswuensche";
import { alleBriefeLoeschen, ganzesArchivLoeschen } from "./briefe";

export type Rolle = "schwanger" | "partner";

/**
 * Alles, was die App über die Person speichert (D-1): Land, Rolle, Geburtstermin und ob Fakten zum Vater erscheinen.
 * Dazu der Zeitpunkt der Einwilligung als Nachweis (D-2). Nur auf dem Gerät, verschlüsselt.
 */
export type Profil = {
  land: Land;
  rolle: Rolle;
  termin: Kalenderdatum;
  einwilligungAm: string;
  /**
   * QA Q-77: Nach dem Einspielen einer Sicherung hat die Person den aktuellen Text auf diesem Gerät neu bestätigt.
   * einwilligungAm bleibt der alte Wert, weil daraus auch die Einstiegswoche (Brief, Album) folgt.
   */
  einwilligungErneutAm?: string;
  /** Gesetzt, wenn die Schwangerschaft beendet ist (S-1). Dann keine Baby-Inhalte mehr. */
  beendetAm: string | null;
  /** Wochenfakten auch zum Vater zeigen. Nur eine Anzeigewahl, keine Angabe zur Familie (S-7). Standard: aus. */
  vaterFakten: boolean;
  /** S-4: Zwillinge oder mehr. Dann Hinweis, dass einiges abweicht. Standard: nein. */
  mehrlinge: boolean;
  /** A-6: gesetzt nach "Baby ist da". Name freiwillig, nur für die Urkunde (D-1). */
  geburt: Geburt | null;
  /** "Noch schwanger" gewählt: vor diesem Tag nicht wieder nachfragen. */
  nachfrageAb: Kalenderdatum | null;
};

type Gespeichert = {
  version: 1;
  land: string;
  rolle: string;
  termin: string;
  einwilligungAm: string;
  einwilligungErneutAm?: string;
  beendetAm?: string | null;
  vaterFakten?: boolean;
  mehrlinge?: boolean;
  geburt?: { am: string; name: string | null } | null;
  nachfrageAb?: string | null;
};

export interface Speicher {
  lesen(schluessel: string): Promise<string | null>;
  schreiben(schluessel: string, wert: string): Promise<void>;
  loeschen(schluessel: string): Promise<void>;
}

export const PROFIL_SCHLUESSEL = "app.profil";
export const FORTSCHRITT_SCHLUESSEL = "app.fortschritt";
export const ERINNERUNG_SCHLUESSEL = "app.erinnerung";

export function serialisiere(p: Profil): string {
  const g: Gespeichert = {
    version: 1,
    land: p.land,
    rolle: p.rolle,
    termin: alsIso(p.termin),
    einwilligungAm: p.einwilligungAm,
    ...(p.einwilligungErneutAm ? { einwilligungErneutAm: p.einwilligungErneutAm } : {}),
    beendetAm: p.beendetAm,
    vaterFakten: p.vaterFakten,
    mehrlinge: p.mehrlinge,
    geburt: p.geburt ? { am: alsIso(p.geburt.am), name: p.geburt.name } : null,
    nachfrageAb: p.nachfrageAb ? alsIso(p.nachfrageAb) : null,
  };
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
    const beendetAm = typeof g.beendetAm === "string" ? g.beendetAm : null;
    return {
      land: g.land as Land,
      rolle: g.rolle,
      termin,
      einwilligungAm: g.einwilligungAm,
      ...(typeof g.einwilligungErneutAm === "string" ? { einwilligungErneutAm: g.einwilligungErneutAm } : {}),
      beendetAm,
      vaterFakten: g.vaterFakten === true,
      mehrlinge: g.mehrlinge === true,
      geburt: geburtLesen(g.geburt),
      nachfrageAb:
        typeof g.nachfrageAb === "string" ? ausIso(g.nachfrageAb) : null,
    };
  } catch {
    return null;
  }
}

function geburtLesen(g: unknown): Geburt | null {
  if (!g || typeof g !== "object") return null;
  const { am, name } = g as { am?: unknown; name?: unknown };
  const datum = typeof am === "string" ? ausIso(am) : null;
  if (!datum) return null;
  return {
    am: datum,
    name: typeof name === "string" ? nameBereinigen(name) : null,
  };
}

export async function profilLaden(s: Speicher): Promise<Profil | null> {
  return deserialisiere(await s.lesen(PROFIL_SCHLUESSEL));
}

export async function profilSpeichern(s: Speicher, p: Profil): Promise<void> {
  await s.schreiben(PROFIL_SCHLUESSEL, serialisiere(p));
}

export async function allesLoeschen(
  profilSpeicher: Speicher,
  fortschrittSpeicher: Speicher,
  /** F22.1: beim Neubeginn mit behaltenen Einträgen bleibt das Archiv "Frühere Einträge". */
  { archivBehalten = false }: { archivBehalten?: boolean } = {},
): Promise<void> {
  await fortschrittSpeicher.loeschen(FORTSCHRITT_SCHLUESSEL);
  await profilSpeicher.loeschen(ERINNERUNG_SCHLUESSEL);
  await profilSpeicher.loeschen(PROFIL_SCHLUESSEL);
  // F-13: Briefe ans Baby gehören zu den Daten der Person und gehen mit (vorher Hinweis in der App).
  await alleBriefeLoeschen(profilSpeicher);
  // F-16: Fragen für den Arzttermin gehören zu den Daten dieser Schwangerschaft.
  await alleFragenLoeschen(profilSpeicher);
  // Haken der Kliniktasche gehören zu dieser Schwangerschaft.
  await profilSpeicher.loeschen(TASCHE_SCHLUESSEL);
  await profilSpeicher.loeschen(WUENSCHE_SCHLUESSEL);
  if (!archivBehalten) await ganzesArchivLoeschen(profilSpeicher);
}

import { Rolle } from "../daten/profil";
import { Kalenderdatum, plusTage, tagesnummer } from "./datum";
import { MAX_TAGE, TRAGZEIT_TAGE, standAm } from "./schwangerschaft";

/**
 * A-6 Geburt. Zurückhaltende Fassung, offene Punkte in claude/dev-fragen.md F18.
 */

/** Nachfrage ab 7 Tagen nach dem Termin (SSW 41+0), "einige Tage" in A-6 (F18.1). */
export const NACHFRAGE_AB_TAGEN = 7;
/** Wer "Noch schwanger" wählt, wird 3 Tage später wieder gefragt (F18.1). */
export const WIEDER_FRAGEN_NACH_TAGEN = 3;
/** Lektion mit den Warnzeichen im Wochenbett, je Rolle. Nach der Geburt direkt verlinkt (T-27). */
export const WOCHENBETT_WARNZEICHEN: Record<Rolle, string> = {
  schwanger: "ssw-39-2-warnzeichen-im-wochenbett",
  partner: "ssw-39-p1-warnzeichen-nach-der-geburt",
};

/** Frühgeburt: vor 37+0 (S-2, F18.4). */
export const FRUEHGEBURT_VOR_WOCHE = 37;
export const NAME_MAX = 40;
/** "Das Baby ist da" auf der Wochenseite erst ab 22+0 (QA Q-45), in den Einstellungen immer. */
export const AB_WOCHE_GEBURT_EINTRAG = 22;

export type Geburt = { am: Kalenderdatum; name: string | null };

/**
 * - normal: Wochenseite wie bisher
 * - nachfrage: Wochenseite, oben eine neutrale Frage (kein Glückwunsch)
 * - ohneInhalte: ab 42+0 ohne Meldung keine Wocheninhalte mehr, nur die Frage (F18.2)
 * - geboren: ruhige Seite nach der Geburt (F18.3)
 */
export type Phase = "normal" | "nachfrage" | "ohneInhalte" | "geboren";

export function phase(termin: Kalenderdatum, heute: Kalenderdatum, geburt: Geburt | null, nachfrageAb: Kalenderdatum | null): Phase {
  if (geburt) return "geboren";
  const tageNachTermin = tagesnummer(heute) - tagesnummer(termin);
  if (tageNachTermin >= MAX_TAGE - TRAGZEIT_TAGE) return "ohneInhalte";
  if (tageNachTermin < NACHFRAGE_AB_TAGEN) return "normal";
  if (nachfrageAb && tagesnummer(heute) < tagesnummer(nachfrageAb)) return "normal";
  return "nachfrage";
}

/** "Noch schwanger": wann wieder gefragt wird. */
export function spaeterFragen(heute: Kalenderdatum): Kalenderdatum {
  return plusTage(heute, WIEDER_FRAGEN_NACH_TAGEN);
}

export function istFruehgeburt(termin: Kalenderdatum, am: Kalenderdatum): boolean {
  return standAm(termin, am).woche < FRUEHGEBURT_VOR_WOCHE;
}

export type Pruefung = { ok: true } | { ok: false; grund: string; vorWoche22?: true };

/** Geburtsdatum: nicht in der Zukunft und nicht vor Beginn der Schwangerschaft. */
export function pruefeGeburtsdatum(termin: Kalenderdatum, am: Kalenderdatum, heute: Kalenderdatum): Pruefung {
  if (tagesnummer(am) > tagesnummer(heute)) return { ok: false, grund: "Dieses Datum liegt in der Zukunft. Magst du es noch einmal prüfen?" };
  if (tagesnummer(am) < tagesnummer(termin) - TRAGZEIT_TAGE) return { ok: false, grund: "Dieses Datum liegt vor Beginn der Schwangerschaft. Magst du es noch einmal prüfen?" };
  // QA Q-47: vor 22+0 ist das keine Geburt im Sinne dieses Eintrags; sanft auf S-1 verweisen.
  if (standAm(termin, am).woche < AB_WOCHE_GEBURT_EINTRAG)
    return {
      ok: false,
      vorWoche22: true,
      grund: "Dieses Datum liegt vor der 22. Schwangerschaftswoche. Wenn deine Schwangerschaft so früh geendet hat, ist der Eintrag „Schwangerschaft hat geendet“ für dich da.",
    };
  return { ok: true };
}

/** Babyname nur für die Urkunde (D-1): freiwillig, gekürzt, leer = keiner. */
export function nameBereinigen(text: string): string | null {
  const n = text.replace(/\s+/g, " ").trim().slice(0, NAME_MAX);
  return n.length ? n : null;
}

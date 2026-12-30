import { briefSchluessel } from "../logik/brief";
import { frageSchluessel, MAX_FRAGEN } from "../logik/arztfragen";
import { WUENSCHE_SCHLUESSEL } from "../logik/geburtswuensche";
import { TASCHE_SCHLUESSEL } from "../logik/kliniktasche";
import { SicherungsInhalt } from "../logik/sicherung";
import { allesLoeschen, deserialisiere, ERINNERUNG_SCHLUESSEL, FORTSCHRITT_SCHLUESSEL, PROFIL_SCHLUESSEL, serialisiere, Speicher } from "./profil";

const WOCHEN = Array.from({ length: 46 }, (_, i) => i);
const ARCHIVE = Array.from({ length: 20 }, (_, i) => i + 1);

/** Alle Schlüssel, die in eine Sicherung gehören. Der Lernfortschritt läuft über den geteilten Speicher. */
export function sicherungsSchluessel(): string[] {
  return [
    PROFIL_SCHLUESSEL,
    ERINNERUNG_SCHLUESSEL,
    TASCHE_SCHLUESSEL,
    WUENSCHE_SCHLUESSEL,
    ...Array.from({ length: MAX_FRAGEN }, (_, i) => frageSchluessel(i)),
    ...WOCHEN.map(briefSchluessel),
    "app.briefarchiv.anzahl",
    ...ARCHIVE.flatMap((nr) => [`app.briefarchiv.${nr}.info`, ...WOCHEN.map((w) => `app.briefarchiv.${nr}.${w}`)]),
  ];
}

export async function sicherungSammeln(profil: Speicher, fortschritt: Speicher, jetzt: Date): Promise<SicherungsInhalt> {
  const eintraege: Record<string, string> = {};
  const schluessel = sicherungsSchluessel();
  const werte = await Promise.all(schluessel.map((k) => profil.lesen(k)));
  schluessel.forEach((k, i) => {
    const w = werte[i];
    if (w != null) eintraege[k] = w;
  });
  const f = await fortschritt.lesen(FORTSCHRITT_SCHLUESSEL);
  if (f != null) eintraege[FORTSCHRITT_SCHLUESSEL] = f;
  return { erstelltAm: jetzt.toISOString(), eintraege };
}

/**
 * Ersetzt alle Daten dieses Geräts durch die Sicherung. Nur bekannte Schlüssel; ohne Profil kein Einspielen.
 * Erst nach dem Prüfen wird gelöscht. Scheitert das Schreiben, kommen die alten Daten zurück (Testkunden T-67).
 * Die App lädt danach neu (Erinnerungen plant sie dabei selbst wieder ein).
 */
export async function sicherungEinspielen(
  profil: Speicher,
  fortschritt: Speicher,
  inhalt: SicherungsInhalt,
  /** QA Q-77: auf diesem Gerät eben bestätigte Einwilligung (aktueller Text). */
  einwilligungErneutAm?: string,
): Promise<void> {
  const eintraege = erlaubteEintraege(inhalt);
  if (!eintraege.some(([k]) => k === PROFIL_SCHLUESSEL)) throw new Error("Sicherung ohne Profil");
  const vorher = await sicherungSammeln(profil, fortschritt, new Date());
  try {
    await allesSchreiben(profil, fortschritt, eintraege);
    const p = einwilligungErneutAm ? deserialisiere(await profil.lesen(PROFIL_SCHLUESSEL)) : null;
    if (p) await profil.schreiben(PROFIL_SCHLUESSEL, serialisiere({ ...p, einwilligungErneutAm }));
  } catch (fehler) {
    await allesSchreiben(profil, fortschritt, Object.entries(vorher.eintraege)).catch(() => {});
    throw fehler;
  }
}

function erlaubteEintraege(inhalt: SicherungsInhalt): [string, string][] {
  const erlaubt = new Set(sicherungsSchluessel());
  return Object.entries(inhalt.eintraege).filter(([k, w]) => (erlaubt.has(k) && w.length <= 4000) || (k === FORTSCHRITT_SCHLUESSEL && w.length <= 200_000));
}

async function allesSchreiben(profil: Speicher, fortschritt: Speicher, eintraege: [string, string][]): Promise<void> {
  await allesLoeschen(profil, fortschritt);
  for (const [k, w] of eintraege) {
    if (k === FORTSCHRITT_SCHLUESSEL) await fortschritt.schreiben(k, w);
    else await profil.schreiben(k, w);
  }
}

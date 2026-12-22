import { Rolle } from "../daten/profil";
import { Wocheninhalt } from "../inhalte/typen";

function zahl(n: number): string {
  return String(n).replace(".", ",");
}

/** Ab dieser Woche wird vom Kopf bis zum Fuss gemessen, vorher vom Scheitel bis zum Po. Darum springt die Länge. */
const GANZE_LAENGE_AB_WOCHE = 20;

/** "ca. 7,4 cm (Scheitel bis Po) · ca. 23 g" – fehlende Werte werden weggelassen, grosse Längen gerundet. */
export function masseText(w: Pick<Wocheninhalt, "woche" | "laengeCm" | "gewichtG">): string | null {
  const teile: string[] = [];
  if (w.laengeCm != null) {
    teile.push(w.woche >= GANZE_LAENGE_AB_WOCHE ? `ca. ${Math.round(w.laengeCm)} cm (Kopf bis Fuss)` : `ca. ${zahl(w.laengeCm)} cm (Scheitel bis Po)`);
  }
  if (w.gewichtG != null) teile.push(w.gewichtG >= 1000 ? `ca. ${zahl(Math.round(w.gewichtG / 100) / 10)} kg` : `ca. ${w.gewichtG} g`);
  return teile.length ? teile.join(" · ") : null;
}

/** SSW 13+4 in Worten: vollendete Wochen und Tage, dazu die laufende Woche, wie sie im Alltag oft genannt wird. */
export function wochenErklaerung(woche: number, tag: number): string {
  const wochen = woche === 1 ? "1 Woche" : `${woche} Wochen`;
  const tage = tag === 1 ? "1 Tag" : `${tag} Tage`;
  return `SSW heisst Schwangerschaftswoche. ${woche}+${tag} bedeutet: ${tag === 0 ? wochen : `${wochen} und ${tage}`} sind vorbei, jetzt läuft die ${woche + 1}. Woche.`;
}

/** "Das nächste Paket öffnet sich morgen, mit SSW 14." Ohne Zählzwang, nur zur Orientierung. */
export function naechstesPaketText(woche: number, tag: number): string {
  const tage = 7 - tag;
  return `Das nächste Paket öffnet sich ${tage === 1 ? "morgen" : `in ${tage} Tagen`}, mit SSW ${woche + 1}.`;
}

/** Wochentext in passender Ansprache (T-4). Ohne Partnerfassung gilt der gemeinsame Text. */
export function wochentext(w: Pick<Wocheninhalt, "ueberblick"> & { ueberblickPartner?: string }, rolle: Rolle): string {
  return (rolle === "partner" && w.ueberblickPartner) || w.ueberblick;
}

export function terminText(tageBisTermin: number): string {
  if (tageBisTermin > 1) return `Noch ${tageBisTermin} Tage bis zum Termin`;
  if (tageBisTermin === 1) return "Morgen ist der Geburtstermin";
  if (tageBisTermin === 0) return "Heute ist der Geburtstermin";
  const tage = -tageBisTermin;
  return tage === 1 ? "Der Geburtstermin war gestern" : `Der Geburtstermin war vor ${tage} Tagen`;
}

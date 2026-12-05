import { Wocheninhalt } from "../inhalte/typen";

function zahl(n: number): string {
  return String(n).replace(".", ",");
}

/** "ca. 7,4 cm · ca. 23 g" – fehlende Werte werden weggelassen. */
export function masseText(w: Pick<Wocheninhalt, "laengeCm" | "gewichtG">): string | null {
  const teile: string[] = [];
  if (w.laengeCm != null) teile.push(`ca. ${zahl(w.laengeCm)} cm`);
  if (w.gewichtG != null) teile.push(w.gewichtG >= 1000 ? `ca. ${zahl(Math.round(w.gewichtG / 100) / 10)} kg` : `ca. ${w.gewichtG} g`);
  return teile.length ? teile.join(" · ") : null;
}

export function terminText(tageBisTermin: number): string {
  if (tageBisTermin > 1) return `Noch ${tageBisTermin} Tage bis zum Geburtstermin`;
  if (tageBisTermin === 1) return "Morgen ist der Geburtstermin";
  if (tageBisTermin === 0) return "Heute ist der Geburtstermin";
  const tage = -tageBisTermin;
  return tage === 1 ? "Der Geburtstermin war gestern" : `Der Geburtstermin war vor ${tage} Tagen`;
}

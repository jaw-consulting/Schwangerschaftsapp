import { Kalenderdatum } from "./datum";
import { standAm } from "./schwangerschaft";

/**
 * F-13 "Brief ans Baby": Antworten auf die freiwillige Wochenfrage. Nur auf dem Gerät (D-1), nie geteilt
 * (vorläufiger CPO-Entscheid F20.3). Jede Woche liegt unter einem eigenen Schlüssel, damit ein Eintrag klein bleibt.
 */

/** Höchstlänge einer Antwort. Hält jeden gespeicherten Eintrag unter der Grenze des sicheren Speichers (2 KB). */
export const BRIEF_MAX = 600;

export type BriefEintrag = {
  woche: number;
  /** Die Frage, wie sie beim Schreiben dastand. Ändert sich der Text später, bleibt der Brief verständlich. */
  frage: string;
  text: string;
  /** ISO-Zeitpunkt der letzten Änderung. */
  am: string;
};

export const briefSchluessel = (woche: number) => `app.brief.${woche}`;

export function serialisiereBrief(e: BriefEintrag): string {
  return JSON.stringify({ version: 1, woche: e.woche, frage: e.frage, text: e.text, am: e.am });
}

export function deserialisiereBrief(roh: string | null): BriefEintrag | null {
  if (!roh) return null;
  try {
    const g = JSON.parse(roh);
    if (g?.version !== 1 || typeof g.woche !== "number" || typeof g.frage !== "string" || typeof g.text !== "string" || typeof g.am !== "string") return null;
    return { woche: g.woche, frage: g.frage, text: g.text, am: g.am };
  } catch {
    return null;
  }
}

/** Text bereinigen: höchstens BRIEF_MAX Zeichen, ohne Leerraum am Anfang und Ende. */
export function briefBereinigen(text: string): string {
  return text.trim().slice(0, BRIEF_MAX);
}

/**
 * Wochen, für die die Briefliste eine Frage zeigt: von der Einstiegswoche bis heute (SSW 4 bis 42), neueste zuerst.
 * Ältere Einträge (z. B. nach einer Terminänderung) bleiben immer sichtbar.
 */
export function briefWochen(einstieg: number, aktuell: number, geschrieben: number[], erste: number, letzte: number): number[] {
  const von = Math.max(erste, Math.min(einstieg, aktuell));
  const bis = Math.min(letzte, Math.max(erste, aktuell));
  const wochen = new Set<number>(geschrieben);
  for (let w = von; w <= bis; w++) wochen.add(w);
  return [...wochen].sort((a, b) => b - a);
}

export const escape = (t: string) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

/** A4-Seite(n) mit allen Briefen, älteste zuerst. Für "Als PDF sichern". */
export function briefHtml(eintraege: BriefEintrag[], titel: string, datum: (iso: string) => string): string {
  const reihe = [...eintraege].sort((a, b) => a.woche - b.woche);
  const teile = reihe
    .map(
      (e) => `<section><h2>SSW ${e.woche}</h2><p class="frage">${escape(e.frage)}</p><p class="text">${escape(e.text).replace(/\n/g, "<br>")}</p><p class="am">${escape(datum(e.am))}</p></section>`,
    )
    .join("");
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>${escape(titel)}</title><style>
@page{size:A4;margin:22mm}body{font-family:Georgia,serif;color:#2b2023;line-height:1.5}
h1{font-size:26px;margin:0 0 24px}h2{font-size:15px;margin:0 0 4px;color:#7a4b5a}
section{page-break-inside:avoid;margin-bottom:22px}.frage{font-style:italic;margin:0 0 6px}.text{margin:0 0 4px;white-space:normal}.am{font-size:11px;color:#8a7b80;margin:0}
</style></head><body><h1>${escape(titel)}</h1>${teile}</body></html>`;
}

/** Für den Datenexport (D-5): lesbarer Text. */
export function briefExportZeilen(eintraege: BriefEintrag[], datum: (iso: string) => string): string[] {
  if (!eintraege.length) return [];
  const reihe = [...eintraege].sort((a, b) => a.woche - b.woche);
  return ["", "Brief ans Baby", ...reihe.flatMap((e) => [`- SSW ${e.woche}: ${e.frage}`, `  ${e.text.replace(/\n/g, "\n  ")}`, `  (${datum(e.am)})`])];
}

/**
 * Bis zu welcher Woche Fragen offen sind: heute, nach der Geburt die Geburtswoche (Testkunden T-34).
 * Künftige Wochen bleiben zu (QA Q-71, T-39).
 */
export function briefBisWoche(p: { termin: Kalenderdatum; geburt: { am: Kalenderdatum } | null }, aktuell: number): number {
  return p.geburt ? Math.min(aktuell, standAm(p.termin, p.geburt.am).woche) : aktuell;
}

/** T-58: Hinweis beim PDF nach einem Verlust, ohne Druck und ohne Hinweis auf das Baby. */
export const NEUTRAL_SICHERN = "Deine Einträge liegen nur auf diesem Gerät. Als PDF oder mit einer Sicherung kannst du sie zusätzlich aufbewahren.";

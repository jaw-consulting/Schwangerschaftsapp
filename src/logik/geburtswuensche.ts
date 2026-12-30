import { Geburtswunschbogen } from "../inhalte/typen";
import { escape } from "./brief";

/** Wunsch Testkundschaft: Meine Geburtswünsche. Nur auf dem Gerät, ein Eintrag unter 2 KB. */
export const WUENSCHE_SCHLUESSEL = "app.geburtswuensche";
export const WUNSCH_TEXT_MAX = 200;
/** Ab dieser Woche steht die Zeile auf der Wochenseite (Geburtsvorbereitung). */
export const WUENSCHE_AB_WOCHE = 28;

export type Geburtswuensche = { wahl: Record<string, string[]>; text: Record<string, string>; am: string | null };
export const KEINE_WUENSCHE: Geburtswuensche = { wahl: {}, text: {}, am: null };

const ID = /^[a-z0-9-]{1,30}$/;

export function wunschTextBereinigen(t: string): string {
  return t.replace(/\s+/g, " ").trim().slice(0, WUNSCH_TEXT_MAX);
}

export function serialisiereWuensche(w: Geburtswuensche): string {
  const wahl = Object.fromEntries(Object.entries(w.wahl).filter(([, v]) => v.length));
  const text = Object.fromEntries(Object.entries(w.text).filter(([, v]) => v));
  return JSON.stringify({ version: 1, wahl, text, am: w.am });
}

export function deserialisiereWuensche(roh: string | null): Geburtswuensche {
  if (!roh) return KEINE_WUENSCHE;
  try {
    const d = JSON.parse(roh) as { version?: unknown; wahl?: unknown; text?: unknown; am?: unknown };
    if (d.version !== 1 || typeof d.wahl !== "object" || typeof d.text !== "object" || !d.wahl || !d.text) return KEINE_WUENSCHE;
    const wahl: Record<string, string[]> = {};
    for (const [k, v] of Object.entries(d.wahl as Record<string, unknown>)) {
      if (ID.test(k) && Array.isArray(v)) wahl[k] = v.filter((x): x is string => typeof x === "string" && ID.test(x)).slice(0, 10);
    }
    const text: Record<string, string> = {};
    for (const [k, v] of Object.entries(d.text as Record<string, unknown>)) if (ID.test(k) && typeof v === "string" && v.trim()) text[k] = wunschTextBereinigen(v);
    return { wahl, text, am: typeof d.am === "string" ? d.am : null };
  } catch {
    return KEINE_WUENSCHE;
  }
}

/** `schliesstAus`: Antworten derselben Frage, die beim Wählen weggehen ("stillen" und "nicht stillen", T-73). */
export function wahlUmschalten(w: Geburtswuensche, frage: string, option: string, an: boolean, am: string, schliesstAus: string[] = []): Geburtswuensche {
  const alt = (w.wahl[frage] ?? []).filter((x) => x !== option && !(an && schliesstAus.includes(x)));
  return { ...w, wahl: { ...w.wahl, [frage]: an ? [...alt, option] : alt }, am };
}

export function textSetzen(w: Geburtswuensche, frage: string, text: string, am: string): Geburtswuensche {
  return { ...w, text: { ...w.text, [frage]: wunschTextBereinigen(text) }, am };
}

/** Beantwortete Fragen in der Reihenfolge des Bogens, mit den Texten der gewählten Antworten. Unbekannte ids fallen weg. */
export function wunschZeilen(b: Geburtswunschbogen, w: Geburtswuensche): { frage: string; antworten: string[] }[] {
  return b.fragen
    .map((f) => ({
      frage: f.frage,
      antworten: [...f.optionen.filter((o) => (w.wahl[f.id] ?? []).includes(o.id)).map((o) => o.text), ...(w.text[f.id] ? [w.text[f.id]] : [])],
    }))
    .filter((z) => z.antworten.length);
}

export function hatWuensche(b: Geburtswunschbogen, w: Geburtswuensche): boolean {
  return wunschZeilen(b, w).length > 0;
}

/** Eine Seite zum Mitgeben. Name nur, wenn man ihn selbst einträgt (nicht gespeichert). */
export function wuenscheHtml(b: Geburtswunschbogen, w: Geburtswuensche, datum: string): string {
  const teile = wunschZeilen(b, w)
    .map((z) => `<section><h2>${escape(z.frage)}</h2><ul>${z.antworten.map((a) => `<li>${escape(a)}</li>`).join("")}</ul></section>`)
    .join("");
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Meine Geburtswünsche</title><style>
@page{size:A4;margin:18mm}body{font-family:Georgia,serif;color:#2b2023;line-height:1.45;font-size:14px}
h1{font-size:24px;margin:0 0 4px}.datum{color:#8a7b80;font-size:12px;margin:0 0 18px}
h2{font-size:14px;margin:0 0 4px;color:#7a4b5a}section{page-break-inside:avoid;margin-bottom:12px}ul{margin:0;padding-left:20px}
.fuss{margin-top:20px;font-style:italic;color:#5a4a50}
</style></head><body><h1>Meine Geburtswünsche</h1><p class="datum">Stand ${escape(datum)}</p>${teile}<p class="fuss">${escape(b.fussnote)}</p></body></html>`;
}

export function wuenscheExportZeilen(b: Geburtswunschbogen, w: Geburtswuensche): string[] {
  const z = wunschZeilen(b, w);
  if (!z.length) return [];
  return ["", "Meine Geburtswünsche", ...z.flatMap((x) => [`- ${x.frage}`, ...x.antworten.map((a) => `  ${a}`)])];
}

/** Auf der Wochenseite: schwanger, ab SSW 28, vor der Geburt, nicht nach einem Verlust. */
export function wuenscheZeigen(woche: number, rolle: string, geboren: boolean, beendet: boolean): boolean {
  return rolle === "schwanger" && woche >= WUENSCHE_AB_WOCHE && !geboren && !beendet;
}

/** Lektionen, an deren Ende der Weg zu "Meine Geburtswünsche" steht (Testkunden T-74). */
export const WUENSCHE_LEKTIONEN = ["ssw-30-5-deine-wuensche-aufschreiben"];

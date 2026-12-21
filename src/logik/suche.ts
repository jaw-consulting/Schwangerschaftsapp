import { DarfIch, Land } from "../inhalte/typen";

/** Kleinbuchstaben, Umlaute ausgeschrieben, ohne Akzente: "Räucherlachs" findet auch "raeucherlachs". */
export function normalisieren(t: string): string {
  return t
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9 ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const FUELLWOERTER = new Set(["darf", "ich", "kann", "man", "in", "der", "die", "das", "schwangerschaft", "schwanger", "essen", "trinken", "mit", "ein", "eine"]);

/**
 * Sucht in Frage und Stichworten. Jedes sinnvolle Suchwort muss vorkommen.
 * Ohne Suchwort: alle Einträge alphabetisch. Länder-Einträge ersetzen gleichlautende "alle"-Einträge.
 */
export function suchen(eintraege: DarfIch[], text: string, land: Land): DarfIch[] {
  const passend = eintraege.filter((e) => e.land === "alle" || e.land === land);
  const proFrage = new Map<string, DarfIch>();
  for (const e of passend) {
    const k = normalisieren(e.frage);
    const vorher = proFrage.get(k);
    if (!vorher || (vorher.land === "alle" && e.land !== "alle")) proFrage.set(k, e);
  }
  const liste = [...proFrage.values()].sort((a, b) => a.frage.localeCompare(b.frage, "de"));
  const woerter = normalisieren(text)
    .split(" ")
    .filter((w) => w.length > 1 && !FUELLWOERTER.has(w));
  if (!woerter.length) return liste;
  return liste.filter((e) => {
    const woerterImEintrag = normalisieren([e.frage, ...e.stichworte].join(" ")).split(" ");
    return woerter.every((w) => wortformen(w).some((f) => woerterImEintrag.some((x) => x.startsWith(f))));
  });
}

/**
 * Suchwort plus einfache Einzahl-Formen ("eier" → "ei", "kaesesorten" bleibt), verglichen mit Wortanfängen (QA Q-14):
 * "Ei" trifft nicht mehr "Wein" oder "Weichkäse", "Eier" findet Einträge mit "Ei".
 */
export function wortformen(w: string): string[] {
  const formen = new Set([w]);
  for (const endung of ["en", "er", "n", "e", "s"]) {
    if (w.endsWith(endung) && w.length - endung.length >= 2) formen.add(w.slice(0, -endung.length));
  }
  return [...formen];
}

import { DarfIch, Land, WasHilft } from "../inhalte/typen";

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
 * Ohne Suchwort: alle Einträge alphabetisch nach der Kurzfrage. Länder-Einträge ersetzen gleichlautende "alle"-Einträge.
 */
/** Die sinnvollen Suchwörter einer Eingabe. */
function suchwoerter(text: string): string[] {
  return normalisieren(text)
    .split(" ")
    .filter((w) => w.length > 1 && !FUELLWOERTER.has(w));
}

function passtAuf(woerter: string[], t: string): boolean {
  const vorhanden = normalisieren(t).split(" ");
  return woerter.every((w) => wortformen(w).some((f) => vorhanden.some((x) => x.startsWith(f))));
}

/**
 * "Was hilft bei ...?" (F-14): sucht in Beschwerde und Stichworten, gleiche Regeln wie "Darf ich".
 * Ohne Suchwort: alle Karten nach Beschwerde. Länder-Karten ersetzen gleichlautende "alle"-Karten.
 */
export function wasHilftSuchen(karten: WasHilft[], text: string, land: Land): WasHilft[] {
  const proBeschwerde = new Map<string, WasHilft>();
  for (const k of karten.filter((x) => x.land === "alle" || x.land === land)) {
    const n = normalisieren(k.beschwerde);
    const vorher = proBeschwerde.get(n);
    if (!vorher || (vorher.land === "alle" && k.land !== "alle")) proBeschwerde.set(n, k);
  }
  const liste = [...proBeschwerde.values()].sort((a, b) => a.beschwerde.localeCompare(b.beschwerde, "de"));
  const woerter = suchwoerter(text).filter((w) => !HILFE_FUELLWOERTER.has(w));
  if (!woerter.length) return text.trim().length > 1 ? [] : liste;
  return liste.filter((k) => passtAuf(woerter, [k.beschwerde, ...k.stichworte].join(" ")));
}

const HILFE_FUELLWOERTER = new Set(["was", "hilft", "bei", "gegen", "habe", "hab", "tun"]);

export function suchen(eintraege: DarfIch[], text: string, land: Land): DarfIch[] {
  const passend = eintraege.filter((e) => e.land === "alle" || e.land === land);
  const proFrage = new Map<string, DarfIch>();
  for (const e of passend) {
    const k = normalisieren(e.frage);
    const vorher = proFrage.get(k);
    if (!vorher || (vorher.land === "alle" && e.land !== "alle")) proFrage.set(k, e);
  }
  const liste = [...proFrage.values()].sort((a, b) => kurzfrage(a.frage).localeCompare(kurzfrage(b.frage), "de"));
  const woerter = suchwoerter(text);
  if (!woerter.length) return liste;
  const treffer = liste.filter((e) => passtAuf(woerter, [e.frage, ...e.stichworte].join(" ")));
  // Was schon in der Frage steht, ist fast immer gemeint. Treffer nur über ein Stichwort kommen danach.
  return [...treffer.filter((e) => passtAuf(woerter, e.frage)), ...treffer.filter((e) => !passtAuf(woerter, e.frage))];
}

/** "Darf ich Sushi essen?" → "Sushi essen": Der Titel der Seite fragt schon "Darf ich …?". */
export function kurzfrage(frage: string): string {
  const kern = frage.replace(/^Darf ich\s+(.+?)\s*\?$/, "$1");
  return kern.charAt(0).toUpperCase() + kern.slice(1);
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

/**
 * Auswahl für den Einstieg in "Darf ich …?" (CPO-Entscheid 22.12.): Alltagsfragen mit gemischten Antworten,
 * weil die alphabetische Liste fast nur mit "Besser meiden" beginnt. Die ganze Liste steht immer darunter.
 */
export const HAEUFIG_GEFRAGT = [
  "Darf ich Kaffee trinken?",
  "Darf ich Hartkäse essen?",
  "Darf ich Sushi essen?",
  "Darf ich schwimmen gehen?",
  "Darf ich Salami essen?",
  "Darf ich fliegen?",
];

/** Erwartet das Ergebnis von suchen(), damit die Fassung des Landes gilt. */
export function haeufigGefragt(liste: DarfIch[]): DarfIch[] {
  return HAEUFIG_GEFRAGT.flatMap((f) => liste.find((e) => e.frage === f) ?? []);
}

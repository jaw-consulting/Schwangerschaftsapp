import { Frage, Lektion } from "../inhalte/typen";
import { normalisieren, passtWort, suchwoerter, wortformen } from "./suche";

/** Wunsch Testkundschaft (Sandra): Themen aus früheren Wochen wiederfinden. Gespeichert wird keine Suche (D-1). */
export type LektionsTreffer = { lektion: Lektion; ausschnitt: string };

/** Wörter, die in fast jeder Lektion stehen und eine Suche nur verwässern. */
const LEKTION_FUELLWOERTER = new Set([
  "baby",
  "babys",
  "dein",
  "deine",
  "deinem",
  "deinen",
  "deiner",
  "du",
  "dich",
  "dir",
  "wie",
  "was",
  "wann",
  "warum",
  "lektion",
  "woche",
  "ssw",
  "fuer",
  "bei",
  "von",
  "zu",
  "auf",
  "es",
  "sie",
  "er",
  "wir",
  "ihr",
]);

const AUSSCHNITT = 110;

function fragenTexte(f: Frage): string[] {
  return f.typ === "quiz" ? [f.frage, f.erklaerung] : [f.aussage, f.erklaerung];
}

type Felder = { kopf: string[]; karten: string[][]; fragen: string[][]; kartenText: string[]; fragenText: string[] };
const zwischenspeicher = new WeakMap<Lektion, Felder>();

function felder(l: Lektion): Felder {
  const da = zwischenspeicher.get(l);
  if (da) return da;
  const woerter = (t: string) => normalisieren(t).split(" ").filter(Boolean);
  const fragenText = l.fragen.flatMap(fragenTexte);
  const f: Felder = {
    kopf: woerter([l.titel, l.lernziel, l.thema].join(" ")),
    kartenText: l.karten.map((k) => k.text),
    karten: l.karten.map((k) => woerter(k.text)),
    fragenText,
    fragen: fragenText.map(woerter),
  };
  zwischenspeicher.set(l, f);
  return f;
}

const enthaelt = (vorhanden: string[], w: string) => vorhanden.some((x) => passtWort(w, x));

/** Kurzer Ausschnitt rund um das erste Suchwort, auf ganze Wörter gekürzt. */
export function ausschnitt(text: string, w: string): string {
  if (text.length <= AUSSCHNITT) return text;
  const woerter = text.split(" ");
  const i = Math.max(
    0,
    woerter.findIndex((x) => passtWort(w, normalisieren(x).split(" ")[0] ?? "")),
  );
  let von = Math.max(0, i - 4);
  // Steht das Wort am Ende, beginnt der Ausschnitt früher, damit er nicht nur aus wenigen Wörtern besteht.
  while (von > 0 && woerter.slice(von - 1).join(" ").length <= AUSSCHNITT) von--;
  let bis = woerter.length;
  while (bis > von + 1 && woerter.slice(von, bis).join(" ").length > AUSSCHNITT) bis--;
  return `${von > 0 ? "… " : ""}${woerter.slice(von, bis).join(" ")}${bis < woerter.length ? " …" : ""}`;
}

/** Ganzes Wort oder seine Einzahl: "Eisen" im Titel "Eisen auf dem Teller", nicht in "Eierspeisen". */
const genau = (vorhanden: string[], w: string) => vorhanden.some((x) => x === w || wortformen(x).includes(w) || wortformen(w).includes(x));

/**
 * Sucht in Titel, Lernziel, Thema, Karten und Fragen. Jedes Suchwort muss in der Lektion vorkommen.
 * Reihenfolge: ganze Wörter im Titel oder Lernziel zuerst, dann Wortteile dort, dann in den Karten, dann nur in den Fragen; darin die neueren Wochen zuerst.
 */
export function lektionenSuchen(lektionen: Lektion[], text: string): LektionsTreffer[] {
  const woerter = suchwoerter(text).filter((w) => !LEKTION_FUELLWOERTER.has(w) && w.length >= 2);
  if (!woerter.length) return [];
  const treffer: { lektion: Lektion; ausschnitt: string; rang: number }[] = [];
  for (const l of lektionen) {
    const f = felder(l);
    const alle = [f.kopf, ...f.karten, ...f.fragen].flat();
    if (!woerter.every((w) => enthaelt(alle, w))) continue;
    const imKopf = woerter.every((w) => enthaelt(f.kopf, w));
    const genauImTitel = woerter.every((w) => genau(f.kopf, w));
    const karte = f.karten.findIndex((k) => woerter.some((w) => enthaelt(k, w)));
    const frage = f.fragen.findIndex((k) => woerter.some((w) => enthaelt(k, w)));
    const rang = genauImTitel ? 0 : imKopf ? 1 : woerter.every((w) => enthaelt([f.kopf, ...f.karten].flat(), w)) ? 2 : 3;
    const quelle = imKopf ? l.lernziel : karte >= 0 ? f.kartenText[karte] : frage >= 0 ? f.fragenText[frage] : l.lernziel;
    const erstes = woerter.find((w) => enthaelt(normalisieren(quelle).split(" "), w)) ?? woerter[0];
    treffer.push({ lektion: l, ausschnitt: imKopf ? quelle : ausschnitt(quelle, erstes), rang });
  }
  return treffer
    .sort((a, b) => a.rang - b.rang || b.lektion.ssw - a.lektion.ssw || a.lektion.reihenfolge - b.lektion.reihenfolge)
    .map(({ lektion, ausschnitt: a }) => ({ lektion, ausschnitt: a }));
}

import { Frage, Lektion } from "../inhalte/typen";

export type Schritt = { art: "karte"; text: string } | { art: "frage"; frage: Frage } | { art: "ende" };

/** Ablauf einer Lektion (F-04): Erklärkarten, dann Fragen, dann Abschluss. */
export function schritte(l: Lektion): Schritt[] {
  return [...l.karten.map((k) => ({ art: "karte" as const, text: k.text })), ...l.fragen.map((f) => ({ art: "frage" as const, frage: f })), { art: "ende" }];
}

/** Antwort: Quiz = Nummer der Antwort (1–3), Wahr/Falsch und Wischen = true/false. */
export type Antwort = number | boolean;

export function istRichtig(f: Frage, a: Antwort): boolean {
  if (f.typ === "quiz") return a === f.richtig;
  if (f.typ === "wahrfalsch") return a === f.wahr;
  return a === f.okay;
}

export function richtigeAntwortText(f: Frage): string {
  if (f.typ === "quiz") return f.antworten[f.richtig - 1];
  if (f.typ === "wahrfalsch") return f.wahr ? "Wahr" : "Falsch";
  return f.okay ? "Okay" : "Besser meiden";
}

/** Freundliche Rückmeldung, nie beschämend (Redaktionsleitfaden 4). */
export function rueckmeldung(richtig: boolean): string {
  return richtig ? "Genau." : "Gute Frage, viele denken das.";
}

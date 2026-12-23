import { Frage, Lektion } from "../inhalte/typen";

export type Schritt = { art: "karte"; text: string } | { art: "frage"; frage: Frage } | { art: "ende" };

/** Ablauf einer Lektion (F-04): Erklärkarten, dann Fragen, dann Abschluss. */
export function schritte(l: Lektion): Schritt[] {
  return [...l.karten.map((k) => ({ art: "karte" as const, text: k.text })), ...l.fragen.map((f) => ({ art: "frage" as const, frage: f })), { art: "ende" }];
}

const WOERTER_PRO_MINUTE = 180;
const SEKUNDEN_PRO_FRAGE = 8;

/** Ungefähre Dauer in ganzen Minuten, aus der Textlänge berechnet. */
export function dauerMinuten(l: Lektion): number {
  const texte = [
    ...l.karten.map((k) => k.text),
    ...l.fragen.flatMap((f) => [f.typ === "quiz" ? `${f.frage} ${f.antworten.join(" ")}` : f.aussage, f.erklaerung]),
  ];
  const woerter = texte.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(woerter / WOERTER_PRO_MINUTE + (l.fragen.length * SEKUNDEN_PRO_FRAGE) / 60));
}

/** Zum Beispiel "etwa 2 Minuten". */
export function dauerText(l: Lektion): string {
  const n = dauerMinuten(l);
  return n === 1 ? "etwa 1 Minute" : `etwa ${n} Minuten`;
}

/** Dauer eines ganzen Pakets, zum Beispiel "5 Lektionen, zusammen etwa 6 Minuten". */
export function paketDauerText(lektionen: Lektion[]): string {
  if (lektionen.length === 1) return `1 Lektion, ${dauerText(lektionen[0])}`;
  return `${lektionen.length} Lektionen, zusammen etwa ${lektionen.reduce((n, l) => n + dauerMinuten(l), 0)} Minuten`;
}

/**
 * Kurzer Vorgeschmack auf ein Paket: ein Titel und wie viele dazukommen. Warnzeichen sind kein Vorgeschmack.
 * Praktische Themen gehen vor, "Körper & Baby" steht fast immer zuerst und sagt wenig (Testkunden T-44).
 */
export function paketVorschau(lektionen: Lektion[]): string {
  const moeglich = lektionen.filter((x) => !x.warnzeichen);
  const l = moeglich.find((x) => x.thema !== "Körper & Baby") ?? moeglich[0];
  if (!l) return "";
  const weitere = lektionen.length - 1;
  return `„${l.titel}“${weitere > 1 ? ` und ${weitere} weitere` : weitere === 1 ? " und eine weitere" : ""}`;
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

/** Auflösung nach einer falschen Antwort, als ganzer Satz. */
export function aufloesung(f: Frage): string {
  if (f.typ === "wahrfalsch") return f.wahr ? "Die Aussage stimmt." : "Die Aussage stimmt nicht.";
  return `Richtig ist: ${richtigeAntwortText(f)}.`;
}

/** Freundliche Rückmeldung, nie beschämend (Redaktionsleitfaden 4). */
export function rueckmeldung(richtig: boolean): string {
  return richtig ? "Genau." : "Das denken viele.";
}

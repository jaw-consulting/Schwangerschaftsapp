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

const FUELLWOERTER = new Set(["darf", "ich", "kann", "man", "in", "der", "die", "das", "den", "dem", "mir", "mich", "ist", "tut", "weh", "sehr", "so", "habe", "hab", "hat", "und", "oder", "schwangerschaft", "schwanger", "essen", "trinken", "mit", "ein", "eine"]);

/**
 * Sucht in Frage und Stichworten. Jedes sinnvolle Suchwort muss vorkommen.
 * Ohne Suchwort: alle Einträge alphabetisch nach der Kurzfrage. Länder-Einträge ersetzen gleichlautende "alle"-Einträge.
 */
/**
 * Die sinnvollen Suchwörter einer Eingabe. Einzelne Buchstaben bleiben, wenn sie zu einem Wort gehören
 * ("Vitamin D"), damit "Vitamin D" nicht als "Vitamin" sucht (Testkunden T-2).
 */
export function suchwoerter(text: string): string[] {
  const alle = normalisieren(text).split(" ").filter(Boolean);
  const ohneFuell = alle.filter((w) => !FUELLWOERTER.has(w));
  return ohneFuell.length === 1 && ohneFuell[0].length === 1 ? [] : ohneFuell;
}

/** Ein Suchwort passt auf ein Wort im Eintrag: gleich, Wortanfang, einfache Mehrzahl oder Ende eines zusammengesetzten Worts. */
export function passtWort(w: string, x: string): boolean {
  // Einzelne Buchstaben nur als ganzes Wort: "Vitamin D" trifft nicht "Vitamin A" über "der".
  if (w.length === 1) return x === w;
  if (x.startsWith(w)) return true;
  // Gekürzte Formen bis drei Buchstaben nur als ganzes Wort: "eis" wird nicht zu "ei…" in "eine" (T-2).
  const gekuerzt = wortformen(w).filter((f) => f !== w);
  // Gekürzte Formen ("Eier" → "ei") nur als ganzes Wort oder dessen Mehrzahl, nie als Wortanfang: "Reste" trifft nicht "Restalkohol".
  if (gekuerzt.some((f) => x === f || wortformen(x).includes(f))) return true;
  // "Schinken" findet "Kochschinken", "Lachs" findet "Räucherlachs" (T-1). Erst ab 5 Buchstaben, sonst trifft "eis" "Reis".
  return w.length >= 5 && x.length >= w.length + 3 && x.endsWith(w);
}

/** Wort steht als ganzes Wort (oder in Einzahl) da, nicht nur als Anfang eines längeren Worts. */
function genauWort(w: string, x: string): boolean {
  // Rückwärts ohne "en": "Ei" ist sicher in "Eier", "Reis" aber nicht in "Reisen".
  const rueckwaerts = wortformen(x).filter((f) => !(x.endsWith("en") && f === x.slice(0, -2)));
  return wortformen(w).includes(x) || rueckwaerts.includes(w) || (w.length >= 5 && x.length >= w.length + 3 && x.endsWith(w));
}

/**
 * Sicherer Treffer: Jedes Suchwort steht als ganzes Wort in Frage oder Stichwort. Nur solche Treffer klappt die
 * Suche von selbst auf; "reis" findet zwar "Reisen", die Antwort bleibt aber zu (Testkunden T-2).
 */
export function sichererTreffer(e: DarfIch, text: string): boolean {
  const woerter = suchwoerter(text);
  const vorhanden = wortliste([e.frage, ...e.stichworte].join(" "));
  return woerter.length > 0 && woerter.every((w) => vorhanden.some((x) => genauWort(w, x)));
}

/** Wörter eines Eintrags ohne Füllwörter: "Eine Zecke entfernen" passt nicht auf "ei…", "Feta essen" nicht auf "eisen". */
function wortliste(t: string): string[] {
  return normalisieren(t)
    .split(" ")
    .filter((x) => x && !FUELLWOERTER.has(x));
}

function passtAuf(woerter: string[], t: string): boolean {
  const vorhanden = wortliste(t);
  return woerter.every((w) => vorhanden.some((x) => passtWort(w, x)));
}

/** Tippfehler-Abstand (Einfügen, Löschen, Ersetzen, Vertauschen zweier Nachbarn). */
export function abstand(a: string, b: string): number {
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const k = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + k);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

/** Ähnlich genug für "Meintest du …?": ein Fehler ab 4 Buchstaben, zwei ab 8, immer am ganzen Wort. */
function aehnlich(w: string, x: string): boolean {
  // Tippfehler am ersten Buchstaben sind selten; so wird "eisen" nicht zu "reisen" oder "weissen".
  if (w.length < 4 || w[0] !== x[0]) return false;
  const erlaubt = w.length >= 8 ? 2 : 1;
  return abstand(w, x) <= erlaubt;
}

function passtUngefaehr(woerter: string[], t: string): boolean {
  const vorhanden = wortliste(t);
  return woerter.every((w) => vorhanden.some((x) => passtWort(w, x) || aehnlich(w, x)));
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

const HILFE_FUELLWOERTER = new Set(["was", "hilft", "bei", "gegen", "habe", "hab", "tun", "nicht", "mehr", "gut", "kaum"]);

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
  if (!woerter.length) return normalisieren(text).split(" ").some((w) => w && !FUELLWOERTER.has(w)) ? [] : liste;
  const treffer = liste.filter((e) => passtAuf(woerter, [e.frage, ...e.stichworte].join(" ")));
  // Genaue Treffer zuerst, dann was in der Frage steht, dann Treffer nur über ein Stichwort.
  const rang = (e: DarfIch) => (sichererTreffer(e, text) ? 0 : 2) + (passtAuf(woerter, e.frage) ? 0 : 1);
  return treffer.map((e, i) => ({ e, i, r: rang(e) })).sort((a, b) => a.r - b.r || a.i - b.i).map((x) => x.e);
}

/**
 * Unsichere Treffer für "Meintest du …?" (Testkunden T-1, T-3): Tippfehler in Frage oder Stichwort, oder das Wort
 * steht nur in der Erklärung ("Grüntee" im Kaffee-Eintrag). Die App klappt sie nie von selbst auf.
 * Nur sinnvoll, wenn suchen() nichts findet.
 */
export function vorschlaege(eintraege: DarfIch[], text: string, land: Land): DarfIch[] {
  const woerter = suchwoerter(text);
  if (!woerter.length) return [];
  const liste = suchen(eintraege, "", land);
  const tippfehler = liste.filter((e) => passtUngefaehr(woerter, [e.frage, ...e.stichworte].join(" ")));
  const genauIn = (t: string) => {
    const vorhanden = normalisieren(t).split(" ");
    // In der Erklärung nur ganze Wörter, ohne Wortende-Regel: sonst trifft "Eisen" auch "Speisen".
    return woerter.every((w) => vorhanden.some((x) => wortformen(w).includes(x) || wortformen(x).includes(w)));
  };
  // Bei Warnzeichen keine Vorschläge: "Blutung" soll nicht zu einem Alltagseintrag führen, dort steht der Notfall-Hinweis.
  if (istWarnzeichenSuche(text)) return [];
  const inErklaerung = liste.filter((e) => !tippfehler.includes(e) && woerter.every((w) => w.length >= 4) && genauIn(e.erklaerung));
  return [...tippfehler, ...inErklaerung].slice(0, 5);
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
/** Testkunden T-53/T-54: Wörter, deren Stamm etwas anderes meint ("weinen" ist nicht "Wein", "fasten" nicht "Fast Food"). */
const NICHT_KUERZEN = new Set(["weinen", "fasten"]);

export function wortformen(w: string): string[] {
  const formen = new Set([w]);
  if (NICHT_KUERZEN.has(w)) return [w];
  // "en" und "s" erst ab 4 Buchstaben Stamm: sonst wird "eisen" zu "eis" und "reis" zu "rei…" (Testkunden T-2).
  const mindest: Record<string, number> = { en: 4, er: 2, n: 3, e: 3, s: 4 };
  for (const endung of ["en", "er", "n", "e", "s"]) {
    if (w.endsWith(endung) && w.length - endung.length >= mindest[endung]) formen.add(w.slice(0, -endung.length));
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

/**
 * Suchen zu Warnzeichen (S-5, Redaktionsleitfaden 5, Testkunden T-19, T-24, T-25). Wer so sucht, sieht zuoberst
 * den Notfall-Hinweis, nie "kein Eintrag". Keine Deutung, nur der Hinweis. Im Zweifel lieber ein Fehlalarm als
 * eine Lücke. Entwurf: Die Liste liest die Hebamme mit (dev-fragen F21).
 */
const WARN_WORTANFAENGE = ["blutung", "blutet", "bluten", "blutig", "schmierblut", "bauchschmerz", "bauchweh", "bauchkraempf", "oberbauch", "unterleib", "brustschmerz", "fruchtwasser", "fruchtblase", "blasensprung", "kindsbewegung", "sehstoerung", "flimmer", "wehen", "kontraktion", "ohnmacht", "ohnmaechtig", "bewusstlos", "atemnot", "krampfanfall", "hingefallen", "gestuerzt", "sturz", "unfall", "notfall", "notruf"];
/** Wortenden für Zusammensetzungen: "Zwischenblutung", "Autounfall", "Oberbauchschmerzen" (T-24). */
const WARN_WORTENDEN = ["blutung", "blutungen", "unfall", "bauchschmerz", "bauchschmerzen", "bauchkraempfe"];
/** "Blut" allein ist ein Warnzeichen, "Blutorange" oder "Blutzucker" nicht. */
const BLUT_ALLTAG = ["blutorange", "blutzucker", "blutabnahme", "blutdruck", "blutgruppe", "blutwert", "blutbild", "blutwurst", "blutspende", "blutarmut"];
/** Wortgruppen: alle Teile müssen vorkommen (als Wortanfang). */
const WARN_GRUPPEN = [
  ["stark", "schmerz"],
  ["stark", "kopfschmerz"],
  ["stark", "kopfweh"],
  ["stark", "kraempf"],
  ["schlimm", "schmerz"],
  ["schlimm", "kopfschmerz"],
  ["baby", "ruhig"],
  ["baby", "nicht"],
  ["bauch", "weh"],
  ["bauch", "stech"],
  ["stechen", "bauch"],
  ["bauch", "zieh"],
  ["ziehen", "unterbauch"],
  ["bauch", "krampf"],
  ["bauch", "gefallen"],
  ["bin", "gefallen"],
  ["gefallen", "treppe"],
  ["runtergefallen"],
  ["umgekippt"],
  ["schwall", "wasser"],
  ["schwallartig"],
  ["geschwollen", "gesicht"],
  ["bewegt", "nicht"],
  ["bewegt", "weniger"],
  ["bewegt", "kaum"],
  ["weniger", "bewegung"],
  ["keine", "bewegung"],
  ["spuer", "nicht"],
  ["spuer", "kein"],
  ["sterne", "sehen"],
  ["verschwommen"],
  ["doppelt", "sehen"],
  ["wasser", "laeuft"],
  ["wasser", "verlier"],
  ["wasser", "verloren"],
  ["bauch", "hart"],
  ["harter", "bauch"],
  ["keine", "luft"],
  // Testkunden T-47: getrennt geschrieben, umgangssprachlich, kurz.
  ["bauch", "schmerz"],
  ["fruchtwasser"],
  ["wasser", "kommt"],
  ["wasser", "geht", "ab"],
  ["wasser", "laeuft"],
  ["kein", "beweg"],
  ["nicht", "atmen"],
  ["schlecht", "luft"],
  ["sehe", "schlecht"],
  ["sehe", "verschwommen"],
  // Häufige englische Suchen (Expats in CH, DE, AT).
  ["water", "broke"],
  ["baby", "not", "moving"],
  ["not", "moving"],
  // QA Q-75
  ["frucht", "wasser"],
  ["moves", "less"],
  ["moving", "less"],
  ["head", "ache"],
  ["blurry"],
];
/** Ganze Wörter, keine Wortanfänge: "pain" ja, "painkiller" nein. */
// Englisch gibt es keine Einträge; dort ist der Hinweis sicherer als "kein Eintrag" (QA Q-75).
const WARN_GENAU = ["bleeding", "pain", "contractions", "emergency", "blood", "headache", "headaches", "migraine"];

/** Suchen, bei denen die Krisennummer des Landes zuoberst steht (T-28). Entwurf für die Fachprüfung (F21). */
const KRISE_WORTANFAENGE = ["selbstmord", "suizid", "umbringen", "ritzen", "lebensmued", "sterben"];
const KRISE_GRUPPEN = [
  ["nicht", "mehr", "leben"],
  ["will", "nicht", "mehr"],
  ["mir", "etwas", "antun"],
  ["mir", "was", "antun"],
  ["mich", "verletzen"],
  ["tot", "sein"],
  ["alles", "sinnlos"],
  ["leben", "sinnlos"],
];
/** Genau diese Sätze (ohne weiteres Wort): "ich kann nicht mehr" ja, "kann nicht mehr schlafen" nicht. */
const KRISE_GENAU = ["ich kann nicht mehr", "kann nicht mehr", "ich mag nicht mehr", "ich will sterben"];

/** Testkunden T-53: Gefühle bekommen einen ruhigen Hinweis mit Gesprächsangebot, kein Rot. Entwurf für die Hebamme (F21). */
const GEFUEHL_WORTANFAENGE = ["angst", "aengst", "panik", "traurig", "depress", "verzweif", "ueberfordert", "einsam", "hoffnungslos", "sorgen"];
/** Ganze Wörter: "weine" ja, "Weinessig" nein (T-55). */
const GEFUEHL_GENAU = ["weine", "weinen", "weinte", "heule", "heulen"];
const GEFUEHL_GRUPPEN = [
  ["mache", "mir", "sorgen"],
  ["fuehle", "mich", "schlecht"],
  ["geht", "mir", "schlecht"],
];

function trifftAuf(woerter: string[], anfaenge: string[], gruppen: string[][], enden: string[] = []): boolean {
  if (woerter.some((w) => anfaenge.some((a) => w.startsWith(a)) || enden.some((e) => w.length > e.length && w.endsWith(e)))) return true;
  return gruppen.some((g) => g.every((teil) => woerter.some((w) => w.startsWith(teil))));
}

/**
 * Testkunden T-47: Tippfehler in Warnwörtern ("bauchschmertzen", "fruchwasser", "onmacht", "weheh").
 * Gleicher erster Buchstabe, Wortanfang mit höchstens 1 Fehler (2 ab 10 Buchstaben), nur für Warnwörter ab 5 Buchstaben.
 */
function warnwortMitTippfehler(w: string): boolean {
  return WARN_WORTANFAENGE.some((a) => {
    if (a.length < 5 || w.length < a.length - 1 || w[0] !== a[0]) return false;
    const erlaubt = a.length >= 10 ? 2 : 1;
    // Wortanfang gleicher Länge vergleichen, dazu je eine Länge mehr und weniger (fehlender oder doppelter Buchstabe).
    return [a.length - 1, a.length, a.length + 1].some((n) => n <= w.length && abstand(w.slice(0, n), a) <= erlaubt);
  });
}

export type Warnung = "notfall" | "krise" | "gefuehl" | null;

export function warnung(text: string): Warnung {
  const woerter = normalisieren(text).split(" ").filter(Boolean);
  if (!woerter.length) return null;
  if (KRISE_GENAU.includes(woerter.join(" ")) || trifftAuf(woerter, KRISE_WORTANFAENGE, KRISE_GRUPPEN)) return "krise";
  const blut = woerter.some((w) => w.startsWith("blut") && !BLUT_ALLTAG.some((b) => w.startsWith(b)));
  if (blut || trifftAuf(woerter, WARN_WORTANFAENGE, WARN_GRUPPEN, WARN_WORTENDEN)) return "notfall";
  if (woerter.some((w) => WARN_GENAU.includes(w) || (!BLUT_ALLTAG.some((b) => w.startsWith(b)) && warnwortMitTippfehler(w)))) return "notfall";
  return woerter.some((w) => GEFUEHL_GENAU.includes(w)) || trifftAuf(woerter, GEFUEHL_WORTANFAENGE, GEFUEHL_GRUPPEN) ? "gefuehl" : null;
}

export function istWarnzeichenSuche(text: string): boolean {
  return warnung(text) !== null;
}

/**
 * Testrunde 10, T-59: nach dem fertigen Wochenpaket eine "Darf ich …?"-Frage, pro Tag fest, ohne Punkte und Serie.
 * Erwartet das Ergebnis von suchen() ohne Suchwort. Keine Medikamente und nichts, das nach Warnzeichen klingt.
 */
export function frageDesTages(liste: DarfIch[], tagesnummer: number): DarfIch | null {
  const auswahl = liste.filter((e) => e.kategorie !== "medikament" && !istWarnzeichenSuche(e.frage) && !istWarnzeichenSuche(e.stichworte.join(" ")));
  if (!auswahl.length) return null;
  return auswahl[((tagesnummer % auswahl.length) + auswahl.length) % auswahl.length];
}

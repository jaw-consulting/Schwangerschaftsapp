import gebuendelt from "./generiert/inhalte.json";
import { BriefFrage, DarfIch, Entwicklungsstufe, Frage, Hilfsangebot, Geburtswunschbogen, Inhaltsquelle, Kliniktasche, Landinfo, LAENDER, Land, Lektion, Person, Pruefstatus, WasHilft, Wochenfakten, Wocheninhalt, Zielgruppe } from "./typen";

export const ERSTE_WOCHE = 4;
export const LETZTE_WOCHE = 42;
export const THEMEN = [
  "Körper & Baby",
  "Ernährung",
  "Bewegung",
  "Vorsorge & Termine",
  "Geburtsvorbereitung",
  "Gefühle & Partnerschaft",
  "Recht & Geld",
] as const;

function pruefePruefstatus(e: Pruefstatus, wo: string, fehler: string[]) {
  if (e.status !== "entwurf" && e.status !== "geprueft") fehler.push(`${wo}: Status muss "entwurf" oder "geprueft" sein`);
  if (e.status === "geprueft" && (!e.geprueftVon || !e.geprueftAm)) fehler.push(`${wo}: Geprüfte Inhalte brauchen "geprueftVon" und "geprueftAm"`);
}

function pruefeFrage(f: Frage, wo: string, fehler: string[]) {
  if (!f.erklaerung) fehler.push(`${wo}: Erklärung fehlt`);
  if (f.typ === "quiz") {
    if (f.antworten?.length !== 3 || f.antworten.some((a) => !a)) fehler.push(`${wo}: Quiz braucht genau 3 Antworten`);
    if (![1, 2, 3].includes(f.richtig)) fehler.push(`${wo}: "richtig" muss 1, 2 oder 3 sein`);
  } else if (f.typ === "wahrfalsch") {
    if (!f.aussage || typeof f.wahr !== "boolean") fehler.push(`${wo}: Aussage oder wahr/falsch fehlt`);
  } else if (f.typ === "wischen") {
    if (!f.aussage || typeof f.okay !== "boolean") fehler.push(`${wo}: Aussage oder okay/meiden fehlt`);
  } else {
    fehler.push(`${wo}: unbekannter Fragetyp`);
  }
}

function pruefeLektion(l: Lektion, fehler: string[]) {
  const wo = `Lektion ${l.id}`;
  if (!Number.isInteger(l.ssw) || l.ssw < ERSTE_WOCHE || l.ssw > LETZTE_WOCHE) fehler.push(`${wo}: SSW ausserhalb ${ERSTE_WOCHE}–${LETZTE_WOCHE}`);
  if (!Number.isInteger(l.reihenfolge)) fehler.push(`${wo}: Reihenfolge fehlt`);
  if (!(THEMEN as readonly string[]).includes(l.thema)) fehler.push(`${wo}: unbekanntes Thema "${l.thema}"`);
  if (l.zielgruppe !== "schwanger" && l.zielgruppe !== "partner") fehler.push(`${wo}: Zielgruppe ungültig`);
  if (l.land !== "alle" && !LAENDER.includes(l.land)) fehler.push(`${wo}: Land ungültig`);
  if (!l.titel || !l.lernziel) fehler.push(`${wo}: Titel oder Lernziel fehlt`);
  if (!l.karten?.length || l.karten.length > 4 || l.karten.some((k) => !k.text)) fehler.push(`${wo}: 1 bis 4 Erklärkarten nötig`);
  // Warnzeichen-Lektionen haben nur Karten: nie "falsch" bei Warnzeichen (S-5, Leitfaden 5, F17.6).
  if (l.warnzeichen && l.fragen?.length) fehler.push(`${wo}: Warnzeichen-Lektionen dürfen keine Fragen haben, nur Erklärkarten`);
  if (!l.warnzeichen && !l.fragen?.length) fehler.push(`${wo}: mindestens eine Frage nötig`);
  (l.fragen ?? []).forEach((f, i) => pruefeFrage(f, `${wo}, Frage ${i + 1}`, fehler));
  if (typeof l.warnzeichen !== "boolean") fehler.push(`${wo}: Warnzeichen ja/nein fehlt`);
  if (l.status === "geprueft" && !l.quellen?.some((q) => q.url)) fehler.push(`${wo}: Geprüfte Lektionen brauchen eine Quelle mit Link`);
  pruefePruefstatus(l, wo, fehler);
}

const KURZANTWORTEN = ["ja", "nein", "vorsicht"];
const KATEGORIEN = ["essen", "bewegung", "alltag", "medikament"];
const woerter = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

function pruefeDarfIch(d: DarfIch, fehler: string[]) {
  const wo = `"Darf ich" ${d.id}`;
  if (!d.frage) fehler.push(`${wo}: Frage fehlt`);
  if (!KURZANTWORTEN.includes(d.kurzantwort)) fehler.push(`${wo}: Kurzantwort muss ja, nein oder vorsicht sein`);
  if (!KATEGORIEN.includes(d.kategorie)) fehler.push(`${wo}: Kategorie ungültig`);
  if (!d.erklaerung) fehler.push(`${wo}: Erklärung fehlt`);
  else if (woerter(d.erklaerung) > 60) fehler.push(`${wo}: Erklärung hat mehr als 60 Wörter`);
  if (d.land !== "alle" && !LAENDER.includes(d.land)) fehler.push(`${wo}: Land ungültig`);
  // Leitfaden 3: bei Medikamenten nie Dosierungen.
  if (d.kategorie === "medikament" && /\d\s*(mg|g|ml|µg|mcg|tabletten?|stück)\b/i.test(d.erklaerung)) {
    fehler.push(`${wo}: Bei Medikamenten keine Dosierungen nennen`);
  }
  if (d.status === "geprueft" && !d.quellen?.some((q) => q.url)) fehler.push(`${wo}: Geprüfte Einträge brauchen eine Quelle mit Link`);
  pruefePruefstatus(d, wo, fehler);
}

/** S-9: Aufbau der Karte, Quellen mit Link, keine Dosierungen, keine Heilversprechen. */
function pruefeWasHilft(k: WasHilft, fehler: string[]) {
  const wo = `Was hilft bei ${k.id}`;
  pruefePruefstatus(k, wo, fehler);
  if (!k.beschwerde?.trim()) fehler.push(`${wo}: Beschwerde fehlt`);
  if (!k.holDirHilfe?.length) fehler.push(`${wo}: "Hol dir Hilfe, wenn" fehlt`);
  if (!k.kannGuttun?.length) fehler.push(`${wo}: "Das kann guttun" fehlt`);
  if (!Array.isArray(k.lieberLassenOderFragen)) fehler.push(`${wo}: "Lieber lassen oder vorher fragen" fehlt`);
  if (!Array.isArray(k.stichworte)) fehler.push(`${wo}: Stichworte fehlen`);
  if (!k.quellen?.length || k.quellen.some((q) => !q.titel || !q.url)) fehler.push(`${wo}: Jede Quelle braucht Titel und Link`);
  if (k.land !== "alle" && !LAENDER.includes(k.land)) fehler.push(`${wo}: unbekanntes Land ${k.land}`);
  const alles = [...(k.holDirHilfe ?? []), ...(k.kannGuttun ?? []), ...(k.lieberLassenOderFragen ?? [])].join(" ");
  if (/\d+\s*(mg|g|ml|µg|mcg|Tabletten?|Kapseln?|Tropfen)\b/i.test(alles)) fehler.push(`${wo}: keine Dosierungen`);
  if (/\bheil(t|en|ung)\b/i.test(alles)) fehler.push(`${wo}: "kann guttun", nie "heilt"`);
}

/** F-13: je Woche genau eine Frage, alle vier Fassungen gefüllt, kurz. */
function pruefeBrief(fragen: BriefFrage[], fehler: string[]) {
  const wochen = new Set<number>();
  for (const b of fragen) {
    const wo = `Brief ${b.id}`;
    pruefePruefstatus(b, wo, fehler);
    if (wochen.has(b.woche)) fehler.push(`${wo}: Woche ${b.woche} doppelt`);
    wochen.add(b.woche);
    for (const rolle of ["schwanger", "partner"] as const) {
      for (const art of ["einling", "mehrlinge"] as const) {
        const t = b[rolle]?.[art];
        if (!t?.trim()) fehler.push(`${wo}: Frage ${rolle}/${art} fehlt`);
        else if (t.split(/\s+/).length > 30) fehler.push(`${wo}: Frage ${rolle}/${art} hat mehr als 30 Wörter`);
      }
    }
  }
}

function pruefeEntwicklung(stufen: Entwicklungsstufe[], fehler: string[]) {
  for (const e of stufen) {
    const wo = `Entwicklung ${e.id}`;
    if (!e.bezeichnung || !e.text) fehler.push(`${wo}: Bezeichnung oder Text fehlt`);
    if (!e.quellen?.some((q) => q.url)) fehler.push(`${wo}: Quelle mit Link fehlt`);
    pruefePruefstatus(e, wo, fehler);
  }
  for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) {
    const n = stufen.filter((e) => e.von <= w && w <= e.bis).length;
    if (n !== 1) fehler.push(`Entwicklung SSW ${w}: genau eine Stufe nötig, gefunden: ${n}`);
  }
}

export const PERSONEN: readonly Person[] = ["mutter", "vater", "kind"];

function pruefeFakten(fakten: Wochenfakten[], fehler: string[]) {
  const texte = new Set<string>();
  for (const f of fakten) {
    const wo = `Fakten SSW ${f.woche}`;
    for (const person of PERSONEN) {
      const { text, quellen } = f[person] ?? {};
      if (!text) {
        fehler.push(`${wo}, ${person}: Text fehlt`);
        continue;
      }
      if (woerter(text) > 35) fehler.push(`${wo}, ${person}: Text hat mehr als 35 Wörter`);
      if (texte.has(text)) fehler.push(`${wo}, ${person}: Fakt kommt schon in einer anderen Woche vor`);
      texte.add(text);
      if (!quellen?.some((q) => q.url)) fehler.push(`${wo}, ${person}: Quelle mit Link fehlt`);
    }
    pruefePruefstatus(f, wo, fehler);
  }
  for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) {
    const n = fakten.filter((f) => f.woche === w).length;
    if (n !== 1) fehler.push(`Fakten SSW ${w}: genau ein Eintrag nötig, gefunden: ${n}`);
  }
}

/** Prüft alle Inhalte und liefert verständliche Fehlermeldungen (für Redaktion und Tests). */
export function inhaltsfehler(q: Inhaltsquelle): string[] {
  const fehler: string[] = [];
  const wochen = q.wochen();
  for (const w of wochen) {
    const wo = `Woche ${w.woche} (${w.id})`;
    if (!Number.isInteger(w.woche) || w.woche < ERSTE_WOCHE || w.woche > LETZTE_WOCHE) fehler.push(`${wo}: Woche ausserhalb ${ERSTE_WOCHE}–${LETZTE_WOCHE}`);
    if (w.land !== "alle" && !LAENDER.includes(w.land)) fehler.push(`${wo}: Land ungültig`);
    if (!w.vergleich || !w.ueberblick || !w.sammelkarte) fehler.push(`${wo}: Vergleich, Überblick oder Sammelkarte fehlt`);
    if (!w.ueberblickPartner?.trim()) fehler.push(`${wo}: Überblick für Partner:innen fehlt (T-4)`);
    pruefePruefstatus(w, wo, fehler);
  }
  for (let woche = ERSTE_WOCHE; woche <= LETZTE_WOCHE; woche++) {
    if (!wochen.some((w) => w.woche === woche && w.land === "alle")) fehler.push(`Woche ${woche}: Eintrag für "alle" Länder fehlt`);
  }
  for (const land of LAENDER) {
    const l = q.laender().find((x) => x.code === land);
    if (!l) {
      fehler.push(`Land ${land} fehlt`);
      continue;
    }
    if (!l.notruf) fehler.push(`Land ${land}: Notrufnummer fehlt`);
    if (!l.hilfsangebote?.length) fehler.push(`Land ${land}: Hilfsangebote fehlen`);
    for (const f of l.fruehgeborene ?? []) {
      const wo = `Land ${land}, Frühgeborene "${f.name}"`;
      if (!f.name?.trim() || !f.beschreibung?.trim()) fehler.push(`${wo}: Name oder Beschreibung fehlt`);
      if (!f.telefon && !f.url) fehler.push(`${wo}: Telefon oder Webseite fehlt`);
      if (!f.quellen?.some((x) => x.url)) fehler.push(`${wo}: Quelle mit Link fehlt (CPO-Entscheid F18.4)`);
    }
    pruefePruefstatus(l, `Land ${land}`, fehler);
  }
  const ids = new Set<string>();
  for (const l of q.lektionen()) {
    if (ids.has(l.id)) fehler.push(`Lektion ${l.id}: doppelt`);
    ids.add(l.id);
    pruefeLektion(l, fehler);
  }
  for (const d of q.darfIch()) pruefeDarfIch(d, fehler);
  for (const k of q.wasHilft()) pruefeWasHilft(k, fehler);
  pruefeBrief(q.brief(), fehler);
  pruefeEntwicklung(q.entwicklung(), fehler);
  pruefeFakten(q.fakten(), fehler);
  return fehler;
}

export function pruefeInhalte(q: Inhaltsquelle): void {
  const fehler = inhaltsfehler(q);
  if (fehler.length) throw new Error(`Inhalte fehlerhaft:\n- ${fehler.join("\n- ")}`);
}

export const dateiQuelle: Inhaltsquelle = {
  wochen: () => gebuendelt.wochen as Wocheninhalt[],
  laender: () => gebuendelt.laender as Landinfo[],
  lektionen: () => gebuendelt.lektionen as Lektion[],
  darfIch: () => gebuendelt.darfIch as DarfIch[],
  wasHilft: () => gebuendelt.wasHilft as WasHilft[],
  brief: () => gebuendelt.brief as BriefFrage[],
  entwicklung: () => gebuendelt.entwicklung as Entwicklungsstufe[],
  fakten: () => gebuendelt.fakten as Wochenfakten[],
};

/** Inhalt für eine Woche und ein Land. Länderspezifische Einträge gehen vor "alle". */
export function wocheninhalt(quelle: Inhaltsquelle, woche: number, land: Land): Wocheninhalt {
  const w = Math.min(LETZTE_WOCHE, Math.max(ERSTE_WOCHE, woche));
  const alle = quelle.wochen().filter((x) => x.woche === w);
  const treffer = alle.find((x) => x.land === land) ?? alle.find((x) => x.land === "alle");
  if (!treffer) throw new Error(`Kein Inhalt für Woche ${w}`);
  return treffer;
}

/** Fakten zur Woche; vor SSW 4 die ersten, nach SSW 42 die letzten. */
export function wochenfakten(quelle: Inhaltsquelle, woche: number): Wochenfakten {
  const w = Math.min(LETZTE_WOCHE, Math.max(ERSTE_WOCHE, woche));
  const f = quelle.fakten().find((x) => x.woche === w);
  if (!f) throw new Error(`Keine Fakten für Woche ${w}`);
  return f;
}

/** Entwicklungsstufe zur Woche; vor SSW 4 die erste, nach SSW 42 die letzte. */
export function entwicklungsstufe(quelle: Inhaltsquelle, woche: number): Entwicklungsstufe {
  const w = Math.min(LETZTE_WOCHE, Math.max(ERSTE_WOCHE, woche));
  const e = quelle.entwicklung().find((x) => x.von <= w && w <= x.bis);
  if (!e) throw new Error(`Keine Entwicklungsstufe für Woche ${w}`);
  return e;
}

export function landinfo(quelle: Inhaltsquelle, land: Land): Landinfo {
  const l = quelle.laender().find((x) => x.code === land);
  if (!l) throw new Error(`Keine Länderdaten für ${land}`);
  return l;
}

/** Wochenpaket: Lektionen einer Woche für Land und Rolle, sortiert. Länderlektionen ergänzen die allgemeinen. */
export function wochenpaket(quelle: Inhaltsquelle, woche: number, land: Land, zielgruppe: Zielgruppe): Lektion[] {
  return quelle
    .lektionen()
    .filter((l) => l.ssw === woche && l.zielgruppe === zielgruppe && (l.land === "alle" || l.land === land))
    .sort((a, b) => a.reihenfolge - b.reihenfolge || a.id.localeCompare(b.id));
}

export function lektion(quelle: Inhaltsquelle, id: string): Lektion | undefined {
  return quelle.lektionen().find((l) => l.id === id);
}

/**
 * Anlaufstellen für Eltern von Frühgeborenen (S-2). Erst sichtbar, wenn die Länderinhalte fachlich
 * geprüft sind (CPO-Entscheid F18.4: kein Adresseintrag vor der Prüfung).
 */
export function fruehgeborenenStellen(quelle: Inhaltsquelle, land: Land): Hilfsangebot[] {
  const l = landinfo(quelle, land);
  if (l.status !== "geprueft") return [];
  return (l.fruehgeborene ?? []).map(({ name, beschreibung, telefon, url }) => ({ name, beschreibung, telefon, url }));
}

/** Wochentext passend zur Rolle (Testkunden T-4): Partner:innen lesen ihre eigene Fassung. */
export function wochentext(inhalt: Wocheninhalt, rolle: Zielgruppe): string {
  return rolle === "partner" ? inhalt.ueberblickPartner : inhalt.ueberblick;
}

export function wasHilftKarte(quelle: Inhaltsquelle, id: string): WasHilft | undefined {
  return quelle.wasHilft().find((k) => k.id === id);
}

/** Frage der Woche für den Brief ans Baby, passend zu Rolle und Mehrlingen. Ausserhalb SSW 4 bis 42: keine. */
export function briefFrage(quelle: Inhaltsquelle, woche: number): BriefFrage | undefined {
  return quelle.brief().find((b) => b.woche === woche);
}

export function briefFrageText(b: BriefFrage, rolle: Zielgruppe, mehrlinge: boolean): string {
  return b[rolle][mehrlinge ? "mehrlinge" : "einling"];
}

/**
 * Liste für Kliniktasche und Papiere, nur mit den Punkten für dieses Land. Für Partner:innen mit eigenen Überschriften (T-62).
 * `nurPapiere`: nach der Geburt bleiben nur die Papiere (T-65).
 */
export function kliniktasche(land: Land, rolle: Zielgruppe = "schwanger", nurPapiere = false): Kliniktasche {
  const k = gebuendelt.kliniktasche as Kliniktasche;
  return {
    ...k,
    gruppen: k.gruppen
      .filter((g) => !nurPapiere || g.id === "papiere")
      .map((g) => ({
        ...g,
        titel: rolle === "partner" && g.titelPartner ? g.titelPartner : g.titel,
        // T-66: Hinweis passend zu Rolle und Zeitpunkt.
        unter: (nurPapiere && g.unterNachGeburt) || (rolle === "partner" && g.unterPartner) || g.unter,
        punkte: g.punkte.filter((p) => (p.land === "alle" || p.land === land) && !(nurPapiere && p.nurVorGeburt)),
      })),
  };
}

/** Prüft die Liste beim Start wie die übrigen Inhalte: eindeutige ids, bekannte Länder, keine leeren Texte. */
export function pruefeKliniktasche(k: Kliniktasche = gebuendelt.kliniktasche as Kliniktasche): string[] {
  const fehler: string[] = [];
  const ids = new Set<string>();
  for (const g of k.gruppen) {
    if (!g.titel || !g.punkte.length) fehler.push(`kliniktasche ${g.id}: Titel oder Punkte fehlen`);
    for (const p of g.punkte) {
      if (ids.has(p.id)) fehler.push(`kliniktasche: id ${p.id} doppelt`);
      ids.add(p.id);
      if (!["alle", "CH", "DE", "AT"].includes(p.land)) fehler.push(`kliniktasche ${p.id}: Land ${p.land}`);
      if (!p.text.trim()) fehler.push(`kliniktasche ${p.id}: Text fehlt`);
    }
  }
  return fehler;
}

export function geburtswunschbogen(): Geburtswunschbogen {
  return gebuendelt.geburtswuensche as Geburtswunschbogen;
}

export function pruefeGeburtswuensche(b: Geburtswunschbogen = geburtswunschbogen()): string[] {
  const fehler: string[] = [];
  const ids = new Set<string>();
  for (const f of b.fragen) {
    if (ids.has(f.id)) fehler.push(`geburtswuensche: id ${f.id} doppelt`);
    ids.add(f.id);
    if (!f.frage.trim() || (!f.optionen.length && !f.freitext)) fehler.push(`geburtswuensche ${f.id}: Frage, Antworten oder Textfeld fehlen`);
    const o = new Set(f.optionen.map((x) => x.id));
    if (o.size !== f.optionen.length) fehler.push(`geburtswuensche ${f.id}: Antwort-id doppelt`);
    for (const x of f.optionen) for (const a of x.schliesstAus ?? []) if (!o.has(a) || a === x.id) fehler.push(`geburtswuensche ${f.id}: schliesstAus "${a}" unbekannt`);
  }
  return fehler;
}

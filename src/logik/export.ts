import { Profil } from "../daten/profil";
import { alsIso, alsText, heute } from "./datum";
import { Erinnerung, uhrzeitText } from "./erinnerung";
import { ABZEICHEN, AbzeichenId, Fortschritt, punkte } from "./fortschritt";
import { Arztfrage, fragenExportZeilen } from "./arztfragen";
import { BriefEintrag, briefExportZeilen } from "./brief";

/**
 * D-5: alle gespeicherten Daten auf Knopfdruck exportieren. Lesbar für Menschen,
 * darunter dieselben Daten maschinenlesbar (JSON), damit sie sich mitnehmen lassen.
 */
export function datenExport(
  p: Profil,
  f: Fortschritt,
  e: Erinnerung,
  namen: { land: string; lektion: (id: string) => string | undefined; app: string },
  erstelltAm: Date,
  briefe: BriefEintrag[] = [],
  fruehere: { abgelegtAm: string; eintraege: BriefEintrag[] }[] = [],
  fragen: Arztfrage[] = [],
  /** T-64: abgehakte Punkte der Kliniktasche, als Text der Liste (unbekannte ids als id). */
  tasche: string[] = [],
  /** Geburtswünsche als lesbare Zeilen (Frage, Antworten). */
  wuensche: { frage: string; antworten: string[] }[] = [],
): string {
  // Ortszeit des Geräts, nicht UTC (QA Q-35).
  const datum = (iso: string) => alsText(heute(new Date(iso)));
  const zeilen: string[] = [];
  zeilen.push(`${namen.app}: deine Daten`, `Erstellt am ${datum(erstelltAm.toISOString())}`, "");
  zeilen.push("Angaben");
  zeilen.push(`- Land: ${namen.land}`);
  zeilen.push(`- Rolle: ${p.rolle === "schwanger" ? "Ich bin schwanger" : "Mein:e Partner:in ist schwanger"}`);
  zeilen.push(`- Geburtstermin: ${alsText(p.termin)}`);
  zeilen.push(`- Fakten zum Vater zeigen: ${p.vaterFakten ? "ja" : "nein"}`);
  zeilen.push(`- Zwillinge oder mehr: ${p.mehrlinge ? "ja" : "nein"}`);
  zeilen.push(`- Einwilligung am: ${datum(p.einwilligungAm)}`);
  if (p.einwilligungErneutAm) zeilen.push(`- Einwilligung auf diesem Gerät bestätigt am: ${datum(p.einwilligungErneutAm)}`);
  if (p.geburt) zeilen.push(`- Geburt: ${alsText(p.geburt.am)}${p.geburt.name ? `, Name: ${p.geburt.name}` : ""}`);
  if (p.beendetAm) zeilen.push(`- Schwangerschaft beendet am: ${datum(p.beendetAm)}`);
  zeilen.push("", "Erinnerungen");
  zeilen.push(`- Täglich: ${e.taeglich ? `ja, um ${uhrzeitText(e.stunde, e.minute)}` : "aus"}`);
  zeilen.push(`- Neue Woche: ${e.neueWoche ? `ja, um ${uhrzeitText(e.stunde, e.minute)}` : "aus"}`);

  const lektionen = Object.entries(f.lektionen).sort(([, a], [, b]) => a.am.localeCompare(b.am));
  zeilen.push("", `Lernfortschritt (${punkte(f)} Punkte)`);
  if (lektionen.length === 0) zeilen.push("- Noch keine Lektion abgeschlossen");
  for (const [id, { am }] of lektionen) zeilen.push(`- ${namen.lektion(id) ?? id}, am ${datum(am)}`);
  const abzeichen = Object.entries(f.abzeichen) as [AbzeichenId, string][];
  if (abzeichen.length) zeilen.push("", "Abzeichen", ...abzeichen.map(([id, am]) => `- ${ABZEICHEN[id]?.titel ?? id}, am ${datum(am)}`));
  if (f.karten.length) zeilen.push("", "Wachstumskarten", `- SSW ${[...f.karten].sort((a, b) => a - b).join(", ")}`);

  zeilen.push(...fragenExportZeilen(fragen, datum));
  if (wuensche.length) zeilen.push("", "Meine Geburtswünsche", ...wuensche.flatMap((w) => [`- ${w.frage}`, ...w.antworten.map((a) => `  ${a}`)]));
  if (tasche.length) zeilen.push("", "Kliniktasche: abgehakt", ...tasche.map((t) => `- ${t}`));
  zeilen.push(...briefExportZeilen(briefe, datum));
  for (const a of fruehere) {
    const z = briefExportZeilen(a.eintraege, datum);
    if (z.length) zeilen.push("", `Frühere Einträge (abgelegt am ${datum(a.abgelegtAm)})`, ...z.slice(2));
  }

  const maschinenlesbar = {
    format: "sproessling-export-1",
    erstelltAm: erstelltAm.toISOString(),
    profil: { land: p.land, rolle: p.rolle, termin: alsIso(p.termin), einwilligungAm: p.einwilligungAm, einwilligungErneutAm: p.einwilligungErneutAm ?? null, beendetAm: p.beendetAm, vaterFakten: p.vaterFakten, mehrlinge: p.mehrlinge, geburt: p.geburt ? { am: alsIso(p.geburt.am), name: p.geburt.name } : null },
    erinnerung: e,
    fortschritt: { lektionen: f.lektionen, angefangen: f.angefangen, karten: f.karten, abzeichen: f.abzeichen },
    briefe: [...briefe].sort((a, b) => a.woche - b.woche),
    arztfragen: [...fragen].sort((a, b) => a.am.localeCompare(b.am)).map(({ text, erledigt, am, antwort }) => ({ text, erledigt, am, antwort: antwort ?? null })),
    kliniktasche: tasche,
    geburtswuensche: wuensche,
    fruehereBriefe: fruehere.map((a) => ({ abgelegtAm: a.abgelegtAm, eintraege: [...a.eintraege].sort((x, y) => x.woche - y.woche) })),
  };
  zeilen.push("", "Dieselben Daten maschinenlesbar (JSON):", JSON.stringify(maschinenlesbar));
  return zeilen.join("\n");
}

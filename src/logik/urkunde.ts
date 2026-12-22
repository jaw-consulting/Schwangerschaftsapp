import { datumLang, Kalenderdatum } from "./datum";

export type UrkundeDaten = { name: string | null; am: Kalenderdatum; mehrlinge: boolean; lektionen: number; punkte: number; kurs: string; app: string };

const schutz = (t: string) => t.replace(/[&<>"']/g, (z) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[z]!);

/** Titelzeile der Urkunde, wenn kein Name eingetragen ist. */
export function urkundeTitel(d: Pick<UrkundeDaten, "name" | "mehrlinge">): string {
  return d.name ?? (d.mehrlinge ? "Willkommen, ihr Kleinen" : "Willkommen, kleiner Mensch");
}

export function urkundeText(d: UrkundeDaten): string {
  return d.lektionen > 0
    ? `Du hast dich mit ${d.kurs} vorbereitet: ${d.lektionen} ${d.lektionen === 1 ? "Lektion" : "Lektionen"}, ${d.punkte} Punkte.`
    : `Schön, dass wir dich durch die ${d.kurs} begleiten durften.`;
}

/**
 * Urkunde als druckbares HTML (A4) für das PDF. Wird nur auf dem Gerät erzeugt,
 * nur auf Knopfdruck (CPO-Entscheid F18.5). Der Name wird maskiert.
 */
export function urkundeHtml(d: UrkundeDaten): string {
  return `<!DOCTYPE html><html lang="de"><head><meta charset="utf-8"><title>Urkunde</title>
<style>
@page { size: A4; margin: 0; }
body { margin: 0; font-family: -apple-system, "Helvetica Neue", Arial, sans-serif; color: #3B2D33; }
.blatt { box-sizing: border-box; width: 210mm; height: 297mm; padding: 22mm; display: flex; }
.aussen { flex: 1; display: flex; border: 1.5mm solid #F4D49C; border-radius: 10mm; padding: 2.5mm; }
.rahmen { flex: 1; border: 0.4mm solid #F4D49C; border-radius: 7.5mm; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; padding: 16mm; }
.klein { letter-spacing: 0.3em; text-transform: uppercase; color: #75636A; font-size: 12pt; }
h1 { font-size: 40pt; margin: 14mm 0 4mm; }
.datum { font-size: 18pt; font-weight: 600; }
.linie { width: 60%; height: 0.4mm; background: #EEDFDC; margin: 12mm 0; }
.text { font-size: 14pt; }
.fuss { margin-top: 18mm; color: #75636A; font-size: 10pt; }
</style></head><body><div class="blatt"><div class="aussen"><div class="rahmen">
<div class="klein">Urkunde</div>
<h1>${schutz(urkundeTitel(d))}</h1>
<div class="datum">geboren am ${datumLang(d.am)}</div>
<div class="linie"></div>
<div class="text">${schutz(urkundeText(d))}</div>
<div class="fuss">${schutz(d.app)} · ${schutz(d.kurs)}</div>
</div></div></div></body></html>`;
}

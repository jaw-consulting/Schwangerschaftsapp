// Reine Kalenderdaten (ohne Uhrzeit), damit Zeitzonen und Sommerzeit keine Tage verschieben.

export type Kalenderdatum = { jahr: number; monat: number; tag: number };

const MS_PRO_TAG = 24 * 60 * 60 * 1000;

export function istGueltig(d: Kalenderdatum): boolean {
  if (!Number.isInteger(d.jahr) || !Number.isInteger(d.monat) || !Number.isInteger(d.tag)) return false;
  if (d.monat < 1 || d.monat > 12 || d.tag < 1) return false;
  const letzterTag = new Date(Date.UTC(d.jahr, d.monat, 0)).getUTCDate();
  return d.tag <= letzterTag;
}

/** Tage seit 1970-01-01 für ein Kalenderdatum. */
export function tagesnummer(d: Kalenderdatum): number {
  return Math.round(Date.UTC(d.jahr, d.monat - 1, d.tag) / MS_PRO_TAG);
}

export function ausTagesnummer(n: number): Kalenderdatum {
  const x = new Date(n * MS_PRO_TAG);
  return { jahr: x.getUTCFullYear(), monat: x.getUTCMonth() + 1, tag: x.getUTCDate() };
}

export function plusTage(d: Kalenderdatum, tage: number): Kalenderdatum {
  return ausTagesnummer(tagesnummer(d) + tage);
}

export function heute(jetzt: Date = new Date()): Kalenderdatum {
  return { jahr: jetzt.getFullYear(), monat: jetzt.getMonth() + 1, tag: jetzt.getDate() };
}

/** "TT.MM.JJJJ" (auch "T.M.JJJJ") → Kalenderdatum, sonst null. */
export function ausEingabe(text: string): Kalenderdatum | null {
  const m = /^\s*(\d{1,2})\.(\d{1,2})\.(\d{4}|\d{2})\s*$/.exec(text);
  if (!m) return null;
  // Zweistellige Jahre ("14.06.27") gehören in dieses Jahrhundert (T-9).
  const jahr = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
  const d = { tag: Number(m[1]), monat: Number(m[2]), jahr };
  return istGueltig(d) ? d : null;
}

export function alsText(d: Kalenderdatum): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `${zwei(d.tag)}.${zwei(d.monat)}.${d.jahr}`;
}

const MONATE = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];

/** "3. Mai 2027" */
export function datumLang(d: Kalenderdatum): string {
  return `${d.tag}. ${MONATE[d.monat - 1]} ${d.jahr}`;
}

/** ISO "JJJJ-MM-TT" für die Speicherung. */
export function alsIso(d: Kalenderdatum): string {
  const zwei = (n: number) => String(n).padStart(2, "0");
  return `${d.jahr}-${zwei(d.monat)}-${zwei(d.tag)}`;
}

export function ausIso(text: string): Kalenderdatum | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
  if (!m) return null;
  const d = { jahr: Number(m[1]), monat: Number(m[2]), tag: Number(m[3]) };
  return istGueltig(d) ? d : null;
}

/**
 * Formatiert beim Tippen zu "TT.MM.JJJJ" (Punkte kommen von selbst, QA Q-9). Ein selbst getippter Punkt schliesst
 * Tag oder Monat ab: "1.6.2027" wird "01.06.2027", "14.6.27" wird "14.06.27" (Testkunden T-9).
 */
export function eingabeFormatieren(text: string): string {
  const teile = ["", "", ""];
  let i = 0;
  let abgeschlossen = 0;
  for (const z of text) {
    if (/\d/.test(z)) {
      if (i < 2 && teile[i].length === 2) i++;
      if (i === 2 && teile[2].length === 4) break;
      // Ohne Punkte: Ein zweiter Ziffer, die keinen Tag (über 31) oder Monat (über 12) ergibt, gehört schon zum nächsten Teil (T-31).
      if (i < 2 && teile[i].length === 1 && Number(teile[i] + z) > (i === 0 ? 31 : 12)) {
        teile[i] = teile[i].padStart(2, "0");
        i++;
      }
      teile[i] += z;
    } else if (z === "." || z === "," || z === "/" || z === "-" || z === " ") {
      if (i < 2 && teile[i].length > 0) {
        teile[i] = teile[i].padStart(2, "0");
        i++;
        abgeschlossen = i;
      }
    }
  }
  let aus = teile[0];
  if (teile[1] || abgeschlossen >= 1) aus += "." + teile[1];
  if (teile[2] || abgeschlossen >= 2) aus += "." + teile[2];
  return aus;
}

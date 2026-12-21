import { Speicher } from "./profil";

/** Grösse eines Teils. Der Schlüsselbund nimmt pro Eintrag zuverlässig nur rund 2 KB. */
export const TEILGROESSE = 1800;

/**
 * Legt längere Texte (z. B. den Lernfortschritt) in mehreren Einträgen ab.
 * Unter dem Schlüssel selbst steht die Anzahl der Teile, die Teile unter "schlüssel.0", "schlüssel.1", ...
 */
export function geteilterSpeicher(basis: Speicher, teilgroesse = TEILGROESSE): Speicher {
  const anzahl = async (k: string) => {
    const n = Number(await basis.lesen(k));
    return Number.isInteger(n) && n > 0 ? n : 0;
  };
  return {
    async lesen(k) {
      const n = await anzahl(k);
      if (!n) return null;
      const teile: string[] = [];
      for (let i = 0; i < n; i++) {
        const t = await basis.lesen(`${k}.${i}`);
        if (t == null) return null;
        teile.push(t);
      }
      return teile.join("");
    },
    async schreiben(k, v) {
      const alt = await anzahl(k);
      const teile: string[] = [];
      for (let i = 0; i < v.length; i += teilgroesse) teile.push(v.slice(i, i + teilgroesse));
      if (!teile.length) teile.push("");
      for (let i = 0; i < teile.length; i++) await basis.schreiben(`${k}.${i}`, teile[i]);
      await basis.schreiben(k, String(teile.length));
      for (let i = teile.length; i < alt; i++) await basis.loeschen(`${k}.${i}`);
    },
    async loeschen(k) {
      const n = await anzahl(k);
      for (let i = 0; i < n; i++) await basis.loeschen(`${k}.${i}`);
      await basis.loeschen(k);
    },
  };
}

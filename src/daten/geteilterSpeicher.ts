import { Speicher } from "./profil";

/** Grösse eines Teils. Der Schlüsselbund nimmt pro Eintrag zuverlässig nur rund 2 KB. */
export const TEILGROESSE = 1800;

type Slot = "A" | "B";
type Zeiger = { slot: Slot | null; anzahl: number };

/**
 * Legt längere Texte (z. B. den Lernfortschritt) in mehreren Einträgen ab, ausfallsicher (QA Q-11):
 * Es gibt zwei Ablagen (A und B). Geschrieben wird immer in die gerade unbenutzte; erst wenn alle Teile
 * dort liegen, zeigt der Zeiger unter dem Schlüssel selbst ("A:3") darauf. Bricht die App mitten im
 * Schreiben ab, bleibt der vorherige vollständige Stand lesbar.
 */
export function geteilterSpeicher(basis: Speicher, teilgroesse = TEILGROESSE): Speicher {
  const teilSchluessel = (k: string, slot: Slot | null, i: number) => (slot ? `${k}.${slot}.${i}` : `${k}.${i}`);

  const zeigerLesen = async (k: string): Promise<Zeiger> => {
    const roh = await basis.lesen(k);
    if (!roh) return { slot: null, anzahl: 0 };
    const m = /^([AB]):(\d+)$/.exec(roh);
    if (m) return { slot: m[1] as Slot, anzahl: Number(m[2]) };
    // Älteres Format ohne Ablage: nur die Anzahl.
    const n = Number(roh);
    return Number.isInteger(n) && n > 0 ? { slot: null, anzahl: n } : { slot: null, anzahl: 0 };
  };

  const teileLoeschen = async (k: string, z: Zeiger) => {
    for (let i = 0; i < z.anzahl; i++) await basis.loeschen(teilSchluessel(k, z.slot, i));
  };

  return {
    async lesen(k) {
      const z = await zeigerLesen(k);
      if (!z.anzahl) return null;
      const teile: string[] = [];
      for (let i = 0; i < z.anzahl; i++) {
        const t = await basis.lesen(teilSchluessel(k, z.slot, i));
        if (t == null) return null;
        teile.push(t);
      }
      return teile.join("");
    },
    async schreiben(k, v) {
      const alt = await zeigerLesen(k);
      const neuSlot: Slot = alt.slot === "A" ? "B" : "A";
      const teile: string[] = [];
      for (let i = 0; i < v.length; i += teilgroesse) teile.push(v.slice(i, i + teilgroesse));
      if (!teile.length) teile.push("");
      // Reste eines früher abgebrochenen Schreibvorgangs in der Zielablage stören nicht: der Zeiger bestimmt die Anzahl.
      for (let i = 0; i < teile.length; i++) await basis.schreiben(teilSchluessel(k, neuSlot, i), teile[i]);
      await basis.schreiben(k, `${neuSlot}:${teile.length}`);
      await teileLoeschen(k, alt);
    },
    async loeschen(k) {
      const z = await zeigerLesen(k);
      await teileLoeschen(k, z);
      // Auch die andere Ablage leeren, falls dort Reste eines abgebrochenen Schreibvorgangs liegen.
      const andere: Slot = z.slot === "A" ? "B" : "A";
      for (let i = 0; ; i++) {
        const key = teilSchluessel(k, andere, i);
        if ((await basis.lesen(key)) == null) break;
        await basis.loeschen(key);
      }
      await basis.loeschen(k);
    },
  };
}

import { Speicher } from "./profil";

/** Nur für die Vorschau im Browser während der Entwicklung. Die App selbst läuft auf iOS und Android. */
export const geraeteSpeicher: Speicher = {
  lesen: async (k) => globalThis.localStorage?.getItem(k) ?? null,
  schreiben: async (k, v) => globalThis.localStorage?.setItem(k, v),
  loeschen: async (k) => globalThis.localStorage?.removeItem(k),
};

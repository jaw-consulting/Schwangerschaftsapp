import { readFileSync } from "fs";
import { join } from "path";

// Redaktionsleitfaden Abschnitt 5 / Spec S-5: Alle Warnzeichen müssen auf der Notfallseite und im Notfall-Hinweis stehen.
const WARNZEICHEN = ["Blutungen", "starken Schmerzen", "Fruchtwasser", "Kindsbewegungen", "Kopfschmerzen", "Sehstörungen", "vor der 37. Woche regelmässig hart"];

describe.each(["app/notfall.tsx", "ui/NotfallHinweis.tsx"])("%s", (datei) => {
  const text = readFileSync(join(__dirname, "..", datei), "utf8").replace(/\s+/g, " ");
  it.each(WARNZEICHEN)("nennt %s", (w) => expect(text).toContain(w));
});

import { geteilterSpeicher } from "../daten/geteilterSpeicher";
import { Speicher } from "../daten/profil";

function basis(): Speicher & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return { daten, lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
}

describe("Geteilter Speicher (Lernfortschritt im Schlüsselbund, QA Q-3)", () => {
  test("lange Texte werden in Teile zerlegt und wieder zusammengesetzt", async () => {
    const b = basis();
    const s = geteilterSpeicher(b, 10);
    const text = "x".repeat(25);
    await s.schreiben("f", text);
    expect(b.daten.get("f")).toBe("3");
    expect([...b.daten.values()].every((v) => v.length <= 10)).toBe(true);
    expect(await s.lesen("f")).toBe(text);
  });
  test("kürzerer Text räumt überzählige Teile auf", async () => {
    const b = basis();
    const s = geteilterSpeicher(b, 10);
    await s.schreiben("f", "y".repeat(35));
    await s.schreiben("f", "kurz");
    expect(await s.lesen("f")).toBe("kurz");
    expect([...b.daten.keys()].sort()).toEqual(["f", "f.0"]);
  });
  test("löschen entfernt alle Teile", async () => {
    const b = basis();
    const s = geteilterSpeicher(b, 10);
    await s.schreiben("f", "z".repeat(30));
    await s.loeschen("f");
    expect(b.daten.size).toBe(0);
    expect(await s.lesen("f")).toBeNull();
  });
  test("fehlender Teil ergibt 'nichts gespeichert' statt kaputter Daten", async () => {
    const b = basis();
    const s = geteilterSpeicher(b, 10);
    await s.schreiben("f", "a".repeat(20));
    b.daten.delete("f.1");
    expect(await s.lesen("f")).toBeNull();
  });
});

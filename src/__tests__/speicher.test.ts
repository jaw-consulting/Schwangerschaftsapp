import { geteilterSpeicher } from "../daten/geteilterSpeicher";
import { Speicher } from "../daten/profil";

function basis(): Speicher & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return { daten, lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
}

/** Basis-Speicher, der nach n Schreibvorgängen "abstürzt". */
function abstuerzend(b: Speicher, n: number): Speicher {
  let rest = n;
  return {
    ...b,
    schreiben: async (k, v) => {
      if (rest-- <= 0) throw new Error("Absturz");
      await b.schreiben(k, v);
    },
  };
}

describe("Geteilter Speicher (Lernfortschritt im Schlüsselbund, QA Q-3/Q-11)", () => {
  test("lange Texte werden in Teile zerlegt und wieder zusammengesetzt", async () => {
    const b = basis();
    const s = geteilterSpeicher(b, 10);
    const text = "x".repeat(25);
    await s.schreiben("f", text);
    expect(b.daten.get("f")).toBe("A:3");
    expect([...b.daten.values()].every((v) => v.length <= 10)).toBe(true);
    expect(await s.lesen("f")).toBe(text);
  });
  test("wechselt die Ablage und räumt die alte auf", async () => {
    const b = basis();
    const s = geteilterSpeicher(b, 10);
    await s.schreiben("f", "y".repeat(35));
    await s.schreiben("f", "kurz");
    expect(await s.lesen("f")).toBe("kurz");
    expect([...b.daten.keys()].sort()).toEqual(["f", "f.B.0"]);
  });
  test("Absturz mitten im Schreiben: der alte vollständige Stand bleibt lesbar", async () => {
    const b = basis();
    await geteilterSpeicher(b, 10).schreiben("f", "alt".repeat(10));
    for (let n = 0; n <= 4; n++) {
      const kopie = basis();
      b.daten.forEach((v, k) => kopie.daten.set(k, v));
      await expect(geteilterSpeicher(abstuerzend(kopie, n), 10).schreiben("f", "neu".repeat(12))).rejects.toThrow("Absturz");
      expect(await geteilterSpeicher(kopie, 10).lesen("f")).toBe("alt".repeat(10));
      // Danach klappt das Schreiben normal weiter.
      await geteilterSpeicher(kopie, 10).schreiben("f", "neu");
      expect(await geteilterSpeicher(kopie, 10).lesen("f")).toBe("neu");
    }
  });
  test("löschen entfernt alle Teile, auch Reste", async () => {
    const b = basis();
    await geteilterSpeicher(b, 10).schreiben("f", "z".repeat(30));
    await expect(geteilterSpeicher(abstuerzend(b, 2), 10).schreiben("f", "q".repeat(30))).rejects.toThrow();
    await geteilterSpeicher(b, 10).loeschen("f");
    expect(b.daten.size).toBe(0);
  });
  test("älteres Format ohne Ablage wird gelesen", async () => {
    const b = basis();
    b.daten.set("f", "2").set("f.0", "ab").set("f.1", "cd");
    const s = geteilterSpeicher(b, 10);
    expect(await s.lesen("f")).toBe("abcd");
    await s.schreiben("f", "neu");
    expect([...b.daten.keys()].sort()).toEqual(["f", "f.A.0"]);
  });
});

test("Q-15: löschen leert beide Ablagen bis zur ersten Lücke", async () => {
  const b = basis();
  // Rest eines abgebrochenen längeren Schreibvorgangs in B, gültiger Stand in A
  b.daten.set("f", "A:1").set("f.A.0", "ok").set("f.B.0", "r").set("f.B.1", "r").set("f.B.2", "r");
  await geteilterSpeicher(b, 10).loeschen("f");
  expect(b.daten.size).toBe(0);
});

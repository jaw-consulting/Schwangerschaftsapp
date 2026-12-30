import { randomBytes } from "node:crypto";
import { geteilterSpeicher } from "../daten/geteilterSpeicher";
import { FORTSCHRITT_SCHLUESSEL, PROFIL_SCHLUESSEL, Speicher } from "../daten/profil";
import { sicherungEinspielen, sicherungSammeln } from "../daten/sicherung";
import { entschluesseln, KDF_STANDARD, SicherungsFehler, sicherungsDateiname, verschluesseln } from "../logik/sicherung";

const zufall = (n: number) => new Uint8Array(randomBytes(n));
const schnell = { N: 1024, r: 8, p: 1 };
const inhalt = { erstelltAm: "2026-12-30T01:00:00.000Z", eintraege: { "app.profil": '{"land":"CH","name":"Lía 👶 Müller"}', "app.brief.20": "Hallo, du Kleine:r" } };

function speicher(): Speicher & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return { daten, lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
}

describe("Sicherung für den Handywechsel", () => {
  test("verschlüsseln und mit dem Passwort wieder öffnen, Umlaute und Emoji bleiben", async () => {
    const datei = await verschluesseln(inhalt, "Geheim-ÄÖÜ-1234", zufall, schnell);
    expect(datei).not.toContain("Müller");
    expect(datei).not.toContain("CH");
    expect(await entschluesseln(datei, "Geheim-ÄÖÜ-1234")).toEqual(inhalt);
  });

  test("falsches Passwort, veränderte oder fremde Datei", async () => {
    const datei = await verschluesseln(inhalt, "richtig-123", zufall, schnell);
    await expect(entschluesseln(datei, "falsch-1234")).rejects.toEqual(new SicherungsFehler("passwort"));
    const d = JSON.parse(datei);
    d.daten = (d.daten[0] === "0" ? "1" : "0") + d.daten.slice(1);
    await expect(entschluesseln(JSON.stringify(d), "richtig-123")).rejects.toEqual(new SicherungsFehler("passwort"));
    await expect(entschluesseln("hallo", "x")).rejects.toEqual(new SicherungsFehler("format"));
    await expect(entschluesseln(JSON.stringify({ ...JSON.parse(datei), kdf: { ...JSON.parse(datei).kdf, N: 2 ** 30 } }), "x")).rejects.toEqual(new SicherungsFehler("format"));
    // QA Q-76: nicht mehr als 64 MB
    await expect(entschluesseln(JSON.stringify({ ...JSON.parse(datei), kdf: { ...JSON.parse(datei).kdf, r: 16 } }), "x")).rejects.toEqual(new SicherungsFehler("format"));
  });

  test("zu kurzes Passwort wird abgelehnt; Standard ist stark", async () => {
    await expect(verschluesseln(inhalt, "kurz", zufall, schnell)).rejects.toEqual(new SicherungsFehler("kurz"));
    expect(KDF_STANDARD.N).toBeGreaterThanOrEqual(2 ** 15);
  });

  test("zweimal verschlüsselt ergibt verschiedene Dateien", async () => {
    expect(await verschluesseln(inhalt, "richtig-123", zufall, schnell)).not.toBe(await verschluesseln(inhalt, "richtig-123", zufall, schnell));
  });

  test("Dateiname ohne Angaben zur Person", () => {
    expect(sicherungsDateiname(new Date(2026, 11, 30))).toBe("sproessling-sicherung-2026-12-30.sproessling");
  });

  test("alles sammeln und auf einem leeren Gerät einspielen, mit langem Lernfortschritt", async () => {
    const alt = speicher();
    const altF = geteilterSpeicher(alt, 100);
    await alt.schreiben(PROFIL_SCHLUESSEL, "profil");
    await alt.schreiben("app.frage.3", "frage");
    await alt.schreiben("app.briefarchiv.1.20", "archiv");
    await alt.schreiben("app.kliniktasche", "tasche");
    await altF.schreiben(FORTSCHRITT_SCHLUESSEL, "x".repeat(950));
    const s = await sicherungSammeln(alt, altF, new Date("2026-12-30T01:00:00Z"));

    const neu = speicher();
    const neuF = geteilterSpeicher(neu, 100);
    await neu.schreiben("app.frage.9", "alte Frage auf dem neuen Handy");
    await sicherungEinspielen(neu, neuF, await entschluesseln(await verschluesseln(s, "richtig-123", zufall, schnell), "richtig-123"));
    expect(await neu.lesen(PROFIL_SCHLUESSEL)).toBe("profil");
    expect(await neu.lesen("app.frage.3")).toBe("frage");
    expect(await neu.lesen("app.frage.9")).toBeNull();
    expect(await neu.lesen("app.briefarchiv.1.20")).toBe("archiv");
    expect(await neu.lesen("app.kliniktasche")).toBe("tasche");
    expect(await neuF.lesen(FORTSCHRITT_SCHLUESSEL)).toBe("x".repeat(950));
  });

  test("fremde Schlüssel werden nicht eingespielt, ohne Profil gar nichts", async () => {
    const neu = speicher();
    const f = geteilterSpeicher(neu);
    await neu.schreiben(PROFIL_SCHLUESSEL, "bleibt");
    await expect(sicherungEinspielen(neu, f, { erstelltAm: "x", eintraege: { "app.frage.1": "f" } })).rejects.toThrow();
    expect(await neu.lesen(PROFIL_SCHLUESSEL)).toBe("bleibt");
    await sicherungEinspielen(neu, f, { erstelltAm: "x", eintraege: { [PROFIL_SCHLUESSEL]: "p", "boese.schluessel": "x", "app.brief.5": "y".repeat(5000) } });
    expect(neu.daten.has("boese.schluessel")).toBe(false);
    expect(neu.daten.has("app.brief.5")).toBe(false);
  });

  test("T-67: scheitert das Schreiben, kommen die alten Daten zurück", async () => {
    const alt = speicher();
    const f = geteilterSpeicher(alt);
    await alt.schreiben(PROFIL_SCHLUESSEL, "altes Profil");
    await alt.schreiben("app.frage.0", "alte Frage");
    let kaputt = true;
    const schreiben = alt.schreiben;
    alt.schreiben = async (k, v) => {
      if (kaputt && k === "app.brief.20") {
        kaputt = false;
        throw new Error("voll");
      }
      return schreiben(k, v);
    };
    await expect(sicherungEinspielen(alt, f, inhalt)).rejects.toThrow("voll");
    expect(await alt.lesen(PROFIL_SCHLUESSEL)).toBe("altes Profil");
    expect(await alt.lesen("app.frage.0")).toBe("alte Frage");
    expect(await alt.lesen("app.brief.20")).toBeNull();
  });

  test("Q-77: die neue Einwilligung kommt ins eingespielte Profil", async () => {
    const neu = speicher();
    const p = '{"version":1,"land":"CH","rolle":"schwanger","termin":"2027-03-01","einwilligungAm":"2026-06-01T08:00:00.000Z"}';
    await sicherungEinspielen(neu, geteilterSpeicher(neu), { erstelltAm: "x", eintraege: { [PROFIL_SCHLUESSEL]: p } }, "2026-12-30T01:00:00.000Z");
    const gelesen = JSON.parse((await neu.lesen(PROFIL_SCHLUESSEL))!);
    expect(gelesen.einwilligungAm).toBe("2026-06-01T08:00:00.000Z");
    expect(gelesen.einwilligungErneutAm).toBe("2026-12-30T01:00:00.000Z");
  });
});

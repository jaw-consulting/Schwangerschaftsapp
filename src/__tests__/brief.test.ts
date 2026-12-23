import { alleBriefeLoeschen, archivLaden, archivLoeschen, briefeArchivieren, briefeLaden, briefLoeschen, briefSpeichern } from "../daten/briefe";
import { allesLoeschen, Speicher } from "../daten/profil";
import { briefFrage, briefFrageText, inhalte } from "../inhalte";
import { dateiQuelle, inhaltsfehler } from "../inhalte/quelle";
import { BRIEF_MAX, briefBisWoche, briefBereinigen, briefExportZeilen, briefHtml, briefSchluessel, briefWochen, deserialisiereBrief, serialisiereBrief } from "../logik/brief";

const speicher = (): Speicher & { daten: Map<string, string> } => {
  const daten = new Map<string, string>();
  return {
    daten,
    lesen: async (k) => daten.get(k) ?? null,
    schreiben: async (k, v) => void daten.set(k, v),
    loeschen: async (k) => void daten.delete(k),
  };
};
const eintrag = (woche: number, text = "Hallo kleines Wesen") => ({ woche, frage: `Frage ${woche}`, text, am: "2026-12-23T08:00:00.000Z" });

describe("F-13 Brief ans Baby", () => {
  test("Wochenfragen SSW 4 bis 42, alle vier Fassungen, gültig, als Entwurf", () => {
    const fragen = inhalte.brief();
    expect(fragen.map((b) => b.woche).sort((a, b) => a - b)).toEqual(Array.from({ length: 39 }, (_, i) => i + 4));
    expect(inhaltsfehler(dateiQuelle)).toEqual([]);
    const b = briefFrage(inhalte, 20)!;
    expect(briefFrageText(b, "partner", false)).toBe(b.partner.einling);
    expect(briefFrageText(b, "schwanger", true)).toBe(b.schwanger.mehrlinge);
    expect(briefFrage(inhalte, 3)).toBeUndefined();
  });
  test("Prüfung meldet fehlende Fassung", () => {
    const b = { ...inhalte.brief()[0], partner: { einling: "", mehrlinge: "x" } };
    expect(inhaltsfehler({ ...dateiQuelle, brief: () => [b] }).join()).toContain("partner/einling fehlt");
  });
  test("Eintrag: speichern, laden, kaputte Daten ignorieren", async () => {
    const sp = speicher();
    await briefSpeichern(sp, eintrag(12));
    await briefSpeichern(sp, eintrag(20));
    sp.daten.set(briefSchluessel(21), "{kaputt");
    expect((await briefeLaden(sp)).map((e) => e.woche).sort()).toEqual([12, 20]);
    await briefLoeschen(sp, 12);
    expect((await briefeLaden(sp)).map((e) => e.woche)).toEqual([20]);
    expect(deserialisiereBrief(serialisiereBrief(eintrag(5)))).toEqual(eintrag(5));
  });
  test("Gespeicherter Eintrag bleibt unter 2 KB (sicherer Speicher)", () => {
    const lang = briefBereinigen("ä".repeat(5000));
    expect(lang).toHaveLength(BRIEF_MAX);
    const roh = serialisiereBrief({ ...eintrag(30, lang), frage: "Ö".repeat(200) });
    expect(new TextEncoder().encode(roh).length).toBeLessThan(2048);
  });
  test("Alle Daten löschen nimmt die Briefe mit (Hinweis steht vorher in der App)", async () => {
    const sp = speicher();
    await briefSpeichern(sp, eintrag(15));
    await allesLoeschen(sp, speicher());
    expect(await briefeLaden(sp)).toEqual([]);
    await briefSpeichern(sp, eintrag(16));
    await alleBriefeLoeschen(sp);
    expect(sp.daten.size).toBe(0);
  });
  test("Wochenliste: ab Einstieg bis heute, neueste zuerst, alte Einträge bleiben", () => {
    expect(briefWochen(18, 20, [], 4, 42)).toEqual([20, 19, 18]);
    expect(briefWochen(18, 20, [10], 4, 42)).toEqual([20, 19, 18, 10]);
    expect(briefWochen(2, 3, [], 4, 42)).toEqual([4]);
  });
  test("PDF-Seite und Export: Text escaped, älteste zuerst", () => {
    const html = briefHtml([eintrag(20, "<b>Hi</b>"), eintrag(8)], "Brief ans Baby", () => "23.12.2026");
    expect(html).toContain("&lt;b&gt;Hi&lt;/b&gt;");
    expect(html.indexOf("SSW 8")).toBeLessThan(html.indexOf("SSW 20"));
    expect(briefExportZeilen([eintrag(9)], () => "23.12.2026").join("\n")).toContain("SSW 9: Frage 9");
    expect(briefExportZeilen([], () => "")).toEqual([]);
  });
});

describe("F-13 Runde 5 (T-34, T-39, Q-71)", () => {

  test("Fragen enden heute, nach der Geburt bei der Geburtswoche", () => {
    const termin = { jahr: 2027, monat: 1, tag: 10 };
    expect(briefBisWoche({ termin, geburt: null }, 20)).toBe(20);
    // Geburt 2 Tage nach Termin = 40+2
    expect(briefBisWoche({ termin, geburt: { am: { jahr: 2027, monat: 1, tag: 12 } } }, 44)).toBe(40);
  });
});

describe("F22.1 Frühere Einträge", () => {
  test("Neubeginn mit Behalten: nichts geht verloren, aktuelle Einträge sind danach leer", async () => {
    const sp = speicher();
    await briefSpeichern(sp, eintrag(12, "erste"));
    await briefSpeichern(sp, eintrag(20, "zweite"));
    const vorher = await briefeLaden(sp);
    await briefeArchivieren(sp, vorher, "2026-12-20T10:00:00.000Z", new Date("2026-12-23T08:00:00Z"));
    await allesLoeschen(sp, speicher(), { archivBehalten: true });
    expect(await briefeLaden(sp)).toEqual([]);
    const archiv = await archivLaden(sp);
    expect(archiv).toHaveLength(1);
    expect(archiv[0].eintraege.map((e) => e.text).sort()).toEqual(["erste", "zweite"]);
    expect(archiv[0].beendetAm).toBe("2026-12-20T10:00:00.000Z");
  });
  test("Zweiter Neubeginn legt eine zweite Ablage an, neueste zuerst", async () => {
    const sp = speicher();
    await briefeArchivieren(sp, [eintrag(10, "a")], null, new Date("2026-01-01T00:00:00Z"));
    await briefeArchivieren(sp, [eintrag(10, "b")], null, new Date("2026-06-01T00:00:00Z"));
    expect((await archivLaden(sp)).map((a) => a.eintraege[0].text)).toEqual(["b", "a"]);
  });
  test("Schlägt das Ablegen fehl, bleiben die Einträge, wo sie waren", async () => {
    const sp = speicher();
    await briefSpeichern(sp, eintrag(15, "bleibt"));
    const kaputt = { ...sp, schreiben: async (k: string, v: string) => void (k.startsWith("app.briefarchiv") ? undefined : sp.daten.set(k, v)) };
    await expect(briefeArchivieren(kaputt, await briefeLaden(sp), null, new Date())).rejects.toThrow();
    expect((await briefeLaden(sp)).map((e) => e.text)).toEqual(["bleibt"]);
    expect(await archivLaden(sp)).toEqual([]);
  });
  test("Alle Daten löschen nimmt das Archiv mit, einzelne Ablage löschbar", async () => {
    const sp = speicher();
    await briefeArchivieren(sp, [eintrag(9)], null, new Date());
    await briefeArchivieren(sp, [eintrag(9)], null, new Date());
    await archivLoeschen(sp, 1);
    expect((await archivLaden(sp)).map((a) => a.nr)).toEqual([2]);
    await allesLoeschen(sp, speicher());
    expect(sp.daten.size).toBe(0);
  });
});

describe("Testkunden T-40: frühere Einträge überstehen jeden Neubeginn", () => {
  test("Zweiter Neubeginn ohne neue Briefe: Archiv bleibt", async () => {
    const sp = speicher();
    await briefeArchivieren(sp, [eintrag(22, "erstes Baby")], null, new Date());
    await allesLoeschen(sp, speicher(), { archivBehalten: true });
    expect((await archivLaden(sp))[0].eintraege[0].text).toBe("erstes Baby");
  });
  test("Neue Briefe löschen und neu beginnen: neue weg, frühere bleiben", async () => {
    const sp = speicher();
    await briefeArchivieren(sp, [eintrag(22, "erstes Baby")], null, new Date());
    await briefSpeichern(sp, eintrag(10, "zweites"));
    await allesLoeschen(sp, speicher(), { archivBehalten: true });
    expect(await briefeLaden(sp)).toEqual([]);
    expect((await archivLaden(sp)).map((a) => a.eintraege[0].text)).toEqual(["erstes Baby"]);
  });
  test("Letzte Ablage gelöscht: kein Zähler bleibt zurück", async () => {
    const sp = speicher();
    await briefeArchivieren(sp, [eintrag(9)], null, new Date());
    await archivLoeschen(sp, 1);
    expect(sp.daten.size).toBe(0);
  });
});

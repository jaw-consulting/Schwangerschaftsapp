import { FORTSCHRITT_SCHLUESSEL, Profil, Speicher, allesLoeschen, deserialisiere, profilLaden, profilSpeichern, serialisiere } from "../daten/profil";

const beispiel: Profil = { land: "CH", rolle: "schwanger", termin: { jahr: 2027, monat: 6, tag: 8 }, einwilligungAm: "2026-12-05T08:00:00.000Z", beendetAm: null, vaterFakten: false, mehrlinge: false, geburt: null, nachfrageAb: null };

function speicher(): Speicher & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return {
    daten,
    lesen: async (k) => daten.get(k) ?? null,
    schreiben: async (k, v) => void daten.set(k, v),
    loeschen: async (k) => void daten.delete(k),
  };
}

test("speichert nur Land, Rolle, Termin, Einwilligung , die Wahl der Fakten und Mehrlinge (D-1, S-4)", () => {
  expect(Object.keys(JSON.parse(serialisiere(beispiel))).sort()).toEqual(["beendetAm", "einwilligungAm", "geburt", "land", "mehrlinge", "nachfrageAb", "rolle", "termin", "vaterFakten", "version"]);
});

test("speichern, laden, löschen (Profil und Fortschritt)", async () => {
  const s = speicher();
  const f = speicher();
  expect(await profilLaden(s)).toBeNull();
  await profilSpeichern(s, beispiel);
  await f.schreiben(FORTSCHRITT_SCHLUESSEL, "{}");
  expect(await profilLaden(s)).toEqual(beispiel);
  await allesLoeschen(s, f);
  expect(await profilLaden(s)).toBeNull();
  expect(s.daten.size).toBe(0);
  expect(f.daten.size).toBe(0);
});

test("S-1: beendete Schwangerschaft bleibt gespeichert", async () => {
  const s = speicher();
  await profilSpeichern(s, { ...beispiel, beendetAm: "2026-12-06T09:00:00.000Z" });
  expect((await profilLaden(s))?.beendetAm).toBe("2026-12-06T09:00:00.000Z");
});

test("ältere Profile ohne beendetAm gelten als laufend", () => {
  const alt = JSON.stringify({ version: 1, land: "DE", rolle: "partner", termin: "2027-06-08", einwilligungAm: "x" });
  expect(deserialisiere(alt)?.beendetAm).toBeNull();
});

test("Fakten zum Vater: nur auf Wunsch, ältere Profile ohne Angabe gelten als aus", async () => {
  const alt = JSON.stringify({ version: 1, land: "DE", rolle: "partner", termin: "2027-06-08", einwilligungAm: "x" });
  expect(deserialisiere(alt)?.vaterFakten).toBe(false);
  expect(deserialisiere(serialisiere({ ...beispiel, vaterFakten: true }))?.vaterFakten).toBe(true);
});

test("kaputte oder fremde Daten gelten als kein Profil", () => {
  expect(deserialisiere("{")).toBeNull();
  expect(deserialisiere(JSON.stringify({ version: 1, land: "FR", rolle: "schwanger", termin: "2027-06-08", einwilligungAm: "x" }))).toBeNull();
  expect(deserialisiere(JSON.stringify({ version: 2 }))).toBeNull();
});

test("Alle Daten löschen entfernt auch die Erinnerungs-Einstellung", async () => {
  const daten = new Map<string, string>([["app.erinnerung", "{}"], ["app.profil", "{}"]]);
  const s: Speicher = { lesen: async (k) => daten.get(k) ?? null, schreiben: async (k, v) => void daten.set(k, v), loeschen: async (k) => void daten.delete(k) };
  await allesLoeschen(s, s);
  expect(daten.size).toBe(0);
});

test("S-4: Mehrlinge wird gespeichert, alte Profile gelten als Einling", () => {
  expect(deserialisiere(serialisiere({ ...beispiel, mehrlinge: true }))?.mehrlinge).toBe(true);
  const alt = JSON.stringify({ version: 1, land: "CH", rolle: "schwanger", termin: "2027-06-08", einwilligungAm: "2026-12-05T08:00:00.000Z" });
  expect(deserialisiere(alt)?.mehrlinge).toBe(false);
});

import { Profil, Speicher, allesLoeschen, deserialisiere, profilLaden, profilSpeichern, serialisiere } from "../daten/profil";

const beispiel: Profil = { land: "CH", rolle: "schwanger", termin: { jahr: 2027, monat: 6, tag: 8 }, einwilligungAm: "2026-12-05T08:00:00.000Z" };

function speicher(): Speicher & { daten: Map<string, string> } {
  const daten = new Map<string, string>();
  return {
    daten,
    lesen: async (k) => daten.get(k) ?? null,
    schreiben: async (k, v) => void daten.set(k, v),
    loeschen: async (k) => void daten.delete(k),
  };
}

test("speichert nur Land, Rolle, Termin und Einwilligung (D-1)", () => {
  expect(Object.keys(JSON.parse(serialisiere(beispiel))).sort()).toEqual(["einwilligungAm", "land", "rolle", "termin", "version"]);
});

test("speichern, laden, löschen", async () => {
  const s = speicher();
  expect(await profilLaden(s)).toBeNull();
  await profilSpeichern(s, beispiel);
  expect(await profilLaden(s)).toEqual(beispiel);
  await allesLoeschen(s);
  expect(await profilLaden(s)).toBeNull();
  expect(s.daten.size).toBe(0);
});

test("kaputte oder fremde Daten gelten als kein Profil", () => {
  expect(deserialisiere("{")).toBeNull();
  expect(deserialisiere(JSON.stringify({ version: 1, land: "FR", rolle: "schwanger", termin: "2027-06-08", einwilligungAm: "x" }))).toBeNull();
  expect(deserialisiere(JSON.stringify({ version: 2 }))).toBeNull();
});

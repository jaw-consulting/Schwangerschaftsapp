import { dateiQuelle, fruehgeborenenStellen, inhaltsfehler } from "../inhalte/quelle";
import { urkundeHtml } from "../logik/urkunde";
import { deserialisiere, serialisiere, Profil } from "../daten/profil";
import { plusTage } from "../logik/datum";
import { erinnerungsplan } from "../logik/erinnerung";
import { datenExport } from "../logik/export";
import { LEER } from "../logik/fortschritt";
import { istFruehgeburt, nameBereinigen, phase, pruefeGeburtsdatum, spaeterFragen, WOCHENBETT_WARNZEICHEN } from "../logik/geburt";


const termin = { jahr: 2027, monat: 6, tag: 26 };
const nach = (tage: number) => plusTage(termin, tage);

describe("A-6 Geburt", () => {
  test("Nachfrage erst 7 Tage nach dem Termin, ab 42+0 keine Wocheninhalte mehr", () => {
    expect(phase(termin, nach(-30), null, null)).toBe("normal");
    expect(phase(termin, nach(6), null, null)).toBe("normal");
    expect(phase(termin, nach(7), null, null)).toBe("nachfrage");
    expect(phase(termin, nach(13), null, null)).toBe("nachfrage");
    expect(phase(termin, nach(14), null, null)).toBe("ohneInhalte");
    expect(phase(termin, nach(40), null, null)).toBe("ohneInhalte");
  });

  test("'Noch schwanger' schiebt die Nachfrage um 3 Tage, aber nicht über 42+0 hinaus", () => {
    const ab = spaeterFragen(nach(8));
    expect(phase(termin, nach(9), null, ab)).toBe("normal");
    expect(phase(termin, nach(11), null, ab)).toBe("nachfrage");
    expect(phase(termin, nach(14), null, spaeterFragen(nach(13)))).toBe("ohneInhalte");
  });

  test("nach 'Baby ist da' gilt immer geboren, auch vor dem Termin (S-2)", () => {
    const g = { am: nach(-50), name: null };
    expect(phase(termin, nach(-49), g, null)).toBe("geboren");
    expect(istFruehgeburt(termin, nach(-50))).toBe(true);
    expect(istFruehgeburt(termin, nach(-21))).toBe(false); // 37+0
    expect(istFruehgeburt(termin, nach(-22))).toBe(true); // 36+6
  });

  test("Geburtsdatum: nicht in der Zukunft, nicht vor Beginn der Schwangerschaft", () => {
    expect(pruefeGeburtsdatum(termin, nach(2), nach(1)).ok).toBe(false);
    expect(pruefeGeburtsdatum(termin, nach(-281), nach(1)).ok).toBe(false);
    expect(pruefeGeburtsdatum(termin, nach(1), nach(1)).ok).toBe(true);
  });

  test("Babyname freiwillig und bereinigt (D-1)", () => {
    expect(nameBereinigen("   ")).toBeNull();
    expect(nameBereinigen("  Lia   Marie ")).toBe("Lia Marie");
    expect(nameBereinigen("x".repeat(80))).toHaveLength(40);
  });

  const profil: Profil = { land: "CH", rolle: "schwanger", termin, einwilligungAm: "2026-12-21T10:00:00.000Z", beendetAm: null, vaterFakten: false, mehrlinge: false, geburt: null, nachfrageAb: null };

  test("Geburt und Nachfrage werden gespeichert, alte Profile haben keine", () => {
    const p = { ...profil, geburt: { am: nach(3), name: "Lia" }, nachfrageAb: nach(10) };
    expect(deserialisiere(serialisiere(p))).toEqual(p);
    expect(deserialisiere(serialisiere(profil))?.geburt).toBeNull();
  });

  test("Export nennt Geburt und Name", () => {
    const text = datenExport({ ...profil, geburt: { am: nach(3), name: "Lia" } }, LEER, { taeglich: false, neueWoche: false, stunde: 19, minute: 0 }, { app: "Sprössling", land: "Schweiz", lektion: () => undefined }, new Date());
    expect(text).toContain("Geburt: 29.06.2027, Name: Lia");
  });

  test("Erinnerungsplan ist leer, wenn als beendet übergeben (gilt nach der Geburt)", () => {
    expect(erinnerungsplan({ einstellung: { taeglich: true, neueWoche: true, stunde: 19, minute: 0 }, termin, beendet: true, heute: nach(-30), stunde: 8, minute: 0 })).toEqual([]);
  });
});
describe("Urkunde als PDF (F18.5)", () => {
  const d = { name: "Lia", am: { jahr: 2027, monat: 6, tag: 29 }, mehrlinge: false, lektionen: 3, punkte: 30, kurs: "Kugelzeit", app: "Sprössling" };
  test("enthält Name, Datum und Lektionen", () => {
    const h = urkundeHtml(d);
    for (const t of ["Lia", "geboren am 29. Juni 2027", "3 Lektionen, 30 Punkte"]) expect(h).toContain(t);
  });
  test("Name wird maskiert, ohne Name ein neutraler Titel", () => {
    expect(urkundeHtml({ ...d, name: "<b>x</b>" })).toContain("&lt;b&gt;x&lt;/b&gt;");
    expect(urkundeHtml({ ...d, name: null, mehrlinge: true })).toContain("Willkommen, ihr Kleinen");
  });
});

test("Q-47: Geburtsdatum vor 22+0 wird sanft abgewiesen, mit Verweis auf S-1", () => {
  const termin = { jahr: 2027, monat: 6, tag: 26 };
  const r = pruefeGeburtsdatum(termin, plusTage(termin, -(280 - 21 * 7 - 6)), plusTage(termin, 0));
  expect(r.ok).toBe(false);
  expect(!r.ok && r.vorWoche22).toBe(true);
  expect(pruefeGeburtsdatum(termin, plusTage(termin, -(280 - 22 * 7)), plusTage(termin, 0)).ok).toBe(true);
});

describe("Frühgeborene je Land (F18.4)", () => {
  const basis = dateiQuelle;
  const mit = (status: "entwurf" | "geprueft", quellen: { titel: string; url: string | null; abgerufenAm: string | null }[]) => ({
    ...basis,
    laender: () =>
      basis.laender().map((l) => (l.code === "CH" ? { ...l, status, geprueftVon: "Test", geprueftAm: "2026-12-21", fruehgeborene: [{ name: "Stelle", beschreibung: "Hilfe", telefon: "000", url: null, quellen }] } : l)),
  });
  test("erst sichtbar, wenn das Land fachlich geprüft ist", () => {
    expect(fruehgeborenenStellen(mit("entwurf", [{ titel: "Q", url: "https://x.ch", abgerufenAm: null }]), "CH")).toEqual([]);
    expect(fruehgeborenenStellen(mit("geprueft", [{ titel: "Q", url: "https://x.ch", abgerufenAm: null }]), "CH")).toHaveLength(1);
  });
  test("ohne Quelle mit Link meldet die Prüfung einen Fehler", () => {
    expect(inhaltsfehler(mit("entwurf", [{ titel: "Q", url: null, abgerufenAm: null }])).join("\n")).toContain("Quelle mit Link fehlt");
  });
});

test("T-27: Warnzeichen fürs Wochenbett gibt es für beide Rollen", () => {
  for (const [rolle, id] of Object.entries(WOCHENBETT_WARNZEICHEN)) {
    const l = dateiQuelle.lektionen().find((x) => x.id === id);
    expect(l?.warnzeichen).toBe(true);
    expect(["alle", "beide", rolle]).toContain(l?.zielgruppe);
  }
});

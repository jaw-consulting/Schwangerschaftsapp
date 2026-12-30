import { AppState } from "react-native";
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Land, Lektion, Zielgruppe } from "../inhalte/typen";
import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, wochenpaket } from "../inhalte";
import { Kalenderdatum, alsIso, ausIso, heute } from "../logik/datum";
import { Geburt, spaeterFragen } from "../logik/geburt";
import { ERINNERUNG_AUS, Erinnerung, deserialisiereErinnerung, erinnerungsplan, serialisiereErinnerung } from "../logik/erinnerung";
import { einstiegswoche } from "../logik/schwangerschaft";
import { BriefEintrag, briefBereinigen } from "../logik/brief";
import { antwortBereinigen, Arztfrage, frageBereinigen, freierPlatz } from "../logik/arztfragen";
import { frageLoeschen as frageEntfernen, fragenLaden, frageSpeichern } from "./arztfragen";
import { deserialisiereWuensche, Geburtswuensche, KEINE_WUENSCHE, serialisiereWuensche, WUENSCHE_SCHLUESSEL } from "../logik/geburtswuensche";
import { sicherungEinspielen as einspielen, sicherungSammeln } from "./sicherung";
import { SicherungsInhalt } from "../logik/sicherung";
import { abhaken, deserialisiereTasche, serialisiereTasche, TASCHE_SCHLUESSEL } from "../logik/kliniktasche";
import { BriefArchiv, archivLaden, archivLoeschen, briefeArchivieren, briefeLaden, briefLoeschen, briefSpeichern } from "./briefe";
import {
  AbzeichenId,
  Ereignisse,
  Fortschritt,
  LEER,
  gesehen,
  paketFertig,
  deserialisiereFortschritt,
  lektionAbschliessen as abschliessen,
  meilensteine as meilensteinePruefen,
  schrittMerken,
  serialisiereFortschritt,
} from "../logik/fortschritt";
import { benachrichtigungen } from "./benachrichtigungen";
import { geraeteSpeicher } from "./geraetespeicher";
import { geteilterSpeicher } from "./geteilterSpeicher";
import { installationsMarker } from "./installation";
import { beiNeuinstallationAufraeumen } from "./neuinstallation";
import { ERINNERUNG_SCHLUESSEL, FORTSCHRITT_SCHLUESSEL, Profil, Rolle, allesLoeschen, profilLaden, profilSpeichern } from "./profil";

type Neu = Omit<Profil, "beendetAm" | "geburt" | "nachfrageAb">;

type ProfilWert = {
  /** Heutiges Datum (ISO). Ändert sich um Mitternacht und beim Zurückkehren in die App. */
  tag: string;
  /** Heute als Kalenderdatum. In Seiten statt heute() verwenden, damit sie beim Tageswechsel neu rechnen. */
  heuteDatum: Kalenderdatum;
  geladen: boolean;
  /** Robustheit: Der Speicher liess sich nicht lesen (z. B. Handy noch gesperrt). Dann nie zum Einstieg, sonst würde überschrieben. */
  ladefehler: boolean;
  nochmalLaden(): void;
  profil: Profil | null;
  fortschritt: Fortschritt;
  erinnerung: Erinnerung;
  /** F-09: speichert die Wahl und plant neu. Gibt false zurück, wenn das System keine Benachrichtigungen erlaubt. */
  erinnerungSetzen(e: Erinnerung): Promise<boolean>;
  einrichten(p: Neu): Promise<void>;
  /** A-6: "Baby ist da". */
  babyIstDa(g: Geburt): Promise<void>;
  /** A-6: "Noch schwanger" auf die Nachfrage. */
  nochSchwanger(): Promise<void>;
  terminAendern(t: Kalenderdatum): Promise<void>;
  vaterFaktenAendern(an: boolean): Promise<void>;
  /** S-4 */
  mehrlingeAendern(ja: boolean): Promise<void>;
  landRolleAendern(land: Land, rolle: Rolle): Promise<void>;
  /** Mit archivBehalten (jeder Neubeginn, Testkunden T-40) bleiben die frühen Einträge; nur "Alle Daten löschen" nimmt sie mit. */
  datenLoeschen(optionen?: { archivBehalten?: boolean }): Promise<void>;
  /** F22.1: neu beginnen, die Einträge ans Baby wandern ins Archiv "Frühere Einträge". */
  neuBeginnenMitEintraegen(): Promise<void>;
  fruehere: BriefArchiv[];
  /** F-16: Fragen für den Arzttermin. */
  fragen: Arztfrage[];
  /** Kliniktasche: ids der abgehakten Punkte. */
  /** Antwort aus dem Termin notieren oder (leer) entfernen. */
  frageAntworten: (platz: number, antwort: string) => Promise<void>;
  tasche: string[];
  tascheAbhaken: (id: string, an: boolean) => Promise<void>;
  /** Meine Geburtswünsche (nur auf dem Gerät). */
  wuensche: Geburtswuensche;
  /** Ändert vom neuesten Stand aus, damit schnelle Änderungen nacheinander nichts überschreiben. */
  wuenscheAendern: (aendern: (w: Geburtswuensche) => Geburtswuensche) => Promise<void>;
  /** Sicherung für den Handywechsel: alles sammeln (unverschlüsselt, nur im Speicher) bzw. einspielen und neu laden. */
  sicherungSammeln: () => Promise<SicherungsInhalt>;
  /** Gibt false zurück, wenn Erinnerungen an sind, das neue Handy aber keine Mitteilungen erlaubt (T-69). */
  sicherungEinspielen: (inhalt: SicherungsInhalt) => Promise<boolean>;
  /** QA Q-77/Q-78: Einwilligung im Einstieg vor dem Einspielen, nur im Speicher der laufenden App (nicht über die Adresse). */
  einwilligungFuerSicherung: string | null;
  sicherungEinwilligen: () => void;
  frageHinzufuegen(text: string): Promise<boolean>;
  frageAbhaken(platz: number, erledigt: boolean): Promise<void>;
  frageLoeschen(platz: number): Promise<void>;
  fruehereLoeschen(nr: number): Promise<void>;
  /** S-1: Schwangerschaft beendet. Daten bleiben, bis die Person etwas anderes wählt. */
  schwangerschaftBeenden(): Promise<void>;
  /** Testkunden T-16: ein versehentlich bestätigtes Ende zurücknehmen. Alles andere bleibt, wie es war. */
  endeZuruecknehmen(): Promise<void>;
  lektionSchritt(id: string, schritt: number): void;
  lektionAbschliessen(l: Lektion, paket: Lektion[]): Promise<Ereignisse>;
  meilensteine(woche: number): Promise<AbzeichenId[]>;
  meilensteineGesehen(): void;
  /** F-13: Briefe ans Baby, nur auf diesem Gerät. */
  briefe: BriefEintrag[];
  /** Leerer Text löscht den Eintrag der Woche. */
  briefSchreiben(woche: number, frage: string, text: string): Promise<void>;
};

const Kontext = createContext<ProfilWert | null>(null);
// Lernfortschritt ebenfalls im Schlüsselbund: nur auf diesem Gerät, nicht in iCloud- oder Google-Backups (QA Q-3).
const fortschrittSpeicher = geteilterSpeicher(geraeteSpeicher);
const jetzt = () => new Date().toISOString();

export function ProfilAnbieter({ children }: { children: ReactNode }) {
  const [geladen, setGeladen] = useState(false);
  const [ladefehler, setLadefehler] = useState(false);
  const [versuch, setVersuch] = useState(0);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [fortschritt, setFortschritt] = useState<Fortschritt>(LEER);
  const [erinnerung, setErinnerung] = useState<Erinnerung>(ERINNERUNG_AUS);
  const [briefe, setBriefe] = useState<BriefEintrag[]>([]);
  const [fruehere, setFruehere] = useState<BriefArchiv[]>([]);
  const [fragen, setFragen] = useState<Arztfrage[]>([]);
  const [tasche, setTasche] = useState<string[]>([]);
  const [wuensche, setWuensche] = useState<Geburtswuensche>(KEINE_WUENSCHE);
  const wuenscheJetzt = useRef<Geburtswuensche>(KEINE_WUENSCHE);
  // Aktueller Stand für Schreibvorgänge kurz nacheinander (ohne veraltete Closures).
  const aktuell = useRef<Fortschritt>(LEER);

  useEffect(() => {
    beiNeuinstallationAufraeumen(installationsMarker, geraeteSpeicher, fortschrittSpeicher)
      .then(() =>
        Promise.all([
          profilLaden(geraeteSpeicher),
          fortschrittSpeicher.lesen(FORTSCHRITT_SCHLUESSEL).then(deserialisiereFortschritt),
          geraeteSpeicher.lesen(ERINNERUNG_SCHLUESSEL).then(deserialisiereErinnerung),
          briefeLaden(geraeteSpeicher).catch(() => [] as BriefEintrag[]),
          archivLaden(geraeteSpeicher).catch(() => [] as BriefArchiv[]),
          fragenLaden(geraeteSpeicher).catch(() => [] as Arztfrage[]),
          geraeteSpeicher.lesen(TASCHE_SCHLUESSEL).then(deserialisiereTasche).catch(() => [] as string[]),
          geraeteSpeicher.lesen(WUENSCHE_SCHLUESSEL).then(deserialisiereWuensche).catch(() => KEINE_WUENSCHE),
        ]),
      )
      .then(([p, f, e, b, a, q, t, gw]) => {
        wuenscheJetzt.current = gw;
        setWuensche(gw);
        setFragen(q);
        setTasche(t);
        setFruehere(a);
        setProfil(p);
        setErinnerung(e);
        setBriefe(b);
        aktuell.current = f;
        setFortschritt(f);
      })
      .then(() => setLadefehler(false))
      .catch(() => setLadefehler(true))
      .finally(() => setGeladen(true));
  }, [versuch]);

  const nochmalLaden = useCallback(() => setVersuch((v) => v + 1), []);

  const fortschrittSetzen = useCallback(async (f: Fortschritt) => {
    if (f === aktuell.current) return;
    aktuell.current = f;
    setFortschritt(f);
    await fortschrittSpeicher.schreiben(FORTSCHRITT_SCHLUESSEL, serialisiereFortschritt(f));
  }, []);

  // Zurück in der App (z. B. nach dem Erlauben von Mitteilungen in den Handy-Einstellungen): neu einplanen.
  const [aktiviert, setAktiviert] = useState(0);
  // Robustheit: Neuer Tag (über Mitternacht offen, Rückkehr am nächsten Tag, Zeitzone gewechselt) zeichnet alle Seiten neu.
  const [tag, setTag] = useState(() => alsIso(heute()));
  useEffect(() => {
    const abo = AppState.addEventListener("change", (z) => {
      if (z !== "active") return;
      setAktiviert((n) => n + 1);
      setTag(alsIso(heute()));
    });
    return () => abo.remove();
  }, []);
  useEffect(() => {
    const jetztZeit = new Date();
    const mitternacht = new Date(jetztZeit.getFullYear(), jetztZeit.getMonth(), jetztZeit.getDate() + 1, 0, 0, 5);
    const t = setTimeout(() => setTag(alsIso(heute())), mitternacht.getTime() - jetztZeit.getTime());
    return () => clearTimeout(t);
  }, [tag]);

  // T-57: nur neu einplanen, wenn ein Wochenpaket fertig wird, nicht bei jedem Schritt einer Lektion.
  const fertig = useMemo(() => (profil ? fertigeWochen(fortschritt, profil.land, profil.rolle).join(",") : ""), [fortschritt, profil]);

  // Bei jedem Start und jeder Änderung neu einplanen (Fenster von 28 Tagen, S-1 und S-3 inklusive).
  useEffect(() => {
    if (!geladen) return;
    const jetztDatum = new Date();
    const plan = profil
      ? erinnerungsplan({
          einstellung: erinnerung,
          termin: profil.termin,
          // Nach S-1 und nach der Geburt keine Erinnerungen mehr (S-1, F18.3).
          beendet: profil.beendetAm !== null || profil.geburt !== null,
          heute: heute(jetztDatum),
          stunde: jetztDatum.getHours(),
          minute: jetztDatum.getMinutes(),
          fertigeWochen: fertig ? fertig.split(",").map(Number) : [],
        })
      : [];
    (plan.length ? benachrichtigungen.einplanen(plan) : benachrichtigungen.allesAbsagen()).catch(() => {});
  }, [tag, geladen, ladefehler, nochmalLaden, profil, erinnerung, aktiviert, fertig]);

  const erinnerungSetzen = useCallback(async (e: Erinnerung) => {
    const ein = e.taeglich || e.neueWoche;
    const erlaubt = ein ? await benachrichtigungen.erlaubnisAnfragen() : true;
    await geraeteSpeicher.schreiben(ERINNERUNG_SCHLUESSEL, serialisiereErinnerung(e));
    setErinnerung(e);
    return erlaubt;
  }, []);

  const einrichten = useCallback(async (p: Neu) => {
    const neu: Profil = { ...p, beendetAm: null, geburt: null, nachfrageAb: null };
    await profilSpeichern(geraeteSpeicher, neu);
    setProfil(neu);
  }, []);

  const terminAendern = useCallback(
    async (termin: Kalenderdatum) => {
      if (!profil) return;
      const neu = { ...profil, termin };
      await profilSpeichern(geraeteSpeicher, neu);
      setProfil(neu);
    },
    [profil],
  );

  const babyIstDa = useCallback(
    async (geburt: Geburt) => {
      if (!profil) return;
      const neu = { ...profil, geburt, nachfrageAb: null };
      await benachrichtigungen.allesAbsagen().catch(() => {});
      await profilSpeichern(geraeteSpeicher, neu);
      setProfil(neu);
    },
    [profil],
  );

  const nochSchwanger = useCallback(async () => {
    if (!profil) return;
    const neu = { ...profil, nachfrageAb: spaeterFragen(heute()) };
    await profilSpeichern(geraeteSpeicher, neu);
    setProfil(neu);
  }, [profil]);

  const mehrlingeAendern = useCallback(
    async (mehrlinge: boolean) => {
      if (!profil) return;
      const neu = { ...profil, mehrlinge };
      await profilSpeichern(geraeteSpeicher, neu);
      setProfil(neu);
    },
    [profil],
  );

  // Korrektur aus den Einstellungen. Fortschritt, Album und Briefe bleiben; Erinnerungen werden neu geplant.
  const landRolleAendern = useCallback(
    async (land: Land, rolle: Rolle) => {
      if (!profil) return;
      const neu = { ...profil, land, rolle };
      await profilSpeichern(geraeteSpeicher, neu);
      setProfil(neu);
    },
    [profil],
  );

  const vaterFaktenAendern = useCallback(
    async (vaterFakten: boolean) => {
      if (!profil) return;
      const neu = { ...profil, vaterFakten };
      await profilSpeichern(geraeteSpeicher, neu);
      setProfil(neu);
    },
    [profil],
  );

  const schwangerschaftBeenden = useCallback(async () => {
    if (!profil) return;
    const neu = { ...profil, beendetAm: jetzt() };
    // S-1: sofort keine Erinnerungen mehr, nicht erst beim nächsten Neuberechnen.
    await benachrichtigungen.allesAbsagen().catch(() => {});
    await profilSpeichern(geraeteSpeicher, neu);
    setProfil(neu);
  }, [profil]);

  const briefSchreiben = useCallback(async (woche: number, frage: string, text: string) => {
    const sauber = briefBereinigen(text);
    if (!sauber) {
      await briefLoeschen(geraeteSpeicher, woche);
      setBriefe((alt) => alt.filter((b) => b.woche !== woche));
      return;
    }
    const eintrag: BriefEintrag = { woche, frage, text: sauber, am: jetzt() };
    await briefSpeichern(geraeteSpeicher, eintrag);
    setBriefe((alt) => [...alt.filter((b) => b.woche !== woche), eintrag]);
  }, []);

  const endeZuruecknehmen = useCallback(async () => {
    if (!profil?.beendetAm) return;
    const neu = { ...profil, beendetAm: null };
    await profilSpeichern(geraeteSpeicher, neu);
    // Die Erinnerungen plant die App beim nächsten Neuberechnen wieder, wie vorher eingestellt.
    setProfil(neu);
  }, [profil]);

  const datenLoeschen = useCallback(async ({ archivBehalten = false }: { archivBehalten?: boolean } = {}) => {
    await benachrichtigungen.allesAbsagen().catch(() => {});
    await allesLoeschen(geraeteSpeicher, fortschrittSpeicher, { archivBehalten });
    setErinnerung(ERINNERUNG_AUS);
    setBriefe([]);
    setFragen([]);
    setTasche([]);
    wuenscheJetzt.current = KEINE_WUENSCHE;
    setWuensche(KEINE_WUENSCHE);
    if (!archivBehalten) setFruehere([]);
    aktuell.current = LEER;
    setFortschritt(LEER);
    setProfil(null);
  }, []);

  const neuBeginnenMitEintraegen = useCallback(async () => {
    // Erst ablegen und prüfen (wirft bei Problemen, dann bleibt alles wie es war), danach den Rest löschen.
    await briefeArchivieren(geraeteSpeicher, briefe, profil?.beendetAm ?? null, new Date());
    await benachrichtigungen.allesAbsagen().catch(() => {});
    await allesLoeschen(geraeteSpeicher, fortschrittSpeicher, { archivBehalten: true });
    setFruehere(await archivLaden(geraeteSpeicher).catch(() => [] as BriefArchiv[]));
    setErinnerung(ERINNERUNG_AUS);
    setBriefe([]);
    setFragen([]);
    setTasche([]);
    wuenscheJetzt.current = KEINE_WUENSCHE;
    setWuensche(KEINE_WUENSCHE);
    aktuell.current = LEER;
    setFortschritt(LEER);
    setProfil(null);
  }, [briefe, profil]);

  /** Gibt false zurück, wenn die Liste voll oder der Text leer ist. */
  const frageHinzufuegen = useCallback(
    async (text: string) => {
      const sauber = frageBereinigen(text);
      const platz = freierPlatz(fragen);
      if (!sauber || platz === null) return false;
      const neu: Arztfrage = { platz, text: sauber, erledigt: false, am: new Date().toISOString() };
      await frageSpeichern(geraeteSpeicher, neu);
      setFragen((alt) => [...alt.filter((f) => f.platz !== platz), neu]);
      return true;
    },
    [fragen],
  );

  const frageAbhaken = useCallback(
    async (platz: number, erledigt: boolean) => {
      const f = fragen.find((x) => x.platz === platz);
      if (!f) return;
      const neu = { ...f, erledigt };
      await frageSpeichern(geraeteSpeicher, neu);
      setFragen((alt) => alt.map((x) => (x.platz === platz ? neu : x)));
    },
    [fragen],
  );

  const frageAntworten = useCallback(
    async (platz: number, antwort: string) => {
      const f = fragen.find((x) => x.platz === platz);
      if (!f) return;
      const sauber = antwortBereinigen(antwort);
      const { antwort: _alt, ...ohne } = f;
      const neu: Arztfrage = sauber ? { ...ohne, antwort: sauber } : ohne;
      await frageSpeichern(geraeteSpeicher, neu);
      setFragen((alt) => alt.map((x) => (x.platz === platz ? neu : x)));
    },
    [fragen],
  );

  const frageLoeschen = useCallback(async (platz: number) => {
    await frageEntfernen(geraeteSpeicher, platz);
    setFragen((alt) => alt.filter((x) => x.platz !== platz));
  }, []);

  const tascheAbhaken = useCallback(
    async (id: string, an: boolean) => {
      const neu = abhaken(tasche, id, an);
      await geraeteSpeicher.schreiben(TASCHE_SCHLUESSEL, serialisiereTasche(neu));
      setTasche(neu);
    },
    [tasche],
  );

  const wuenscheAendern = useCallback(async (aendern: (w: Geburtswuensche) => Geburtswuensche) => {
    const neu = aendern(wuenscheJetzt.current);
    wuenscheJetzt.current = neu;
    setWuensche(neu);
    await geraeteSpeicher.schreiben(WUENSCHE_SCHLUESSEL, serialisiereWuensche(neu));
  }, []);

  const sicherungHolen = useCallback(() => sicherungSammeln(geraeteSpeicher, fortschrittSpeicher, new Date()), []);

  const [einwilligungFuerSicherung, setEinwilligungFuerSicherung] = useState<string | null>(null);
  const sicherungEinwilligen = useCallback(() => setEinwilligungFuerSicherung(new Date().toISOString()), []);
  const sicherungZurueck = useCallback(async (inhalt: SicherungsInhalt) => {
    // Nur ohne Profil (Einstieg) die eben gegebene Einwilligung mitschreiben.
    const einwilligungErneutAm = profil ? undefined : (einwilligungFuerSicherung ?? undefined);
    await benachrichtigungen.allesAbsagen().catch(() => {});
    await einspielen(geraeteSpeicher, fortschrittSpeicher, inhalt, einwilligungErneutAm);
    // Neu laden wie beim Start; die Seiten bleiben stehen, bis die Daten da sind.
    setVersuch((v) => v + 1);
    // T-69: Auf dem neuen Handy fehlt die Erlaubnis für Mitteilungen noch.
    const e = deserialisiereErinnerung(inhalt.eintraege[ERINNERUNG_SCHLUESSEL] ?? null);
    if (!e.taeglich && !e.neueWoche) return true;
    const erlaubt = await benachrichtigungen.erlaubnisAnfragen().catch(() => false);
    // Gleich danach einplanen, nicht erst beim nächsten Start (Testkunden-Nachtest T-69).
    if (erlaubt) setAktiviert((n) => n + 1);
    return erlaubt;
  }, [profil, einwilligungFuerSicherung]);

  const fruehereLoeschen = useCallback(async (nr: number) => {
    await archivLoeschen(geraeteSpeicher, nr);
    setFruehere((alt) => alt.filter((a) => a.nr !== nr));
  }, []);

  const lektionSchritt = useCallback(
    (id: string, schritt: number) => {
      fortschrittSetzen(schrittMerken(aktuell.current, id, schritt)).catch(() => {});
    },
    [fortschrittSetzen],
  );

  const lektionAbschliessen = useCallback(
    async (l: Lektion, paket: Lektion[]) => {
      const { fortschritt: neu, ereignisse } = abschliessen(aktuell.current, l, paket, jetzt());
      await fortschrittSetzen(neu);
      return ereignisse;
    },
    [fortschrittSetzen],
  );

  const meilensteine = useCallback(
    async (woche: number) => {
      const { fortschritt: neu, neu: ids } = meilensteinePruefen(aktuell.current, woche, jetzt(), profil ? einstiegswoche(profil.termin, profil.einwilligungAm) : 0);
      await fortschrittSetzen(neu);
      return ids;
    },
    [fortschrittSetzen, profil],
  );

  const meilensteineGesehen = useCallback(() => {
    fortschrittSetzen(gesehen(aktuell.current)).catch(() => {});
  }, [fortschrittSetzen]);

  const wert = useMemo(
    () => ({ tag, heuteDatum: ausIso(tag) ?? heute(), geladen, ladefehler, nochmalLaden, profil, fortschritt, erinnerung, erinnerungSetzen, einrichten, terminAendern, vaterFaktenAendern, mehrlingeAendern, landRolleAendern, babyIstDa, nochSchwanger, datenLoeschen, schwangerschaftBeenden, endeZuruecknehmen, lektionSchritt, lektionAbschliessen, meilensteine, meilensteineGesehen, briefe, briefSchreiben, neuBeginnenMitEintraegen, fruehere, fruehereLoeschen, fragen, frageHinzufuegen, frageAbhaken, frageLoeschen, frageAntworten, tasche, tascheAbhaken, wuensche, wuenscheAendern, sicherungSammeln: sicherungHolen, sicherungEinspielen: sicherungZurueck, einwilligungFuerSicherung, sicherungEinwilligen }),
    [tag, geladen, ladefehler, nochmalLaden, profil, fortschritt, erinnerung, erinnerungSetzen, einrichten, terminAendern, vaterFaktenAendern, mehrlingeAendern, landRolleAendern, babyIstDa, nochSchwanger, datenLoeschen, schwangerschaftBeenden, endeZuruecknehmen, lektionSchritt, lektionAbschliessen, meilensteine, meilensteineGesehen, briefe, briefSchreiben, neuBeginnenMitEintraegen, fruehere, fruehereLoeschen, fragen, frageHinzufuegen, frageAbhaken, frageLoeschen, frageAntworten, tasche, tascheAbhaken, wuensche, wuenscheAendern, sicherungHolen, sicherungZurueck, einwilligungFuerSicherung, sicherungEinwilligen],
  );
  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

export function useProfil(): ProfilWert {
  const w = useContext(Kontext);
  if (!w) throw new Error("useProfil ausserhalb von ProfilAnbieter");
  return w;
}

/** Wochen, deren Paket ganz gemacht ist (T-57). Wochen ohne Lektionen zählen nicht. */
function fertigeWochen(f: Fortschritt, land: Land, rolle: Zielgruppe): number[] {
  const wochen: number[] = [];
  for (let w = ERSTE_WOCHE; w <= LETZTE_WOCHE; w++) {
    const paket = wochenpaket(inhalte, w, land, rolle);
    if (paket.length && paketFertig(f, paket)) wochen.push(w);
  }
  return wochen;
}

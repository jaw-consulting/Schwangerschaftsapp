import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { Lektion } from "../inhalte/typen";
import { Kalenderdatum } from "../logik/datum";
import {
  AbzeichenId,
  Ereignisse,
  Fortschritt,
  LEER,
  gesehen,
  deserialisiereFortschritt,
  lektionAbschliessen as abschliessen,
  meilensteine as meilensteinePruefen,
  schrittMerken,
  serialisiereFortschritt,
} from "../logik/fortschritt";
import { geraeteSpeicher } from "./geraetespeicher";
import { geteilterSpeicher } from "./geteilterSpeicher";
import { installationsMarker } from "./installation";
import { beiNeuinstallationAufraeumen } from "./neuinstallation";
import { FORTSCHRITT_SCHLUESSEL, Profil, allesLoeschen, profilLaden, profilSpeichern } from "./profil";

type ProfilWert = {
  geladen: boolean;
  profil: Profil | null;
  fortschritt: Fortschritt;
  einrichten(p: Omit<Profil, "beendetAm">): Promise<void>;
  terminAendern(t: Kalenderdatum): Promise<void>;
  vaterFaktenAendern(an: boolean): Promise<void>;
  datenLoeschen(): Promise<void>;
  /** S-1: Schwangerschaft beendet. Daten bleiben, bis die Person etwas anderes wählt. */
  schwangerschaftBeenden(): Promise<void>;
  lektionSchritt(id: string, schritt: number): void;
  lektionAbschliessen(l: Lektion, paket: Lektion[]): Promise<Ereignisse>;
  meilensteine(woche: number): Promise<AbzeichenId[]>;
  meilensteineGesehen(): void;
};

const Kontext = createContext<ProfilWert | null>(null);
// Lernfortschritt ebenfalls im Schlüsselbund: nur auf diesem Gerät, nicht in iCloud- oder Google-Backups (QA Q-3).
const fortschrittSpeicher = geteilterSpeicher(geraeteSpeicher);
const jetzt = () => new Date().toISOString();

export function ProfilAnbieter({ children }: { children: ReactNode }) {
  const [geladen, setGeladen] = useState(false);
  const [profil, setProfil] = useState<Profil | null>(null);
  const [fortschritt, setFortschritt] = useState<Fortschritt>(LEER);
  // Aktueller Stand für Schreibvorgänge kurz nacheinander (ohne veraltete Closures).
  const aktuell = useRef<Fortschritt>(LEER);

  useEffect(() => {
    beiNeuinstallationAufraeumen(installationsMarker, geraeteSpeicher, fortschrittSpeicher)
      .then(() => Promise.all([profilLaden(geraeteSpeicher), fortschrittSpeicher.lesen(FORTSCHRITT_SCHLUESSEL).then(deserialisiereFortschritt)]))
      .then(([p, f]) => {
        setProfil(p);
        aktuell.current = f;
        setFortschritt(f);
      })
      .catch(() => setProfil(null))
      .finally(() => setGeladen(true));
  }, []);

  const fortschrittSetzen = useCallback(async (f: Fortschritt) => {
    if (f === aktuell.current) return;
    aktuell.current = f;
    setFortschritt(f);
    await fortschrittSpeicher.schreiben(FORTSCHRITT_SCHLUESSEL, serialisiereFortschritt(f));
  }, []);

  const einrichten = useCallback(async (p: Omit<Profil, "beendetAm">) => {
    const neu = { ...p, beendetAm: null };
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
    await profilSpeichern(geraeteSpeicher, neu);
    setProfil(neu);
  }, [profil]);

  const datenLoeschen = useCallback(async () => {
    await allesLoeschen(geraeteSpeicher, fortschrittSpeicher);
    aktuell.current = LEER;
    setFortschritt(LEER);
    setProfil(null);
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
      const { fortschritt: neu, neu: ids } = meilensteinePruefen(aktuell.current, woche, jetzt());
      await fortschrittSetzen(neu);
      return ids;
    },
    [fortschrittSetzen],
  );

  const meilensteineGesehen = useCallback(() => {
    fortschrittSetzen(gesehen(aktuell.current)).catch(() => {});
  }, [fortschrittSetzen]);

  const wert = useMemo(
    () => ({ geladen, profil, fortschritt, einrichten, terminAendern, vaterFaktenAendern, datenLoeschen, schwangerschaftBeenden, lektionSchritt, lektionAbschliessen, meilensteine, meilensteineGesehen }),
    [geladen, profil, fortschritt, einrichten, terminAendern, vaterFaktenAendern, datenLoeschen, schwangerschaftBeenden, lektionSchritt, lektionAbschliessen, meilensteine, meilensteineGesehen],
  );
  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

export function useProfil(): ProfilWert {
  const w = useContext(Kontext);
  if (!w) throw new Error("useProfil ausserhalb von ProfilAnbieter");
  return w;
}

import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { Kalenderdatum } from "../logik/datum";
import { geraeteSpeicher } from "./geraetespeicher";
import { Profil, allesLoeschen, profilLaden, profilSpeichern } from "./profil";

type ProfilWert = {
  geladen: boolean;
  profil: Profil | null;
  einrichten(p: Profil): Promise<void>;
  terminAendern(t: Kalenderdatum): Promise<void>;
  datenLoeschen(): Promise<void>;
};

const Kontext = createContext<ProfilWert | null>(null);

export function ProfilAnbieter({ children }: { children: ReactNode }) {
  const [geladen, setGeladen] = useState(false);
  const [profil, setProfil] = useState<Profil | null>(null);

  useEffect(() => {
    profilLaden(geraeteSpeicher)
      .then(setProfil)
      .catch(() => setProfil(null))
      .finally(() => setGeladen(true));
  }, []);

  const einrichten = useCallback(async (p: Profil) => {
    await profilSpeichern(geraeteSpeicher, p);
    setProfil(p);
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

  const datenLoeschen = useCallback(async () => {
    await allesLoeschen(geraeteSpeicher);
    setProfil(null);
  }, []);

  const wert = useMemo(
    () => ({ geladen, profil, einrichten, terminAendern, datenLoeschen }),
    [geladen, profil, einrichten, terminAendern, datenLoeschen],
  );
  return <Kontext.Provider value={wert}>{children}</Kontext.Provider>;
}

export function useProfil(): ProfilWert {
  const w = useContext(Kontext);
  if (!w) throw new Error("useProfil ausserhalb von ProfilAnbieter");
  return w;
}

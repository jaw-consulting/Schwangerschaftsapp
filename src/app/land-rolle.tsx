import { useRouter } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { Rolle } from "../daten/profil";
import { Land, inhalte } from "../inhalte";
import { rollenText } from "../logik/rolle";
import { Absatz, Auswahl, Knopf, Seite } from "../ui/bausteine";
import { abstand } from "../ui/stil";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { stile, useThema } from "../ui/thema";

// Korrektur von Land und Rolle (F-01). Alles andere bleibt, nur Inhalte, Notrufnummer und Hilfsangebote richten sich neu aus.
export default function LandRolleAendern() {
  const { farben, text } = useThema();
  const s = useStile();
  const { profil, landRolleAendern } = useProfil();
  const router = useRouter();
  const [land, setLand] = useState<Land | null>(profil?.land ?? null);
  const [rolle, setRolle] = useState<Rolle | null>(profil?.rolle ?? null);
  const [fehler, setFehler] = useState<string | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const geaendert = land !== profil.land || rolle !== profil.rolle;
  const speichern = async () => {
    if (!land || !rolle) return;
    try {
      await landRolleAendern(land, rolle);
      router.back();
    } catch {
      setFehler("Das Speichern hat nicht geklappt. Bitte versuch es noch einmal.");
    }
  };

  return (
    <Seite>
      <View style={s.gruppe}>
        <Text style={text.betont}>Wer bist du?</Text>
        <Auswahl<Rolle>
          optionen={[
            { wert: "schwanger", titel: rollenText("schwanger", !!profil.geburt) },
            { wert: "partner", titel: rollenText("partner", !!profil.geburt) },
          ]}
          wert={rolle}
          onWahl={setRolle}
          beschriftung="Wer bist du?"
        />
      </View>
      <View style={s.gruppe}>
        <Text style={text.betont}>Wo lebst du?</Text>
        <Auswahl<Land> optionen={inhalte.laender().map((l) => ({ wert: l.code, titel: l.name }))} wert={land} onWahl={setLand} beschriftung="Wo lebst du?" />
        <Text style={text.klein}>Notrufnummer, Vorsorge und Hilfsangebote richten sich nach dem Land.</Text>
      </View>
      <Absatz leise>Dein Fortschritt, dein Album und deine Einträge bleiben erhalten.</Absatz>
      <Knopf titel="Speichern" onPress={speichern} deaktiviert={!geaendert} />
      {fehler && <Text style={{ ...text.betont, color: farben.notfall }}>{fehler}</Text>}
    </Seite>
  );
}

const useStile = stile(() => ({
  gruppe: { gap: abstand.s },
}));

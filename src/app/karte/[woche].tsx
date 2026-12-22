import { Redirect, useLocalSearchParams } from "expo-router";
import { Text, View } from "react-native";
import Animated from "react-native-reanimated";
import { useProfil } from "../../daten/ProfilKontext";
import { entwicklungsstufe, inhalte, wocheninhalt } from "../../inhalte";
import { masseText } from "../../logik/anzeige";
import { auftritt } from "../../ui/auftritt";
import { EntwurfHinweis, Karte, Seite, Zwischentitel } from "../../ui/bausteine";
import { Babybild, Fruchtbild } from "../../ui/Bild";
import { wochenbild } from "../../ui/bilder/fruechte";
import { UNGEFAEHR } from "../../ui/SoSiehtEsAus";
import { abstand, radius } from "../../ui/stil";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { stile, useThema } from "../../ui/thema";

/** F-11: Eine gesammelte Wachstumskarte gross. Nach dem Ende einer Schwangerschaft nicht erreichbar (S-1). */
export default function Wachstumskarte() {
  const { farben, text } = useThema();
  const s = useStile();
  const { profil, fortschritt } = useProfil();
  const woche = Number(useLocalSearchParams<{ woche: string }>().woche);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  if (!fortschritt.karten.includes(woche)) return <Redirect href="/album" />;
  const inhalt = wocheninhalt(inhalte, woche, profil.land);
  const stufe = entwicklungsstufe(inhalte, woche);
  const masse = masseText(inhalt);

  return (
    <Seite>
      <Animated.View entering={auftritt()} style={[s.karte, { backgroundColor: farben.felder[wochenbild(woche).feld] }]}>
        <Text style={text.betont}>SSW {woche}</Text>
        <Fruchtbild woche={woche} groesse={190} />
        <Text style={s.titel} accessibilityRole="header">
          So gross wie {inhalt.vergleich}
        </Text>
        {masse && <Text style={text.normal}>{masse}</Text>}
      </Animated.View>
      <Text style={s.satz}>{inhalt.sammelkarte}</Text>
      {inhalt.status === "entwurf" && (
        <View style={s.hinweis}>
          <EntwurfHinweis />
        </View>
      )}
      <Karte style={s.baby}>
        <Zwischentitel>{profil.rolle === "partner" ? "Euer" : "Dein"} Baby in SSW {woche}</Zwischentitel>
        <Babybild woche={woche} groesse={200} />
        <Text style={text.klein}>{UNGEFAEHR}</Text>
        {stufe.status === "entwurf" && <EntwurfHinweis text="Entwurf: Bild noch nicht geprüft" />}
      </Karte>
    </Seite>
  );
}

const useStile = stile(({ text }) => ({
  karte: { borderRadius: radius.l, borderCurve: "continuous", padding: abstand.xl, alignItems: "center", gap: abstand.s },
  titel: { ...text.titel, textAlign: "center" },
  satz: { ...text.normal, textAlign: "center" },
  hinweis: { flexDirection: "row", justifyContent: "center" },
  baby: { alignItems: "center" },
}));

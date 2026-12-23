import { useRef } from "react";
import { ScrollViewInstance, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { entwicklungsstufe, inhalte } from "../inhalte";
import { } from "../logik/datum";
import { anzeigewoche, standAm } from "../logik/schwangerschaft";
import { EntwurfHinweis, Fuss, Karte, Seite } from "../ui/bausteine";
import { Babybild } from "../ui/Bild";
import { UNGEFAEHR } from "../ui/SoSiehtEsAus";
import { abstand, radius, schrift } from "../ui/stil";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { stile, useThema } from "../ui/thema";

/** F-02: Alle Entwicklungsstufen in Bildern. Nach dem Ende einer Schwangerschaft nicht erreichbar (S-1). */
export default function Entwicklung() {
  const { text } = useThema();
  const s = useStile();
  const rolle = useRef<ScrollViewInstance>(null);
  const { profil, heuteDatum } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  const woche = anzeigewoche(standAm(profil.termin, heuteDatum));
  const jetzt = entwicklungsstufe(inhalte, woche).id;
  const stufen = inhalte.entwicklung();

  return (
    <Seite
      rolle={rolle}
      // Fest unten, damit der Hinweis bei jedem Bild sichtbar ist.
      fuss={
        <Fuss>
          <Text style={text.klein}>{UNGEFAEHR}</Text>
          {stufen.some((e) => e.status === "entwurf") && <EntwurfHinweis text="Entwurf: Bilder und Texte noch nicht geprüft" />}
        </Fuss>
      }
    >
      {stufen.map((e) => (
        // Die Seite öffnet bei der aktuellen Stufe, frühere liegen darüber.
        <View key={e.id} onLayout={e.id === jetzt && e !== stufen[0] ? (x) => rolle.current?.scrollTo({ y: x.nativeEvent.layout.y - abstand.l, animated: false }) : undefined}>
          <Karte style={[s.stufe, e.id === jetzt && s.jetzt]}>
            <Babybild woche={e.id === jetzt ? woche : e.von} groesse={200} />
            <View style={s.kopf}>
              <Text style={text.abschnitt}>{e.von === e.bis ? `SSW ${e.von}` : `SSW ${e.von} bis ${e.bis}`}</Text>
              {e.id === jetzt && <Text style={s.marke}>Jetzt</Text>}
            </View>
            <Text style={text.betont}>{e.bezeichnung}</Text>
            <Text style={s.text}>{e.text}</Text>
          </Karte>
        </View>
      ))}
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  stufe: { alignItems: "center", gap: abstand.s },
  jetzt: { borderWidth: 3, borderColor: farben.spross },
  kopf: { flexDirection: "row", alignItems: "center", gap: abstand.s },
  marke: { fontFamily: schrift.titel, fontSize: 14, lineHeight: 19, color: farben.tinte, backgroundColor: farben.sonne, borderRadius: radius.m, overflow: "hidden", paddingHorizontal: 10, paddingVertical: 3 },
  text: { ...text.normal, textAlign: "center" },
}));

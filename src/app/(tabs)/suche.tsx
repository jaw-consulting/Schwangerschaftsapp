import { useState } from "react";
import { Pressable, Text, TextInput, View } from "react-native";
import { useProfil } from "../../daten/ProfilKontext";
import { DarfIch, inhalte, Kurzantwort } from "../../inhalte";
import { suchen } from "../../logik/suche";
import { Absatz, EntwurfHinweis, KeinErsatzHinweis, Seite, Titel } from "../../ui/bausteine";
import { Zeichen } from "../../ui/Bild";
import { Farben } from "../../ui/farben";
import { abstand, radius, schrift } from "../../ui/stil";
import { ZumEinstieg, ZumStart } from "../../ui/umleitung";
import { stile, useThema } from "../../ui/thema";

const antworten = (farben: Farben): Record<Kurzantwort, { text: string; farbe: string; flaeche: string }> => ({
  ja: { text: "Ja", farbe: farben.akzent, flaeche: farben.akzentFlaeche },
  vorsicht: { text: "Mit Vorsicht", farbe: farben.entwurf, flaeche: farben.entwurfFlaeche },
  nein: { text: "Besser meiden", farbe: farben.notfall, flaeche: farben.notfallFlaeche },
});

/** F-05: Nachschlagen "Darf ich ...?" (Lebensmittel, Bewegung, Alltag, Medikamente mit "frag nach"). */
export default function Suche() {
  const { farben } = useThema();
  const s = useStile();
  const { profil } = useProfil();
  const [text, setText] = useState("");
  const [offen, setOffen] = useState<string | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const treffer = suchen(inhalte.darfIch(), text, profil.land);

  return (
    <Seite
      inTabs
      kopf={
        <View style={s.oben}>
          <Titel>Darf ich …?</Titel>
          <View style={s.suchfeld}>
            <Zeichen name="lupe" farbe={farben.textLeise} />
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="Sushi, Kaffee, joggen"
              placeholderTextColor={farben.textLeise}
              autoCorrect={false}
              clearButtonMode="while-editing"
              returnKeyType="search"
              accessibilityLabel="Suche: Darf ich …?"
              style={s.feld}
            />
          </View>
        </View>
      }
    >
      {treffer.length === 0 ? (
        <Absatz>Dazu haben wir noch keinen Eintrag. Frag am besten deine Ärztin, deinen Arzt oder deine Hebamme.</Absatz>
      ) : (
        <View style={s.liste}>
          {treffer.map((e) => (
            <Eintrag key={e.id} e={e} offen={offen === e.id} onPress={() => setOffen(offen === e.id ? null : e.id)} />
          ))}
        </View>
      )}
      <KeinErsatzHinweis />
    </Seite>
  );
}

function Eintrag({ e, offen, onPress }: { e: DarfIch; offen: boolean; onPress: () => void }) {
  const { farben } = useThema();
  const s = useStile();
  const a = antworten(farben)[e.kurzantwort];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ expanded: offen }} style={({ pressed }) => [s.eintrag, pressed && s.gedrueckt]}>
      <View style={s.kopf}>
        <Text style={s.frage}>{e.frage}</Text>
        <Text style={[s.marke, { color: a.farbe, backgroundColor: a.flaeche }]}>{a.text}</Text>
      </View>
      {offen && (
        <View style={s.antwort}>
          <Absatz>{e.erklaerung}</Absatz>
          {e.kategorie === "medikament" && <Text style={s.medikament}>Frag deine Ärztin, Hebamme oder Apotheke, bevor du ein Medikament nimmst.</Text>}
          {e.status === "entwurf" ? <EntwurfHinweis /> : <Text style={s.leise}>Geprüft von {e.geprueftVon} am {e.geprueftAm}</Text>}
        </View>
      )}
    </Pressable>
  );
}

const useStile = stile(({ farben, text: textstil }) => ({
  oben: { paddingHorizontal: abstand.xl, paddingBottom: abstand.s, minHeight: 60, gap: abstand.s, paddingTop: 13 },
  suchfeld: { flexDirection: "row", alignItems: "center", gap: abstand.s, borderWidth: 2, borderColor: farben.rahmen, borderRadius: radius.voll, paddingHorizontal: abstand.l, backgroundColor: farben.flaeche },
  feld: { flex: 1, minWidth: 0, minHeight: 50, fontFamily: schrift.text, fontSize: 17, color: farben.text },
  liste: { gap: 10 },
  eintrag: { backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous", padding: abstand.l, gap: abstand.m },
  gedrueckt: { opacity: 0.65 },
  kopf: { flexDirection: "row", alignItems: "center", gap: 10 },
  frage: { ...textstil.betont, flex: 1 },
  marke: { fontFamily: schrift.textFett, fontSize: 14, lineHeight: 19, paddingHorizontal: 11, paddingVertical: 4, borderRadius: 13, overflow: "hidden" },
  antwort: { gap: abstand.m },
  medikament: textstil.betont,
  leise: textstil.klein,
}));

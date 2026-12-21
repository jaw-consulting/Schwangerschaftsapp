import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { DarfIch, inhalte, Kurzantwort } from "../inhalte";
import { suchen } from "../logik/suche";
import { Absatz, EntwurfHinweis, KeinErsatzHinweis, Seite } from "../ui/bausteine";
import { farben } from "../ui/farben";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const ANTWORT: Record<Kurzantwort, { text: string; farbe: string; flaeche: string }> = {
  ja: { text: "Ja", farbe: "#2E6B3F", flaeche: "#EAF4EC" },
  vorsicht: { text: "Mit Vorsicht", farbe: farben.entwurf, flaeche: farben.entwurfFlaeche },
  nein: { text: "Besser meiden", farbe: farben.notfall, flaeche: farben.notfallFlaeche },
};

/** F-05: Nachschlagen "Darf ich ...?" (Lebensmittel, Bewegung, Alltag, Medikamente mit "frag nach"). */
export default function Suche() {
  const { profil } = useProfil();
  const [text, setText] = useState("");
  const [offen, setOffen] = useState<string | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const treffer = suchen(inhalte.darfIch(), text, profil.land);

  return (
    <Seite>
      <TextInput
        value={text}
        onChangeText={setText}
        placeholder="Darf ich … zum Beispiel Sushi, Kaffee, joggen"
        autoCorrect={false}
        clearButtonMode="while-editing"
        returnKeyType="search"
        accessibilityLabel="Suche: Darf ich …?"
        style={s.feld}
      />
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
  const a = ANTWORT[e.kurzantwort];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityState={{ expanded: offen }} style={s.eintrag}>
      <View style={s.kopf}>
        <Text style={s.frage}>{e.frage}</Text>
        <Text style={[s.marke, { color: a.farbe, backgroundColor: a.flaeche }]}>{a.text}</Text>
      </View>
      {offen && (
        <View style={{ gap: 8 }}>
          <Absatz>{e.erklaerung}</Absatz>
          {e.kategorie === "medikament" && <Text style={s.medikament}>Frag deine Ärztin, Hebamme oder Apotheke, bevor du ein Medikament nimmst.</Text>}
          {e.status === "entwurf" ? <EntwurfHinweis /> : <Text style={s.leise}>Geprüft von {e.geprueftVon} am {e.geprueftAm}</Text>}
        </View>
      )}
    </Pressable>
  );
}

const s = StyleSheet.create({
  feld: { borderWidth: 1, borderColor: farben.rahmen, borderRadius: 14, padding: 14, fontSize: 17, backgroundColor: farben.flaeche, color: farben.text },
  liste: { gap: 10 },
  eintrag: { backgroundColor: farben.flaeche, borderRadius: 16, padding: 14, gap: 10, borderWidth: 1, borderColor: farben.rahmen },
  kopf: { flexDirection: "row", alignItems: "center", gap: 10 },
  frage: { flex: 1, fontSize: 16, fontWeight: "600", color: farben.text },
  marke: { fontSize: 13, fontWeight: "700", paddingHorizontal: 10, paddingVertical: 4, borderRadius: 10, overflow: "hidden" },
  medikament: { fontSize: 15, fontWeight: "600", color: farben.text },
  leise: { fontSize: 13, color: farben.textLeise },
});

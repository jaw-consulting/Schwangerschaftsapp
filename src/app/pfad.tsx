import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, Lektion, wochenpaket } from "../inhalte";
import { heute } from "../logik/datum";
import { Fortschritt, istAbgeschlossen } from "../logik/fortschritt";
import { anzeigewoche, LETZTE_ANZEIGEWOCHE, standAm } from "../logik/schwangerschaft";
import { Absatz, Seite } from "../ui/bausteine";
import { farben } from "../ui/farben";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const VORSCHAU_WOCHEN = 2;

/** F-03 / A-2 / A-3: Wochenpakete als Pfad. Aktuelle Woche offen, künftige gesperrt, frühere freiwillig. */
export default function Pfad() {
  const { profil, fortschritt } = useProfil();
  const router = useRouter();
  const [frueherOffen, setFrueherOffen] = useState(false);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const woche = anzeigewoche(standAm(profil.termin, heute()));
  const paket = (w: number) => wochenpaket(inhalte, w, profil.land, profil.rolle);
  const frueher: number[] = [];
  for (let w = woche - 1; w >= ERSTE_WOCHE; w--) if (paket(w).length) frueher.push(w);
  const kommend = Array.from({ length: VORSCHAU_WOCHEN }, (_, i) => woche + i + 1).filter((w) => w <= LETZTE_ANZEIGEWOCHE);

  return (
    <Seite>
      <Text style={s.abschnitt}>SSW {woche} · diese Woche</Text>
      {paket(woche).length ? (
        <Stationen lektionen={paket(woche)} fortschritt={fortschritt} onOeffnen={(id) => router.push(`/lektion/${id}`)} />
      ) : (
        <Absatz leise>Für diese Woche entstehen die Lektionen gerade.</Absatz>
      )}

      {kommend.map((w) => (
        <View key={w} style={s.gesperrt} accessibilityLabel={`SSW ${w}, gesperrt bis SSW ${w}`}>
          <Text style={s.schloss}>🔒</Text>
          <View style={{ flex: 1 }}>
            <Text style={s.gesperrtTitel}>SSW {w}</Text>
            <Text style={s.leise}>ab SSW {w} verfügbar</Text>
          </View>
        </View>
      ))}

      {frueher.length > 0 && (
        <View style={s.frueher}>
          <Pressable onPress={() => setFrueherOffen(!frueherOffen)} accessibilityRole="button" accessibilityState={{ expanded: frueherOffen }}>
            <Text style={s.frueherKnopf}>{frueherOffen ? "Frühere Wochen ausblenden" : "Frühere Wochen ansehen"}</Text>
          </Pressable>
          {frueherOffen && (
            <>
              <Absatz leise>Ganz freiwillig, wenn dich ein Thema interessiert.</Absatz>
              {frueher.map((w) => (
                <View key={w} style={{ gap: 8 }}>
                  <Text style={s.abschnitt}>SSW {w}</Text>
                  <Stationen lektionen={paket(w)} fortschritt={fortschritt} onOeffnen={(id) => router.push(`/lektion/${id}`)} />
                </View>
              ))}
            </>
          )}
        </View>
      )}
    </Seite>
  );
}

function Stationen({ lektionen, fortschritt, onOeffnen }: { lektionen: Lektion[]; fortschritt: Fortschritt; onOeffnen: (id: string) => void }) {
  return (
    <View style={s.stationen}>
      {lektionen.map((l, i) => {
        const fertig = istAbgeschlossen(fortschritt, l.id);
        const angefangen = !fertig && l.id in fortschritt.angefangen;
        return (
          <Pressable
            key={l.id}
            onPress={() => onOeffnen(l.id)}
            accessibilityRole="button"
            accessibilityLabel={`${l.titel}${fertig ? ", gemacht" : angefangen ? ", angefangen" : ""}`}
            style={({ pressed }) => [s.station, i % 2 === 1 && s.versetzt, pressed && { opacity: 0.7 }]}
          >
            <View style={[s.kreis, fertig && s.kreisFertig, angefangen && s.kreisAngefangen]}>
              <Text style={[s.kreisText, fertig && s.kreisTextFertig]}>{fertig ? "✓" : i + 1}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={s.titel}>{l.titel}</Text>
              <Text style={s.leise}>
                {l.thema}
                {angefangen ? " · weitermachen" : ""}
              </Text>
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  abschnitt: { fontSize: 18, fontWeight: "700", color: farben.text },
  stationen: { gap: 10 },
  station: { flexDirection: "row", alignItems: "center", gap: 12, backgroundColor: farben.flaeche, borderRadius: 16, padding: 12, borderWidth: 1, borderColor: farben.rahmen, marginRight: 24 },
  versetzt: { marginLeft: 24, marginRight: 0 },
  kreis: { width: 40, height: 40, borderRadius: 20, borderWidth: 2, borderColor: farben.akzent, alignItems: "center", justifyContent: "center" },
  kreisFertig: { backgroundColor: farben.akzent },
  kreisAngefangen: { borderStyle: "dashed" },
  kreisText: { color: farben.akzent, fontWeight: "700", fontSize: 16 },
  kreisTextFertig: { color: farben.akzentText },
  titel: { fontSize: 16, fontWeight: "600", color: farben.text },
  leise: { fontSize: 13, color: farben.textLeise },
  gesperrt: { flexDirection: "row", alignItems: "center", gap: 12, padding: 12, borderRadius: 16, borderWidth: 1, borderColor: farben.rahmen, borderStyle: "dashed" },
  schloss: { fontSize: 20 },
  gesperrtTitel: { fontSize: 16, fontWeight: "600", color: farben.textLeise },
  frueher: { gap: 10, marginTop: 8 },
  frueherKnopf: { color: farben.akzent, fontSize: 16, fontWeight: "600" },
});

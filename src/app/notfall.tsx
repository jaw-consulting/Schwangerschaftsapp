import { Linking, StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte } from "../inhalte";
import { Absatz, Knopf, Seite, Titel } from "../ui/bausteine";
import { farben } from "../ui/farben";

export default function Notfall() {
  const { profil } = useProfil();
  const laender = inhalte.laender();
  // Eigenes Land zuerst; vor dem Einstieg alle Länder.
  const anzeigen = profil ? laender.filter((l) => l.code === profil.land) : laender;

  return (
    <Seite>
      <View style={s.box}>
        <Titel>Warnzeichen & Notfall</Titel>
        <Text style={s.wichtig}>
          Bei Blutungen, starken Schmerzen, Fruchtwasserabgang oder weniger Kindsbewegungen: Melde dich sofort bei deiner Ärztin, deinem Arzt oder
          deiner Hebamme, oder ruf den Notruf.
        </Text>
      </View>
      {anzeigen.map((l) => (
        <View key={l.code} style={s.land}>
          <Absatz>
            {l.name}: {l.notrufName} {l.notruf}
          </Absatz>
          {l.notrufAlternativ && <Absatz leise>oder {l.notrufAlternativ} (europäischer Notruf)</Absatz>}
          <Knopf titel={`${l.notruf} anrufen`} art="gefahr" onPress={() => Linking.openURL(`tel:${l.notruf}`)} />
        </View>
      ))}
      <Absatz leise>Wenn du unsicher bist, ruf lieber einmal zu viel an. Dafür sind Ärztinnen, Ärzte und Hebammen da.</Absatz>
    </Seite>
  );
}

const s = StyleSheet.create({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: 16, padding: 18, gap: 10 },
  wichtig: { fontSize: 17, lineHeight: 24, color: farben.text, fontWeight: "600" },
  land: { gap: 8 },
});

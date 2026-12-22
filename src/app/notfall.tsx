import { Linking, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte } from "../inhalte";
import { Absatz, Knopf, Seite, Titel } from "../ui/bausteine";
import { radius } from "../ui/stil";
import { stile } from "../ui/thema";

export default function Notfall() {
  const s = useStile();
  const { profil } = useProfil();
  const laender = inhalte.laender();
  // Eigenes Land zuerst; vor dem Einstieg alle Länder.
  const anzeigen = profil ? laender.filter((l) => l.code === profil.land) : laender;

  return (
    <Seite>
      <View style={s.box}>
        <Titel>Sofort Hilfe holen</Titel>
        <Text style={s.wichtig}>
          Bei Blutungen, starken Schmerzen, Fruchtwasserabgang, weniger Kindsbewegungen, starken Kopfschmerzen oder Sehstörungen wie Flimmern, oder wenn der Bauch vor der
          37. Woche regelmässig hart wird: Melde dich sofort bei deiner Ärztin, deinem Arzt oder deiner Hebamme, oder ruf den Notruf.
        </Text>
      </View>
      {anzeigen.map((l) => (
        <View key={l.code} style={s.land}>
          <Absatz>
            {l.name}: {l.notrufName} {l.notruf}
          </Absatz>
          {l.notrufAlternativ && <Absatz leise>oder {l.notrufAlternativ} (europäischer Notruf)</Absatz>}
          <Knopf titel={`${l.notruf} anrufen`} art="notruf" symbol="telefon" onPress={() => Linking.openURL(`tel:${l.notruf}`)} />
        </View>
      ))}
      <Absatz leise>Wenn du unsicher bist, ruf lieber einmal zu viel an. Dafür sind Ärztinnen, Ärzte und Hebammen da.</Absatz>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: radius.l, borderCurve: "continuous", padding: 20, gap: 10 },
  wichtig: text.betont,
  land: { gap: 8 },
}));

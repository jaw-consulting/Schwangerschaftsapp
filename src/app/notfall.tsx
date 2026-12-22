import { Linking, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, Landinfo } from "../inhalte";
import { Absatz, Fuss, Knopf, Seite, Titel } from "../ui/bausteine";
import { radius } from "../ui/stil";
import { stile } from "../ui/thema";

/** Warnzeichen aus dem Redaktionsleitfaden 5 (S-5). Entwurf, bis die Hebamme gegengelesen hat. */
const WARNZEICHEN = [
  "Blutungen",
  "starken Schmerzen",
  "Fruchtwasserabgang",
  "weniger Kindsbewegungen",
  "starken Kopfschmerzen",
  "Sehstörungen wie Flimmern",
  "einem Bauch, der vor der 37. Woche regelmässig hart wird",
];

export default function Notfall() {
  const s = useStile();
  const { profil } = useProfil();
  const laender = inhalte.laender();
  // Eigenes Land zuerst; vor dem Einstieg alle Länder.
  const anzeigen = profil ? laender.filter((l) => l.code === profil.land) : laender;

  return (
    // Ist das Land bekannt, bleibt der Anruf unten fest, damit er auch auf kleinen Handys ohne Scrollen da ist.
    <Seite
      fuss={
        profil && (
          <Fuss>
            {anzeigen.map((l) => (
              <Notruf key={l.code} l={l} />
            ))}
          </Fuss>
        )
      }
    >
      <View style={s.box}>
        <Titel>Sofort Hilfe holen</Titel>
        <Text style={s.wichtig}>Melde dich sofort bei deiner Ärztin, deinem Arzt oder deiner Hebamme, oder ruf den Notruf bei:</Text>
        {WARNZEICHEN.map((w) => (
          <View key={w} style={s.zeile}>
            <View style={s.punkt} />
            <Text style={s.zeichen}>{w}</Text>
          </View>
        ))}
      </View>
      {!profil && anzeigen.map((l) => <Notruf key={l.code} l={l} />)}
      <Absatz leise>Wenn du unsicher bist, ruf lieber einmal zu viel an. Dafür sind Ärztinnen, Ärzte und Hebammen da.</Absatz>
    </Seite>
  );
}

function Notruf({ l }: { l: Landinfo }) {
  const s = useStile();
  return (
    <View style={s.land}>
      <Absatz>
        {l.name}: {l.notrufName} {l.notruf}
      </Absatz>
      {l.notrufAlternativ && <Absatz leise>oder {l.notrufAlternativ} (europäischer Notruf)</Absatz>}
      <Knopf titel={`${l.notruf} anrufen`} art="notruf" symbol="telefon" onPress={() => Linking.openURL(`tel:${l.notruf}`)} />
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: radius.l, borderCurve: "continuous", padding: 20, gap: 10 },
  wichtig: text.betont,
  zeile: { flexDirection: "row", gap: 10 },
  punkt: { width: 7, height: 7, borderRadius: 4, backgroundColor: farben.notfall, marginTop: 9 },
  zeichen: { ...text.betont, flex: 1 },
  land: { gap: 8 },
}));

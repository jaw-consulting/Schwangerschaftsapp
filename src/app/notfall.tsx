import { useRouter } from "expo-router";
import { Linking, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, Landinfo } from "../inhalte";
import { WOCHENBETT_WARNZEICHEN } from "../logik/geburt";
import { Absatz, Fuss, Knopf, Seite, Titel } from "../ui/bausteine";
import { radius } from "../ui/stil";
import { stile } from "../ui/thema";

/**
 * Warnzeichen aus dem Redaktionsleitfaden 5 (S-5), in einfachen Worten (Testkunden T-48): Das Fachwort bleibt dabei.
 * Entwurf, bis die Hebamme gegengelesen hat. Dieselben Zeichen stehen in ui/NotfallHinweis.tsx.
 */
const WARNZEICHEN = [
  "Blutungen",
  "starke Schmerzen",
  "Flüssigkeit läuft aus der Scheide (Fruchtwasser)",
  "das Baby bewegt sich weniger als sonst",
  "starke Kopfschmerzen",
  "Sehstörungen: Blitze, Flimmern oder unscharfes Sehen",
  "der Bauch wird vor der 37. Woche regelmässig hart",
];

export default function Notfall() {
  const s = useStile();
  const router = useRouter();
  const { profil } = useProfil();
  const laender = inhalte.laender();
  const land = profil && laender.find((l) => l.code === profil.land);

  return (
    // Der Anruf bleibt unten fest, damit er auch auf kleinen Handys und vor dem Einstieg ohne Scrollen da ist.
    <Seite
      fuss={
        <Fuss>
          {land ? (
            <>
              <Angaben l={land} />
              <Knopf titel={`${land.notruf} anrufen`} art="notruf" symbol="telefon" onPress={() => anrufen(land.notruf)} />
            </>
          ) : (
            <View style={s.nummern}>
              {[...new Set(laender.map((l) => l.notruf))].map((nummer) => {
                const orte = laender.filter((l) => l.notruf === nummer).map((l) => l.name).join(", ");
                return (
                  <View key={nummer} style={s.nummer}>
                    <Text style={s.orte} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
                      {orte}
                    </Text>
                    <Knopf titel={nummer} ansage={`${nummer} anrufen, ${orte}`} art="notruf" symbol="telefon" onPress={() => anrufen(nummer)} />
                  </View>
                );
              })}
            </View>
          )}
        </Fuss>
      }
    >
      <View style={s.box}>
        <Titel>Sofort Hilfe holen</Titel>
        <Text style={s.wichtig}>Melde dich sofort bei deiner Ärztin, deinem Arzt oder deiner Hebamme, oder ruf den Notruf an, wenn du eines davon bemerkst:</Text>
        <View role="list" style={s.liste}>
          {WARNZEICHEN.map((w) => (
            <View key={w} style={s.zeile} role="listitem">
              <View style={s.punkt} />
              <Text style={s.zeichen}>{w}</Text>
            </View>
          ))}
        </View>
      </View>
      {/* Die Liste oben gilt für die Schwangerschaft. Eigene Zeichen fürs Wochenbett prüft die Hebamme (T-27). */}
      {profil?.geburt && !profil.beendetAm && <Knopf titel="Warnzeichen nach der Geburt" art="gefahr" onPress={() => router.push(`/lektion/${WOCHENBETT_WARNZEICHEN[profil.rolle]}`)} />}
      {!land && laender.map((l) => <Angaben key={l.code} l={l} />)}
      <Absatz leise>Wenn du unsicher bist, ruf lieber einmal zu viel an. Dafür sind Ärztinnen, Ärzte und Hebammen da.</Absatz>
    </Seite>
  );
}

const anrufen = (nummer: string) => Linking.openURL(`tel:${nummer}`);

function Angaben({ l }: { l: Landinfo }) {
  return (
    <View>
      <Absatz>
        {l.name}: {l.notrufName} {l.notruf}
      </Absatz>
      {l.notrufAlternativ && <Absatz leise>oder {l.notrufAlternativ} (europäischer Notruf)</Absatz>}
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  box: { backgroundColor: farben.notfallFlaeche, borderRadius: radius.l, borderCurve: "continuous", padding: 20, gap: 10 },
  wichtig: text.betont,
  liste: { gap: 10 },
  zeile: { flexDirection: "row", gap: 10 },
  punkt: { width: 7, height: 7, borderRadius: 4, backgroundColor: farben.notfall, marginTop: 9 },
  zeichen: { ...text.betont, flex: 1 },
  nummern: { flexDirection: "row", alignItems: "flex-end", gap: 12 },
  nummer: { flex: 1, gap: 6 },
  orte: { ...text.kleinBetont, textAlign: "center" },
}));

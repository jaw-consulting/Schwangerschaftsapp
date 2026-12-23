import { useRouter } from "expo-router";
import { Text } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { briefFrage, briefFrageText, inhalte } from "../inhalte";
import { } from "../logik/datum";
import { standAm } from "../logik/schwangerschaft";
import { Absatz, EntwurfHinweis, Karte, Knopf, Zwischentitel } from "./bausteine";
import { useThema } from "./thema";

/**
 * F-13: Wochenfrage für die Wochenseite. Nicht nach einem Verlust (S-1); nach der Geburt nur der Weg zu den Einträgen.
 * Antworten ist freiwillig; die Karte drängt nicht und zählt keine Punkte.
 */
export function BriefKarte({ ohneEntwurf }: { /** Der Hinweis steht schon für die ganze Seite. */ ohneEntwurf?: boolean }) {
  const { text } = useThema();
  const router = useRouter();
  const { profil, briefe, heuteDatum } = useProfil();
  if (!profil || profil.beendetAm) return null;
  // Testkunden T-35: nach der Geburt keine neuen Fragen, aber die Einträge bleiben von der Startseite aus erreichbar.
  if (profil.geburt) {
    if (!briefe.length) return null;
    return (
      <Karte>
        <Zwischentitel>Brief ans Baby</Zwischentitel>
        <Text style={text.klein}>{briefe.length === 1 ? "1 Eintrag" : `${briefe.length} Einträge`}, nur auf diesem Gerät.</Text>
        <Knopf titel="Ansehen" art="neben" onPress={() => router.push("/brief")} />
      </Karte>
    );
  }
  const woche = standAm(profil.termin, heuteDatum).woche;
  const vorlage = briefFrage(inhalte, woche);
  if (!vorlage) return null;
  const eintrag = briefe.find((b) => b.woche === woche);
  return (
    <Karte>
      <Zwischentitel>Brief ans Baby</Zwischentitel>
      <Absatz>{eintrag?.frage ?? briefFrageText(vorlage, profil.rolle, profil.mehrlinge)}</Absatz>
      {eintrag ? (
        <Text style={text.klein} numberOfLines={2}>
          {eintrag.text}
        </Text>
      ) : (
        <Text style={text.klein}>Freiwillig, ein Satz genügt. Bleibt auf diesem Gerät.</Text>
      )}
      <Knopf titel={eintrag ? "Ansehen" : "Schreiben"} art="neben" onPress={() => router.push({ pathname: "/brief/[woche]", params: { woche: String(woche) } })} />
      {vorlage.status === "entwurf" && !eintrag && !ohneEntwurf && <EntwurfHinweis />}
    </Karte>
  );
}

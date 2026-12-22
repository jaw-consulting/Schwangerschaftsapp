import { useRouter } from "expo-router";
import { Text } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { briefFrage, briefFrageText, inhalte } from "../inhalte";
import { heute } from "../logik/datum";
import { standAm } from "../logik/schwangerschaft";
import { Absatz, EntwurfHinweis, Karte, Knopf, Zwischentitel } from "./bausteine";
import { useThema } from "./thema";

/**
 * F-13: Wochenfrage für die Wochenseite. Nicht nach einem Verlust (S-1) und nicht nach der Geburt.
 * Antworten ist freiwillig; die Karte drängt nicht und zählt keine Punkte.
 */
export function BriefKarte({ ohneEntwurf }: { /** Der Hinweis steht schon für die ganze Seite. */ ohneEntwurf?: boolean }) {
  const { text } = useThema();
  const router = useRouter();
  const { profil, briefe } = useProfil();
  if (!profil || profil.beendetAm || profil.geburt) return null;
  const woche = standAm(profil.termin, heute()).woche;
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

import { Link, useRouter } from "expo-router";
import { Alert, StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, landinfo } from "../inhalte";
import { alsText } from "../logik/datum";
import { endeEintrag } from "../logik/texte";
import { Absatz, Karte, Knopf, Seite } from "../ui/bausteine";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { farben } from "../ui/farben";
import { APP_NAME } from "../marke";

export default function Einstellungen() {
  const { profil, datenLoeschen } = useProfil();
  const router = useRouter();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const loeschenFragen = () =>
    Alert.alert(
      "Alle Daten löschen?",
      "Land, Rolle, Geburtstermin und dein Lernfortschritt werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.",
      [
        { text: "Abbrechen", style: "cancel" },
        {
          text: "Löschen",
          style: "destructive",
          onPress: async () => {
            try {
              await datenLoeschen();
              if (router.canDismiss()) router.dismissAll();
              router.replace("/einstieg");
            } catch {
              Alert.alert("Das Löschen hat nicht geklappt", "Bitte versuch es noch einmal.");
            }
          },
        },
      ],
    );

  return (
    <Seite>
      <Karte>
        <Zeile name="Land" wert={landinfo(inhalte, profil.land).name} />
        <Zeile name="Rolle" wert={profil.rolle === "schwanger" ? "Ich bin schwanger" : "Mein:e Partner:in ist schwanger"} />
        <Zeile name="Geburtstermin" wert={alsText(profil.termin)} />
        <Link href="/termin" style={s.link}>
          Geburtstermin ändern
        </Link>
      </Karte>

      <Link href="/notfall" style={[s.link, { color: farben.notfall }]}>
        Warnzeichen & Notfall
      </Link>
      <Link href="/datenschutz" style={s.link}>
        Datenschutz
      </Link>

      <Link href="/beenden" style={s.leiseLink}>
        {endeEintrag(profil.rolle)}
      </Link>

      <View style={s.loeschen}>
        <Absatz leise>Deine Daten liegen nur auf diesem Gerät. Wenn du sie löschst, startet {APP_NAME} wieder mit dem Einstieg.</Absatz>
        <Knopf titel="Alle Daten löschen" art="gefahr" onPress={loeschenFragen} />
      </View>
    </Seite>
  );
}

function Zeile({ name, wert }: { name: string; wert: string }) {
  return (
    <View style={s.zeile}>
      <Text style={s.name}>{name}</Text>
      <Text style={s.wert}>{wert}</Text>
    </View>
  );
}

const s = StyleSheet.create({
  zeile: { flexDirection: "row", justifyContent: "space-between", gap: 12 },
  name: { fontSize: 15, color: farben.textLeise },
  wert: { fontSize: 15, color: farben.text, fontWeight: "600", flexShrink: 1, textAlign: "right" },
  link: { color: farben.akzent, fontSize: 16 },
  leiseLink: { color: farben.textLeise, fontSize: 15 },
  loeschen: { gap: 10, marginTop: 16 },
});

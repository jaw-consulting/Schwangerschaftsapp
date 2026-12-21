import { useRouter } from "expo-router";
import { Alert, StyleSheet, Switch, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, landinfo } from "../inhalte";
import { alsText } from "../logik/datum";
import { uhrzeitText } from "../logik/erinnerung";
import { endeEintrag, geburtTexte } from "../logik/texte";
import { APP_NAME } from "../marke";
import { Absatz, Karte, Knopf, Listenzeile, Seite } from "../ui/bausteine";
import { farben } from "../ui/farben";
import { abstand, text } from "../ui/stil";
import { useDatenExport } from "../ui/datenExport";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

export default function Einstellungen() {
  const { profil, erinnerung, datenLoeschen, vaterFaktenAendern, mehrlingeAendern } = useProfil();
  const exportieren = useDatenExport();
  const router = useRouter();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const vaterFaktenUmschalten = (an: boolean) => {
    vaterFaktenAendern(an).catch(() => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal."));
  };

  const loeschenFragen = () =>
    Alert.alert(
      "Alle Daten löschen?",
      "Land, Rolle, Geburtstermin, Erinnerungen und dein Lernfortschritt werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.",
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
      <Karte style={s.liste}>
        <Listenzeile titel="Geburtstermin" wert={alsText(profil.termin)} onPress={() => router.push("/termin")} />
        <View style={s.linie} />
        <Listenzeile titel="Land" wert={landinfo(inhalte, profil.land).name} />
        <View style={s.linie} />
        <Listenzeile titel="Rolle" wert={profil.rolle === "schwanger" ? "Ich bin schwanger" : "Mein:e Partner:in ist schwanger"} />
        <View style={s.linie} />
        <View style={s.schalter}>
          <Text style={s.schalterText}>Wochenfakten auch zum Vater</Text>
          <Switch accessibilityLabel="Wochenfakten auch zum Vater" value={profil.vaterFakten} onValueChange={vaterFaktenUmschalten} trackColor={{ true: farben.akzent }} />
        </View>
        <View style={s.linie} />
        <View style={s.schalter}>
          <Text style={s.schalterText}>Zwillinge oder mehr</Text>
          <Switch
            accessibilityLabel="Zwillinge oder mehr"
            value={profil.mehrlinge}
            onValueChange={(ja) => mehrlingeAendern(ja).catch(() => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal."))}
            trackColor={{ true: farben.akzent }}
          />
        </View>
      </Karte>

      <Karte style={s.liste}>
        <Listenzeile
          titel="Erinnerungen"
          wert={erinnerung.taeglich || erinnerung.neueWoche ? uhrzeitText(erinnerung.stunde, erinnerung.minute) : "Aus"}
          onPress={() => router.push("/erinnerungen")}
        />
      </Karte>

      <Karte style={s.liste}>
        <Listenzeile titel="Warnzeichen & Notfall" farbe={farben.notfall} onPress={() => router.push("/notfall")} />
        <View style={s.linie} />
        <Listenzeile titel="Datenschutz" onPress={() => router.push("/datenschutz")} />
        <View style={s.linie} />
        <Listenzeile titel="Meine Daten exportieren" onPress={exportieren ?? undefined} />
        <View style={s.linie} />
        {profil.geburt ? (
          <Listenzeile titel="Urkunde" onPress={() => router.push("/urkunde")} />
        ) : (
          <Listenzeile titel={geburtTexte(profil.mehrlinge).eintrag} onPress={() => router.push("/geburt")} />
        )}
        <View style={s.linie} />
        <Listenzeile titel={endeEintrag(profil.rolle)} onPress={() => router.push("/beenden")} />
      </Karte>

      <View style={s.loeschen}>
        <Absatz leise>Deine Daten liegen nur auf diesem Gerät. Wenn du sie löschst, startet {APP_NAME} wieder mit dem Einstieg.</Absatz>
        <Knopf titel="Alle Daten löschen" art="gefahr" onPress={loeschenFragen} />
      </View>
    </Seite>
  );
}

const s = StyleSheet.create({
  liste: { paddingVertical: abstand.xs, gap: 0 },
  linie: { height: 1, backgroundColor: farben.rahmen },
  schalter: { minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: abstand.m },
  schalterText: { ...text.normal, flex: 1 },
  loeschen: { gap: abstand.m, marginTop: abstand.s },
});

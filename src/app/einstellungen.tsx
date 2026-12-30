import { useRouter } from "expo-router";
import { Alert, View } from "react-native";
import { standAm } from "../logik/schwangerschaft";
import { AB_WOCHE_GEBURT_EINTRAG } from "../logik/geburt";
import { useProfil } from "../daten/ProfilKontext";
import { inhalte, landinfo } from "../inhalte";
import { alsText } from "../logik/datum";
import { uhrzeitText } from "../logik/erinnerung";
import { endeEintrag, geburtTexte, verlustTexte } from "../logik/texte";
import { APP_NAME } from "../marke";
import { Absatz, Karte, Knopf, Listenzeile, Schalter, Seite } from "../ui/bausteine";
import { abstand } from "../ui/stil";
import { rollenText } from "../logik/rolle";
import { useDatenExport } from "../ui/datenExport";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";
import { stile, useThema } from "../ui/thema";

export default function Einstellungen() {
  const { farben } = useThema();
  const s = useStile();
  const { profil, erinnerung, datenLoeschen, vaterFaktenAendern, mehrlingeAendern, briefe, fruehere, heuteDatum } = useProfil();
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
      `Land, Rolle, Geburtstermin, Erinnerungen und dein Lernfortschritt werden von diesem Gerät gelöscht. Das lässt sich nicht rückgängig machen.${
        briefe.length || fruehere.length ? " Auch deine Einträge im Brief ans Baby werden gelöscht, auch frühere. Sichere sie vorher als PDF, wenn du sie behalten möchtest." : ""
      }`,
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
        <Listenzeile titel="Land" wert={landinfo(inhalte, profil.land).name} onPress={() => router.push("/land-rolle")} />
        <View style={s.linie} />
        <Listenzeile titel="Rolle" wert={rollenText(profil.rolle, !!profil.geburt)} onPress={() => router.push("/land-rolle")} />
        <View style={s.linie} />
        <Schalter titel="Wochenfakten auch zum Vater" an={profil.vaterFakten} onAenderung={vaterFaktenUmschalten} />
        <View style={s.linie} />
        <Schalter
          titel="Zwillinge oder mehr"
          an={profil.mehrlinge}
          onAenderung={(ja) => mehrlingeAendern(ja).catch(() => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal."))}
        />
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
        {/* F22.1: unauffällig, nur wenn es abgelegte Einträge gibt. */}
        {fruehere.length > 0 && (
          <>
            <View style={s.linie} />
            <Listenzeile titel="Frühere Einträge" onPress={() => router.push("/brief/frueher")} />
          </>
        )}
        <View style={s.linie} />
        <Listenzeile titel="Meine Daten exportieren" onPress={exportieren ?? undefined} />
        <View style={s.linie} />
        <Listenzeile titel="Sicherung für den Handywechsel" onPress={() => router.push("/sicherung")} />
        <View style={s.linie} />
        {profil.geburt ? (
          <>
            <Listenzeile titel="Urkunde" onPress={() => router.push("/urkunde")} />
            <View style={s.linie} />
          </>
        ) : (
          // QA Q-47: erst ab 22+0, vorher wäre es ein Verlust (S-1).
          standAm(profil.termin, heuteDatum).woche >= AB_WOCHE_GEBURT_EINTRAG && (
            <>
              <Listenzeile titel={geburtTexte(profil.mehrlinge).eintrag} onPress={() => router.push("/geburt")} />
              <View style={s.linie} />
            </>
          )
        )}
        <Listenzeile titel={profil.geburt ? verlustTexte(profil.mehrlinge).eintrag : endeEintrag(profil.rolle)} onPress={() => router.push("/beenden")} />
      </Karte>

      <View style={s.loeschen}>
        <Absatz leise>Deine Daten liegen nur auf diesem Gerät. Wenn du sie löschst, startet {APP_NAME} wieder mit dem Einstieg.</Absatz>
        <Knopf titel="Alle Daten löschen" art="gefahr" onPress={loeschenFragen} />
      </View>
    </Seite>
  );
}

const useStile = stile(({ farben }) => ({
  liste: { paddingVertical: abstand.xs, gap: 0 },
  linie: { height: 1, backgroundColor: farben.rahmen },
  loeschen: { gap: abstand.m, marginTop: abstand.s },
}));

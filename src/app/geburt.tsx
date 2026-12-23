import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, useWindowDimensions, View } from "react-native";
import Animated from "react-native-reanimated";
import { auftritt } from "../ui/auftritt";
import { Sproessling } from "../ui/Bild";
import { stile, useThema } from "../ui/thema";
import { useProfil } from "../daten/ProfilKontext";
import { alsText, ausEingabe, eingabeFormatieren } from "../logik/datum";
import { NAME_MAX, nameBereinigen, pruefeGeburtsdatum } from "../logik/geburt";
import { endeEintrag, geburtTexte } from "../logik/texte";
import { Absatz, Fuss, Karte, Knopf, Seite, Titel } from "../ui/bausteine";
import { abstand, radius, schrift } from "../ui/stil";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

/** A-6: "Baby ist da" → Gratulation → Geburtsdatum und freiwillig Name → Urkunde. */
export default function GeburtEintragen() {
  const s = useStile();
  const { farben, text } = useThema();
  const { profil, babyIstDa, heuteDatum } = useProfil();
  const router = useRouter();
  const [schritt, setSchritt] = useState<"gratulation" | "angaben">("gratulation");
  const [datum, setDatum] = useState(alsText(heuteDatum));
  const [name, setName] = useState("");
  const [gespeichert, setGespeichert] = useState(false);
  const { height } = useWindowDimensions();
  const buehne = height < 640 ? 120 : Math.min(250, Math.round(height * 0.28));
  const [fehler, setFehler] = useState<string | null>(null);
  const [zuFrueh, setZuFrueh] = useState(false);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  // Nach dem Speichern (oder bei erneutem Aufruf) direkt zur Urkunde.
  if (profil.geburt) return <Redirect href={gespeichert ? "/urkunde?neu=1" : "/urkunde"} />;
  const t = geburtTexte(profil.mehrlinge);

  const speichern = async () => {
    const am = ausEingabe(datum);
    if (!am) return setFehler("Bitte gib das Datum als TT.MM.JJJJ ein.");
    const pruefung = pruefeGeburtsdatum(profil.termin, am, heuteDatum);
    setZuFrueh(!pruefung.ok && !!pruefung.vorWoche22);
    if (!pruefung.ok) return setFehler(pruefung.grund);
    setGespeichert(true);
    try {
      await babyIstDa({ am, name: nameBereinigen(name) });
    } catch {
      setGespeichert(false);
      setFehler("Das Speichern hat nicht geklappt. Bitte versuch es noch einmal.");
    }
  };

  if (schritt === "gratulation") {
    return (
      <Seite
        fuss={
          <Fuss>
            <Knopf titel="Weiter" onPress={() => setSchritt("angaben")} />
            <Knopf titel="Zurück" art="neben" onPress={() => router.back()} />
          </Fuss>
        }
      >
        <View style={s.gratulation}>
          <Animated.View entering={auftritt()} style={[s.buehne, { width: buehne, height: buehne }]}>
            <Sproessling stufe={3} laune="froh" groesse={buehne * 0.75} />
          </Animated.View>
          <Text style={[text.titel, s.zentriert]} accessibilityRole="header">
            Herzlichen Glückwunsch!
          </Text>
          <Text style={s.mittig}>{t.gratulation}</Text>
          <Text style={[text.klein, s.zentriert]}>Mit dem Geburtsdatum machen wir dir eine Urkunde.</Text>
        </View>
      </Seite>
    );
  }

  return (
    <Seite>
      <Titel>{t.datumFrage}</Titel>
      <Text style={s.label}>Geburtsdatum</Text>
      <TextInput
        value={datum}
        onChangeText={(x) => {
          setDatum(eingabeFormatieren(x));
          setFehler(null);
        }}
        placeholder="TT.MM.JJJJ"
        placeholderTextColor={farben.textLeise}
        keyboardType="number-pad"
        maxLength={10}
        accessibilityLabel="Geburtsdatum"
        style={s.feld}
      />
      <Text style={s.label}>{t.nameFrage}</Text>
      <TextInput value={name} onChangeText={setName} maxLength={NAME_MAX} autoCorrect={false} accessibilityLabel={t.nameFrage} style={s.feld} />
      <Absatz leise>{t.nameHinweis}</Absatz>
      {fehler && (
        <Karte>
          {/* Vor 22+0 geht es um einen Verlust: ruhige Schrift statt Fehlerrot. */}
          <Text style={zuFrueh ? text.normal : s.fehler} accessibilityRole="alert">
            {fehler}
          </Text>
          {zuFrueh && <Knopf titel={endeEintrag(profil.rolle)} art="neben" onPress={() => router.replace("/beenden")} />}
        </Karte>
      )}
      <View style={s.knoepfe}>
        <Knopf titel="Urkunde ansehen" onPress={speichern} deaktiviert={datum.trim().length === 0} />
      </View>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  gratulation: { flex: 1, alignItems: "center", justifyContent: "center", gap: abstand.l },
  buehne: { borderRadius: radius.voll, backgroundColor: farben.felder.rosa, alignItems: "center", justifyContent: "center" },
  mittig: { ...text.normal, textAlign: "center" },
  zentriert: { textAlign: "center" },
  label: { ...text.betont, marginTop: 6 },
  feld: { borderWidth: 2, borderColor: farben.rahmen, borderRadius: radius.m, padding: 14, fontFamily: schrift.titel, fontSize: 22, backgroundColor: farben.flaeche, color: farben.text, outlineColor: farben.akzent },
  fehler: { ...text.betont, color: farben.notfall },
  knoepfe: { marginTop: 8 },
}));

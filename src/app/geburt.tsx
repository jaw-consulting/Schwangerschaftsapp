import { Redirect, useRouter } from "expo-router";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { stile, useThema } from "../ui/thema";
import { useProfil } from "../daten/ProfilKontext";
import { alsText, ausEingabe, eingabeFormatieren, heute } from "../logik/datum";
import { NAME_MAX, nameBereinigen, pruefeGeburtsdatum } from "../logik/geburt";
import { geburtTexte } from "../logik/texte";
import { Absatz, Karte, Knopf, Seite, Titel } from "../ui/bausteine";
import { radius, schrift } from "../ui/stil";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

/** A-6: "Baby ist da" → Gratulation → Geburtsdatum und freiwillig Name → Urkunde. */
export default function GeburtEintragen() {
  const s = useStile();
  const { farben } = useThema();
  const { profil, babyIstDa } = useProfil();
  const router = useRouter();
  const [schritt, setSchritt] = useState<"gratulation" | "angaben">("gratulation");
  const [datum, setDatum] = useState(alsText(heute()));
  const [name, setName] = useState("");
  const [fehler, setFehler] = useState<string | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;
  // Nach dem Speichern (oder bei erneutem Aufruf) direkt zur Urkunde.
  if (profil.geburt) return <Redirect href="/urkunde" />;
  const t = geburtTexte(profil.mehrlinge);

  const speichern = async () => {
    const am = ausEingabe(datum);
    if (!am) return setFehler("Bitte gib das Datum als TT.MM.JJJJ ein.");
    const pruefung = pruefeGeburtsdatum(profil.termin, am, heute());
    if (!pruefung.ok) return setFehler(pruefung.grund);
    try {
      await babyIstDa({ am, name: nameBereinigen(name) });
    } catch {
      setFehler("Das Speichern hat nicht geklappt. Bitte versuch es noch einmal.");
    }
  };

  if (schritt === "gratulation") {
    return (
      <Seite>
        <Titel>Herzlichen Glückwunsch!</Titel>
        <Absatz>{t.gratulation}</Absatz>
        <Absatz leise>Magst du kurz das Geburtsdatum eintragen? Dann bekommst du deine Urkunde.</Absatz>
        <Knopf titel="Weiter" onPress={() => setSchritt("angaben")} />
        <Knopf titel="Zurück" art="neben" onPress={() => router.back()} />
      </Seite>
    );
  }

  return (
    <Seite>
      <Titel>Wann ist es so weit gewesen?</Titel>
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
          <Text style={s.fehler} accessibilityRole="alert">
            {fehler}
          </Text>
        </Karte>
      )}
      <View style={s.knoepfe}>
        <Knopf titel="Urkunde ansehen" onPress={speichern} deaktiviert={datum.trim().length === 0} />
      </View>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  label: { ...text.betont, marginTop: 6 },
  feld: { borderWidth: 2, borderColor: farben.rahmen, borderRadius: radius.m, padding: 14, fontFamily: schrift.titel, fontSize: 22, backgroundColor: farben.flaeche, color: farben.text },
  fehler: { ...text.betont, color: farben.notfall },
  knoepfe: { marginTop: 8 },
}));

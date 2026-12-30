import { useState } from "react";
import { Alert, Pressable, Text, TextInput, View } from "react-native";
import { pdfTeilen } from "../daten/urkundePdf";
import { useProfil } from "../daten/ProfilKontext";
import { geburtswunschbogen } from "../inhalte";
import { alsText, heute } from "../logik/datum";
import { hatWuensche, textSetzen, wahlUmschalten, WUNSCH_TEXT_MAX, wuenscheHtml, wunschTextBereinigen } from "../logik/geburtswuensche";
import { Absatz, EntwurfHinweis, Knopf, Seite, Zwischentitel } from "../ui/bausteine";
import { Zeichen } from "../ui/Bild";
import { abstand, radius, schrift } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const fehlgeschlagen = () => Alert.alert("Das Speichern hat nicht geklappt", "Bitte versuch es noch einmal.");

/**
 * Wunsch Testkundschaft (Sandra): Meine Geburtswünsche. Kurze Fragen, daraus eine Seite als PDF zum Mitgeben.
 * Fragen sind Entwurf für die Hebamme. Nur auf diesem Gerät; nach einem Verlust nicht erreichbar.
 */
export default function GeburtswuenscheSeite() {
  const s = useStile();
  const { farben } = useThema();
  const { profil, wuensche, wuenscheAendern } = useProfil();
  const bogen = geburtswunschbogen();
  /** Textfelder: Was man tippt, steht hier; gespeichert wird bei jeder Änderung (bereinigt), so geht beim Wegtippen nichts verloren. */
  const [entwurf, setEntwurf] = useState<Record<string, string>>({});

  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const umschalten = (frage: string, option: string, an: boolean, schliesstAus?: string[]) =>
    wuenscheAendern((w) => wahlUmschalten(w, frage, option, an, new Date().toISOString(), schliesstAus)).catch(fehlgeschlagen);
  const tippen = (frage: string, t: string) => {
    setEntwurf({ ...entwurf, [frage]: t });
    if (wunschTextBereinigen(t) !== (wuensche.text[frage] ?? "")) wuenscheAendern((w) => textSetzen(w, frage, t, new Date().toISOString())).catch(fehlgeschlagen);
  };
  const pdf = () =>
    pdfTeilen(wuenscheHtml(bogen, wuensche, alsText(heute())), "Meine Geburtswünsche").catch(() => Alert.alert("Das PDF hat nicht geklappt", "Bitte versuch es noch einmal."));

  return (
    <Seite>
      <Absatz>{bogen.einleitung}</Absatz>
      <Absatz leise>Bleibt nur auf diesem Gerät. Als PDF kannst du die Seite ausdrucken oder mitschicken.</Absatz>
      {bogen.status === "entwurf" && <EntwurfHinweis text="Entwurf: Fragen noch nicht fachlich geprüft" />}
      {bogen.fragen.map((f) => (
        <View key={f.id} style={s.gruppe}>
          <Zwischentitel>{f.frage}</Zwischentitel>
          {f.optionen.length > 0 && (
            <View style={s.karte}>
              {f.optionen.map((o, i) => {
                const an = (wuensche.wahl[f.id] ?? []).includes(o.id);
                return (
                  <Pressable
                    key={o.id}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: an }}
                    accessibilityLabel={o.text}
                    onPress={() => umschalten(f.id, o.id, !an, o.schliesstAus)}
                    style={({ pressed }) => [s.zeile, i > 0 && s.linie, pressed && s.gedrueckt]}
                  >
                    <View style={[s.kaestchen, an && s.kaestchenAn]}>{an && <Zeichen name="haken" farbe={farben.akzentText} groesse={16} stark />}</View>
                    <Text style={s.text}>{o.text}</Text>
                  </Pressable>
                );
              })}
            </View>
          )}
          {f.freitext && (
            <TextInput
              value={entwurf[f.id] ?? wuensche.text[f.id] ?? ""}
              onChangeText={(t) => tippen(f.id, t)}
              maxLength={WUNSCH_TEXT_MAX}
              multiline
              placeholder={f.freitext}
              placeholderTextColor={farben.textLeise}
              accessibilityLabel={f.frage}
              style={s.feld}
            />
          )}
        </View>
      ))}
      <Knopf titel="Als PDF teilen oder drucken" onPress={pdf} deaktiviert={!hatWuensche(bogen, wuensche)} />
      <Absatz leise>Im PDF steht am Schluss: „{bogen.fussnote}“</Absatz>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  gruppe: { gap: abstand.s },
  karte: { backgroundColor: farben.flaeche, borderRadius: radius.m, borderCurve: "continuous", paddingHorizontal: abstand.m },
  zeile: { flexDirection: "row", alignItems: "center", gap: abstand.m, minHeight: 52, paddingVertical: abstand.s },
  linie: { borderTopWidth: 1, borderTopColor: farben.rahmen },
  gedrueckt: { opacity: 0.65 },
  kaestchen: { width: 26, height: 26, borderRadius: 8, borderWidth: 2, borderColor: farben.textLeise, alignItems: "center", justifyContent: "center" },
  kaestchenAn: { backgroundColor: farben.akzent, borderColor: farben.akzent },
  text: { ...text.normal, flex: 1 },
  feld: {
    minHeight: 72,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.m,
    borderCurve: "continuous",
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: schrift.text,
    fontSize: 17,
    color: farben.text,
    backgroundColor: farben.flaeche,
    textAlignVertical: "top",
  },
}));

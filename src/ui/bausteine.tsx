import { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { farben } from "./farben";
import { APP_NAME } from "../marke";

export function Seite({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={s.seite} edges={["bottom", "left", "right"]}>
      <ScrollView contentContainerStyle={s.inhalt} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </SafeAreaView>
  );
}

export function Titel({ children }: { children: ReactNode }) {
  return (
    <Text style={s.titel} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Absatz({ children, leise }: { children: ReactNode; leise?: boolean }) {
  return <Text style={[s.absatz, leise && s.leise]}>{children}</Text>;
}

export function Knopf({
  titel,
  onPress,
  art = "haupt",
  deaktiviert,
}: {
  titel: string;
  onPress: () => void;
  art?: "haupt" | "neben" | "gefahr";
  deaktiviert?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!deaktiviert }}
      disabled={deaktiviert}
      onPress={onPress}
      style={({ pressed }) => [
        s.knopf,
        art === "neben" && s.knopfNeben,
        art === "gefahr" && s.knopfGefahr,
        deaktiviert && s.knopfAus,
        pressed && s.gedrueckt,
      ]}
    >
      <Text style={[s.knopfText, art !== "haupt" && s.knopfTextNeben, art === "gefahr" && s.knopfTextGefahr]}>{titel}</Text>
    </Pressable>
  );
}

export function Auswahl<T extends string>({
  optionen,
  wert,
  onWahl,
}: {
  optionen: { wert: T; titel: string }[];
  wert: T | null;
  onWahl: (w: T) => void;
}) {
  return (
    <View style={s.auswahl} accessibilityRole="radiogroup">
      {optionen.map((o) => {
        const aktiv = o.wert === wert;
        return (
          <Pressable
            key={o.wert}
            accessibilityRole="radio"
            accessibilityState={{ checked: aktiv }}
            onPress={() => onWahl(o.wert)}
            style={[s.option, aktiv && s.optionAktiv]}
          >
            <Text style={[s.optionText, aktiv && s.optionTextAktiv]}>{o.titel}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Karte({ children }: { children: ReactNode }) {
  return <View style={s.karte}>{children}</View>;
}

export function EntwurfHinweis({ text = "Entwurf: Inhalt noch nicht fachlich geprüft" }: { text?: string }) {
  return (
    <View style={s.entwurf}>
      <Text style={s.entwurfText}>{text}</Text>
    </View>
  );
}

export function KeinErsatzHinweis() {
  return <Text style={s.kleingedruckt}>{APP_NAME} gibt allgemeine Informationen und ersetzt keine Beratung durch deine Ärztin, deinen Arzt oder deine Hebamme.</Text>;
}

const s = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 16 },
  titel: { fontSize: 26, fontWeight: "700", color: farben.text },
  absatz: { fontSize: 16, lineHeight: 23, color: farben.text },
  leise: { color: farben.textLeise },
  knopf: { backgroundColor: farben.akzent, borderRadius: 14, paddingVertical: 14, paddingHorizontal: 18, alignItems: "center" },
  knopfNeben: { backgroundColor: "transparent", borderWidth: 1, borderColor: farben.rahmen },
  knopfGefahr: { backgroundColor: "transparent", borderWidth: 1, borderColor: farben.notfall },
  knopfAus: { opacity: 0.4 },
  gedrueckt: { opacity: 0.75 },
  knopfText: { color: farben.akzentText, fontSize: 16, fontWeight: "600" },
  knopfTextNeben: { color: farben.text },
  knopfTextGefahr: { color: farben.notfall },
  auswahl: { gap: 10 },
  option: { borderWidth: 1, borderColor: farben.rahmen, borderRadius: 14, padding: 14, backgroundColor: farben.flaeche },
  optionAktiv: { borderColor: farben.akzent, borderWidth: 2 },
  optionText: { fontSize: 16, color: farben.text },
  optionTextAktiv: { fontWeight: "600" },
  karte: { backgroundColor: farben.flaeche, borderRadius: 18, padding: 18, gap: 8, borderWidth: 1, borderColor: farben.rahmen },
  entwurf: { backgroundColor: farben.entwurfFlaeche, borderRadius: 10, paddingVertical: 6, paddingHorizontal: 10, alignSelf: "flex-start" },
  entwurfText: { color: farben.entwurf, fontSize: 13, fontWeight: "600" },
  kleingedruckt: { fontSize: 13, lineHeight: 18, color: farben.textLeise },
});

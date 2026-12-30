import { ReactNode, Ref } from "react";
import { Pressable, ScrollView, ScrollViewInstance, StyleProp, Switch, Text, useWindowDimensions, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { APP_NAME } from "../marke";
import { Zeichen, Symbolname } from "./Bild";
import { abstand, radius, schrift } from "./stil";
import { stile, useThema } from "./thema";

/** Grundgerüst einer Seite. `fuss` bleibt unten stehen, damit die Hauptaktion ohne Scrollen erreichbar ist. */
export function Seite({ children, kopf, fuss, inTabs, rolle }: { children: ReactNode; kopf?: ReactNode; fuss?: ReactNode; inTabs?: boolean; /** Zugriff auf die Rollfläche, um an eine Stelle zu springen. */ rolle?: Ref<ScrollViewInstance> }) {
  const s = useStile();
  return (
    <SafeAreaView style={s.seite} edges={[...(kopf ? (["top"] as const) : []), ...(inTabs || fuss ? [] : (["bottom"] as const)), "left", "right"]}>
      {kopf}
      <ScrollView ref={rolle} style={s.rolle} contentContainerStyle={s.inhalt} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
      {fuss}
    </SafeAreaView>
  );
}

/** Fussleiste mit Hauptaktion. */
export function Fuss({ children, farbe }: { children: ReactNode; farbe?: string }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <SafeAreaView edges={["bottom"]} style={{ backgroundColor: farbe ?? farben.hintergrund }}>
      <View style={s.fuss}>{children}</View>
    </SafeAreaView>
  );
}

export function Titel({ children }: { children: ReactNode }) {
  const { text } = useThema();
  return (
    <Text style={text.titel} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Zwischentitel({ children }: { children: ReactNode }) {
  const { text } = useThema();
  return (
    <Text style={text.abschnitt} accessibilityRole="header">
      {children}
    </Text>
  );
}

export function Absatz({ children, leise }: { children: ReactNode; leise?: boolean }) {
  const { text } = useThema();
  const s = useStile();
  return <Text style={[text.normal, leise && s.leise]}>{children}</Text>;
}

export function Knopf({
  titel,
  onPress,
  art = "haupt",
  deaktiviert,
  symbol,
  ansage,
}: {
  titel: string;
  onPress: () => void;
  /** "notruf" ist nur für den Anruf bei der Notrufnummer. */
  art?: "haupt" | "neben" | "gefahr" | "notruf";
  deaktiviert?: boolean;
  symbol?: Symbolname;
  /** Vorlesetext, wenn der Titel allein zu knapp ist. */
  ansage?: string;
}) {
  const { farben } = useThema();
  const s = useStile();
  const farbe = art === "notruf" ? farben.notrufText : art === "haupt" ? farben.akzentText : art === "gefahr" ? farben.notfall : farben.akzent;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={ansage}
      accessibilityState={{ disabled: !!deaktiviert }}
      disabled={deaktiviert}
      onPress={onPress}
      style={({ pressed }) => [
        s.knopf,
        art === "neben" && s.knopfNeben,
        art === "gefahr" && s.knopfGefahr,
        art === "notruf" && s.knopfNotruf,
        deaktiviert && s.knopfAus,
        pressed && (art === "haupt" ? s.hauptGedrueckt : s.gedrueckt),
      ]}
    >
      {symbol && <Zeichen name={symbol} farbe={farbe} groesse={20} />}
      <Text style={[s.knopfText, { color: farbe }]}>{titel}</Text>
    </Pressable>
  );
}

/** Runder Knopf nur mit Zeichen, 44 Punkte Tippfläche. */
export function SymbolKnopf({ name, titel, onPress, farbe }: { name: Symbolname; titel: string; onPress: () => void; farbe?: string }) {
  const { farben } = useThema();
  const s = useStile();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={titel} onPress={onPress} hitSlop={4} style={({ pressed }) => [s.symbolKnopf, pressed && s.gedrueckt]}>
      <Zeichen name={name} farbe={farbe ?? farben.text} />
    </Pressable>
  );
}

/** Zeile, die auf eine andere Seite führt. */
export function Listenzeile({ titel, wert, onPress, farbe }: { titel: string; wert?: string; onPress?: () => void; farbe?: string }) {
  const { farben, text } = useThema();
  const s = useStile();
  return (
    <Pressable disabled={!onPress} accessibilityRole={onPress ? "button" : undefined} onPress={onPress} style={({ pressed }) => [s.zeile, pressed && s.gedrueckt]}>
      {/* Passt der Wert bei grosser Schrift nicht daneben, rückt er unter den Titel (Testkunden T-42). */}
      <View style={s.zeileInhalt}>
        <Text style={[text.normal, farbe != null && { color: farbe }]}>{titel}</Text>
        {wert && <Text style={s.zeileWert}>{wert}</Text>}
      </View>
      {onPress && <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />}
    </Pressable>
  );
}

/** Zeile mit Schalter, auf Wunsch mit kurzer Erklärung darunter. */
export function Schalter({ titel, beschreibung, an, onAenderung }: { titel: string; beschreibung?: string; an: boolean; onAenderung: (an: boolean) => void }) {
  const { farben, text } = useThema();
  const s = useStile();
  // Bei grosser Schrift rückt der Schalter unter den Text, statt dass Wörter mittendrin umbrechen (Q-73).
  const { fontScale } = useWindowDimensions();
  return (
    <View style={[s.zeile, s.schalterZeile]}>
      <View style={[s.schalterText, { flexBasis: 120 * fontScale }]}>
        <Text style={beschreibung ? text.betont : text.normal}>{titel}</Text>
        {beschreibung && <Text style={text.klein}>{beschreibung}</Text>}
      </View>
      <Switch
        accessibilityLabel={titel}
        value={an}
        onValueChange={onAenderung}
        trackColor={{ false: farben.rahmen, true: farben.spross }}
        thumbColor={farben.schalterKnopf}
        // Nur im Web: sonst wird der eingeschaltete Knopf türkis.
        {...{ activeThumbColor: farben.schalterKnopf }}
        ios_backgroundColor={farben.rahmen}
      />
    </View>
  );
}

export function Auswahl<T extends string>({
  optionen,
  wert,
  onWahl,
  beschriftung,
  loesung,
}: {
  optionen: { wert: T; titel: string }[];
  wert: T | null;
  onWahl: (w: T) => void;
  /** Name der Gruppe für Screenreader, wenn kein sichtbarer Titel direkt davor steht. */
  beschriftung?: string;
  /** Nach der Antwort: die richtige Option wird mit Haken gezeigt. */
  loesung?: T;
}) {
  const { farben, text } = useThema();
  const s = useStile();
  return (
    <View style={s.auswahl} accessibilityRole="radiogroup" accessibilityLabel={beschriftung}>
      {optionen.map((o) => {
        const aktiv = o.wert === wert;
        const richtig = loesung === o.wert;
        return (
          <Pressable
            key={o.wert}
            accessibilityRole="radio"
            accessibilityLabel={richtig ? `${o.titel}, richtige Antwort` : undefined}
            accessibilityState={{ checked: aktiv }}
            onPress={() => onWahl(o.wert)}
            style={({ pressed }) => [s.option, aktiv && s.optionAktiv, richtig && s.optionRichtig, pressed && s.gedrueckt]}
          >
            <Text style={[text.betont, s.optionText]}>{o.titel}</Text>
            <View style={[s.punkt, aktiv && s.punktAktiv, richtig && s.punktRichtig]}>
              {richtig ? <Zeichen name="haken" farbe={farben.akzentText} groesse={16} stark /> : aktiv ? <View style={s.punktKern} /> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Karte({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const s = useStile();
  return <View style={[s.karte, style]}>{children}</View>;
}

/** Mehrere Zeilenkarten dicht beieinander, damit sie als eine Gruppe wirken. */
export function Zeilengruppe({ children }: { children: ReactNode }) {
  return <View style={{ gap: abstand.xs }}>{children}</View>;
}

/** Schmale Karte, die auf eine andere Seite führt: Titel, eine Zeile darunter, Pfeil. */
export function Zeilenkarte({ titel, unter, onPress }: { titel: string; unter: string; onPress: () => void }) {
  const { farben, text } = useThema();
  const s = useStile();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} style={({ pressed }) => [s.zeilenkarte, pressed && s.gedrueckt]}>
      <View style={s.zeilenkarteText}>
        <Text style={text.betont}>{titel}</Text>
        <Text style={text.klein}>{unter}</Text>
      </View>
      <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
    </Pressable>
  );
}

export function EntwurfHinweis({ text: hinweis = "Entwurf: Inhalt noch nicht fachlich geprüft" }: { text?: string }) {
  const s = useStile();
  return (
    <View style={s.entwurf}>
      <Text style={s.entwurfText}>{hinweis}</Text>
    </View>
  );
}

export function KeinErsatzHinweis() {
  const { text } = useThema();
  return <Text style={text.klein}>{APP_NAME} gibt allgemeine Informationen und ersetzt keine Beratung durch deine Ärztin, deinen Arzt oder deine Hebamme.</Text>;
}

const useStile = stile(({ farben, text }) => ({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  rolle: { flex: 1 },
  inhalt: { padding: abstand.xl, gap: abstand.l, flexGrow: 1 },
  fuss: { paddingHorizontal: abstand.xl, paddingTop: abstand.m, paddingBottom: abstand.l, gap: abstand.m },
  leise: { color: farben.textLeise },
  knopf: {
    minHeight: 54,
    flexDirection: "row",
    gap: abstand.s,
    backgroundColor: farben.akzent,
    borderRadius: radius.voll,
    paddingVertical: 13,
    paddingHorizontal: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  knopfNeben: { backgroundColor: farben.akzentFlaeche },
  knopfGefahr: { backgroundColor: farben.notfallFlaeche },
  knopfNotruf: { backgroundColor: farben.notruf },
  knopfAus: { opacity: 0.4 },
  gedrueckt: { opacity: 0.65 },
  hauptGedrueckt: { backgroundColor: farben.akzentDunkel, transform: [{ scale: 0.98 }] },
  knopfText: { fontFamily: schrift.titel, fontSize: 18, lineHeight: 23, textAlign: "center", flexShrink: 1 },
  symbolKnopf: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  zeile: { minHeight: 52, flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: abstand.m, paddingVertical: abstand.s },
  zeileInhalt: { flex: 1, flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between", columnGap: abstand.m },
  zeileWert: { ...text.normal, color: farben.textLeise },
  schalterZeile: { flexWrap: "wrap" },
  schalterText: { flexGrow: 1, flexShrink: 1, gap: 2 },
  auswahl: { gap: 10 },
  option: {
    minHeight: 60,
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.m,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.m,
    borderCurve: "continuous",
    paddingVertical: abstand.m,
    paddingHorizontal: abstand.l,
    backgroundColor: farben.flaeche,
  },
  optionAktiv: { borderColor: farben.akzent },
  optionRichtig: { borderColor: farben.gut, backgroundColor: farben.gutFlaeche },
  optionText: { flex: 1 },
  punkt: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: farben.rahmen, alignItems: "center", justifyContent: "center" },
  punktAktiv: { borderColor: farben.akzent },
  punktRichtig: { borderColor: farben.gut, backgroundColor: farben.gut },
  punktKern: { width: 12, height: 12, borderRadius: 6, backgroundColor: farben.akzent },
  zeilenkarte: { flexDirection: "row", alignItems: "center", gap: abstand.m, backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", paddingVertical: abstand.l, paddingHorizontal: abstand.xl },
  zeilenkarteText: { flex: 1, minWidth: 0, gap: 2 },
  karte: { backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", padding: abstand.xl, gap: abstand.m },
  entwurf: { backgroundColor: farben.entwurfFlaeche, borderRadius: radius.voll, paddingVertical: 5, paddingHorizontal: 12, alignSelf: "flex-start" },
  entwurfText: { fontFamily: schrift.textFett, color: farben.entwurf, fontSize: 13, lineHeight: 18 },
}));

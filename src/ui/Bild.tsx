import { useId, useMemo } from "react";
import { View } from "react-native";
import Svg, { Circle, Path, SvgXml } from "react-native-svg";
import { babySvg } from "./bilder/baby";
import { svg, wochenbild } from "./bilder/fruechte";
import { useThema } from "./thema";
import { Laune, sproesslingSvg, Stufe } from "./bilder/sproessling";

/** Bilder sind Schmuck: Der Text daneben sagt dasselbe, darum für Vorlesefunktionen ausgeblendet. */
function Zeichnung({ xml, groesse }: { xml: string; groesse: number }) {
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const eindeutig = useMemo(() => xml.replaceAll("ID", `b${id}`), [xml, id]);
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden style={{ width: groesse, height: groesse }}>
      <SvgXml xml={eindeutig} width={groesse} height={groesse} />
    </View>
  );
}

export function Fruchtbild({ woche, groesse }: { woche: number; groesse: number }) {
  return <Zeichnung xml={svg(wochenbild(woche).bild)} groesse={groesse} />;
}

/** Ungefähres Aussehen des Babys in dieser Woche. Nicht auf Ruheseite oder Notfallseite verwenden. */
export function Babybild({ woche, groesse }: { woche: number; groesse: number }) {
  const { dunkel } = useThema();
  return <Zeichnung xml={babySvg(woche, dunkel)} groesse={groesse} />;
}

export function Sproessling({ stufe = 1, laune = "wach", groesse }: { stufe?: Stufe; laune?: Laune; groesse: number }) {
  return <Zeichnung xml={sproesslingSvg(stufe, laune)} groesse={groesse} />;
}

const PFADE = {
  woche: ["M12 21c-4.4 0-7.5-3-7.5-7.2C4.5 9.5 8 7.5 12 7.5s7.5 2 7.5 6.3C19.5 18 16.4 21 12 21Z", "M12 7.5V5", "M12 5c1-2 3.3-2.5 5-2-.4 2-2.6 3-5 2Z"],
  pfad: ["M6 20.5h9.5a3.5 3.5 0 0 0 0-7h-7a3.5 3.5 0 0 1 0-7H16", "M16 3.5v6l4-3Z"],
  album: ["M5.5 4h13A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-13A1.5 1.5 0 0 1 5.5 4Z", "M12 16s-3.8-2.2-3.8-4.7A2 2 0 0 1 12 10a2 2 0 0 1 3.8 1.3C15.8 13.8 12 16 12 16Z"],
  schloss: ["M6.5 11h11a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1h-11a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z", "M8.5 11V8a3.5 3.5 0 0 1 7 0v3"],
  lupe: ["M10.5 4.5a6 6 0 1 0 0 12a6 6 0 1 0 0-12Z", "M15 15l5 5"],
  haken: ["M5.5 12.5l4.5 4.5 9-10"],
  achtung: ["M12 4.5v9.5", "M12 19v.01"],
  kreuz: ["M6 6l12 12", "M18 6L6 18"],
  zurueck: ["M14.5 5.5L8 12l6.5 6.5"],
  weiter: ["M9.5 5.5L16 12l-6.5 6.5"],
  telefon: ["M7 3.5h2.8l1.4 4.2-2 1.5a12 12 0 0 0 5.6 5.6l1.5-2 4.2 1.4V17a3.5 3.5 0 0 1-3.8 3.5C9.5 20 4 14.5 3.5 7.3A3.5 3.5 0 0 1 7 3.5Z"],
  einstellungen: ["M4 7.5h9", "M18 7.5h2", "M4 16.5h2", "M11 16.5h9"],
} as const;

export type Symbolname = keyof typeof PFADE;

/** Heisst bewusst nicht "Symbol": Der React-Compiler braucht das globale Symbol in jeder Datei. */
export function Zeichen({ name, farbe, groesse = 24, stark }: { name: Symbolname; farbe: string; groesse?: number; stark?: boolean }) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" aria-hidden>
      {PFADE[name].map((d) => (
        <Path key={d} d={d} stroke={farbe} strokeWidth={stark ? 2.8 : 2} strokeLinecap="round" strokeLinejoin="round" />
      ))}
      {name === "einstellungen" && (
        <>
          <Circle cx={15.5} cy={7.5} r={2.5} stroke={farbe} strokeWidth={2} />
          <Circle cx={8.5} cy={16.5} r={2.5} stroke={farbe} strokeWidth={2} />
        </>
      )}
    </Svg>
  );
}

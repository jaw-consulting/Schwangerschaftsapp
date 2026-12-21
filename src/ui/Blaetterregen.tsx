import { useEffect } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, { Easing, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withTiming } from "react-native-reanimated";
import { useThema } from "./thema";

const ANZAHL = 18;
const DAUER = 2600;

/** Feste Streuung zwischen 0 und 1 statt Zufall, damit das Bild bei jedem Rendern gleich bleibt. */
function streuung(i: number): number {
  const n = Math.sin((i + 1) * 12.9898) * 43758.5453;
  return n - Math.floor(n);
}

/** Einmaliger, ruhiger Regen aus Blättern und Blüten. Läuft nicht, wenn das Handy "Bewegung reduzieren" eingestellt hat. */
export function Blaetterregen() {
  const reduziert = useReducedMotion();
  const { farben } = useThema();
  const { width, height } = useWindowDimensions();
  if (reduziert) return null;
  const palette = [farben.spross, farben.sonne, farben.bluete, farben.akzent];
  return (
    <View style={s.flaeche} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      {Array.from({ length: ANZAHL }, (_, i) => (
        <Blatt key={i} x={(((i * 7) % ANZAHL) + 0.5) * (width / ANZAHL)} hoehe={height} farbe={palette[i % palette.length]} groesse={12 + ((i * 5) % 4) * 3} start={Math.round(streuung(i) * 900)} dreh={i % 2 ? 1 : -1} />
      ))}
    </View>
  );
}

function Blatt({ x, hoehe, farbe, groesse, start, dreh }: { x: number; hoehe: number; farbe: string; groesse: number; start: number; dreh: 1 | -1 }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withDelay(start, withTiming(1, { duration: DAUER, easing: Easing.bezier(0.23, 0.6, 0.5, 1) })));
  }, [t, start]);
  const fall = useAnimatedStyle(() => {
    const p = t.get();
    return {
      opacity: interpolate(p, [0, 0.05, 0.7, 1], [0, 1, 1, 0]),
      transform: [{ translateY: -30 + p * hoehe * 0.85 }, { translateX: Math.sin(p * 7) * 16 * dreh }, { rotate: `${dreh * (30 + p * 300)}deg` }],
    };
  });
  return <Animated.View style={[s.blatt, { left: x - groesse / 2, width: groesse, height: groesse, backgroundColor: farbe }, fall]} />;
}

const s = StyleSheet.create({
  flaeche: { ...StyleSheet.absoluteFill, overflow: "hidden" },
  // Zwei runde und zwei spitze Ecken ergeben ein Blatt.
  blatt: { position: "absolute", top: 0, borderTopLeftRadius: 2, borderBottomRightRadius: 2, borderTopRightRadius: 14, borderBottomLeftRadius: 14 },
});

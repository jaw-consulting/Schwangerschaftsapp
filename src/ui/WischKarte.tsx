import { useMemo } from "react";
import { Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useSharedValue, withSpring } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { Knopf } from "./bausteine";
import { abstand, radius, schrift } from "./stil";
import { stile } from "./thema";

const SCHWELLE = 90;

/** Wo die Karte nach dem Loslassen ausrollen würde. So zählt auch ein kurzer, schneller Wisch. */
function auslauf(tempo: number): number {
  "worklet";
  return (tempo / 1000) * 80;
}

/** "Okay oder meiden?": nach rechts wischen = okay, nach links = meiden. Knöpfe für alle, die nicht wischen wollen. */
export function WischKarte({ aussage, onWahl, gesperrt, loesung }: { aussage: string; onWahl: (okay: boolean) => void; gesperrt: boolean; /** Nach der Antwort: Die Karte trägt die richtige Marke. */ loesung?: boolean }) {
  const s = useStile();
  const x = useSharedValue(0);
  const griff = useSharedValue(0);
  const wisch = useMemo(
    () =>
      Gesture.Pan()
        .enabled(!gesperrt)
        .activeOffsetX([-10, 10])
        .failOffsetY([-14, 14])
        .onStart(() => {
          griff.set(x.get());
        })
        .onUpdate((e) => {
          x.set(griff.get() + e.translationX);
        })
        .onEnd((e) => {
          const ziel = x.get() + auslauf(e.velocityX);
          if (Math.abs(ziel) > SCHWELLE) scheduleOnRN(onWahl, ziel > 0);
        })
        .onFinalize((e) => {
          x.set(withSpring(0, { duration: 400, dampingRatio: 0.8, velocity: e.velocityX }));
        }),
    [gesperrt, onWahl, x, griff],
  );
  const lage = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }, { rotate: `${interpolate(x.get(), [-200, 200], [-8, 8], Extrapolation.CLAMP)}deg` }] }));
  const okay = useAnimatedStyle(() => ({ opacity: loesung === true ? 1 : gesperrt ? 0 : interpolate(x.get(), [20, SCHWELLE], [0, 1], Extrapolation.CLAMP) }));
  const meiden = useAnimatedStyle(() => ({ opacity: loesung === false ? 1 : gesperrt ? 0 : interpolate(x.get(), [-SCHWELLE, -20], [1, 0], Extrapolation.CLAMP) }));

  return (
    <View style={s.box}>
      <GestureDetector gesture={wisch}>
        <Animated.View style={[s.karte, lage]}>
          <Animated.Text style={[s.marke, s.markeLinks, meiden]} aria-hidden>
            Besser meiden
          </Animated.Text>
          <Animated.Text style={[s.marke, s.markeRechts, okay]} aria-hidden>
            Okay
          </Animated.Text>
          <Text style={s.aussage}>{aussage}</Text>
          {!gesperrt && <Text style={s.hilfe}>Wisch die Karte oder tippe unten</Text>}
        </Animated.View>
      </GestureDetector>
      {!gesperrt && (
        <View style={s.knoepfe}>
          <View style={s.haelfte}>
            <Knopf titel="Besser meiden" art="neben" onPress={() => onWahl(false)} />
          </View>
          <View style={s.haelfte}>
            <Knopf titel="Okay" art="neben" onPress={() => onWahl(true)} />
          </View>
        </View>
      )}
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  box: { gap: abstand.xl },
  karte: {
    backgroundColor: farben.flaeche,
    borderRadius: radius.l,
    borderCurve: "continuous",
    boxShadow: "0 10px 30px " + farben.schatten,
    minHeight: 230,
    alignItems: "center",
    justifyContent: "center",
    padding: 28,
  },
  aussage: { ...text.titel, textAlign: "center" },
  hilfe: { ...text.klein, position: "absolute", bottom: 18 },
  marke: { position: "absolute", top: 18, fontFamily: schrift.titel, fontSize: 17, lineHeight: 22, paddingHorizontal: 12, paddingVertical: 5, borderRadius: radius.m, overflow: "hidden" },
  markeLinks: { left: 18, backgroundColor: farben.entwurfFlaeche, color: farben.entwurf },
  markeRechts: { right: 18, backgroundColor: farben.akzentFlaeche, color: farben.akzent },
  knoepfe: { flexDirection: "row", gap: 10 },
  haelfte: { flex: 1 },
}));

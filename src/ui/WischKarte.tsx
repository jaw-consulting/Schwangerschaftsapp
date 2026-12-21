import { useMemo, useState } from "react";
import { Animated, PanResponder, Text, View } from "react-native";
import { Knopf } from "./bausteine";
import { abstand, radius, schrift } from "./stil";
import { stile } from "./thema";

const SCHWELLE = 90;

/** "Okay oder meiden?": nach rechts wischen = okay, nach links = meiden. Knöpfe für alle, die nicht wischen wollen. */
export function WischKarte({ aussage, onWahl, gesperrt }: { aussage: string; onWahl: (okay: boolean) => void; gesperrt: boolean }) {
  const s = useStile();
  const [x] = useState(() => new Animated.Value(0));
  const pan = useMemo(
    () =>
      PanResponder.create({
        onMoveShouldSetPanResponder: (_, g) => !gesperrt && Math.abs(g.dx) > 8,
        onPanResponderMove: Animated.event([null, { dx: x }], { useNativeDriver: false }),
        onPanResponderRelease: (_, g) => {
          if (Math.abs(g.dx) > SCHWELLE) onWahl(g.dx > 0);
          Animated.spring(x, { toValue: 0, useNativeDriver: false }).start();
        },
        onPanResponderTerminate: () => Animated.spring(x, { toValue: 0, useNativeDriver: false }).start(),
      }),
    [x, gesperrt, onWahl],
  );
  const { drehung, okay, meiden } = useMemo(
    () => ({
      drehung: x.interpolate({ inputRange: [-200, 0, 200], outputRange: ["-8deg", "0deg", "8deg"] }),
      okay: x.interpolate({ inputRange: [20, SCHWELLE], outputRange: [0, 1], extrapolate: "clamp" }),
      meiden: x.interpolate({ inputRange: [-SCHWELLE, -20], outputRange: [1, 0], extrapolate: "clamp" }),
    }),
    [x],
  );

  return (
    <View style={s.box}>
      <Animated.View {...pan.panHandlers} style={[s.karte, { transform: [{ translateX: x }, { rotate: drehung }] }]}>
        <Animated.Text style={[s.marke, s.markeLinks, { opacity: meiden }]}>Besser meiden</Animated.Text>
        <Animated.Text style={[s.marke, s.markeRechts, { opacity: okay }]}>Okay</Animated.Text>
        <Text style={s.aussage}>{aussage}</Text>
        {!gesperrt && <Text style={s.hilfe}>Wisch die Karte oder tippe unten</Text>}
      </Animated.View>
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

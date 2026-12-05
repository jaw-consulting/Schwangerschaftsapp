import { useMemo, useState } from "react";
import { Animated, PanResponder, StyleSheet, Text, View } from "react-native";
import { Knopf } from "./bausteine";
import { farben } from "./farben";

const SCHWELLE = 90;

/** "Okay oder meiden?": nach rechts wischen = okay, nach links = meiden. Knöpfe für alle, die nicht wischen wollen. */
export function WischKarte({ aussage, onWahl, gesperrt }: { aussage: string; onWahl: (okay: boolean) => void; gesperrt: boolean }) {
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
      }),
    [x, gesperrt, onWahl],
  );
  const drehung = useMemo(() => x.interpolate({ inputRange: [-200, 0, 200], outputRange: ["-8deg", "0deg", "8deg"] }), [x]);

  return (
    <View style={s.box}>
      <View style={s.richtungen}>
        <Text style={s.links}>← Besser meiden</Text>
        <Text style={s.rechts}>Okay →</Text>
      </View>
      <Animated.View {...pan.panHandlers} style={[s.karte, { transform: [{ translateX: x }, { rotate: drehung }] }]}>
        <Text style={s.aussage}>{aussage}</Text>
      </Animated.View>
      <View style={s.knoepfe}>
        <View style={{ flex: 1 }}>
          <Knopf titel="Besser meiden" art="neben" onPress={() => onWahl(false)} deaktiviert={gesperrt} />
        </View>
        <View style={{ flex: 1 }}>
          <Knopf titel="Okay" art="neben" onPress={() => onWahl(true)} deaktiviert={gesperrt} />
        </View>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  box: { gap: 12 },
  richtungen: { flexDirection: "row", justifyContent: "space-between" },
  links: { color: farben.textLeise, fontSize: 13 },
  rechts: { color: farben.textLeise, fontSize: 13 },
  karte: { backgroundColor: farben.flaeche, borderRadius: 20, borderWidth: 1, borderColor: farben.rahmen, minHeight: 150, alignItems: "center", justifyContent: "center", padding: 20 },
  aussage: { fontSize: 22, fontWeight: "700", color: farben.text, textAlign: "center" },
  knoepfe: { flexDirection: "row", gap: 10 },
});

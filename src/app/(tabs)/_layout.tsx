import { Tabs } from "expo-router/js-tabs";
import { useWindowDimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useProfil } from "../../daten/ProfilKontext";
import { Zeichen } from "../../ui/Bild";
import { schrift } from "../../ui/stil";
import { useThema } from "../../ui/thema";

/** Untere Leiste: Woche, Lernpfad, Suche "Darf ich …?", Album. Auf der Ruheseite (S-1) und ohne Profil ausgeblendet. */
export default function Leiste() {
  const { farben } = useThema();
  const { profil } = useProfil();
  const { bottom } = useSafeAreaInsets();
  // Q-34: Bei grosser Schrift wächst die Leiste mit, sonst wären die Namen abgeschnitten.
  const { fontScale: schriftfaktor } = useWindowDimensions();
  const sichtbar = !!profil && !profil.beendetAm;

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        sceneStyle: { backgroundColor: farben.hintergrund },
        tabBarActiveTintColor: farben.akzent,
        tabBarInactiveTintColor: farben.textLeise,
        tabBarLabelStyle: { fontFamily: schrift.textFett, fontSize: 12, lineHeight: 16 },
        tabBarAllowFontScaling: true,
        tabBarStyle: sichtbar ? { backgroundColor: farben.flaeche, borderTopColor: farben.rahmen, height: 60 + 16 * Math.max(0, schriftfaktor - 1) + bottom, paddingTop: 4 } : { display: "none" },
      }}
    >
      <Tabs.Screen name="index" options={{ title: "Woche", tabBarIcon: ({ color }) => <Zeichen name="woche" farbe={color as string} /> }} />
      <Tabs.Screen name="pfad" options={{ title: "Lernpfad", tabBarIcon: ({ color }) => <Zeichen name="pfad" farbe={color as string} /> }} />
      <Tabs.Screen name="suche" options={{ title: "Darf ich?", tabBarIcon: ({ color }) => <Zeichen name="lupe" farbe={color as string} /> }} />
      <Tabs.Screen name="album" options={{ title: "Album", tabBarIcon: ({ color }) => <Zeichen name="album" farbe={color as string} /> }} />
    </Tabs>
  );
}

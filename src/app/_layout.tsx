import { Figtree_400Regular } from "@expo-google-fonts/figtree/400Regular";
import { Figtree_600SemiBold } from "@expo-google-fonts/figtree/600SemiBold";
import { Gabarito_700Bold } from "@expo-google-fonts/gabarito/700Bold";
import { useFonts } from "expo-font";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import * as SystemUI from "expo-system-ui";
import { useEffect } from "react";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ProfilAnbieter, useProfil } from "../daten/ProfilKontext";
import { Ladefehler } from "../ui/Ladefehler";
import { schrift } from "../ui/stil";
import { useThema } from "../ui/thema";

SplashScreen.preventAutoHideAsync();

function Navigation() {
  const { farben } = useThema();
  const { geladen, ladefehler, nochmalLaden } = useProfil();
  const [schriftDa, schriftFehler] = useFonts({ Gabarito_700Bold, Figtree_400Regular, Figtree_600SemiBold });
  // Fehlt eine Schrift, läuft die App mit der Systemschrift weiter.
  const bereit = geladen && (schriftDa || schriftFehler != null);

  useEffect(() => {
    if (bereit) SplashScreen.hide();
  }, [bereit]);

  // Grund hinter allen Seiten, sonst blitzt es beim Seitenwechsel in der dunklen Fassung hell auf.
  useEffect(() => {
    SystemUI.setBackgroundColorAsync(farben.hintergrund).catch(() => {});
  }, [farben.hintergrund]);

  // Ohne Profil leiten die Seiten selbst zum Einstieg um (siehe ui/umleitung.tsx).
  if (!bereit) return null;
  if (ladefehler) return <Ladefehler nochmal={nochmalLaden} />;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: farben.hintergrund },
        headerTintColor: farben.text,
        headerTitleStyle: { fontFamily: schrift.titel, fontSize: 19 },
        headerTitleAlign: "center",
        headerShadowVisible: false,
        contentStyle: { backgroundColor: farben.hintergrund },
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      <Stack.Screen name="einstieg" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="einstellungen" options={{ title: "Einstellungen" }} />
      <Stack.Screen name="termin" options={{ title: "Geburtstermin ändern" }} />
      <Stack.Screen name="land-rolle" options={{ title: "Rolle und Land" }} />
      <Stack.Screen name="fragen" options={{ title: "Fragen für den Arzttermin" }} />
      <Stack.Screen name="sicherung" options={{ title: "Sicherung" }} />
      <Stack.Screen name="geburtswuensche" options={{ title: "Meine Geburtswünsche" }} />
      <Stack.Screen name="kliniktasche" options={{ title: "Kliniktasche und Papiere" }} />
      <Stack.Screen name="kurs" options={{ title: "Das steckt in Kugelzeit" }} />
      <Stack.Screen name="lektionen-suche" options={{ title: "In Lektionen suchen" }} />
      <Stack.Screen name="erinnerungen" options={{ title: "Erinnerungen" }} />
      <Stack.Screen name="entwicklung" options={{ title: "Wie dein Baby wächst" }} />
      <Stack.Screen name="karte/[woche]" options={{ title: "Wachstumskarte" }} />
      <Stack.Screen name="lektion/[id]" options={{ headerShown: false }} />
      <Stack.Screen name="beenden" options={{ title: "" }} />
      <Stack.Screen name="geburt" options={{ title: "" }} />
      <Stack.Screen name="urkunde" options={{ title: "Urkunde" }} />
      <Stack.Screen name="hilfe/[id]" options={{ title: "Was hilft bei …?" }} />
      <Stack.Screen name="brief/index" options={{ title: "Brief ans Baby" }} />
      <Stack.Screen name="brief/[woche]" options={{ title: "Brief ans Baby" }} />
      <Stack.Screen name="brief/frueher" options={{ title: "Frühere Einträge" }} />
      <Stack.Screen name="notfall" options={{ title: "Warnzeichen & Notfall" }} />
      <Stack.Screen name="datenschutz" options={{ title: "Datenschutz" }} />
    </Stack>
  );
}

export default function Wurzel() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ProfilAnbieter>
        <StatusBar style="auto" />
        <Navigation />
      </ProfilAnbieter>
    </GestureHandlerRootView>
  );
}

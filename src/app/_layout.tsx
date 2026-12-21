import { Link, Stack } from "expo-router";
import { Text } from "react-native";
import { ProfilAnbieter, useProfil } from "../daten/ProfilKontext";
import { farben } from "../ui/farben";

function Navigation() {
  const { geladen } = useProfil();
  // Ohne Profil leiten die Seiten selbst zum Einstieg um (siehe ui/umleitung.tsx).
  if (!geladen) return null;

  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: farben.hintergrund },
        headerTintColor: farben.text,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: farben.hintergrund },
        headerBackButtonDisplayMode: "minimal",
      }}
    >
      <Stack.Screen
        name="index"
        options={{
          title: "Kugelzeit",
          headerRight: () => (
            <Link href="/einstellungen" accessibilityLabel="Einstellungen">
              <Text style={{ color: farben.akzent, fontSize: 16 }}>Einstellungen</Text>
            </Link>
          ),
        }}
      />
      <Stack.Screen name="einstieg" options={{ headerShown: false, gestureEnabled: false }} />
      <Stack.Screen name="einstellungen" options={{ title: "Einstellungen" }} />
      <Stack.Screen name="termin" options={{ title: "Geburtstermin ändern" }} />
      <Stack.Screen name="pfad" options={{ title: "Lernpfad" }} />
      <Stack.Screen name="lektion/[id]" options={{ title: "Lektion" }} />
      <Stack.Screen name="album" options={{ title: "Album" }} />
      <Stack.Screen name="suche" options={{ title: "Darf ich …?" }} />
      <Stack.Screen name="beenden" options={{ title: "" }} />
      <Stack.Screen name="notfall" options={{ title: "Warnzeichen & Notfall" }} />
      <Stack.Screen name="datenschutz" options={{ title: "Datenschutz" }} />
    </Stack>
  );
}

export default function Wurzel() {
  return (
    <ProfilAnbieter>
      <Navigation />
    </ProfilAnbieter>
  );
}

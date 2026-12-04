import { StyleSheet, Text, View } from "react-native";

// Platzhalter-Startseite. Funktionen entstehen erst nach Bestätigung in claude/spec.md.
export default function Index() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Schwangerschaftsapp</Text>
      <Text>Grundgerüst – noch keine Funktionen.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  title: {
    fontSize: 22,
    fontWeight: "600",
  },
});

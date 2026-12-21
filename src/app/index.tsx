import { Link, Stack, useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, wocheninhalt, wochenpaket } from "../inhalte";
import { masseText, terminText } from "../logik/anzeige";
import { heute } from "../logik/datum";
import { ABZEICHEN, istAbgeschlossen, punkte } from "../logik/fortschritt";
import { endeEintrag } from "../logik/texte";
import { anzeigewoche, standAlsText, standAm } from "../logik/schwangerschaft";
import { Absatz, EntwurfHinweis, Karte, KeinErsatzHinweis, Knopf, Seite } from "../ui/bausteine";
import { farben } from "../ui/farben";
import { Ruheseite } from "../ui/Ruheseite";
import { ZumEinstieg } from "../ui/umleitung";
import { APP_NAME } from "../marke";

export default function Start() {
  const { profil } = useProfil();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) {
    return (
      <>
        <Stack.Screen options={{ title: APP_NAME, headerRight: () => null }} />
        <Ruheseite />
      </>
    );
  }
  return <Wochenseite />;
}

function Wochenseite() {
  const { profil, fortschritt, meilensteine, meilensteineGesehen } = useProfil();
  const router = useRouter();
  const stand = standAm(profil!.termin, heute());

  useEffect(() => {
    meilensteine(stand.woche).catch(() => {});
  }, [stand.woche, meilensteine]);
  // Neue Trimester-Meilensteine kurz feiern statt still zu vergeben (QA Q-6).
  const gefeiert = fortschritt.ungesehen;

  const p = profil!;
  const inhalt = wocheninhalt(inhalte, stand.woche, p.land);
  const masse = masseText(inhalt);
  const baby = p.rolle === "partner" ? "Euer Baby" : "Dein Baby";
  const paket = wochenpaket(inhalte, anzeigewoche(stand), p.land, p.rolle);
  const erledigt = paket.filter((l) => istAbgeschlossen(fortschritt, l.id)).length;
  const naechste = paket.find((l) => !istAbgeschlossen(fortschritt, l.id));

  return (
    <Seite>
      <View style={s.kopf}>
        <Text style={s.ssw} accessibilityRole="header">
          {standAlsText(stand)}
        </Text>
        <Text style={s.unter}>
          {stand.trimester}. Trimester · {terminText(stand.tageBisTermin)}
        </Text>
      </View>

      {gefeiert.length > 0 && (
        <Karte>
          <Text style={s.feier}>★</Text>
          {gefeiert.map((a) => (
            <Text key={a} style={s.kartenTitel}>
              {ABZEICHEN[a].text}
            </Text>
          ))}
          <Absatz leise>Das Abzeichen liegt in deinem Album.</Absatz>
          <Knopf titel="Schön" art="neben" onPress={meilensteineGesehen} />
        </Karte>
      )}

      <Karte>
        <Text style={s.kartenTitel}>
          {baby} ist etwa so gross wie {inhalt.vergleich}
        </Text>
        {masse && <Text style={s.leise}>{masse}</Text>}
        {stand.woche < ERSTE_WOCHE && <Absatz leise>Die Wocheninhalte beginnen mit SSW {ERSTE_WOCHE}. Bis dahin siehst du schon einmal, was als Nächstes kommt.</Absatz>}
      </Karte>

      <Karte>
        <Text style={s.kartenTitel}>Diese Woche</Text>
        <Absatz>{inhalt.ueberblick}</Absatz>
        {inhalt.status === "entwurf" ? (
          <EntwurfHinweis />
        ) : (
          <Text style={s.leise}>
            Geprüft von {inhalt.geprueftVon} am {inhalt.geprueftAm}
          </Text>
        )}
      </Karte>

      <Karte>
        <Text style={s.kartenTitel}>Dein Wochenpaket</Text>
        {paket.length === 0 ? (
          <Absatz leise>Für diese Woche entstehen die Lektionen gerade. Schau im Lernpfad, was du schon machen kannst.</Absatz>
        ) : naechste ? (
          <>
            <Absatz leise>
              {erledigt === 0 ? `${paket.length} kurze Lektionen, je etwa 5 Minuten. In deinem Tempo.` : `${erledigt} von ${paket.length} Lektionen gemacht. Mach weiter, wann es dir passt.`}
            </Absatz>
            <Knopf titel={erledigt === 0 ? "Lektion starten" : "Weiter lernen"} onPress={() => router.push(`/lektion/${naechste.id}`)} />
          </>
        ) : (
          <Absatz>Wochenpaket geschafft. Die Wachstumskarte dieser Woche liegt in deinem Album.</Absatz>
        )}
        <Knopf titel="Lernpfad ansehen" art="neben" onPress={() => router.push("/pfad")} />
      </Karte>

      <Link href="/suche" style={s.album}>
        Darf ich …? Nachschlagen
      </Link>
      <Link href="/album" style={s.album}>
        Album und Abzeichen · {punkte(fortschritt)} Punkte
      </Link>

      <Link href="/notfall" style={s.notfall} accessibilityRole="link">
        Warnzeichen & Notfall
      </Link>
      <KeinErsatzHinweis />
      <Link href="/beenden" style={s.beenden}>
        {endeEintrag(p.rolle)}
      </Link>
    </Seite>
  );
}

const s = StyleSheet.create({
  kopf: { gap: 4 },
  ssw: { fontSize: 34, fontWeight: "700", color: farben.text },
  unter: { fontSize: 15, color: farben.textLeise },
  kartenTitel: { fontSize: 18, fontWeight: "600", color: farben.text },
  leise: { fontSize: 14, color: farben.textLeise },
  album: { color: farben.akzent, fontSize: 16, fontWeight: "600", textAlign: "center", padding: 6 },
  notfall: {
    color: farben.notfall,
    backgroundColor: farben.notfallFlaeche,
    fontSize: 16,
    fontWeight: "600",
    textAlign: "center",
    padding: 14,
    borderRadius: 14,
    overflow: "hidden",
  },
  feier: { fontSize: 28, color: farben.akzent },
  beenden: { color: farben.textLeise, fontSize: 13, textAlign: "center", paddingVertical: 8 },
});

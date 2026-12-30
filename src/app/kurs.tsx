import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, wochenpaket } from "../inhalte";
import { kursuebersicht, minutenProWoche } from "../logik/kursuebersicht";
import { standAm } from "../logik/schwangerschaft";
import { Absatz, Seite, Zwischentitel } from "../ui/bausteine";
import { Zeichen } from "../ui/Bild";
import { abstand, radius } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const TRIMESTER = { 1: "Erstes Trimester", 2: "Zweites Trimester", 3: "Drittes Trimester" } as const;

/**
 * Wunsch Testkundschaft (Lea), Go Jamal 30.12.: "Das steckt in Kugelzeit". Vor dem Kauf alle Themen sehen.
 * Nur Titel der eigenen Rolle und des eigenen Lands, keine Inhalte. Kein Preis und kein Kaufknopf, solange es den Kauf
 * nicht gibt (verkauf.md: Kauf nicht bewerben). Nach einem Verlust nicht zu sehen (S-1).
 */
export default function KursSeite() {
  const s = useStile();
  const { farben, text } = useThema();
  const { profil, heuteDatum } = useProfil();
  const aktuell = profil ? standAm(profil.termin, heuteDatum).woche : 0;
  // Das Trimester von heute ist offen, die anderen zugeklappt, sonst wird die Seite sehr lang.
  const [offen, setOffen] = useState<number | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const pakete = Array.from({ length: LETZTE_WOCHE - ERSTE_WOCHE + 1 }, (_, i) => ({
    woche: ERSTE_WOCHE + i,
    lektionen: wochenpaket(inhalte, ERSTE_WOCHE + i, profil.land, profil.rolle),
  }));
  const u = kursuebersicht(pakete);
  const nachGeburt = profil.geburt !== null;
  const offenesTrimester = offen ?? (nachGeburt ? null : (u.trimester.find((t) => aktuell <= t.bis)?.nr ?? null));
  const partner = profil.rolle === "partner";

  return (
    <Seite>
      <Absatz>
        {u.anzahl} kurze Lektionen von SSW {u.von} bis {u.bis}. Jede Woche öffnet sich ein kleines Paket von etwa {minutenProWoche(u)} Minuten
        {partner ? ", geschrieben für Partner:innen." : "."}
      </Absatz>

      <View style={s.themen}>
        {u.themen.map((t) => (
          <View key={t.thema} style={s.chip}>
            <Text style={s.chipText}>
              {t.thema} · {t.anzahl}
            </Text>
          </View>
        ))}
      </View>

      <Zwischentitel>Dazu in der App</Zwischentitel>
      <View style={s.karte}>
        {[
          "Wachstumskarten für dein Album, Woche für Woche",
          partner ? null : "Brief ans Baby: eine kleine Frage pro Woche",
          "Fragen für den Arzttermin, mit deinen Antworten",
          "Kliniktasche und Papiere zum Abhaken",
          partner ? null : "Meine Geburtswünsche als PDF für die Geburt",
          "Eine Urkunde, wenn das Baby da ist",
        ]
          .filter((x): x is string => x !== null)
          .map((x) => (
            <View key={x} style={s.punkt}>
              <Zeichen name="haken" farbe={farben.akzent} groesse={18} />
              <Text style={s.punktText}>{x}</Text>
            </View>
          ))}
      </View>

      <Zwischentitel>Alle Wochen</Zwischentitel>
      {u.trimester.map((t) => {
        const auf = offenesTrimester === t.nr;
        return (
          <View key={t.nr} style={s.trimester}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: auf }}
              onPress={() => setOffen(auf ? 0 : t.nr)}
              style={({ pressed }) => [s.kopf, pressed && s.gedrueckt]}
            >
              <View style={s.voll}>
                <Text style={text.betont}>{TRIMESTER[t.nr]}</Text>
                <Text style={text.klein}>
                  SSW {t.von} bis {t.bis} · {t.wochen.reduce((n, w) => n + w.anzahl, 0)} Lektionen
                </Text>
              </View>
              <View style={auf ? s.pfeilOffen : s.pfeil}>
                <Zeichen name="weiter" farbe={farben.textLeise} groesse={18} />
              </View>
            </Pressable>
            {auf &&
              t.wochen.map((w) => (
                <View key={w.woche} style={s.woche}>
                  <Text style={s.wocheTitel}>
                    SSW {w.woche}
                    {!nachGeburt && w.woche === aktuell ? " · diese Woche" : ""}
                  </Text>
                  {w.titel.map((x) => (
                    <Text key={x} style={s.lektion}>
                      {x}
                    </Text>
                  ))}
                  {w.warnzeichen && <Text style={s.leise}>und worauf du in dieser Zeit achten solltest</Text>}
                </View>
              ))}
          </View>
        );
      })}
      <Absatz leise>Die Lektionen sind ein Entwurf und werden noch fachlich geprüft. Einzelne Titel können sich ändern.</Absatz>
    </Seite>
  );
}

const useStile = stile(({ farben, text }) => ({
  themen: { flexDirection: "row", flexWrap: "wrap", gap: abstand.s },
  chip: { backgroundColor: farben.flaeche, borderRadius: radius.voll, paddingHorizontal: abstand.m, paddingVertical: abstand.xs },
  chipText: text.klein,
  karte: { backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", padding: abstand.l, gap: abstand.s },
  punkt: { flexDirection: "row", alignItems: "flex-start", gap: abstand.s },
  punktText: { ...text.normal, flex: 1 },
  trimester: { backgroundColor: farben.flaeche, borderRadius: radius.l, borderCurve: "continuous", overflow: "hidden" },
  kopf: { flexDirection: "row", alignItems: "center", gap: abstand.m, minHeight: 60, paddingHorizontal: abstand.l, paddingVertical: abstand.m },
  gedrueckt: { opacity: 0.65 },
  voll: { flex: 1 },
  pfeil: {},
  pfeilOffen: { transform: [{ rotate: "90deg" }] },
  woche: { borderTopWidth: 1, borderTopColor: farben.rahmen, paddingHorizontal: abstand.l, paddingVertical: abstand.m, gap: 2 },
  wocheTitel: { ...text.kleinBetont, color: farben.akzent },
  lektion: text.normal,
  leise: { ...text.klein, fontStyle: "italic" },
}));

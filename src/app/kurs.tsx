import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { ERSTE_WOCHE, inhalte, LETZTE_WOCHE, wochenpaket } from "../inhalte";
import {
  kursuebersicht,
  minutenProWoche,
  nachThema,
  UebersichtWoche,
} from "../logik/kursuebersicht";
import { standAm } from "../logik/schwangerschaft";
import { Absatz, EntwurfHinweis, Seite, Zwischentitel } from "../ui/bausteine";
import { Fruchtbild, Zeichen } from "../ui/Bild";
import { wochenbild } from "../ui/bilder/fruechte";
import { abstand, radius } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

const TRIMESTER = {
  1: "Erstes Trimester",
  2: "Zweites Trimester",
  3: "Drittes Trimester",
} as const;
/** Vier Früchte als Vorgeschmack, von klein bis gross. */
const VORGESCHMACK = [8, 15, 24, 36];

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
  // Alle zugeklappt: Zuerst zählt der Überblick, ein offenes Trimester ist mehrere Bildschirme lang.
  const [offen, setOffen] = useState<number | null>(null);
  // T-78: ein Thema antippen zeigt nur dessen Lektionen.
  const [thema, setThema] = useState<string | null>(null);
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const pakete = Array.from(
    { length: LETZTE_WOCHE - ERSTE_WOCHE + 1 },
    (_, i) => ({
      woche: ERSTE_WOCHE + i,
      lektionen: wochenpaket(
        inhalte,
        ERSTE_WOCHE + i,
        profil.land,
        profil.rolle,
      ),
    }),
  );
  const u = kursuebersicht(pakete);
  const nachGeburt = profil.geburt !== null;
  const partner = profil.rolle === "partner";

  return (
    <Seite>
      <View
        style={s.fruechte}
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
      >
        {VORGESCHMACK.map((w) => (
          <View
            key={w}
            style={[
              s.frucht,
              { backgroundColor: farben.felder[wochenbild(w).feld] },
            ]}
          >
            <Fruchtbild woche={w} groesse={48} />
          </View>
        ))}
      </View>
      <Absatz>
        {u.anzahl} kurze Lektionen von SSW {u.von} bis {u.bis}. Jede Woche
        öffnet sich ein kleines Paket von etwa {minutenProWoche(u)} Minuten
        {partner ? ", geschrieben für Partner:innen." : "."}
      </Absatz>
      <EntwurfHinweis text="Entwurf: Lektionen noch nicht fachlich geprüft" />

      <View style={s.themen}>
        {u.themen.map((t) => {
          const an = thema === t.thema;
          return (
            <Pressable
              key={t.thema}
              accessibilityRole="button"
              accessibilityState={{ selected: an }}
              accessibilityHint={
                an
                  ? "Zeigt wieder alle Wochen"
                  : "Zeigt nur die Lektionen zu diesem Thema"
              }
              onPress={() => setThema(an ? null : t.thema)}
              style={({ pressed }) => [
                s.chip,
                an && s.chipAn,
                pressed && s.gedrueckt,
              ]}
            >
              <Text style={[s.chipText, an && s.chipTextAn]}>
                {t.thema} · {t.anzahl}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Bei gewähltem Thema folgt die Liste gleich unter den Themen (Testkunden T-78). */}
      {thema === null && (
        <>
          <Zwischentitel>Dazu in der App</Zwischentitel>
          <View style={s.karte}>
            {[
              "Wachstumskarten für dein Album, Woche für Woche",
              // T-76: Partner:innen schreiben ihren eigenen Brief.
              "Brief ans Baby: eine kleine Frage pro Woche",
              "Fragen für den Arzttermin, mit deinen Antworten",
              "Kliniktasche und Papiere zum Abhaken",
              partner ? null : "Meine Geburtswünsche als PDF für die Geburt",
              "Eine Urkunde, wenn das Baby da ist",
            ]
              .filter((x): x is string => x !== null)
              .map((x) => (
                <View key={x} style={s.punkt}>
                  <View style={s.haken}>
                    <Zeichen name="haken" farbe={farben.akzent} groesse={18} />
                  </View>
                  <Text style={s.punktText}>{x}</Text>
                </View>
              ))}
          </View>
        </>
      )}

      {thema !== null && (
        <>
          <Zwischentitel>{thema}</Zwischentitel>
          <View style={s.trimester}>
            {nachThema(u, thema).map((w) => (
              <WochenEintrag
                key={w.woche}
                w={w}
                aktuell={!nachGeburt && w.woche === aktuell}
              />
            ))}
          </View>
          <Pressable
            accessibilityRole="button"
            onPress={() => setThema(null)}
            style={s.zurueck}
          >
            <Text style={s.zurueckText}>Alle Wochen zeigen</Text>
          </Pressable>
        </>
      )}

      {thema === null && <Zwischentitel>Alle Wochen</Zwischentitel>}
      {thema === null &&
        u.trimester.map((t) => {
          const auf = offen === t.nr;
          return (
            <View key={t.nr} style={s.trimester}>
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ expanded: auf }}
                onPress={() => setOffen(auf ? null : t.nr)}
                style={({ pressed }) => [s.kopf, pressed && s.gedrueckt]}
              >
                <View
                  style={[
                    s.kopfbild,
                    { backgroundColor: farben.felder[wochenbild(t.bis).feld] },
                  ]}
                >
                  <Fruchtbild woche={t.bis} groesse={32} />
                </View>
                <View style={s.voll}>
                  <Text style={text.betont}>{TRIMESTER[t.nr]}</Text>
                  <Text style={text.klein}>
                    SSW {t.von} bis {t.bis} ·{" "}
                    {t.wochen.reduce((n, w) => n + w.anzahl, 0)} Lektionen
                  </Text>
                </View>
                <View style={auf ? s.pfeilOffen : s.pfeil}>
                  <Zeichen
                    name="weiter"
                    farbe={farben.textLeise}
                    groesse={18}
                  />
                </View>
              </Pressable>
              {auf &&
                t.wochen.map((w) => (
                  <WochenEintrag
                    key={w.woche}
                    w={w}
                    aktuell={!nachGeburt && w.woche === aktuell}
                  />
                ))}
            </View>
          );
        })}
      <Absatz leise>Einzelne Titel können sich ändern.</Absatz>
    </Seite>
  );
}

/** Eine Woche: Titel mit Thema klein darunter (T-77), Warnzeichen nur als ruhiger Hinweis. */
function WochenEintrag({
  w,
  aktuell,
}: {
  w: UebersichtWoche;
  aktuell: boolean;
}) {
  const s = useStile();
  return (
    <View style={s.woche}>
      <Text style={s.wocheTitel}>
        SSW {w.woche}
        {aktuell ? " · diese Woche" : ""}
      </Text>
      {w.titel.map((x) => (
        <View key={x.titel} style={s.eintrag}>
          <Text style={s.lektion}>{x.titel}</Text>
          {!ohneThema && <Text style={s.thema}>{x.thema}</Text>}
        </View>
      ))}
      {w.warnThemen.length > 0 && (
        <Text style={s.leise}>
          und worauf du in dieser Zeit achten solltest
        </Text>
      )}
    </View>
  );
}

const useStile = stile(({ farben, text }) => ({
  fruechte: { flexDirection: "row", justifyContent: "center", gap: abstand.s },
  frucht: {
    width: 64,
    height: 64,
    borderRadius: radius.voll,
    alignItems: "center",
    justifyContent: "center",
  },
  themen: { flexDirection: "row", flexWrap: "wrap", gap: abstand.s },
  chip: {
    minHeight: 44,
    justifyContent: "center",
    backgroundColor: farben.akzentFlaeche,
    borderRadius: radius.voll,
    paddingHorizontal: abstand.m,
  },
  chipAn: { backgroundColor: farben.akzent },
  chipText: text.klein,
  chipTextAn: { ...text.kleinBetont, color: farben.akzentText },
  zurueck: { minHeight: 44, justifyContent: "center", alignSelf: "flex-start" },
  zurueckText: { ...text.kleinBetont, color: farben.akzent },
  eintrag: { paddingVertical: 2 },
  thema: { ...text.klein, color: farben.textLeise },
  karte: {
    backgroundColor: farben.flaeche,
    borderRadius: radius.l,
    borderCurve: "continuous",
    padding: abstand.l,
    gap: abstand.s,
  },
  punkt: { flexDirection: "row", alignItems: "flex-start", gap: abstand.s },
  haken: { marginTop: 4 },
  punktText: { ...text.normal, flex: 1 },
  trimester: {
    backgroundColor: farben.flaeche,
    borderRadius: radius.l,
    borderCurve: "continuous",
    overflow: "hidden",
  },
  kopf: {
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.m,
    minHeight: 60,
    paddingHorizontal: abstand.l,
    paddingVertical: abstand.m,
  },
  kopfbild: {
    width: 44,
    height: 44,
    borderRadius: radius.voll,
    alignItems: "center",
    justifyContent: "center",
  },
  gedrueckt: { opacity: 0.65 },
  voll: { flex: 1 },
  pfeil: {},
  pfeilOffen: { transform: [{ rotate: "90deg" }] },
  woche: {
    borderTopWidth: 1,
    borderTopColor: farben.rahmen,
    paddingHorizontal: abstand.l,
    paddingVertical: abstand.m,
    gap: 2,
  },
  wocheTitel: { ...text.kleinBetont, color: farben.akzent },
  lektion: text.normal,
  leise: { ...text.klein, fontStyle: "italic" },
}));

import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { TextInput, View } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { lektionenSuchen } from "../logik/lektionssuche";
import { warnung } from "../logik/suche";
import { Absatz, Seite, SymbolKnopf } from "../ui/bausteine";
import { Zeichen } from "../ui/Bild";
import { GefuehlHinweis } from "../ui/GefuehlHinweis";
import { KrisenHinweis } from "../ui/KrisenHinweis";
import { KommendeLektionen, LektionsTrefferListe, useSuchbareLektionen } from "../ui/LektionsTreffer";
import { NotfallHinweis } from "../ui/NotfallHinweis";
import { abstand, radius, schrift } from "../ui/stil";
import { stile, useThema } from "../ui/thema";
import { ZumEinstieg, ZumStart } from "../ui/umleitung";

/**
 * Wunsch Testkundschaft (Sandra): in allen Lektionen bis zur aktuellen Woche nach einem Thema suchen.
 * Warnzeichen-Suchen zeigen zuoberst denselben Hinweis wie "Darf ich …?" (S-5). Gespeichert wird keine Suche.
 */
export default function LektionenSuche() {
  const { farben } = useThema();
  const s = useStile();
  const { q } = useLocalSearchParams<{ q?: string }>();
  const { profil } = useProfil();
  const [text, setText] = useState(typeof q === "string" ? q : "");
  const [fokus, setFokus] = useState(false);
  const lektionen = useSuchbareLektionen();
  if (!profil) return <ZumEinstieg />;
  if (profil.beendetAm) return <ZumStart />;

  const sucht = text.trim().length > 1;
  const warnart = sucht ? warnung(text) : null;
  const treffer = sucht ? lektionenSuchen(lektionen.offen, text) : [];
  // T-61: Was noch kommt, steht gesperrt darunter, höchstens drei, früheste Woche zuerst.
  const kommend = sucht && warnart !== "krise" ? lektionenSuchen(lektionen.kommend, text).sort((a, b) => a.lektion.ssw - b.lektion.ssw).slice(0, 3) : [];

  return (
    <Seite
      kopf={
        <View style={s.oben}>
          <View style={[s.suchfeld, fokus && s.suchfeldFokus]}>
            <Zeichen name="lupe" farbe={farben.textLeise} />
            <TextInput
              value={text}
              onChangeText={setText}
              onFocus={() => setFokus(true)}
              onBlur={() => setFokus(false)}
              placeholder="Beckenboden, Eisen, Schlaf"
              placeholderTextColor={farben.textLeise}
              autoCorrect={false}
              autoFocus={!q}
              returnKeyType="search"
              accessibilityLabel="In deinen Lektionen suchen"
              style={s.feld}
            />
            {text !== "" && <SymbolKnopf name="kreuz" titel="Suche leeren" farbe={farben.textLeise} onPress={() => setText("")} />}
          </View>
        </View>
      }
    >
      {warnart === "krise" && <KrisenHinweis land={profil.land} />}
      {warnart === "notfall" && <NotfallHinweis land={profil.land} />}
      {warnart === "gefuehl" && <GefuehlHinweis land={profil.land} />}
      {!sucht ? (
        <Absatz leise>
          {profil.geburt ? "Such ein Thema in allen Lektionen." : "Such ein Thema in allen Lektionen bis zu dieser Woche. Kommende Wochen öffnen sich, wenn du so weit bist."}
        </Absatz>
      ) : (
        <>
          {treffer.length > 0 && (
            <>
              <Absatz leise>{treffer.length === 1 ? "1 Lektion" : `${treffer.length} Lektionen`}</Absatz>
              <LektionsTrefferListe treffer={treffer} />
            </>
          )}
          {/* Testkunden: Ohne Treffer nie beruhigen. */}
          {treffer.length === 0 && !warnart && (
            <Absatz>
              {kommend.length ? "Bis zu dieser Woche gibt es dazu noch keine Lektion." : "Dazu haben wir bisher keine Lektion."} Wenn du Beschwerden hast oder unsicher bist, ruf deine Ärztin, deinen Arzt oder deine Hebamme an.
            </Absatz>
          )}
          {kommend.length > 0 && <KommendeLektionen treffer={kommend} />}
        </>
      )}
    </Seite>
  );
}

const useStile = stile(({ farben }) => ({
  oben: { paddingHorizontal: abstand.xl, paddingTop: abstand.s, paddingBottom: abstand.s },
  suchfeld: {
    flexDirection: "row",
    alignItems: "center",
    gap: abstand.s,
    borderWidth: 2,
    borderColor: farben.rahmen,
    borderRadius: radius.voll,
    paddingLeft: abstand.l,
    paddingRight: abstand.xs,
    backgroundColor: farben.flaeche,
  },
  suchfeldFokus: { borderColor: farben.akzent },
  feld: { flex: 1, minWidth: 0, minHeight: 50, fontFamily: schrift.text, fontSize: 17, color: farben.text, outlineStyle: "solid", outlineWidth: 0 },
}));

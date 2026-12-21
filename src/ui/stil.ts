import { TextStyle } from "react-native";
import { Farben } from "./farben";

/** Schriftschnitte. Bei eigenen Schriften bestimmt fontFamily die Stärke, nicht fontWeight. */
export const schrift = {
  titel: "Gabarito_700Bold",
  text: "Figtree_400Regular",
  textFett: "Figtree_600SemiBold",
} as const;

/** Textstufen. Neue Bildschirme nehmen eine dieser Stufen statt eigener Grössen. */
export const textstufen = (farben: Farben) =>
  ({
    riesig: { fontFamily: schrift.titel, fontSize: 44, lineHeight: 48, color: farben.text },
    titel: { fontFamily: schrift.titel, fontSize: 28, lineHeight: 33, color: farben.text },
    abschnitt: { fontFamily: schrift.titel, fontSize: 21, lineHeight: 26, color: farben.text },
    normal: { fontFamily: schrift.text, fontSize: 17, lineHeight: 25, color: farben.text },
    betont: { fontFamily: schrift.textFett, fontSize: 17, lineHeight: 24, color: farben.text },
    klein: { fontFamily: schrift.text, fontSize: 14, lineHeight: 20, color: farben.textLeise },
    kleinBetont: { fontFamily: schrift.textFett, fontSize: 14, lineHeight: 19, color: farben.text },
  }) as const satisfies Record<string, TextStyle>;

export const abstand = { xs: 4, s: 8, m: 12, l: 16, xl: 20, xxl: 32 } as const;

export const radius = { m: 16, l: 24, voll: 999 } as const;

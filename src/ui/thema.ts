import { ImageStyle, StyleSheet, TextStyle, useColorScheme, ViewStyle } from "react-native";
import { DUNKEL, Farben, HELL } from "./farben";
import { textstufen } from "./stil";

export type Thema = { dunkel: boolean; farben: Farben; text: ReturnType<typeof textstufen> };

const hell: Thema = { dunkel: false, farben: HELL, text: textstufen(HELL) };
const dunkel: Thema = { dunkel: true, farben: DUNKEL, text: textstufen(DUNKEL) };

/** Farben und Textstufen passend zur Einstellung des Handys (hell oder dunkel). */
export function useThema(): Thema {
  return useColorScheme() === "dark" ? dunkel : hell;
}

/** Wie StyleSheet.create, aber mit Farben je Thema. Gibt einen Hook zurück: `const useStile = stile(({ farben }) => ({ … }))`. */
export function stile<T extends Record<string, ViewStyle | TextStyle | ImageStyle>>(bau: (thema: Thema) => T): () => T {
  const helle = StyleSheet.create(bau(hell));
  const dunkle = StyleSheet.create(bau(dunkel));
  return function useStile() {
    return useThema().dunkel ? dunkle : helle;
  };
}

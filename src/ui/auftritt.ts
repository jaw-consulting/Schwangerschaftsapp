import { Keyframe } from "react-native-reanimated";

/** Auftritt für Karte und Figur am Schluss. Bei "Bewegung reduzieren" lässt Reanimated ihn weg. */
export const auftritt = () =>
  new Keyframe({
    0: { opacity: 0, transform: [{ scale: 0.85 }] },
    60: { opacity: 1, transform: [{ scale: 1.04 }] },
    100: { opacity: 1, transform: [{ scale: 1 }] },
  }).duration(520);

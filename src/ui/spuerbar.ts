import * as Haptics from "expo-haptics";

/**
 * Kurze Vibrationen, immer zusammen mit etwas Sichtbarem. Viele Geräte haben sie ausgeschaltet, darum nie als einziges Zeichen.
 * Bei einer falschen Antwort nur ein leises Ticken statt des Fehlersignals: Die App soll nicht tadeln.
 */
export function antwortSpueren(richtig: boolean) {
  (richtig ? Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success) : Haptics.selectionAsync()).catch(() => {});
}

/** Wochenpaket geschafft. Nicht nach Warnzeichen-Lektionen. */
export function feierSpueren() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
}

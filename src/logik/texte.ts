import { Rolle } from "../daten/profil";

/** S-1-Eintrag in passender Ansprache je Rolle (QA Q-7, S-7). */
export function endeEintrag(rolle: Rolle): string {
  return rolle === "partner" ? "Die Schwangerschaft hat geendet" : "Meine Schwangerschaft hat geendet";
}

export function endeTitel(rolle: Rolle): string {
  return rolle === "partner" ? "Die Schwangerschaft hat geendet" : "Deine Schwangerschaft hat geendet";
}

/**
 * A-6: Texte rund um die Geburt, in Mehrzahl bei Mehrlingen (S-4). Gratulation nur nach "Baby ist da".
 * Ansprache "du", passt auch für Alleinerziehende und beide Rollen (S-7).
 */
export function geburtTexte(mehrlinge: boolean) {
  return mehrlinge
    ? {
        eintrag: "Die Babys sind da",
        datumFrage: "Wann sind deine Babys geboren?",
        gratulation: "Deine Babys sind da. Wir freuen uns von Herzen mit dir.",
        nameFrage: "Wie heissen deine Babys?",
        nameHinweis: "Freiwillig. Die Namen stehen auf deiner Urkunde und bleiben auf diesem Gerät.",
        fruehchen:
          "Deine Babys sind früher gekommen als erwartet. Frag im Spital oder bei deiner Hebamme nach Begleitung und Informationen für Frühgeborene. Du musst das nicht allein schaffen.",
      }
    : {
        eintrag: "Das Baby ist da",
        datumFrage: "Wann ist dein Baby geboren?",
        gratulation: "Dein Baby ist da. Wir freuen uns von Herzen mit dir.",
        nameFrage: "Wie heisst dein Baby?",
        nameHinweis: "Freiwillig. Der Name steht auf deiner Urkunde und bleibt auf diesem Gerät.",
        fruehchen:
          "Dein Baby ist früher gekommen als erwartet. Frag im Spital oder bei deiner Hebamme nach Begleitung und Informationen für Frühgeborene. Du musst das nicht allein schaffen.",
      };
}

/**
 * Tod eines Babys nach der Geburt (CPO-Entscheid, dev-fragen F19). Gleiche Ruhe wie S-1, eigene Worte.
 * ENTWURF: Autorin und Hebamme lesen gegen. Klare Worte statt Umschreibungen.
 */
export function verlustTexte(mehrlinge: boolean) {
  return {
    eintrag: mehrlinge ? "Mein Baby oder meine Babys sind gestorben" : "Mein Baby ist gestorben",
    titel: "Es tut uns unendlich leid",
    ruhe: "Es tut uns unendlich leid. Nimm dir alle Zeit, die du brauchst. Hier findest du Menschen, die dich jetzt begleiten können.",
  };
}

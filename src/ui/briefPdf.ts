import { Alert } from "react-native";
import { useProfil } from "../daten/ProfilKontext";
import { pdfTeilen } from "../daten/urkundePdf";
import { briefHtml } from "../logik/brief";
import { alsText, heute } from "../logik/datum";

export const BRIEF_TITEL = "Brief ans Baby";

/** F-13: alle Briefe als PDF sichern oder teilen. Null, wenn es noch keine gibt. */
export function useBriefPdf(): (() => void) | null {
  const { briefe } = useProfil();
  if (!briefe.length) return null;
  return () => {
    const html = briefHtml(briefe, BRIEF_TITEL, (iso) => alsText(heute(new Date(iso))));
    pdfTeilen(html, BRIEF_TITEL).catch(() => Alert.alert("Das PDF hat nicht geklappt", "Bitte versuch es noch einmal."));
  };
}

import { useRouter } from "expo-router";
import { useProfil } from "../daten/ProfilKontext";
import { Kliniktasche, kliniktasche } from "../inhalte";
import { tagesnummer } from "../logik/datum";
import { taschenUmfang } from "../logik/kliniktasche";
import { standAm } from "../logik/schwangerschaft";
import { Zeilenkarte } from "./bausteine";

/** Liste mit dem Umfang, der gerade gilt, oder null (vor SSW 30, lange nach der Geburt, nach einem Verlust). */
export function useTasche(): { liste: Kliniktasche; nurPapiere: boolean; gepackt: number; alle: number } | null {
  const { profil, tasche, heuteDatum } = useProfil();
  if (!profil) return null;
  const tage = profil.geburt ? tagesnummer(heuteDatum) - tagesnummer(profil.geburt.am) : null;
  const umfang = taschenUmfang(standAm(profil.termin, heuteDatum).woche, tage, profil.beendetAm !== null);
  if (!umfang) return null;
  const liste = kliniktasche(profil.land, profil.rolle, umfang === "papiere");
  const punkte = liste.gruppen.flatMap((g) => g.punkte);
  return { liste, nurPapiere: umfang === "papiere", gepackt: punkte.filter((p) => tasche.includes(p.id)).length, alle: punkte.length };
}

/** Kliniktasche als schmale Zeile auf der Wochenseite, ab SSW 30; nach der Geburt eine Weile nur die Papiere. */
export function TaschenKarte({ unter }: { unter?: string }) {
  const router = useRouter();
  const t = useTasche();
  if (!t) return null;
  const stand = t.gepackt === 0 ? "Liste zum Abhaken" : t.gepackt === t.alle ? "Alles bereit" : `${t.gepackt} von ${t.alle} erledigt`;
  return <Zeilenkarte titel={t.nurPapiere ? "Papiere nach der Geburt" : "Kliniktasche und Papiere"} unter={unter ?? stand} onPress={() => router.push("/kliniktasche")} />;
}

import { Arztfrage, deserialisiereFrage, frageSchluessel, MAX_FRAGEN, serialisiereFrage } from "../logik/arztfragen";
import type { Speicher } from "./profil";

const PLAETZE = Array.from({ length: MAX_FRAGEN }, (_, i) => i);

export async function fragenLaden(speicher: Speicher): Promise<Arztfrage[]> {
  const roh = await Promise.all(PLAETZE.map((p) => speicher.lesen(frageSchluessel(p)).catch(() => null)));
  // Nur Einträge, deren Platz zum Schlüssel passt.
  return roh.map(deserialisiereFrage).filter((f, i): f is Arztfrage => f !== null && f.platz === i);
}

export async function frageSpeichern(speicher: Speicher, f: Arztfrage): Promise<void> {
  await speicher.schreiben(frageSchluessel(f.platz), serialisiereFrage(f));
}

export async function frageLoeschen(speicher: Speicher, platz: number): Promise<void> {
  await speicher.loeschen(frageSchluessel(platz));
}

export async function alleFragenLoeschen(speicher: Speicher): Promise<void> {
  await Promise.all(PLAETZE.map((p) => speicher.loeschen(frageSchluessel(p))));
}

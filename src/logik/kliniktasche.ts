/** Wunsch Testkundschaft: Liste zum Abhaken für Kliniktasche und Papiere. Gespeichert sind nur die Haken, nur auf dem Gerät. */
export const TASCHE_SCHLUESSEL = "app.kliniktasche";

/** Ab dieser Woche steht die Liste auf der Wochenseite (Wochentext SSW 33 rät zum Packen, etwas Vorlauf). */
export const TASCHE_AB_WOCHE = 30;

/** Mehr Haken braucht keine Liste; schützt die Grenze von 2 KB je Eintrag. */
const MAX_HAKEN = 80;

export function serialisiereTasche(gepackt: string[]): string {
  return JSON.stringify({ version: 1, gepackt: [...new Set(gepackt)].slice(0, MAX_HAKEN) });
}

export function deserialisiereTasche(text: string | null): string[] {
  if (!text) return [];
  try {
    const d = JSON.parse(text) as { version?: unknown; gepackt?: unknown };
    if (d.version !== 1 || !Array.isArray(d.gepackt)) return [];
    return d.gepackt.filter((x): x is string => typeof x === "string" && /^[a-z0-9-]{1,40}$/.test(x)).slice(0, MAX_HAKEN);
  } catch {
    return [];
  }
}

export function abhaken(gepackt: string[], id: string, an: boolean): string[] {
  const ohne = gepackt.filter((x) => x !== id);
  return an ? [...ohne, id] : ohne;
}

/** Auf der Wochenseite: schwanger, ab SSW 30, vor der Geburt, nicht nach einem Verlust. */
export function tascheZeigen(woche: number, rolle: string, geboren: boolean, beendet: boolean): boolean {
  return rolle === "schwanger" && woche >= TASCHE_AB_WOCHE && !geboren && !beendet;
}

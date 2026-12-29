/** Wunsch Testkundschaft: Liste zum Abhaken für Kliniktasche und Papiere. Gespeichert sind nur die Haken, nur auf dem Gerät. */
export const TASCHE_SCHLUESSEL = "app.kliniktasche";

/** Ab dieser Woche steht die Liste auf der Wochenseite (Wochentext SSW 33 rät zum Packen, etwas Vorlauf). */
export const TASCHE_AB_WOCHE = 30;

/** T-65: So lange nach der Geburt bleiben die Papiere (Geburtsurkunde, Anmeldung). */
export const PAPIERE_NACH_GEBURT_TAGE = 42;

/** Lektionen, an deren Ende ein Weg zur Liste steht (T-63). */
export const TASCHEN_LEKTIONEN = ["ssw-33-2-die-tasche-packen", "ssw-33-p1-die-tasche-auch-deine"];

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

/**
 * Was die Liste zeigt: vor der Geburt ab SSW 30 alles (beide Rollen, T-62), bis 6 Wochen nach der Geburt nur
 * die Papiere (T-65), nach einem Verlust nie. `tageSeitGeburt` ist null vor der Geburt.
 */
export function taschenUmfang(woche: number, tageSeitGeburt: number | null, beendet: boolean): "alles" | "papiere" | null {
  if (beendet) return null;
  if (tageSeitGeburt !== null) return tageSeitGeburt >= 0 && tageSeitGeburt < PAPIERE_NACH_GEBURT_TAGE ? "papiere" : null;
  return woche >= TASCHE_AB_WOCHE ? "alles" : null;
}

import { dateiQuelle, pruefeInhalte, pruefeKliniktasche } from "./quelle";

pruefeInhalte(dateiQuelle);
const taschenFehler = pruefeKliniktasche();
if (taschenFehler.length) throw new Error(`Inhalte fehlerhaft:\n${taschenFehler.join("\n")}`);

export const inhalte = dateiQuelle;
export { kliniktasche } from "./quelle";
export { briefFrage, briefFrageText, entwicklungsstufe, fruehgeborenenStellen, landinfo, lektion, wasHilftKarte, wochentext, wochenfakten, wocheninhalt, wochenpaket, ERSTE_WOCHE, LETZTE_WOCHE } from "./quelle";
export * from "./typen";

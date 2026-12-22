import { dateiQuelle, pruefeInhalte } from "./quelle";

pruefeInhalte(dateiQuelle);

export const inhalte = dateiQuelle;
export { briefFrage, briefFrageText, entwicklungsstufe, fruehgeborenenStellen, landinfo, lektion, wasHilftKarte, wochentext, wochenfakten, wocheninhalt, wochenpaket, ERSTE_WOCHE, LETZTE_WOCHE } from "./quelle";
export * from "./typen";

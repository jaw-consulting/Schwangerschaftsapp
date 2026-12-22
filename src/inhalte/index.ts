import { dateiQuelle, pruefeInhalte } from "./quelle";

pruefeInhalte(dateiQuelle);

export const inhalte = dateiQuelle;
export { entwicklungsstufe, fruehgeborenenStellen, landinfo, lektion, wasHilftKarte, wochenfakten, wocheninhalt, wochenpaket, ERSTE_WOCHE, LETZTE_WOCHE } from "./quelle";
export * from "./typen";

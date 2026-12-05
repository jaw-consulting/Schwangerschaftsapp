import { dateiQuelle, pruefeInhalte } from "./quelle";

pruefeInhalte(dateiQuelle.wochen(), dateiQuelle.laender());

export const inhalte = dateiQuelle;
export { landinfo, wocheninhalt, ERSTE_WOCHE, LETZTE_WOCHE } from "./quelle";
export * from "./typen";

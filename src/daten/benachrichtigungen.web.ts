import { Geplant } from "../logik/erinnerung";
import { Benachrichtigungen } from "./benachrichtigungen.typen";

/**
 * Nur für die Web-Vorschau (die App erscheint nicht als Web-App, spec F Plattform):
 * tut so, als sei die Erlaubnis da, und legt den Plan zum Nachprüfen in globalThis.__erinnerungsplan ab.
 */
const ablage = globalThis as { __erinnerungsplan?: Geplant[] };

export const benachrichtigungen: Benachrichtigungen = {
  erlaubt: async () => true,
  erlaubnisAnfragen: async () => true,
  allesAbsagen: async () => {
    ablage.__erinnerungsplan = [];
  },
  einplanen: async (plan) => {
    ablage.__erinnerungsplan = plan;
  },
};

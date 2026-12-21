import { Geplant } from "../logik/erinnerung";
import { Benachrichtigungen } from "./benachrichtigungen.typen";

/**
 * Nur für die Web-Vorschau (die App erscheint nicht als Web-App, spec F Plattform):
 * tut so, als sei die Erlaubnis da (ausser globalThis.__mitteilungenAbgelehnt ist gesetzt), und legt den Plan zum Nachprüfen in globalThis.__erinnerungsplan ab.
 */
const ablage = globalThis as { __erinnerungsplan?: Geplant[]; __mitteilungenAbgelehnt?: boolean };

export const benachrichtigungen: Benachrichtigungen = {
  erlaubt: async () => !ablage.__mitteilungenAbgelehnt,
  erlaubnisAnfragen: async () => !ablage.__mitteilungenAbgelehnt,
  allesAbsagen: async () => {
    ablage.__erinnerungsplan = [];
  },
  einplanen: async (plan) => {
    ablage.__erinnerungsplan = plan;
  },
};

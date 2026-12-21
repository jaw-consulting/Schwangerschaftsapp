import { InstallationsMarker } from "./neuinstallation";

/** Browser-Vorschau: localStorage verhält sich wie der App-Ordner. */
export const installationsMarker: InstallationsMarker = {
  vorhanden: async () => globalThis.localStorage?.getItem("installiert") != null,
  setzen: async () => globalThis.localStorage?.setItem("installiert", "1"),
};

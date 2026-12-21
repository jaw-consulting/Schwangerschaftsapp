import { File, Paths } from "expo-file-system";
import { InstallationsMarker } from "./neuinstallation";

/**
 * Marker-Datei im privaten App-Ordner. Sie verschwindet, wenn die App gelöscht wird,
 * der iOS-Schlüsselbund dagegen nicht (QA Q-13).
 */
const datei = () => new File(Paths.document, "installiert");

export const installationsMarker: InstallationsMarker = {
  vorhanden: async () => datei().exists,
  setzen: async () => {
    const f = datei();
    if (!f.exists) f.create();
  },
};

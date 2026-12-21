import { ConfigContext, ExpoConfig } from "expo/config";

/**
 * App-Kennung für App Store und Google Play. Sie lässt sich nach der ersten Veröffentlichung
 * nicht mehr ändern. Noch nicht bestätigt (dev-fragen F14, Markenprüfung): nur hier anpassen.
 * Für Versuche ohne Code-Änderung: Umgebungsvariable APP_KENNUNG setzen.
 */
const APP_KENNUNG = process.env.APP_KENNUNG ?? "ch.sproessling.app";

/** Projekt-ID bei Expo (expo.dev → Projekt "sproessling"). Kein Geheimnis; wird eingetragen, sobald das Konto besteht (F13). */
const EXPO_PROJEKT_ID: string | undefined = undefined;

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...(config as ExpoConfig),
  ios: {
    ...config.ios,
    bundleIdentifier: APP_KENNUNG,
    supportsTablet: false,
    config: { ...config.ios?.config, usesNonExemptEncryption: false },
    infoPlist: {
      ...config.ios?.infoPlist,
      // Schlüsselbund-Daten bleiben auf dem Gerät (THIS_DEVICE_ONLY), keine weiteren Berechtigungen.
      CFBundleDevelopmentRegion: "de",
      CFBundleAllowMixedLocalizations: true,
    },
  },
  android: {
    ...config.android,
    package: APP_KENNUNG,
    // Nur was die App braucht: Mitteilungen für die Erinnerungen. Keine Ortung, keine Kamera, kein Mikrofon.
    blockedPermissions: [
      "android.permission.RECORD_AUDIO",
      "android.permission.CAMERA",
      "android.permission.ACCESS_FINE_LOCATION",
      "android.permission.ACCESS_COARSE_LOCATION",
      "android.permission.READ_EXTERNAL_STORAGE",
      "android.permission.WRITE_EXTERNAL_STORAGE",
      "android.permission.SYSTEM_ALERT_WINDOW",
    ],
  },
  extra: { ...config.extra, ...(EXPO_PROJEKT_ID ? { eas: { projectId: EXPO_PROJEKT_ID } } : {}) },
  plugins: [...(config.plugins ?? []), ["expo-notifications", { color: "#1F6B47" }], "expo-secure-store"],
});

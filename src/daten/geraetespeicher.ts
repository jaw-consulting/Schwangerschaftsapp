import * as SecureStore from "expo-secure-store";
import { Speicher } from "./profil";

/** Verschlüsselter Speicher des Geräts (iOS Keychain, Android Keystore). Nur auf diesem Gerät, kein Backup in fremde Clouds. */
export const geraeteSpeicher: Speicher = {
  lesen: (k) => SecureStore.getItemAsync(k),
  schreiben: (k, v) => SecureStore.setItemAsync(k, v, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY }),
  loeschen: (k) => SecureStore.deleteItemAsync(k),
};

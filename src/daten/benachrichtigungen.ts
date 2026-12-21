import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import { Platform } from "react-native";
import { Geplant } from "../logik/erinnerung";
import { Benachrichtigungen } from "./benachrichtigungen.typen";

const KANAL = "erinnerungen";

// Eingeplante Erinnerungen auch zeigen, wenn die App gerade offen ist, aber ohne Ton und ohne Zahl am Symbol.
Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export const benachrichtigungen: Benachrichtigungen = {
  async erlaubt() {
    return (await Notifications.getPermissionsAsync()).granted;
  },
  async erlaubnisAnfragen() {
    if (Platform.OS === "android") {
      await Notifications.setNotificationChannelAsync(KANAL, { name: "Sanfte Erinnerungen", importance: AndroidImportance.DEFAULT });
    }
    const jetzt = await Notifications.getPermissionsAsync();
    if (jetzt.granted) return true;
    if (!jetzt.canAskAgain) return false;
    return (await Notifications.requestPermissionsAsync()).granted;
  },
  async allesAbsagen() {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
  async einplanen(plan: Geplant[]) {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (plan.length === 0 || !(await Notifications.getPermissionsAsync()).granted) return;
    for (const g of plan) {
      const zeit = new Date(g.datum.jahr, g.datum.monat - 1, g.datum.tag, g.stunde, g.minute);
      await Notifications.scheduleNotificationAsync({
        content: { title: g.titel, body: g.text },
        trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: zeit, channelId: KANAL },
      });
    }
  },
};

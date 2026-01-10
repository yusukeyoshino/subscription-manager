import * as Notifications from "expo-notifications";
import { Platform, Alert } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { t } from "./i18n";

// Store scheduled notification IDs per subscription so we can cancel/reschedule.
const keyFor = (subId: string) => `subReminderIds:${subId}`;

export const ensureNotificationPermission = async (): Promise<boolean> => {
  // Android requires a notification channel for scheduled/local notifications.
  // If we don't create one, scheduling can fail depending on SDK/version.
  if (Platform.OS === "android") {
    try {
      await Notifications.setNotificationChannelAsync("renewals", {
        name: "Renewals",
        importance: Notifications.AndroidImportance.MAX,
      });
    } catch {
      // ignore
    }
  }

  const settings = await Notifications.getPermissionsAsync();
  if (settings.granted) return true;

  const req = await Notifications.requestPermissionsAsync();
  if (req.granted) return true;

  Alert.alert(
    t("notificationsPermissionTitle"),
    t("notificationsPermissionMsg"),
    [{ text: t("ok") }]
  );
  return false;
};

const daysInMonth = (year: number, monthIndex0: number) =>
  new Date(year, monthIndex0 + 1, 0).getDate();

export const cancelMonthlyReminders = async (subId: string) => {
  const raw = await AsyncStorage.getItem(keyFor(subId));
  if (!raw) return;
  try {
    const ids: string[] = JSON.parse(raw);
    for (const id of ids) {
      try {
        await Notifications.cancelScheduledNotificationAsync(id);
      } catch {}
    }
  } catch {}
  await AsyncStorage.removeItem(keyFor(subId));
};

/**
 * Schedules the next 12 months of reminders at a fixed time (default 9:00).
 * Workaround for "31st" months that don't exist: schedule on the last day of each month.
 */
export const scheduleMonthlyReminders = async ({
  subId,
  name,
  dayOfMonth,
  hour = 9,
  minute = 0,
}: {
  subId: string;
  name: string;
  dayOfMonth: number; // 1-31
  hour?: number;
  minute?: number;
}) => {
  const ok = await ensureNotificationPermission();
  if (!ok) return;

  // Clear existing
  await cancelMonthlyReminders(subId);

  const now = new Date();
  const ids: string[] = [];

  for (let i = 0; i < 12; i++) {
    const y = now.getFullYear();
    const m = now.getMonth() + i;
    const date = new Date(y, m, 1);
    const year = date.getFullYear();
    const month = date.getMonth(); // normalized
    const last = daysInMonth(year, month);
    const d = Math.min(Math.max(1, dayOfMonth), last);

    const fire = new Date(year, month, d, hour, minute, 0, 0);
    // If it's in the past, skip (happens for current month if time already passed)
    if (fire.getTime() <= now.getTime()) continue;

    const id = await Notifications.scheduleNotificationAsync({
      content: {
        title: name,
        body: Platform.OS === "ios" ? "Renewal reminder" : "Renewal reminder",
        ...(Platform.OS === "android" ? { channelId: "renewals" } : {}),
        sound: true,
      },
      // Some SDK versions require an explicit trigger "type".
      // Using a date trigger avoids the "trigger is invalid" error.
      trigger: { type: "date", date: fire },
    });
    ids.push(id);
  }

  await AsyncStorage.setItem(keyFor(subId), JSON.stringify(ids));
};

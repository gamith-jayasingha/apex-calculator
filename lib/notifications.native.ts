import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { Platform } from "react-native";

export type PushToken = string | null;

export async function setupNotificationHandler(): Promise<void> {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
      shouldShowBanner: true,
      shouldShowList: true,
    }),
  });
}

export async function registerForPushNotifications(): Promise<PushToken> {
  if (!Device.isDevice) {
    console.log("Push notifications require a physical device.");
    return null;
  }

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "Default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#2563EB",
      sound: "default",
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync({
      ios: {
        allowAlert: true,
        allowBadge: true,
        allowSound: true,
        allowAnnouncements: true,
      },
    });
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    console.log("Push notification permission denied by user.");
    return null;
  }

  try {
    const tokenData = await Notifications.getExpoPushTokenAsync({
      projectId: "apex-calculator",
    });
    console.log("Expo Push Token:", tokenData.data);
    return tokenData.data;
  } catch (error) {
    console.log("Could not get push token:", error);
    return null;
  }
}

export async function addNotificationReceivedListener(
  handler: (notification: Notifications.Notification) => void
): Promise<Notifications.EventSubscription | null> {
  return Notifications.addNotificationReceivedListener(handler);
}

export async function addNotificationResponseReceivedListener(
  handler: (response: Notifications.NotificationResponse) => void
): Promise<Notifications.EventSubscription | null> {
  return Notifications.addNotificationResponseReceivedListener(handler);
}

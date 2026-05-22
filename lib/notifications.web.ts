export type PushToken = string | null;

export async function setupNotificationHandler(): Promise<void> {}

export async function registerForPushNotifications(): Promise<PushToken> {
  return null;
}

export async function addNotificationReceivedListener(
  _handler: (notification: unknown) => void
): Promise<null> {
  return null;
}

export async function addNotificationResponseReceivedListener(
  _handler: (response: unknown) => void
): Promise<null> {
  return null;
}

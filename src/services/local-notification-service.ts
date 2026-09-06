import Constants, { AppOwnership } from 'expo-constants';
import { Platform } from 'react-native';

// expo-notifications' native module throws just by being imported when running
// inside Expo Go (SDK 53+ dropped that support there — a real dev/production
// build is required). Load it lazily, and only outside Expo Go, so the app
// still works in Expo Go with notifications simply disabled.
const isExpoGo = Constants.appOwnership === AppOwnership.Expo;

async function loadNotifications() {
  if (isExpoGo) return null;
  return import('expo-notifications');
}

/** Show notification banners even while the app is in the foreground. */
export async function configureLocalNotifications() {
  if (Platform.OS === 'web') return;

  const Notifications = await loadNotifications();
  if (!Notifications) return;

  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function requestLocalNotificationPermission() {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) return false;
    if (window.Notification.permission === 'granted') return true;
    if (window.Notification.permission === 'denied') return false;
    const result = await window.Notification.requestPermission();
    return result === 'granted';
  }

  const Notifications = await loadNotifications();
  if (!Notifications) return false;

  const { status } = await Notifications.requestPermissionsAsync();
  return status === 'granted';
}

/** Fires a real OS-level notification banner right now, on device or in the browser. */
export async function presentLocalNotification(title: string, body: string) {
  if (Platform.OS === 'web') {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (window.Notification.permission !== 'granted') return;
    new window.Notification(title, { body });
    return;
  }

  const Notifications = await loadNotifications();
  if (!Notifications) return;

  const { status } = await Notifications.getPermissionsAsync();
  if (status !== 'granted') return;

  await Notifications.scheduleNotificationAsync({
    content: { title, body },
    trigger: null,
  });
}

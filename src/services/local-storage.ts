import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

/**
 * `expo-secure-store` has no web implementation (its web module is an empty
 * stub), so it throws there. This wraps it with a `localStorage` fallback on
 * web for simple, non-sensitive local preferences (never for auth tokens).
 */
export async function getPreference(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(key);
}

export async function setPreference(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore — e.g. private browsing with storage disabled.
    }
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

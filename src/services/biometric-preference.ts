import { getPreference, setPreference } from '@/services/local-storage';

/**
 * Whether biometric app-lock is enabled. This is a local device preference,
 * not session/auth data, so — unlike the auth token — it's safe and expected
 * to survive app restarts.
 */
const STORAGE_KEY = 'nexapay_biometric_lock_enabled';

export async function getBiometricLockEnabled(): Promise<boolean> {
  const value = await getPreference(STORAGE_KEY);
  return value === 'true';
}

export async function setBiometricLockEnabled(enabled: boolean): Promise<void> {
  await setPreference(STORAGE_KEY, enabled ? 'true' : 'false');
}

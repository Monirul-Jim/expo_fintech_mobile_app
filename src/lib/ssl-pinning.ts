import Constants from 'expo-constants';
import {
  addSslPinningErrorListener,
  initializeSslPinning,
  isSslPinningAvailable,
} from 'react-native-ssl-public-key-pinning';

/**
 * SSL public key pinning for NexaPay.
 *
 * Every network request that goes through React Native's standard networking
 * stack (which includes `fetch`, and therefore `@supabase/supabase-js`) is
 * validated against the pins below. A man-in-the-middle proxy presenting a
 * certificate signed by any other CA — even a device-trusted one — is rejected.
 *
 * WHAT WE PIN
 * We pin the Subject Public Key Info (SPKI) SHA-256 hashes of Supabase's
 * certificate chain, not the leaf certificate:
 *   - `GTS_WE1`  – Google Trust Services intermediate CA that issues the leaf.
 *   - `GTS_R4`   – Google Trust Services root CA (backup).
 * Supabase rotates the leaf certificate roughly every 90 days, so pinning the
 * leaf would brick the app on every renewal. The intermediate/root keys are
 * long-lived, and pinning them still blocks any certificate that is not part
 * of Supabase's real chain.
 *
 * REGENERATING THE PINS
 * Run `bash scripts/compute-ssl-pins.sh` (or the OpenSSL one-liner in the
 * react-native-ssl-public-key-pinning README) against the Supabase host and
 * replace the hashes below. Ship the new build before the `expirationDate`.
 *
 * SAFETY VALVE
 * `expirationDate` disables pin validation after that date so an un-updated
 * install keeps working instead of losing all connectivity. Keep it ~12 months
 * ahead and move it forward on every release.
 */

const SUPABASE_PUBLIC_KEY_HASHES = [
  // Google Trust Services — intermediate CA "WE1" (primary)
  'kIdp6NNEd8wsugYyyIYFsi1ylMCED3hZbSR8ZFsa/A4=',
  // Google Trust Services — root CA "GTS Root R4" (backup)
  'mEflZT5enoR1FuXLgYYGqnVEoZvmf9c2bVBpiOjYQ0c=',
];

/** yyyy-MM-dd — bump this forward on every app release. */
const PIN_EXPIRATION_DATE = '2027-09-10';

/**
 * `true` when running inside Expo Go, where the native pinning module is not
 * linked. Pinning silently no-ops there; it is always active in development and
 * production builds. (`appOwnership` is deprecated but is still the only signal
 * that separates Expo Go from a dev build — both report `StoreClient`.)
 */
const isExpoGo = Constants.appOwnership === 'expo';

let started: Promise<void> | null = null;

async function start(): Promise<void> {
  if (!isSslPinningAvailable()) {
    if (!isExpoGo) {
      // A real build with no native module means the config is broken — loud warning.
      console.warn(
        '[ssl-pinning] Native module unavailable in a non-Expo-Go build. ' +
          'Traffic is NOT pinned. Rebuild the development/production client.',
      );
    } else if (__DEV__) {
      console.warn(
        '[ssl-pinning] Running in Expo Go — SSL pinning is disabled. ' +
          'Use a development build to test pinning.',
      );
    }
    return;
  }

  addSslPinningErrorListener((error) => {
    // Fired when a request to a pinned host fails the pin check — i.e. a probable
    // MITM attempt, or our pins have gone stale. Surface it; do not swallow.
    console.error(
      `[ssl-pinning] Pin validation FAILED for ${error.serverHostname}. ` +
        'Blocking the request.',
    );
  });

  await initializeSslPinning({
    'supabase.co': {
      includeSubdomains: true,
      publicKeyHashes: SUPABASE_PUBLIC_KEY_HASHES,
      expirationDate: PIN_EXPIRATION_DATE,
    },
  });
}

/**
 * Enable SSL pinning. Idempotent — safe to call from multiple entry points; the
 * underlying initialization runs once. Await the returned promise before making
 * the app's first network request so early traffic is covered too.
 */
export function initSslPinning(): Promise<void> {
  if (!started) {
    started = start().catch((err) => {
      console.error('[ssl-pinning] Failed to initialize:', err);
      // Reset so a later caller can retry.
      started = null;
      throw err;
    });
  }
  return started;
}

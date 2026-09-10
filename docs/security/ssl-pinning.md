# SSL Public Key Pinning

NexaPay pins the TLS public keys of its Supabase backend so that a
man-in-the-middle proxy — even one whose CA is trusted by the device — cannot
read or tamper with API traffic, realtime sockets, or storage uploads.

## How it works

- Library: [`react-native-ssl-public-key-pinning`](https://github.com/frw/react-native-ssl-public-key-pinning)
  (`OkHttp CertificatePinner` on Android, `TrustKit` on iOS).
- Config lives in [`src/lib/ssl-pinning.ts`](../../src/lib/ssl-pinning.ts) and is
  applied by `initSslPinning()`, called from [`src/app/_layout.tsx`](../../src/app/_layout.tsx)
  **before the app renders or makes any request**.
- Once initialized, every `fetch` / `XMLHttpRequest` (which is what
  `@supabase/supabase-js` uses) is validated automatically. No per-request code.
- A pin mismatch makes the request **fail closed** and fires the listener in
  `ssl-pinning.ts` (currently logs; wire it to your telemetry).

## What is pinned

We pin the **Subject Public Key Info (SPKI)** hashes of Supabase's issuing chain,
not the leaf certificate:

| Cert | CN | Pin |
| --- | --- | --- |
| Intermediate (primary) | Google Trust Services `WE1` | `kIdp6NNEd8wsugYyyIYFsi1ylMCED3hZbSR8ZFsa/A4=` |
| Root (backup) | `GTS Root R4` | `mEflZT5enoR1FuXLgYYGqnVEoZvmf9c2bVBpiOjYQ0c=` |

Supabase renews the **leaf** certificate roughly every 90 days, so pinning the
leaf would break the app on every renewal. The intermediate/root keys are
long-lived and still reject any certificate outside Supabase's real chain.

`expirationDate` in `ssl-pinning.ts` is a safety valve: after that date pin
validation is skipped so an un-updated install keeps working. **Move it forward
on every release.**

## Regenerating the pins

```sh
bash scripts/compute-ssl-pins.sh yzkmaldzbcjafmjbcwxs.supabase.co
```

Replace the hashes in `src/lib/ssl-pinning.ts`, bump `PIN_EXPIRATION_DATE`, and
ship a new build. Because the pins are configured in JS, an `expo-updates` OTA
push can also refresh them without an app-store release.

## Testing

Pinning is a **native** feature — it does nothing in Expo Go. You need a
development build:

```sh
npx expo install expo-dev-client   # already installed
eas build --profile development --platform android
# or:  npx expo prebuild && npx expo run:android
npx expo start --dev-client
```

To confirm it's active, temporarily set a wrong hash in `ssl-pinning.ts` and
check that Supabase requests fail; then restore it.

> On an **iOS** development build the `expo-dev-client` network inspector
> interferes with TrustKit, so it is disabled via `expo-build-properties`
> (`ios.networkInspector: false`) in `app.json`. iOS also caches TLS sessions —
> fully restart the app after changing pins.

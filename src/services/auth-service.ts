import { GoogleSignin, isErrorWithCode, statusCodes } from '@react-native-google-signin/google-signin';
import type { AuthError, User } from '@supabase/supabase-js';

import { translateActive } from '@/i18n';

import { supabase } from '@/lib/supabase';
import type { TAuthUser } from '@/redux/feature/authSlice';

export function toAuthUser(user: User): TAuthUser {
  const metadata = user.user_metadata ?? {};
  return {
    id: user.id,
    fullName: metadata.full_name ?? user.email?.split('@')[0] ?? 'NexaPay Member',
    email: user.email ?? '',
    phone: metadata.phone ?? '',
    avatarUrl: metadata.avatar_url,
    bankName: metadata.bank_name,
  };
}

export function isKycCompleted(user: User): boolean {
  return user.user_metadata?.kyc_completed === true;
}

/** Supabase error messages are technical; map the common ones to user-facing copy. */
export function getAuthErrorMessage(error: AuthError | Error): string {
  const message = error.message;

  if (message.includes('Invalid login credentials')) return translateActive('authError.invalidCredentials');
  if (message.includes('User already registered')) return translateActive('authError.exists');
  if (message.includes('Email not confirmed')) return translateActive('authError.unconfirmed');
  if (message.includes('Password should be at least')) return translateActive('authError.shortPassword');
  if (message.includes('Network')) return translateActive('authError.network');

  return message || translateActive('authError.generic');
}

/** On web, land back on whatever origin (and port) is actually running the app. */
function getEmailRedirectTo(): string | undefined {
  return typeof window !== 'undefined' ? window.location.origin : 'nexapay://login';
}

export async function signUpWithEmail(fullName: string, email: string, password: string) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName },
      emailRedirectTo: getEmailRedirectTo(),
    },
  });
  if (error) throw error;

  return { requiresEmailConfirmation: !data.session };
}

export async function signInWithEmail(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function markKycCompleted() {
  const { error } = await supabase.auth.updateUser({ data: { kyc_completed: true } });
  if (error) throw error;
}

export async function updateProfile(fullName: string, phone: string, bankName: string) {
  const { error } = await supabase.auth.updateUser({
    data: { full_name: fullName, phone, bank_name: bankName || null },
  });
  if (error) throw error;
}

/** Re-checks the account password without changing the current session — used to gate sensitive views. */
export async function verifyPassword(email: string, password: string) {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
}

export async function signOutUser() {
  try {
    if (googleConfigured) await GoogleSignin.signOut();
  } catch {
    // Not signed in with Google — nothing to clear.
  }
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}

export async function sendEmailOtp(email: string) {
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: { shouldCreateUser: false },
  });
  if (error) throw error;
}

export async function verifyEmailOtp(email: string, token: string) {
  const { error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: 'email',
  });
  if (error) throw error;
}

let googleConfigured = false;

function configureGoogle() {
  if (googleConfigured) return;
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;
  if (!webClientId) {
    throw new Error(translateActive('authError.googleNotConfigured'));
  }
  GoogleSignin.configure({ webClientId });
  googleConfigured = true;
}

/**
 * One call for both sign-up and log-in. Supabase creates the user on first Google
 * sign-in (name + avatar land in user_metadata, and the DB trigger seeds the wallet
 * and profile row); on later sign-ins it finds the existing user and just logs in.
 * Returns false if the user dismissed the Google dialog.
 */
export async function signInWithGoogle(): Promise<boolean> {
  configureGoogle();
  try {
    await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await GoogleSignin.signIn();
    if (response.type !== 'success') return false;

    const idToken = response.data.idToken;
    if (!idToken) throw new Error(translateActive('authError.googleNoToken'));

    const { error } = await supabase.auth.signInWithIdToken({ provider: 'google', token: idToken });
    if (error) throw error;
    return true;
  } catch (error) {
    if (isErrorWithCode(error)) {
      if (error.code === statusCodes.SIGN_IN_CANCELLED) return false;
      if (error.code === statusCodes.IN_PROGRESS) return false;
      if (error.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
        throw new Error(translateActive('authError.googlePlay'));
      }
    }
    throw error;
  }
}

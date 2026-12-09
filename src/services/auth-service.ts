import type { AuthError, User } from '@supabase/supabase-js';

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

  if (message.includes('Invalid login credentials')) return 'Incorrect email or password.';
  if (message.includes('User already registered')) return 'An account with this email already exists.';
  if (message.includes('Email not confirmed')) return 'Please confirm your email before logging in.';
  if (message.includes('Password should be at least')) return 'Password is too short.';
  if (message.includes('Network')) return 'Network error. Check your connection and try again.';

  return message || 'Something went wrong. Please try again.';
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

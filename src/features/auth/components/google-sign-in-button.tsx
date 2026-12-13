import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { getAuthErrorMessage, signInWithGoogle } from '@/services/auth-service';

type Props = {
  onError: (message: string | null) => void;
};

/**
 * Works for both sign-up and log-in: on success the Supabase auth listener updates
 * the session and the root navigator moves on (KYC for a new user, the app for a returning one).
 */
export function GoogleSignInButton({ onError }: Props) {
  const theme = useTheme();
  const [loading, setLoading] = useState(false);

  const handlePress = async () => {
    setLoading(true);
    onError(null);
    try {
      await signInWithGoogle();
    } catch (error) {
      onError(getAuthErrorMessage(error as Error));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Pressable
      onPress={handlePress}
      disabled={loading}
      style={({ pressed }) => ({
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: Spacing.two,
        paddingVertical: Spacing.three,
        borderRadius: Radius.large,
        borderWidth: 1,
        borderColor: theme.border,
        opacity: pressed || loading ? 0.6 : 1,
      })}>
      <Ionicons name="logo-google" size={18} color={theme.text} />
      <ThemedText type="small">{loading ? '…' : 'Google'}</ThemedText>
    </Pressable>
  );
}

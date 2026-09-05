import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';

export type AvatarProps = {
  name: string;
  imageUrl?: string;
  size?: number;
};

export function Avatar({ name, imageUrl, size = 44 }: AvatarProps) {
  const theme = useTheme();
  const initials = getInitials(name);
  const dimensionStyle = { width: size, height: size, borderRadius: size / 2 };

  if (imageUrl) {
    return <Image source={{ uri: imageUrl }} style={dimensionStyle} />;
  }

  return (
    <View style={[styles.fallback, dimensionStyle, { backgroundColor: theme.primaryMuted }]}>
      <ThemedText type="smallBold" style={{ color: theme.primary }}>
        {initials}
      </ThemedText>
    </View>
  );
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((part) => part[0]?.toUpperCase() ?? '');
  return initials.join('') || '?';
}

const styles = StyleSheet.create({
  fallback: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

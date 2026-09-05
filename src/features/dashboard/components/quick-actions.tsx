import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type QuickAction = {
  key: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  onPress: () => void;
};

export function QuickActions({ actions }: { actions: QuickAction[] }) {
  return (
    <View style={styles.row}>
      {actions.map((action) => (
        <QuickActionButton key={action.key} action={action} />
      ))}
    </View>
  );
}

function QuickActionButton({ action }: { action: QuickAction }) {
  const theme = useTheme();

  return (
    <Pressable
      onPress={action.onPress}
      style={({ pressed }) => [styles.item, { opacity: pressed ? 0.7 : 1 }]}>
      <View style={[styles.iconWrapper, { backgroundColor: theme.primaryMuted }]}>
        <Ionicons name={action.icon} size={20} color={theme.primary} />
      </View>
      <ThemedText type="small">{action.label}</ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  item: {
    alignItems: 'center',
    gap: Spacing.one,
    flex: 1,
  },
  iconWrapper: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

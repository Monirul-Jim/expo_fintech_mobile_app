import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'del'] as const;

export type AmountKeypadProps = {
  onKeyPress: (key: string) => void;
};

export function AmountKeypad({ onKeyPress }: AmountKeypadProps) {
  const theme = useTheme();

  return (
    <View style={styles.grid}>
      {KEYS.map((key) => (
        <Pressable
          key={key}
          onPress={() => onKeyPress(key)}
          style={({ pressed }) => [styles.key, { opacity: pressed ? 0.6 : 1 }]}>
          {key === 'del' ? (
            <Ionicons name="backspace-outline" size={22} color={theme.text} />
          ) : (
            <ThemedText type="title" style={styles.keyLabel}>
              {key}
            </ThemedText>
          )}
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  key: {
    width: '33.33%',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.three,
  },
  keyLabel: {
    fontSize: 28,
    lineHeight: 34,
  },
});

import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type ScrollViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

export type ScreenContainerProps = {
  children: ReactNode;
  scrollable?: boolean;
  edges?: Edge[];
  contentContainerStyle?: ScrollViewProps['contentContainerStyle'];
};

/** Standard screen wrapper: safe area + themed background + centered max-width column. */
export function ScreenContainer({
  children,
  scrollable = true,
  edges = ['top', 'left', 'right'],
  contentContainerStyle,
}: ScreenContainerProps) {
  const theme = useTheme();

  const content = <View style={styles.inner}>{children}</View>;

  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, { backgroundColor: theme.background }]}>
      {scrollable ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          showsVerticalScrollIndicator={false}>
          {content}
        </ScrollView>
      ) : (
        content
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    alignItems: 'stretch',
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.six,
  },
  inner: {
    flex: 1,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    gap: Spacing.four,
  },
});

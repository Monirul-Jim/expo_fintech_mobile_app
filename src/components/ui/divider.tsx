import { StyleSheet, View, type ViewProps } from 'react-native';

import { useTheme } from '@/hooks/use-theme';

export function Divider(props: ViewProps) {
  const theme = useTheme();
  return <View style={[styles.base, { backgroundColor: theme.border }, props.style]} {...props} />;
}

const styles = StyleSheet.create({
  base: {
    height: StyleSheet.hairlineWidth,
    alignSelf: 'stretch',
  },
});

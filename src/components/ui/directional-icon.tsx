import { Ionicons } from '@expo/vector-icons';
import { I18nManager } from 'react-native';
import type { ComponentProps } from 'react';

type IconName = ComponentProps<typeof Ionicons>['name'];

const MIRRORED: Partial<Record<IconName, IconName>> = {
  'chevron-back': 'chevron-forward',
  'chevron-forward': 'chevron-back',
  'arrow-back': 'arrow-forward',
  'arrow-forward': 'arrow-back',
};

/** An Ionicons icon whose left/right arrows swap when the layout is right-to-left. */
export function DirectionalIcon({ name, ...props }: ComponentProps<typeof Ionicons>) {
  const resolved = I18nManager.isRTL ? (MIRRORED[name] ?? name) : name;
  return <Ionicons name={resolved} {...props} />;
}

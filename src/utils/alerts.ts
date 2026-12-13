import { Alert } from 'react-native';

import { translateActive } from '@/i18n';

export function showComingSoon(feature: string) {
  Alert.alert(feature, translateActive('alert.comingSoon'));
}

export function showInfo(title: string, message: string) {
  Alert.alert(title, message);
}

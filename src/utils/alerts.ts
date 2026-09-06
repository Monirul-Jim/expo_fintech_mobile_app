import { Alert } from 'react-native';

export function showComingSoon(feature: string) {
  Alert.alert(feature, 'This feature is coming soon.');
}

export function showInfo(title: string, message: string) {
  Alert.alert(title, message);
}

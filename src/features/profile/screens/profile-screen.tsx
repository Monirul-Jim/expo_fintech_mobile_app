import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { ProfileAvatarPicker } from '@/features/profile/components/profile-avatar-picker';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { useAppSelector } from '@/redux/hooks';
import { signOutUser } from '@/services/auth-service';

type MenuItem = {
  key: string;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  tone?: 'default' | 'danger';
  onPress: () => void;
};

export function ProfileScreen() {
  const theme = useTheme();
  const router = useRouter();
  const user = useAppSelector(selectCurrentUser);

  const menuGroups: MenuItem[][] = [
    [
      {
        key: 'personal',
        icon: 'person-outline',
        title: 'Personal information',
        onPress: () => router.push('/personal-info'),
      },
      {
        key: 'security',
        icon: 'shield-checkmark-outline',
        title: 'Security',
        onPress: () => router.push('/security'),
      },
      {
        key: 'documents',
        icon: 'document-lock-outline',
        title: 'My verification documents',
        onPress: () => router.push('/view-documents'),
      },
      {
        key: 'notifications',
        icon: 'notifications-outline',
        title: 'Notifications',
        onPress: () => router.push('/notifications'),
      },
      {
        key: 'banks',
        icon: 'business-outline',
        title: 'Linked banks',
        onPress: () => router.push('/bank-accounts'),
      },
      {
        key: 'pockets',
        icon: 'wallet-outline',
        title: 'Pockets',
        onPress: () => router.push('/pockets'),
      },
      {
        key: 'scheduled',
        icon: 'repeat-outline',
        title: 'Scheduled payments',
        onPress: () => router.push('/scheduled-transfers'),
      },
      {
        key: 'currency',
        icon: 'globe-outline',
        title: 'Currency & region',
        onPress: () => router.push('/currency'),
      },
      {
        key: 'statement',
        icon: 'document-text-outline',
        title: 'Download statement',
        onPress: () => router.push('/statement' as never),
      },
      {
        key: 'split',
        icon: 'people-outline',
        title: 'Split a bill',
        onPress: () => router.push('/split-bill' as never),
      },
    ],
    [
      {
        key: 'help',
        icon: 'help-circle-outline',
        title: 'Help & support',
        onPress: () => router.push('/help'),
      },
      {
        key: 'logout',
        icon: 'log-out-outline',
        title: 'Log out',
        tone: 'danger',
        onPress: () => {
          signOutUser().catch(() => {});
          router.replace('/');
        },
      },
    ],
  ];

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)} style={{ alignItems: 'center', gap: Spacing.two }}>
        <ProfileAvatarPicker />
        <ThemedText type="subtitle">{user?.fullName ?? 'NexaPay Member'}</ThemedText>
        <ThemedText type="small" themeColor="textSecondary">
          {user?.email ?? 'member@nexapay.app'}
        </ThemedText>
      </Animated.View>

      {menuGroups.map((group, index) => (
        <Animated.View key={index} entering={FadeInDown.duration(400).delay(100 + index * 80)}>
        <Surface style={{ gap: 0 }}>
          {group.map((item) => (
            <ListRow
              key={item.key}
              leading={
                <IconCircle backgroundColor={item.tone === 'danger' ? 'dangerMuted' : 'backgroundElement'}>
                  <Ionicons
                    name={item.icon}
                    size={20}
                    color={item.tone === 'danger' ? theme.danger : theme.text}
                  />
                </IconCircle>
              }
              title={item.title}
              trailing={<Ionicons name="chevron-forward" size={18} color={theme.textSecondary} />}
              onPress={item.onPress}
            />
          ))}
        </Surface>
        </Animated.View>
      ))}
    </ScreenContainer>
  );
}

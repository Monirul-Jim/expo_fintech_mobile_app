import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { DirectionalIcon } from '@/components/ui/directional-icon';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { ProfileAvatarPicker } from '@/features/profile/components/profile-avatar-picker';
import { useTheme } from '@/hooks/use-theme';
import { useTranslation } from '@/hooks/use-translation';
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
  const { t } = useTranslation();

  const menuGroups: MenuItem[][] = [
    [
      {
        key: 'personal',
        icon: 'person-outline',
        title: t('profile.personalInfo'),
        onPress: () => router.push('/personal-info'),
      },
      {
        key: 'security',
        icon: 'shield-checkmark-outline',
        title: t('profile.security'),
        onPress: () => router.push('/security'),
      },
      {
        key: 'documents',
        icon: 'document-lock-outline',
        title: t('profile.documents'),
        onPress: () => router.push('/view-documents'),
      },
      {
        key: 'notifications',
        icon: 'notifications-outline',
        title: t('profile.notifications'),
        onPress: () => router.push('/notifications'),
      },
      {
        key: 'banks',
        icon: 'business-outline',
        title: t('profile.linkedBanks'),
        onPress: () => router.push('/bank-accounts'),
      },
      {
        key: 'pockets',
        icon: 'wallet-outline',
        title: t('profile.pockets'),
        onPress: () => router.push('/pockets'),
      },
      {
        key: 'scheduled',
        icon: 'repeat-outline',
        title: t('profile.scheduled'),
        onPress: () => router.push('/scheduled-transfers'),
      },
      {
        key: 'currency',
        icon: 'globe-outline',
        title: t('profile.currency'),
        onPress: () => router.push('/currency'),
      },
      {
        key: 'language',
        icon: 'language-outline',
        title: t('profile.language'),
        onPress: () => router.push('/language' as never),
      },
      {
        key: 'statement',
        icon: 'document-text-outline',
        title: t('profile.statement'),
        onPress: () => router.push('/statement' as never),
      },
      {
        key: 'split',
        icon: 'people-outline',
        title: t('profile.splitBill'),
        onPress: () => router.push('/split-bill' as never),
      },
    ],
    [
      {
        key: 'help',
        icon: 'help-circle-outline',
        title: t('profile.help'),
        onPress: () => router.push('/help'),
      },
      {
        key: 'logout',
        icon: 'log-out-outline',
        title: t('profile.logout'),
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
        <ThemedText type="subtitle">{user?.fullName ?? t('profile.memberFallback')}</ThemedText>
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
              trailing={<DirectionalIcon name="chevron-forward" size={18} color={theme.textSecondary} />}
              onPress={item.onPress}
            />
          ))}
        </Surface>
        </Animated.View>
      ))}
    </ScreenContainer>
  );
}

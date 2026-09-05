import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, Switch, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { mockNotifications } from '@/features/notifications/mock/notifications';
import { useTheme } from '@/hooks/use-theme';
import { selectPreferences, setPushNotificationsEnabled } from '@/redux/feature/preferencesSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import type { NotificationKind } from '@/types/notification';
import { formatDayLabel } from '@/utils/date';

const KIND_ICON: Record<NotificationKind, keyof typeof Ionicons.glyphMap> = {
  transaction: 'swap-horizontal',
  security: 'shield-checkmark-outline',
  promo: 'gift-outline',
};

export function NotificationsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const { pushNotificationsEnabled } = useAppSelector(selectPreferences);

  return (
    <ScreenContainer>
      <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
        <Ionicons name="chevron-back" size={24} color={theme.text} />
      </Pressable>

      <ThemedText type="subtitle">Notifications</ThemedText>

      <Surface>
        <ListRow
          leading={
            <IconCircle backgroundColor="primaryMuted">
              <Ionicons name="notifications-outline" size={20} color={theme.primary} />
            </IconCircle>
          }
          title="Push notifications"
          subtitle="Get alerts for transactions and security events"
          trailing={
            <Switch
              value={pushNotificationsEnabled}
              onValueChange={(value) => {
                dispatch(setPushNotificationsEnabled(value));
              }}
            />
          }
        />
      </Surface>

      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        {mockNotifications.map((notification) => (
          <ListRow
            key={notification.id}
            leading={
              <IconCircle backgroundColor={notification.read ? 'backgroundElement' : 'primaryMuted'}>
                <Ionicons
                  name={KIND_ICON[notification.kind]}
                  size={20}
                  color={notification.read ? theme.text : theme.primary}
                />
              </IconCircle>
            }
            title={notification.title}
            subtitle={notification.body}
            trailing={
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <ThemedText type="small" themeColor="textSecondary">
                  {formatDayLabel(notification.occurredAt)}
                </ThemedText>
                {!notification.read ? (
                  <View
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 4,
                      backgroundColor: theme.primary,
                    }}
                  />
                ) : null}
              </View>
            }
          />
        ))}
      </Surface>
    </ScreenContainer>
  );
}

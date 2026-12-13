import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, I18nManager, Pressable, Switch, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { Divider } from '@/components/ui/divider';
import { EmptyState } from '@/components/ui/empty-state';
import { IconCircle } from '@/components/ui/icon-circle';
import { ListRow } from '@/components/ui/list-row';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { markRead, selectNotifications } from '@/redux/feature/notificationsSlice';
import { selectPreferences, setPushNotificationsEnabled } from '@/redux/feature/preferencesSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { markNotificationRead } from '@/services/notification-service';
import type { AppNotification, NotificationKind } from '@/types/notification';
import { formatDayLabel, formatTime } from '@/utils/date';
import { useTranslation } from '@/hooks/use-translation';

const KIND_ICON: Record<NotificationKind, keyof typeof Ionicons.glyphMap> = {
  transaction: 'swap-horizontal',
  security: 'shield-checkmark-outline',
  promo: 'gift-outline',
};

export function NotificationsScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const notifications = useAppSelector(selectNotifications);
  const { pushNotificationsEnabled } = useAppSelector(selectPreferences);

  const handlePress = (notification: AppNotification) => {
    if (notification.read || !user) return;
    dispatch(markRead(notification.id));
    markNotificationRead(notification.id).catch(() => {});
  };

  return (
    <ScreenContainer scrollable={false}>
      <FlatList
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingHorizontal: Spacing.four, paddingBottom: Spacing.six }}
        data={notifications}
        keyExtractor={(item) => item.id}
        ListHeaderComponent={
          <View style={{ gap: Spacing.four, paddingBottom: Spacing.four }}>
            <Animated.View entering={FadeInDown.duration(400).delay(0)}>
              <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
                <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
              </Pressable>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(60)}>
              <ThemedText type="subtitle">{t('notifications.title')}</ThemedText>
            </Animated.View>

            <Animated.View entering={FadeInDown.duration(400).delay(140)}>
            <Surface>
              <ListRow
                leading={
                  <IconCircle backgroundColor="primaryMuted">
                    <Ionicons name="notifications-outline" size={20} color={theme.primary} />
                  </IconCircle>
                }
                title={t('notifications.push')}
                subtitle={t('notifications.pushHint')}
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
            </Animated.View>
          </View>
        }
        ListEmptyComponent={
          <EmptyState
            icon={<Ionicons name="notifications-outline" size={32} color={theme.textSecondary} />}
            title={t('notifications.noneTitle')}
            description={t('notifications.noneDesc')}
          />
        }
        ItemSeparatorComponent={Divider}
        renderItem={({ item: notification }) => (
          <ListRow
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
            subtitleNumberOfLines={0}
            onPress={() => handlePress(notification)}
            trailing={
              <View style={{ alignItems: 'flex-end', gap: 4 }}>
                <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: I18nManager.isRTL ? 'left' : 'right' }}>
                  {formatDayLabel(notification.occurredAt)}
                  {'\n'}
                  {formatTime(notification.occurredAt)}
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
        )}
      />
    </ScreenContainer>
  );
}

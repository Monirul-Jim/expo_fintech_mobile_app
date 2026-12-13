import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Avatar } from '@/components/ui/avatar';
import { Divider } from '@/components/ui/divider';
import { Surface } from '@/components/ui/surface';
import { MaxContentWidth, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser, updateUser } from '@/redux/feature/authSlice';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { pickAvatarFromCamera, pickAvatarFromLibrary, uploadAvatar } from '@/services/avatar-service';
import { useTranslation } from '@/hooks/use-translation';

export function ProfileAvatarPicker() {
  const { t } = useTranslation();
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectCurrentUser);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handlePick = async (source: 'camera' | 'library') => {
    setIsMenuOpen(false);
    if (!user) return;
    setError(null);

    try {
      const uri = source === 'camera' ? await pickAvatarFromCamera() : await pickAvatarFromLibrary();
      if (!uri) return;

      setIsUploading(true);
      const avatarUrl = await uploadAvatar(user.id, uri);
      dispatch(updateUser({ avatarUrl }));
    } catch (pickError) {
      setError(pickError instanceof Error ? pickError.message : t('avatar.error'));
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={{ alignItems: 'center' }}>
      <Pressable onPress={() => setIsMenuOpen(true)} disabled={isUploading} style={styles.avatarWrap}>
        <Avatar name={user?.fullName ?? t('profile.memberFallback')} imageUrl={user?.avatarUrl} size={72} />
        <View style={[styles.editBadge, { backgroundColor: theme.primary, borderColor: theme.background }]}>
          {isUploading ? (
            <ActivityIndicator size="small" color={theme.onPrimary} />
          ) : (
            <Ionicons name="camera" size={13} color={theme.onPrimary} />
          )}
        </View>
      </Pressable>

      {error ? (
        <ThemedText type="small" themeColor="danger" style={{ textAlign: 'center', marginTop: Spacing.one }}>
          {error}
        </ThemedText>
      ) : null}

      <Modal visible={isMenuOpen} transparent animationType="fade" onRequestClose={() => setIsMenuOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setIsMenuOpen(false)}>
          <Pressable onPress={(event) => event.stopPropagation()} style={styles.sheetWrap}>
            <Surface style={[styles.sheet, { backgroundColor: theme.surface }]}>
              <ThemedText type="smallBold" style={{ textAlign: 'center' }}>
                {t('avatar.update')}
              </ThemedText>

              <SheetOption icon="camera-outline" label={t('avatar.take')} onPress={() => handlePick('camera')} />
              <Divider />
              <SheetOption icon="images-outline" label={t('avatar.gallery')} onPress={() => handlePick('library')} />
              <Divider />
              <SheetOption
                icon="close-outline"
                label={t('common.cancel')}
                tone="danger"
                onPress={() => setIsMenuOpen(false)}
              />
            </Surface>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

function SheetOption({
  icon,
  label,
  tone = 'default',
  onPress,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  tone?: 'default' | 'danger';
  onPress: () => void;
}) {
  const theme = useTheme();
  const color = tone === 'danger' ? theme.danger : theme.text;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.option, { opacity: pressed ? 0.6 : 1 }]}>
      <Ionicons name={icon} size={20} color={color} />
      <ThemedText type="default" style={{ color }}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  avatarWrap: {
    width: 72,
    height: 72,
  },
  editBadge: {
    position: 'absolute',
    end: -2,
    bottom: -2,
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'flex-end',
  },
  sheetWrap: {
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    padding: Spacing.three,
  },
  sheet: {
    borderRadius: Radius.large,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingVertical: Spacing.two + 2,
  },
});

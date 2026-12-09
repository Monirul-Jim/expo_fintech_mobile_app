import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Image } from 'expo-image';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { Pill } from '@/components/ui/pill';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { selectCurrentUser } from '@/redux/feature/authSlice';
import { useAppSelector } from '@/redux/hooks';
import { getAuthErrorMessage, verifyPassword } from '@/services/auth-service';
import { getMyKycDocuments, type KycDocumentUrls } from '@/services/kyc-service';

type Stage = 'locked' | 'loading' | 'unlocked';

export function ViewDocumentsScreen() {
  const router = useRouter();
  const theme = useTheme();
  const user = useAppSelector(selectCurrentUser);

  const [stage, setStage] = useState<Stage>('locked');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [documents, setDocuments] = useState<KycDocumentUrls | null>(null);

  const unlock = async () => {
    if (!user) return;
    setError(null);
    setStage('loading');
    try {
      await verifyPassword(user.email, password);
      const result = await getMyKycDocuments(user.id);
      if (!result) {
        setError('No verification documents found on your account.');
        setStage('locked');
        return;
      }
      setDocuments(result);
      setStage('unlocked');
    } catch (submitError) {
      setError(getAuthErrorMessage(submitError as Error));
      setStage('locked');
    }
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <View style={{ gap: Spacing.two }}>
          <IconCircle size={56} backgroundColor="primaryMuted">
            <Ionicons name="document-lock-outline" size={24} color={theme.primary} />
          </IconCircle>
          <ThemedText type="title" style={{ fontSize: 28, lineHeight: 34 }}>
            My verification documents
          </ThemedText>
          <ThemedText type="default" themeColor="textSecondary">
            These are private. Confirm your password to view them.
          </ThemedText>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(160)}>
      {stage !== 'unlocked' ? (
        <View style={{ gap: Spacing.three }}>
          <TextField
            label="Password"
            placeholder="••••••••"
            secureTextEntry={!showPassword}
            value={password}
            onChangeText={setPassword}
            error={error ?? undefined}
            rightAccessory={
              <Pressable onPress={() => setShowPassword((current) => !current)} hitSlop={8}>
                <Ionicons
                  name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                  size={20}
                  color={theme.textSecondary}
                />
              </Pressable>
            }
          />
          <Button
            label="Unlock documents"
            onPress={unlock}
            loading={stage === 'loading'}
            disabled={password.length === 0}
          />
        </View>
      ) : (
        documents && <DocumentGallery documents={documents} />
      )}
      </Animated.View>
    </ScreenContainer>
  );
}

function DocumentGallery({ documents }: { documents: KycDocumentUrls }) {
  const items: { title: string; url: string }[] = [
    { title: 'ID document', url: documents.documentUrl },
    { title: 'Face scan — center', url: documents.faceCenterUrl },
    { title: 'Face scan — left', url: documents.faceLeftUrl },
    { title: 'Face scan — right', url: documents.faceRightUrl },
  ];

  return (
    <View style={{ gap: Spacing.three }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        <ThemedText type="smallBold" themeColor="textSecondary">
          Submitted {new Date(documents.submittedAt).toLocaleDateString()}
        </ThemedText>
        <Pill
          label={documents.status === 'approved' ? 'Approved' : 'Submitted'}
          tone={documents.status === 'approved' ? 'success' : 'primary'}
        />
      </View>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.three }}>
        {items.map((item) => (
          <Surface key={item.title} padded={false} style={{ width: '47%', overflow: 'hidden' }}>
            <Image source={{ uri: item.url }} style={{ width: '100%', aspectRatio: 1, borderRadius: Radius.large }} contentFit="cover" />
            <ThemedText type="small" style={{ padding: Spacing.two, textAlign: 'center' }}>
              {item.title}
            </ThemedText>
          </Surface>
        ))}
      </View>

      <ThemedText type="small" themeColor="textSecondary" style={{ textAlign: 'center' }}>
        Links expire in 5 minutes for your security.
      </ThemedText>
    </View>
  );
}

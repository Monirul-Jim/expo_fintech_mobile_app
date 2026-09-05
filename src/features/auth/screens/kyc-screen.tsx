import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { IconCircle } from '@/components/ui/icon-circle';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { completeOnboarding } from '@/redux/feature/authSlice';
import { useAppDispatch } from '@/redux/hooks';

type ChecklistKey = 'details' | 'id' | 'selfie';

const CHECKLIST: { key: ChecklistKey; title: string; subtitle: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { key: 'details', title: 'Confirm personal details', subtitle: 'Name, date of birth, address', icon: 'person-outline' },
  { key: 'id', title: 'Upload ID document', subtitle: 'Passport or driver’s license', icon: 'card-outline' },
  { key: 'selfie', title: 'Take a selfie', subtitle: 'For identity verification', icon: 'camera-outline' },
];

type Stage = 'checklist' | 'submitting' | 'approved';

export function KycScreen() {
  const theme = useTheme();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [completed, setCompleted] = useState<Record<ChecklistKey, boolean>>({
    details: false,
    id: false,
    selfie: false,
  });
  const [stage, setStage] = useState<Stage>('checklist');

  const allDone = Object.values(completed).every(Boolean);

  const toggle = (key: ChecklistKey) => {
    setCompleted((current) => ({ ...current, [key]: !current[key] }));
  };

  const handleSubmit = () => {
    setStage('submitting');
    // No backend yet — the API phase will replace this with a real KYC/verification call.
    setTimeout(() => setStage('approved'), 1200);
  };

  if (stage === 'submitting') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="primaryMuted">
            <Ionicons name="hourglass-outline" size={32} color={theme.primary} />
          </IconCircle>
          <ThemedText type="subtitle">Verifying your identity…</ThemedText>
        </View>
      </ScreenContainer>
    );
  }

  if (stage === 'approved') {
    return (
      <ScreenContainer scrollable={false}>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: Spacing.three }}>
          <IconCircle size={72} backgroundColor="successMuted">
            <Ionicons name="checkmark" size={36} color={theme.success} />
          </IconCircle>
          <ThemedText type="subtitle">You&apos;re verified!</ThemedText>
          <ThemedText type="default" themeColor="textSecondary" style={{ textAlign: 'center' }}>
            Your NexaPay wallet is ready to use
          </ThemedText>
        </View>
        <Button
          label="Continue"
          onPress={() => {
            dispatch(completeOnboarding());
            router.replace('/(app)');
          }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={{ gap: Spacing.one }}>
        <ThemedText type="title" style={{ fontSize: 32, lineHeight: 38 }}>
          Verify your identity
        </ThemedText>
        <ThemedText type="default" themeColor="textSecondary">
          A few quick steps to finish setting up your wallet
        </ThemedText>
      </View>

      <Surface padded={false} style={{ paddingHorizontal: Spacing.three }}>
        {CHECKLIST.map((item) => (
          <Pressable
            key={item.key}
            onPress={() => toggle(item.key)}
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: Spacing.three,
              paddingVertical: Spacing.two + 2,
            }}>
            <IconCircle backgroundColor={completed[item.key] ? 'successMuted' : 'backgroundElement'}>
              <Ionicons name={item.icon} size={20} color={completed[item.key] ? theme.success : theme.text} />
            </IconCircle>
            <View style={{ flex: 1, gap: 2 }}>
              <ThemedText type="default">{item.title}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {item.subtitle}
              </ThemedText>
            </View>
            <Ionicons
              name={completed[item.key] ? 'checkmark-circle' : 'ellipse-outline'}
              size={24}
              color={completed[item.key] ? theme.success : theme.textSecondary}
            />
          </Pressable>
        ))}
      </Surface>

      <Button label="Submit for verification" onPress={handleSubmit} disabled={!allDone} />
    </ScreenContainer>
  );
}

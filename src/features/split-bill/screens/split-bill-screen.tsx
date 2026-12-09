import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, Share, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { Button } from '@/components/ui/button';
import { Divider } from '@/components/ui/divider';
import { ScreenContainer } from '@/components/ui/screen-container';
import { Surface } from '@/components/ui/surface';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatMoney, money } from '@/types/money';

export function SplitBillScreen() {
  const router = useRouter();
  const theme = useTheme();
  const params = useLocalSearchParams<{ prefillAmount?: string; prefillDescription?: string }>();

  const prefillCents = params.prefillAmount ? parseInt(params.prefillAmount, 10) : 0;
  const prefillDesc = params.prefillDescription ?? '';

  const [amountText, setAmountText] = useState(
    prefillCents > 0 ? (prefillCents / 100).toFixed(2) : '',
  );
  const [description, setDescription] = useState(prefillDesc);
  const [people, setPeople] = useState(2);
  const [copied, setCopied] = useState(false);

  const totalCents = Math.round(parseFloat(amountText || '0') * 100);
  const perPersonCents = people > 0 && totalCents > 0 ? Math.ceil(totalCents / people) : 0;

  const summary =
    totalCents > 0
      ? `Split: ${description || 'Bill'}\nTotal: ${formatMoney(money(totalCents))}\n${people} people × ${formatMoney(money(perPersonCents))} each`
      : '';

  const handleCopy = async () => {
    if (!summary) return;
    await Clipboard.setStringAsync(summary);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = () => {
    if (!summary) return;
    Share.share({ message: summary, title: 'Bill Split' });
  };

  return (
    <ScreenContainer>
      <Animated.View entering={FadeInDown.duration(400).delay(0)}>
        <Pressable onPress={() => router.back()} hitSlop={12} style={{ alignSelf: 'flex-start' }}>
          <Ionicons name="chevron-back" size={24} color={theme.text} />
        </Pressable>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(60)}>
        <ThemedText type="subtitle">Split Bill</ThemedText>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(120)}>
      <TextField
        label="Total amount ($)"
        placeholder="0.00"
        value={amountText}
        onChangeText={setAmountText}
        keyboardType="decimal-pad"
      />

      <TextField
        label="What is it for?"
        placeholder="e.g. Dinner, Vacation"
        value={description}
        onChangeText={setDescription}
      />

      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(200)}>
      <View style={{ gap: Spacing.two }}>
        <ThemedText type="smallBold">Number of people</ThemedText>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.three }}>
          <Pressable
            onPress={() => setPeople((p) => Math.max(2, p - 1))}
            style={{
              width: 40,
              height: 40,
              borderRadius: Radius.medium,
              backgroundColor: theme.backgroundElement,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="remove" size={20} color={theme.text} />
          </Pressable>
          <ThemedText type="subtitle" style={{ minWidth: 32, textAlign: 'center' }}>
            {people}
          </ThemedText>
          <Pressable
            onPress={() => setPeople((p) => Math.min(10, p + 1))}
            style={{
              width: 40,
              height: 40,
              borderRadius: Radius.medium,
              backgroundColor: theme.backgroundElement,
              alignItems: 'center',
              justifyContent: 'center',
            }}>
            <Ionicons name="add" size={20} color={theme.text} />
          </Pressable>
        </View>
      </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(280)}>
      {totalCents > 0 ? (
        <Surface style={{ gap: Spacing.three }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <ThemedText type="small" themeColor="textSecondary">Total</ThemedText>
            <ThemedText type="smallBold">{formatMoney(money(totalCents))}</ThemedText>
          </View>
          <Divider />
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <ThemedText type="small" themeColor="textSecondary">Each person pays</ThemedText>
            <ThemedText type="smallBold" style={{ color: theme.primary, fontSize: 18 }}>
              {formatMoney(money(perPersonCents))}
            </ThemedText>
          </View>
          <Divider />
          {Array.from({ length: people }, (_, i) => (
            <View key={i} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <ThemedText type="small" themeColor="textSecondary">Person {i + 1}</ThemedText>
              <ThemedText type="small">{formatMoney(money(perPersonCents))}</ThemedText>
            </View>
          ))}
        </Surface>
      ) : null}
      </Animated.View>

      <Animated.View entering={FadeInDown.duration(400).delay(360)}>
        <Button
          label={copied ? 'Copied!' : 'Copy summary'}
          variant="secondary"
          onPress={handleCopy}
          disabled={!summary}
        />
        <Button label="Share split" variant="ghost" onPress={handleShare} disabled={!summary} />
      </Animated.View>
    </ScreenContainer>
  );
}

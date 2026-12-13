import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { DirectionalIcon } from '@/components/ui/directional-icon';
import { ThemedText } from '@/components/themed-text';
import { IconCircle } from '@/components/ui/icon-circle';
import { TextField } from '@/components/ui/text-field';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { askAssistant } from '@/services/assistant-service';
import { useTranslation } from '@/hooks/use-translation';

type Message = { id: string; role: 'user' | 'assistant'; text: string };

export function SupportChatScreen() {
  const router = useRouter();
  const theme = useTheme();
  const { t, language } = useTranslation();
  const [messages, setMessages] = useState<Message[]>(() => [
    { id: '0', role: 'assistant', text: t('chat.greeting') },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList<Message>>(null);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');

    const userMsg: Message = { id: Date.now().toString(), role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // The Gemini key lives in the `gemini-chat` Edge Function, never in the app.
      const responseText = await askAssistant(
        [...messages, userMsg].map(({ role, text: messageText }) => ({ role, text: messageText })),
        language,
      );
      setMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', text: responseText },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: 'assistant',
          text: t('chat.error'),
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: theme.background }]} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <View style={[styles.header, { borderBottomColor: theme.border }]}>
          <Pressable onPress={() => router.back()} hitSlop={12}>
            <DirectionalIcon name="chevron-back" size={24} color={theme.text} />
          </Pressable>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: Spacing.two }}>
            <IconCircle size={36} backgroundColor="primaryMuted">
              <Ionicons name="sparkles-outline" size={18} color={theme.primary} />
            </IconCircle>
            <View>
              <ThemedText type="smallBold">{t('chat.assistant')}</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                {t('chat.powered')}
              </ThemedText>
            </View>
          </View>
          <View style={{ width: 24 }} />
        </View>

        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: Spacing.four, gap: Spacing.three }}
          renderItem={({ item, index }) => (
            <Animated.View
              entering={FadeInDown.delay(index < 2 ? 0 : 100).duration(300)}
              style={[
                styles.bubble,
                item.role === 'user'
                  ? [styles.userBubble, { backgroundColor: theme.primary }]
                  : [styles.assistantBubble, { backgroundColor: theme.surface, borderColor: theme.border }],
              ]}>
              <ThemedText
                type="default"
                style={{ color: item.role === 'user' ? theme.onPrimary : theme.text, lineHeight: 22 }}>
                {item.text}
              </ThemedText>
            </Animated.View>
          )}
          ListFooterComponent={
            isLoading ? (
              <View
                style={[styles.bubble, styles.assistantBubble, { backgroundColor: theme.surface, borderColor: theme.border }]}>
                <ThemedText type="small" themeColor="textSecondary">
                  {t('chat.thinking')}
                </ThemedText>
              </View>
            ) : undefined
          }
        />

        <View style={[styles.inputRow, { borderTopColor: theme.border }]}>
          <View style={styles.flex}>
            <TextField
              placeholder={t('chat.placeholder')}
              value={input}
              onChangeText={setInput}
              onSubmitEditing={sendMessage}
              returnKeyType="send"
            />
          </View>
          <Pressable
            onPress={sendMessage}
            disabled={!input.trim() || isLoading}
            style={[
              styles.sendButton,
              {
                backgroundColor:
                  input.trim() && !isLoading ? theme.primary : theme.backgroundElement,
              },
            ]}>
            <Ionicons
              name="send"
              size={18}
              color={input.trim() && !isLoading ? theme.onPrimary : theme.textSecondary}
            />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.three,
    borderBottomWidth: 1,
  },
  bubble: {
    maxWidth: '82%',
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two + 4,
    borderRadius: Radius.large,
  },
  userBubble: { alignSelf: 'flex-end', borderBottomEndRadius: Radius.small },
  assistantBubble: { alignSelf: 'flex-start', borderWidth: 1, borderBottomStartRadius: Radius.small },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.two,
    borderTopWidth: 1,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: Radius.medium,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

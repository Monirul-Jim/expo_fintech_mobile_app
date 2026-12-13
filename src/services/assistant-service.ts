import { supabase } from '@/lib/supabase';
import type { LanguageCode } from '@/i18n';

export type AssistantMessage = { role: 'user' | 'assistant'; text: string };

/**
 * Sends the conversation to the `gemini-chat` Edge Function, which holds the
 * Gemini API key server-side. Only signed-in users can call it.
 */
export async function askAssistant(
  messages: AssistantMessage[],
  language: LanguageCode,
): Promise<string> {
  const { data, error } = await supabase.functions.invoke<{ reply: string }>('gemini-chat', {
    body: { messages, language },
  });
  if (error) throw error;
  if (!data?.reply) throw new Error('Empty assistant reply');

  return data.reply;
}

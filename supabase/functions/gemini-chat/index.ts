// Supabase Edge Function: server-side proxy for the NexaPay AI assistant.
// The Gemini API key lives only here (a function secret) — it is never
// bundled into the mobile app. Callers must be signed in: the platform
// verifies the user's JWT before this code runs (verify_jwt is on by default).
//
// Setup:  supabase secrets set GEMINI_API_KEY=<key>
//         supabase functions deploy gemini-chat

const MODEL = Deno.env.get('GEMINI_MODEL') ?? 'gemini-2.5-flash';
const MAX_MESSAGES = 20;
const MAX_TEXT_LENGTH = 2000;

const LANGUAGE_NAMES: Record<string, string> = {
  en: 'English',
  bn: 'Bangla',
  ar: 'Arabic',
};

type ChatMessage = { role: 'user' | 'assistant'; text: string };

const JSON_HEADERS = { 'Content-Type': 'application/json' };

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) return false;
  const { role, text } = value as Record<string, unknown>;
  return (role === 'user' || role === 'assistant') && typeof text === 'string' && text.length > 0;
}

Deno.serve(async (request) => {
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) return json({ error: 'Assistant is not configured' }, 500);

  let payload: { messages?: unknown; language?: unknown };
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Invalid JSON body' }, 400);
  }

  if (!Array.isArray(payload.messages) || !payload.messages.every(isChatMessage)) {
    return json({ error: 'messages must be a non-empty array of { role, text }' }, 400);
  }
  const messages = (payload.messages as ChatMessage[])
    .slice(-MAX_MESSAGES)
    .map((message) => ({ ...message, text: message.text.slice(0, MAX_TEXT_LENGTH) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== 'user') {
    return json({ error: 'The last message must come from the user' }, 400);
  }

  const languageName = LANGUAGE_NAMES[String(payload.language)] ?? 'English';
  const systemPrompt = `You are NexaPay's friendly financial assistant. Help users with:
- Understanding their transactions and spending
- Tips on budgeting and saving money
- How to use NexaPay features (send money, pockets, QR pay, etc.)
- General personal finance advice
Keep answers concise and friendly. If asked about real financial or legal advice, remind them to consult a professional.
Always reply in ${languageName}.`;

  const upstream = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
    {
      method: 'POST',
      headers: { ...JSON_HEADERS, 'x-goog-api-key': apiKey },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: messages.map((message) => ({
          role: message.role === 'user' ? 'user' : 'model',
          parts: [{ text: message.text }],
        })),
      }),
    },
  );

  if (!upstream.ok) {
    // Don't leak upstream details (they can echo request data) to the client.
    console.error('Gemini request failed', upstream.status, await upstream.text());
    return json({ error: 'The assistant is unavailable right now' }, 502);
  }

  const data = await upstream.json();
  const reply: string | undefined = data?.candidates?.[0]?.content?.parts
    ?.map((part: { text?: string }) => part.text ?? '')
    .join('');

  if (!reply) return json({ error: 'The assistant returned an empty reply' }, 502);

  return json({ reply });
});

import OpenAI from 'openai';
import type { MessageRow } from '../db/queries';

const CONTEXT_MESSAGES_LIMIT = 10;

export function buildMessages(
  systemPrompt: string,
  recentMessages: MessageRow[],
  userMessage: string
): OpenAI.Chat.ChatCompletionMessageParam[] {
  const reversed = [...recentMessages].reverse();
  const context: OpenAI.Chat.ChatCompletionMessageParam[] = [
    { role: 'system', content: systemPrompt },
    ...reversed.map((m) => ({
      role: m.role as 'user' | 'assistant' | 'system',
      content: m.content,
    })),
    { role: 'user', content: userMessage },
  ];
  return context;
}

export async function chat(
  apiKey: string,
  systemPrompt: string,
  recentMessages: MessageRow[],
  userMessage: string
): Promise<string> {
  const openai = new OpenAI({ apiKey });
  const messages = buildMessages(systemPrompt, recentMessages, userMessage);

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 1024,
    temperature: 0.7,
  });

  const content = completion.choices[0]?.message?.content?.trim();
  if (!content) {
    throw new Error('Empty response from OpenAI');
  }
  return content;
}

export { CONTEXT_MESSAGES_LIMIT };

import { OPENROUTER_API_KEY } from './config';

export type OpenRouterChatMessage = {
  role: 'user' | 'assistant';
  content: string;
};

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'qwen/qwen-2.5-7b-instruct';

export async function requestOpenRouterReply(
  messages: OpenRouterChatMessage[],
): Promise<string> {
  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${OPENROUTER_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.log('OpenRouter API error:', response.status, errorText);
    throw new Error(`OpenRouter request failed with status ${response.status}`);
  }

  const data = await response.json();

  return data?.choices?.[0]?.message?.content ?? 'No response from AI.';
}

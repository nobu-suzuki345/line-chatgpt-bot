/**
 * OpenAI API ラッパー
 */

import OpenAI from 'openai';
import type { ReasoningEffort } from 'openai/resources/shared';

// 使うモデル（環境変数 OPENAI_MODEL で変更可。未設定なら gpt-6-luna）
const OPENAI_MODEL = process.env.OPENAI_MODEL?.trim() || 'gpt-6-luna';

// 答える前に考える量（環境変数 OPENAI_REASONING_EFFORT で変更可。未設定なら low）
// SDK の型は low / medium / high だけだが、API は none なども受け付けるので型を合わせている
const OPENAI_REASONING_EFFORT = (process.env.OPENAI_REASONING_EFFORT?.trim() ||
  'low') as ReasoningEffort;

// OpenAIクライアントを作成
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

/**
 * テキストでチャット
 */
export async function chatWithGPT(messages: Message[]): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      reasoning_effort: OPENAI_REASONING_EFFORT,
      messages: messages,
      max_completion_tokens: 16000,
    });

    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      console.error('Empty response from OpenAI - reasoning_tokens:', response.usage?.completion_tokens_details?.reasoning_tokens);
      return 'すみません、応答を生成できませんでした。';
    }
    
    return content;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('ChatGPTとの通信中にエラーが発生しました。');
  }
}

/**
 * 画像付きでチャット（画像認識）
 */
export async function chatWithImage(
  text: string,
  imageBase64: string
): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      reasoning_effort: OPENAI_REASONING_EFFORT,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: text || 'この画像について説明してください。',
            },
            {
              type: 'image_url',
              image_url: {
                url: `data:image/jpeg;base64,${imageBase64}`,
              },
            },
          ],
        },
      ],
      max_completion_tokens: 16000,
    });

    return response.choices[0]?.message?.content || '画像を認識できませんでした。';
  } catch (error) {
    console.error('OpenAI Vision API Error:', error);
    throw new Error('画像認識中にエラーが発生しました。');
  }
}


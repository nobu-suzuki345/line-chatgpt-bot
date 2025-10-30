/**
 * OpenAI API ラッパー
 */

import OpenAI from 'openai';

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
      model: 'gpt-5-nano',
      messages: messages,
      max_completion_tokens: 16000,
    });

    console.log('OpenAI Response:', JSON.stringify(response, null, 2));
    
    const content = response.choices[0]?.message?.content;
    
    if (!content) {
      console.error('Empty response from OpenAI:', response);
      return 'すみません、応答を生成できませんでした。';
    }
    
    return content;
  } catch (error) {
    console.error('OpenAI API Error:', error);
    throw new Error('ChatGPTとの通信中にエラーが発生しました。');
  }
}

/**
 * 画像付きでチャット（GPT-5 nanoの画像認識機能）
 */
export async function chatWithImage(
  text: string,
  imageBase64: string
): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-5-nano',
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


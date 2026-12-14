/**
 * OpenAI API ラッパー
 */

import OpenAI from 'openai';
import type { ReasoningEffort } from 'openai/resources/shared';
import { formatFields, maskSecrets } from './log';

// 使うモデル（環境変数 OPENAI_MODEL で変更可。未設定なら gpt-6-luna）
const OPENAI_MODEL = process.env.OPENAI_MODEL?.trim() || 'gpt-6-luna';

// 答える前に考える量（環境変数 OPENAI_REASONING_EFFORT で変更可。未設定なら low）
// SDK の型は low / medium / high だけだが、API は none なども受け付けるので型を合わせている
const OPENAI_REASONING_EFFORT = (process.env.OPENAI_REASONING_EFFORT?.trim() ||
  'low') as ReasoningEffort;

// OpenAI の返事を待つ時間の上限（1回あたり）と、失敗したときのやり直し回数
// LINE の返信は受け取ってから約1分以内に送る必要があるので、待ちすぎないようにする
// （いちばん長くても 20秒 × 2回 ＋ 少しの間隔 で諦めて、エラーの返事を送る）
const OPENAI_TIMEOUT_MS = 20_000;
const OPENAI_MAX_RETRIES = 1;

// OpenAIクライアントを作成
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
  timeout: OPENAI_TIMEOUT_MS,
  maxRetries: OPENAI_MAX_RETRIES,
});

/**
 * OpenAI のエラーを種類ごとに分ける
 */
export function classifyOpenAIError(error: unknown): { kind: string; label: string } {
  // タイムアウトは「接続できない」の一種なので、先に調べる
  if (error instanceof OpenAI.APIConnectionTimeoutError) {
    return { kind: 'timeout', label: 'タイムアウト（OpenAI から時間内に返事がありません）' };
  }
  if (error instanceof OpenAI.APIConnectionError) {
    return { kind: 'connection_error', label: 'OpenAI に接続できません' };
  }
  if (error instanceof OpenAI.AuthenticationError) {
    return { kind: 'invalid_api_key', label: 'APIキーが無効です（未設定・間違い・削除済みの可能性）' };
  }
  if (
    error instanceof OpenAI.NotFoundError ||
    (error instanceof OpenAI.APIError && error.code === 'model_not_found')
  ) {
    return { kind: 'model_unavailable', label: 'モデルが使えません（廃止・名前違いの可能性）' };
  }
  if (error instanceof OpenAI.RateLimitError) {
    return error.code === 'insufficient_quota'
      ? { kind: 'quota_exceeded', label: '利用枠切れです（残高不足・利用上限）' }
      : { kind: 'rate_limited', label: '回数制限にかかりました（短い時間に送りすぎ）' };
  }
  if (error instanceof OpenAI.PermissionDeniedError) {
    return { kind: 'permission_denied', label: 'このモデルや機能を使う権限がありません' };
  }
  if (error instanceof OpenAI.BadRequestError) {
    return { kind: 'bad_request', label: '送った内容が受け付けられませんでした（設定値や画像を確認）' };
  }
  if (error instanceof OpenAI.InternalServerError) {
    return { kind: 'openai_server_error', label: 'OpenAI 側の障害です' };
  }
  return { kind: 'unknown', label: '想定外のエラーです' };
}

/**
 * OpenAI のエラーを、種類が分かる1行のログにする
 * （APIキーと利用者のメッセージの中身は残さない）
 */
function logOpenAIError(where: 'chat' | 'image', error: unknown): void {
  const { kind, label } = classifyOpenAIError(error);
  const apiError = error instanceof OpenAI.APIError ? error : undefined;

  console.error(
    `[OpenAI] ${label} ` +
      formatFields({
        kind,
        where,
        model: OPENAI_MODEL,
        effort: OPENAI_REASONING_EFFORT,
        status: apiError?.status,
        code: apiError?.code,
        param: apiError?.param,
        request_id: apiError?.request_id,
        message: error instanceof Error ? maskSecrets(error.message) : maskSecrets(String(error)),
      })
  );
}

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
    logOpenAIError('chat', error);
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
    logOpenAIError('image', error);
    throw new Error('画像認識中にエラーが発生しました。');
  }
}


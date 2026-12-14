/**
 * ログ用の小さな道具
 * APIキーやアクセストークンなどの秘密の値が、ログに出ないようにする
 */

import { HTTPFetchError } from '@line/bot-sdk';

/**
 * 文字列の中の、秘密の値に見える部分を伏せる
 */
export function maskSecrets(text: string): string {
  return text
    .replace(/sk-[A-Za-z0-9_\-*]{4,}/g, 'sk-***')
    .replace(/Bearer\s+[A-Za-z0-9._\-+/=]+/gi, 'Bearer ***');
}

/**
 * key=value の形で1行に並べる（空の値は省く）
 */
export function formatFields(fields: Record<string, unknown>): string {
  return Object.entries(fields)
    .filter(([, value]) => value !== undefined && value !== null && value !== '')
    .map(([key, value]) => {
      const text = String(value);
      return `${key}=${/\s/.test(text) ? JSON.stringify(text) : text}`;
    })
    .join(' ');
}

/**
 * エラーを、秘密の値を含まない1行の説明にする
 * （エラーをそのままログに出すと、通信の中身ごと出てしまうことがあるため）
 */
export function describeError(error: unknown): string {
  if (error instanceof HTTPFetchError) {
    return formatFields({
      type: 'LINE API',
      status: error.status,
      body: maskSecrets(error.body.slice(0, 300)),
    });
  }
  if (error instanceof Error) {
    return formatFields({ type: error.name, message: maskSecrets(error.message) });
  }
  return formatFields({ type: typeof error, message: maskSecrets(String(error)) });
}

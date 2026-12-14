/**
 * LINE Messaging API ラッパー
 */

import { messagingApi } from '@line/bot-sdk';
import { describeError } from './log';

// LINE のテキストメッセージは1通5000文字まで、1回の返信で送れるのは5通まで
const MAX_TEXT_LENGTH = 5000;
const MAX_MESSAGES_PER_REPLY = 5;
const TRUNCATED_NOTICE = '\n\n…（長すぎるため、ここから先は省略しました）';

// 「入力中…」を表示しておく最長の秒数（返信を送ると自動で消える）
const LOADING_SECONDS = 60;

// LINEクライアントのインスタンス（遅延初期化）
let lineClientInstance: messagingApi.MessagingApiClient | null = null;
let lineBlobClientInstance: messagingApi.MessagingApiBlobClient | null = null;

// LINEクライアントを取得（必要な時に初期化）
function getLineClient(): messagingApi.MessagingApiClient {
  if (!lineClientInstance) {
    lineClientInstance = new messagingApi.MessagingApiClient({
      channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
    });
  }
  return lineClientInstance;
}

// 画像などのデータを取得するクライアント（必要な時に初期化）
function getLineBlobClient(): messagingApi.MessagingApiBlobClient {
  if (!lineBlobClientInstance) {
    lineBlobClientInstance = new messagingApi.MessagingApiBlobClient({
      channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
    });
  }
  return lineBlobClientInstance;
}

/**
 * 長い文章を、LINE の上限（1通5000文字・1回5通まで）に収まるように分ける
 * 入りきらない分は省略して、そのことを最後に書き添える
 */
export function splitTextForLine(text: string): string[] {
  const chunks: string[] = [];
  let rest = text;

  while (rest.length > MAX_TEXT_LENGTH && chunks.length < MAX_MESSAGES_PER_REPLY) {
    // できれば改行のところで区切る（区切り位置の手前500文字以内に改行があれば）
    let cut = MAX_TEXT_LENGTH;
    const newline = rest.lastIndexOf('\n', cut - 1);
    if (newline >= cut - 500) {
      cut = newline + 1;
    } else if (isHighSurrogate(rest.charCodeAt(cut - 1))) {
      // 絵文字などの途中で切らない
      cut -= 1;
    }
    chunks.push(rest.slice(0, cut));
    rest = rest.slice(cut);
  }

  if (chunks.length < MAX_MESSAGES_PER_REPLY) {
    chunks.push(rest);
  } else if (rest.length > 0) {
    // 5通に入りきらない：最後の1通を短くして、省略したことを書き添える
    let last = chunks[chunks.length - 1];
    let end = MAX_TEXT_LENGTH - TRUNCATED_NOTICE.length;
    if (isHighSurrogate(last.charCodeAt(end - 1))) {
      end -= 1;
    }
    last = last.slice(0, end) + TRUNCATED_NOTICE;
    chunks[chunks.length - 1] = last;
  }

  // 空白だけの吹き出しは送れないので除く
  const result = chunks.filter((chunk) => /\S/.test(chunk));
  return result.length > 0 ? result : [text.trim() || '…'];
}

function isHighSurrogate(code: number): boolean {
  return code >= 0xd800 && code <= 0xdbff;
}

/**
 * テキストメッセージを返信（長い文章は分けて送る）
 */
export async function replyTextMessage(replyToken: string, text: string) {
  const client = getLineClient();
  return await client.replyMessage({
    replyToken,
    messages: splitTextForLine(text).map((chunk) => ({ type: 'text', text: chunk })),
  });
}

/**
 * 「入力中…」の表示を出す（1対1のトークでだけ使える）
 * 失敗しても返信の処理は続けたいので、エラーはログに残すだけにする
 */
export async function showLoadingAnimation(userId: string) {
  try {
    const client = getLineClient();
    await client.showLoadingAnimation({ chatId: userId, loadingSeconds: LOADING_SECONDS });
  } catch (error) {
    console.error('Loading animation error:', describeError(error));
  }
}

/**
 * 画像メッセージの内容を取得
 */
export async function getImageContent(messageId: string): Promise<Buffer> {
  const client = getLineBlobClient();
  const stream = await client.getMessageContent(messageId);
  const chunks: Buffer[] = [];

  return new Promise((resolve, reject) => {
    stream.on('data', (chunk: Buffer) => {
      chunks.push(chunk);
    });

    stream.on('end', () => {
      resolve(Buffer.concat(chunks));
    });

    stream.on('error', (err) => {
      reject(err);
    });
  });
}

/**
 * プッシュメッセージを送信（通知用など）
 */
export async function pushTextMessage(userId: string, text: string) {
  const client = getLineClient();
  return await client.pushMessage({
    to: userId,
    messages: splitTextForLine(text).map((chunk) => ({ type: 'text', text: chunk })),
  });
}

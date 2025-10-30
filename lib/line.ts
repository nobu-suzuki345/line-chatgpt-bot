/**
 * LINE Messaging API ラッパー
 */

import { Client, ClientConfig } from '@line/bot-sdk';

// LINEクライアントのインスタンス（遅延初期化）
let lineClientInstance: Client | null = null;

// LINEクライアントを取得（必要な時に初期化）
function getLineClient(): Client {
  if (!lineClientInstance) {
    const config: ClientConfig = {
      channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
      channelSecret: process.env.LINE_CHANNEL_SECRET || '',
    };
    lineClientInstance = new Client(config);
  }
  return lineClientInstance;
}

/**
 * テキストメッセージを返信
 */
export async function replyTextMessage(replyToken: string, text: string) {
  const client = getLineClient();
  return await client.replyMessage(replyToken, {
    type: 'text',
    text: text,
  });
}

/**
 * 画像メッセージの内容を取得
 */
export async function getImageContent(messageId: string): Promise<Buffer> {
  const client = getLineClient();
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
  return await client.pushMessage(userId, {
    type: 'text',
    text: text,
  });
}


/**
 * LINE Messaging API ラッパー
 */

import { Client, ClientConfig } from '@line/bot-sdk';

// LINE API設定
const config: ClientConfig = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
  channelSecret: process.env.LINE_CHANNEL_SECRET || '',
};

// LINEクライアントを作成
export const lineClient = new Client(config);

/**
 * テキストメッセージを返信
 */
export async function replyTextMessage(replyToken: string, text: string) {
  return await lineClient.replyMessage(replyToken, {
    type: 'text',
    text: text,
  });
}

/**
 * 画像メッセージの内容を取得
 */
export async function getImageContent(messageId: string): Promise<Buffer> {
  const stream = await lineClient.getMessageContent(messageId);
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
  return await lineClient.pushMessage(userId, {
    type: 'text',
    text: text,
  });
}


/**
 * LINE Webhook エンドポイント
 * LINEからのメッセージを受信し、ChatGPTで応答
 */

import { NextRequest, NextResponse } from 'next/server';
import { WebhookEvent, TextMessage, ImageMessage } from '@line/bot-sdk';
import { replyTextMessage, getImageContent, showLoadingAnimation } from '@/lib/line';
import { chatWithGPT, chatWithImage } from '@/lib/openai';
import { describeError } from '@/lib/log';
import {
  getConversationHistory,
  addMessage,
  canSendMessage,
  incrementMessageCount,
  getRemainingMessages,
} from '@/lib/memory';

export async function POST(req: NextRequest) {
  try {
    const body = await req.text();
    const signature = req.headers.get('x-line-signature');

    // 署名検証
    if (!signature) {
      console.error('No signature provided');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // LINE SDKの署名検証を使用
    const channelSecret = process.env.LINE_CHANNEL_SECRET || '';
    
    // 署名を検証（LINEからのリクエストか確認）
    const crypto = require('crypto');
    const hash = crypto
      .createHmac('SHA256', channelSecret)
      .update(body)
      .digest('base64');

    if (hash !== signature) {
      console.error('Invalid signature');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const data = JSON.parse(body);
    const events: WebhookEvent[] = data.events || [];

    // 各イベントを処理
    await Promise.all(events.map(handleEvent));

    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Webhook Error:', describeError(error));
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}

/**
 * イベントを処理
 */
async function handleEvent(event: WebhookEvent) {
  // メッセージイベント以外は無視
  if (event.type !== 'message') {
    return;
  }

  const userId = event.source.userId;
  if (!userId) {
    return;
  }

  // 使用制限チェック
  if (!canSendMessage(userId)) {
    await replyTextMessage(
      event.replyToken,
      `⚠️ 本日の利用上限に達しました。\n明日また使ってください！\n\n現在の設定: ${process.env.MAX_MESSAGES_PER_DAY || 50}メッセージ/日`
    );
    return;
  }

  try {
    // テキストメッセージの処理
    if (event.message.type === 'text') {
      await handleTextMessage(event, userId);
    }
    // 画像メッセージの処理
    else if (event.message.type === 'image') {
      await handleImageMessage(event, userId);
    }
    // その他のメッセージタイプ
    else {
      await replyTextMessage(
        event.replyToken,
        'すみません、テキストと画像のみ対応しています。'
      );
    }
  } catch (error) {
    console.error('Event handling error:', describeError(error));
    try {
      await replyTextMessage(
        event.replyToken,
        'エラーが発生しました。もう一度お試しください。'
      );
    } catch (replyError) {
      // 返信の有効期限切れなどで、エラーの返事も送れなかった
      console.error('Error reply failed:', describeError(replyError));
    }
  }
}

/**
 * テキストメッセージを処理
 */
async function handleTextMessage(
  event: any,
  userId: string
) {
  const userMessage = event.message.text;

  // 特殊コマンド: 統計情報
  if (userMessage === '/stats') {
    const remaining = getRemainingMessages(userId);
    const history = getConversationHistory(userId);
    await replyTextMessage(
      event.replyToken,
      `📊 あなたの統計:\n\n` +
        `今日の残りメッセージ数: ${remaining}\n` +
        `会話履歴: ${history.length / 2}往復`
    );
    return;
  }

  // 特殊コマンド: ヘルプ
  if (userMessage === '/help') {
    await replyTextMessage(
      event.replyToken,
      `🤖 LINE ChatGPT Bot\n\n` +
        `使い方:\n` +
        `- 普通にメッセージを送るとChatGPTが返答します\n` +
        `- 画像を送ると内容を説明します\n` +
        `- /stats で統計を表示\n` +
        `- /help でこのヘルプを表示\n\n` +
        `制限: ${process.env.MAX_MESSAGES_PER_DAY || 50}メッセージ/日`
    );
    return;
  }

  // 「入力中…」を表示（1対1のトークのときだけ使える）
  if (event.source.type === 'user') {
    await showLoadingAnimation(userId);
  }

  // 会話履歴から最新1往復（2メッセージ）を取り出す
  // ※ 今回のメッセージを履歴に入れる前に取り出す（同じ質問が2回 AI に渡らないように）
  const recentHistory = getConversationHistory(userId).slice(-2);

  const messages = [
    {
      role: 'system' as const,
      content: 'あなたは親切で役立つAIアシスタントです。日本語で簡潔に答えてください。',
    },
    ...recentHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
    {
      role: 'user' as const,
      content: userMessage,
    },
  ];

  // ChatGPTから返答を取得
  const reply = await chatWithGPT(messages);

  // 質問と返答を履歴に保存（返答が取れたときだけ）
  addMessage(userId, 'user', userMessage);
  addMessage(userId, 'assistant', reply);

  // 使用回数をインクリメント
  incrementMessageCount(userId);

  // 残りメッセージ数を取得
  const remaining = getRemainingMessages(userId);

  // 返信（残りメッセージ数も表示）
  let replyText = reply;
  if (remaining <= 10) {
    replyText += `\n\n⚠️ 今日の残り: ${remaining}メッセージ`;
  }

  await replyTextMessage(event.replyToken, replyText);
}

/**
 * 画像メッセージを処理
 */
async function handleImageMessage(
  event: any,
  userId: string
) {
  // 「入力中…」を表示（1対1のトークのときだけ使える）
  if (event.source.type === 'user') {
    await showLoadingAnimation(userId);
  }

  // 画像コンテンツを取得
  const imageBuffer = await getImageContent(event.message.id);
  const imageBase64 = imageBuffer.toString('base64');

  // ChatGPT（画像認識）で処理
  const reply = await chatWithImage('この画像について説明してください。', imageBase64);

  // 会話履歴に保存
  addMessage(userId, 'user', '[画像を送信]');
  addMessage(userId, 'assistant', reply);

  // 使用回数をインクリメント
  incrementMessageCount(userId);

  // 返信
  await replyTextMessage(event.replyToken, reply);
}


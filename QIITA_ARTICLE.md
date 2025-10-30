# Next.js + Vercel で LINE × ChatGPT ボットを作る【GPT-5 nano使用】

## はじめに

この記事では、**LINEアプリ上でChatGPTと会話できるボット**を作成します。

友達や家族と気軽にシェアできて、スマホから簡単にAIアシスタントを使えます！

### 完成品の機能

- ✅ LINEでChatGPTと自然な会話
- ✅ 画像を送ると内容を説明してくれる
- ✅ 過去の会話を記憶（文脈理解）
- ✅ 使用制限機能（1日50メッセージまで）
- ✅ データベース不要のシンプル実装
- ✅ **完全無料で運用可能**（Vercel無料枠）

### デモ

![デモ動画またはスクショを挿入]

### 技術スタック

- Next.js 14
- TypeScript
- Vercel（デプロイ）
- LINE Messaging API
- OpenAI GPT-5 nano

---

## 1. 必要なもの

### アカウント・APIキー

1. **LINE Developers アカウント**
   - [LINE Developers Console](https://developers.line.biz/console/)
   - 無料で作成可能

2. **OpenAI API キー**
   - [OpenAI Platform](https://platform.openai.com/)
   - GPT-5 nanoは格安（月数百円で運用可能）

3. **Vercel アカウント**
   - [Vercel](https://vercel.com/)
   - 無料プランでOK

---

## 2. プロジェクト作成

### 2-1. Next.jsプロジェクトを初期化

\`\`\`bash
npx create-next-app@latest line-chatgpt-bot
cd line-chatgpt-bot
\`\`\`

オプション選択:
- TypeScript: **Yes**
- ESLint: Yes
- Tailwind CSS: **Yes**
- App Router: **Yes**

### 2-2. 必要なパッケージをインストール

\`\`\`bash
npm install @line/bot-sdk openai
\`\`\`

### 2-3. 環境変数を設定

\`.env.local\` を作成:

\`\`\`bash
# LINE Messaging API
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret

# OpenAI API
OPENAI_API_KEY=your_openai_api_key

# アプリ設定
MAX_MESSAGES_PER_DAY=50
MAX_CONVERSATION_HISTORY=5
\`\`\`

---

## 3. 実装

### 3-1. メモリ管理（会話履歴・使用制限）

\`lib/memory.ts\` を作成:

\`\`\`typescript
interface Message {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface UserData {
  messages: Message[];
  dailyCount: number;
  lastResetDate: string;
}

// ユーザーごとのデータを保存（メモリ上）
const userDataMap = new Map<string, UserData>();

const MAX_CONVERSATION_HISTORY = parseInt(process.env.MAX_CONVERSATION_HISTORY || '5');
const MAX_MESSAGES_PER_DAY = parseInt(process.env.MAX_MESSAGES_PER_DAY || '50');

export function getConversationHistory(userId: string): Message[] {
  const userData = getUserData(userId);
  return userData.messages;
}

export function addMessage(userId: string, role: 'user' | 'assistant', content: string): void {
  const userData = getUserData(userId);
  userData.messages.push({ role, content, timestamp: Date.now() });
  
  // 最新N往復のみ保持
  const maxMessages = MAX_CONVERSATION_HISTORY * 2;
  if (userData.messages.length > maxMessages) {
    userData.messages.splice(0, userData.messages.length - maxMessages);
  }
}

export function canSendMessage(userId: string): boolean {
  const userData = getUserData(userId);
  return userData.dailyCount < MAX_MESSAGES_PER_DAY;
}

export function incrementMessageCount(userId: string): void {
  const userData = getUserData(userId);
  userData.dailyCount++;
}

function getUserData(userId: string): UserData {
  if (!userDataMap.has(userId)) {
    userDataMap.set(userId, {
      messages: [],
      dailyCount: 0,
      lastResetDate: new Date().toISOString().split('T')[0],
    });
  }
  return userDataMap.get(userId)!;
}
\`\`\`

**ポイント:**
- データベース不要！メモリ上で管理
- 会話履歴は最新5往復のみ保持
- 1日の使用回数を制限

### 3-2. OpenAI APIラッパー

\`lib/openai.ts\` を作成:

\`\`\`typescript
import OpenAI from 'openai';

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// テキストでチャット
export async function chatWithGPT(messages: Message[]): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-5-nano',
    messages: messages,
    temperature: 0.7,
    max_tokens: 1000,
  });

  return response.choices[0]?.message?.content || 'エラーが発生しました。';
}

// 画像付きでチャット
export async function chatWithImage(text: string, imageBase64: string): Promise<string> {
  const response = await openai.chat.completions.create({
    model: 'gpt-5-nano',
    messages: [
      {
        role: 'user',
        content: [
          { type: 'text', text: text || 'この画像について説明してください。' },
          { type: 'image_url', image_url: { url: \`data:image/jpeg;base64,\${imageBase64}\` } },
        ],
      },
    ],
    max_tokens: 1000,
  });

  return response.choices[0]?.message?.content || '画像を認識できませんでした。';
}
\`\`\`

### 3-3. LINE APIラッパー

\`lib/line.ts\` を作成:

\`\`\`typescript
import { Client, ClientConfig } from '@line/bot-sdk';

const config: ClientConfig = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN || '',
  channelSecret: process.env.LINE_CHANNEL_SECRET || '',
};

export const lineClient = new Client(config);

// テキストメッセージを返信
export async function replyTextMessage(replyToken: string, text: string) {
  return await lineClient.replyMessage(replyToken, {
    type: 'text',
    text: text,
  });
}

// 画像コンテンツを取得
export async function getImageContent(messageId: string): Promise<Buffer> {
  const stream = await lineClient.getMessageContent(messageId);
  const chunks: Buffer[] = [];
  
  return new Promise((resolve, reject) => {
    stream.on('data', (chunk: Buffer) => chunks.push(chunk));
    stream.on('end', () => resolve(Buffer.concat(chunks)));
    stream.on('error', reject);
  });
}
\`\`\`

### 3-4. Webhook API（メインロジック）

\`app/api/webhook/route.ts\` を作成:

\`\`\`typescript
import { NextRequest, NextResponse } from 'next/server';
import { WebhookEvent, TextMessage, ImageMessage } from '@line/bot-sdk';
import { replyTextMessage, getImageContent } from '@/lib/line';
import { chatWithGPT, chatWithImage } from '@/lib/openai';
import {
  getConversationHistory,
  addMessage,
  canSendMessage,
  incrementMessageCount,
  getRemainingMessages,
} from '@/lib/memory';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const data = JSON.parse(body);
  const events: WebhookEvent[] = data.events || [];

  await Promise.all(events.map(handleEvent));

  return NextResponse.json({ status: 'ok' });
}

async function handleEvent(event: WebhookEvent) {
  if (event.type !== 'message') return;

  const userId = event.source.userId;
  if (!userId) return;

  // 使用制限チェック
  if (!canSendMessage(userId)) {
    await replyTextMessage(
      event.replyToken,
      '⚠️ 本日の利用上限に達しました。明日また使ってください！'
    );
    return;
  }

  // テキストメッセージの処理
  if (event.message.type === 'text') {
    await handleTextMessage(event, userId);
  }
  // 画像メッセージの処理
  else if (event.message.type === 'image') {
    await handleImageMessage(event, userId);
  }
}

async function handleTextMessage(
  event: WebhookEvent & { message: TextMessage },
  userId: string
) {
  const userMessage = event.message.text;

  // 会話履歴を取得
  const history = getConversationHistory(userId);

  // メッセージを追加
  addMessage(userId, 'user', userMessage);

  // ChatGPTに送信
  const messages = [
    { role: 'system' as const, content: 'あなたは親切で役立つAIアシスタントです。' },
    ...history.map(msg => ({ role: msg.role, content: msg.content })),
    { role: 'user' as const, content: userMessage },
  ];

  const reply = await chatWithGPT(messages);

  // 返答を保存
  addMessage(userId, 'assistant', reply);
  incrementMessageCount(userId);

  // 返信
  await replyTextMessage(event.replyToken, reply);
}

async function handleImageMessage(
  event: WebhookEvent & { message: ImageMessage },
  userId: string
) {
  // 画像を取得
  const imageBuffer = await getImageContent(event.message.id);
  const imageBase64 = imageBuffer.toString('base64');

  // ChatGPTで画像認識
  const reply = await chatWithImage('この画像について説明してください。', imageBase64);

  // 会話履歴に保存
  addMessage(userId, 'user', '[画像を送信]');
  addMessage(userId, 'assistant', reply);
  incrementMessageCount(userId);

  // 返信
  await replyTextMessage(event.replyToken, reply);
}
\`\`\`

---

## 4. Vercelにデプロイ

### 4-1. GitHubにプッシュ

\`\`\`bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/line-chatgpt-bot.git
git push -u origin main
\`\`\`

### 4-2. Vercelで連携

1. [Vercel](https://vercel.com/)にアクセス
2. "Import Project" をクリック
3. GitHubリポジトリを選択
4. 環境変数を設定:
   - \`LINE_CHANNEL_ACCESS_TOKEN\`
   - \`LINE_CHANNEL_SECRET\`
   - \`OPENAI_API_KEY\`
   - \`MAX_MESSAGES_PER_DAY\`
   - \`MAX_CONVERSATION_HISTORY\`
5. "Deploy" をクリック

数分で自動デプロイ完了！🎉

---

## 5. LINE側の設定

### 5-1. Messaging APIチャネルを作成

1. [LINE Developers Console](https://developers.line.biz/console/)にアクセス
2. "Create a new provider" でプロバイダーを作成
3. "Create a Messaging API channel" でチャネルを作成

### 5-2. Webhook URLを設定

1. チャネル設定画面を開く
2. "Webhook settings" → "Webhook URL"
3. 以下を入力:
   \`\`\`
   https://your-app-name.vercel.app/api/webhook
   \`\`\`
4. "Verify" をクリックして確認
5. "Use webhook" をONにする

### 5-3. Channel Access Tokenを取得

1. "Messaging API" タブ
2. "Channel access token" → "Issue"
3. トークンをコピーして \`.env.local\` に追加

---

## 6. 動作確認

### 6-1. QRコードで友だち追加

LINE Developersの "Messaging API" タブにあるQRコードをスキャン

### 6-2. メッセージを送信

```
あなた: こんにちは！
Bot: こんにちは！何かお手伝いできることはありますか？

あなた: Pythonでソートする方法教えて
Bot: Pythonでソートする方法はいくつかあります：
     1. sorted()関数を使う...
```

### 6-3. 画像を送信

写真を送ると、AIが内容を説明してくれます！

---

## 7. カスタマイズ

### システムプロンプトを変更

\`app/api/webhook/route.ts\` の以下を編集:

\`\`\`typescript
{
  role: 'system',
  content: 'あなたは関西弁で話すAIアシスタントです。', // ← ここを変更
}
\`\`\`

### 使用制限を変更

\`.env.local\` で設定:

\`\`\`bash
MAX_MESSAGES_PER_DAY=100  # 1日100メッセージまで
MAX_CONVERSATION_HISTORY=10  # 10往復まで記憶
\`\`\`

---

## 8. 費用

### 実際にかかる費用

| 項目 | 費用 |
|------|------|
| Vercel | **無料**（無料枠で十分） |
| LINE Messaging API | **無料**（月1000通まで） |
| OpenAI GPT-5 nano | 約0.01円/メッセージ |

**月間1000メッセージで約10円！** 🎉

---

## まとめ

- ✅ データベース不要でシンプル
- ✅ 30分で作れる
- ✅ 完全無料で運用可能
- ✅ 友達と共有して楽しめる

Next.js + Vercel の組み合わせで、デプロイが超簡単でした！

ぜひ作ってみてください 😊

---

## ソースコード

完全なソースコードはGitHubで公開しています：

👉 [GitHub リポジトリ](https://github.com/your-username/line-chatgpt-bot)

---

## 参考文献

- [LINE Messaging API ドキュメント](https://developers.line.biz/ja/docs/messaging-api/)
- [OpenAI API ドキュメント](https://platform.openai.com/docs/)
- [Next.js ドキュメント](https://nextjs.org/docs)
- [Vercel ドキュメント](https://vercel.com/docs)


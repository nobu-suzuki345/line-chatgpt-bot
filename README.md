# 🤖 LINE ChatGPT Bot

GPT-5 nanoを使った次世代LINEチャットボット

LINEアプリ上でChatGPTと会話できます。画像認識、会話履歴の記憶、使用制限機能付き。

## ✨ 機能

- ✅ **自然な会話**: GPT-5 nanoによる高度な言語理解
- ✅ **画像認識**: 写真を送るとAIが内容を説明
- ✅ **会話記憶**: 過去5往復の会話を記憶（メモリ上）
- ✅ **使用制限**: 1日50メッセージまで（設定変更可能）
- ✅ **データベース不要**: メモリベースのシンプル実装
- ✅ **完全無料**: Vercel無料枠で運用可能

## 🛠️ 技術スタック

- **フレームワーク**: Next.js 14 + TypeScript
- **デプロイ**: Vercel
- **LINE SDK**: @line/bot-sdk
- **AI**: OpenAI GPT-5 nano
- **スタイリング**: Tailwind CSS

## 📦 セットアップ

### 1. リポジトリをクローン

\`\`\`bash
git clone https://github.com/your-username/line-chatgpt-bot.git
cd line-chatgpt-bot
\`\`\`

### 2. パッケージをインストール

\`\`\`bash
npm install
\`\`\`

### 3. 環境変数を設定

\`env.example.txt\` を参考に \`.env.local\` を作成:

\`\`\`bash
# .env.local
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret
OPENAI_API_KEY=your_openai_api_key
MAX_MESSAGES_PER_DAY=50
MAX_CONVERSATION_HISTORY=5
\`\`\`

### 4. 開発サーバーを起動

\`\`\`bash
npm run dev
\`\`\`

http://localhost:3000 にアクセス

### 5. Vercelにデプロイ

\`\`\`bash
# Vercel CLIをインストール（初回のみ）
npm i -g vercel

# デプロイ
vercel
\`\`\`

または、GitHubにプッシュしてVercelダッシュボードから連携

## 🔑 API設定

### LINE Messaging API

1. [LINE Developers Console](https://developers.line.biz/console/) にアクセス
2. 新規チャネルを作成（Messaging API）
3. Channel Access Token と Channel Secret を取得
4. Webhook URL を設定: `https://your-domain.vercel.app/api/webhook`

### OpenAI API

1. [OpenAI Platform](https://platform.openai.com/) にアクセス
2. API Keyを作成
3. 使用量制限を設定（推奨）

## 📱 使い方

### 基本的な使い方

1. LINEでボットを友だち追加（QRコードまたはリンク）
2. メッセージを送信 → ChatGPTが返答
3. 画像を送信 → 画像の内容を説明

### コマンド

- `/stats` - 使用統計を表示
- `/help` - ヘルプメッセージを表示

### 制限事項

- 1日あたり50メッセージまで（デフォルト）
- 会話履歴は最新5往復のみ保持
- サーバー再起動で会話履歴はリセット

## 💰 費用

### 無料で運用可能

- **Vercel**: 無料枠で十分
- **LINE Messaging API**: 無料（月1000通まで）
- **OpenAI API**: 従量課金（GPT-5 nanoは格安）

### 概算費用（GPT-5 nano使用時）

- 1メッセージあたり: 約0.01円
- 月間1000メッセージ: 約10円
- 月間10000メッセージ: 約100円

## 🗂️ プロジェクト構造

\`\`\`
line-chatgpt-bot/
├── app/
│   ├── api/
│   │   └── webhook/
│   │       └── route.ts          # LINEからのWebhookを受信
│   ├── page.tsx                   # トップページ
│   ├── layout.tsx                 # レイアウト
│   └── globals.css                # グローバルスタイル
├── lib/
│   ├── line.ts                    # LINE API ラッパー
│   ├── openai.ts                  # OpenAI API ラッパー
│   └── memory.ts                  # メモリ管理（会話履歴・制限）
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── README.md
\`\`\`

## 🔧 カスタマイズ

### メッセージ制限を変更

\`.env.local\` で設定:

\`\`\`bash
MAX_MESSAGES_PER_DAY=100  # 1日100メッセージまで
\`\`\`

### 会話履歴の長さを変更

\`.env.local\` で設定:

\`\`\`bash
MAX_CONVERSATION_HISTORY=10  # 10往復まで記憶
\`\`\`

### システムプロンプトを変更

\`app/api/webhook/route.ts\` の以下を編集:

\`\`\`typescript
{
  role: 'system',
  content: 'あなたは親切で役立つAIアシスタントです。',
}
\`\`\`

## 🐛 トラブルシューティング

### Webhookが動かない

- LINE DevelopersでWebhook URLが正しく設定されているか確認
- HTTPSであることを確認（Vercelなら自動）
- Vercelのログを確認

### ChatGPTが応答しない

- OpenAI APIキーが正しいか確認
- OpenAIの使用量制限を確認
- ブラウザのコンソールでエラーを確認

### 会話履歴が消える

- メモリベースのため、サーバー再起動で消えます
- 永続化したい場合はデータベースを追加してください

## 📄 ライセンス

MIT

## 🙏 謝辞

- [OpenAI](https://openai.com/) - GPT-5 nano
- [LINE](https://line.me/) - Messaging API
- [Vercel](https://vercel.com/) - ホスティング

## 📮 お問い合わせ

問題や質問があれば、GitHubのIssueでお知らせください。

---

Made with ❤️ and Next.js


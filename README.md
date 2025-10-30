# 🤖 LINE ChatGPT Bot

GPT-5 nanoを使った次世代LINEチャットボット（推論モデル対応）

LINEアプリ上でChatGPTと会話できます。画像認識、会話履歴の記憶、使用制限機能付き。

## ✨ 機能

- ✅ **自然な会話**: GPT-5 nanoによる高度な推論と言語理解
- ✅ **画像認識**: 写真を送るとAIが内容を説明
- ✅ **会話記憶**: 前回の会話を記憶（メモリ上）
- ✅ **使用制限**: 1日50メッセージまで（設定変更可能）
- ✅ **データベース不要**: メモリベースのシンプル実装
- ✅ **完全無料**: Vercel無料枠で運用可能

## 🛠️ 技術スタック

- **フレームワーク**: Next.js 14 + TypeScript
- **デプロイ**: Vercel
- **LINE SDK**: @line/bot-sdk
- **AI**: OpenAI GPT-5 nano（推論モデル）
- **スタイリング**: Tailwind CSS

## ⚠️ GPT-5 nano の特性

GPT-5 nanoは推論モデルのため、従来のGPTモデルとは異なる特性があります：

### 推論トークン
- 内部で「考える」プロセスがあり、大量のトークンを消費
- `max_completion_tokens: 16000` の設定が必要
- 会話履歴は最新1往復に制限して推論トークンを削減

### サポートされているパラメータ
- ✅ `max_completion_tokens`: 推論+出力の合計トークン数
- ❌ `max_tokens`: 非対応
- ❌ `temperature`: カスタマイズ不可（デフォルト値1のみ）

## 🔒 セキュリティ

### 署名検証
- LINEからのリクエストのみ受け付けるよう署名検証を実装
- 不正なリクエストは自動的にブロック
- Channel Secretを使用したHMAC-SHA256検証

## 📦 セットアップ

### 1. リポジトリをクローン

\`\`\`bash
git clone https://github.com/nobu-suzuki345/line-chatgpt-bot.git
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

⚠️ **重要**: \`.env.local\` はGitにコミットしないでください（.gitignoreで除外済み）

### 4. 開発サーバーを起動

\`\`\`bash
npm run dev
\`\`\`

http://localhost:3000 にアクセス

### 5. Vercelにデプロイ

#### GitHubにプッシュ

\`\`\`bash
git add .
git commit -m "Initial commit"
git push origin main
\`\`\`

#### Vercelで連携

1. [Vercel](https://vercel.com/)にアクセス
2. "Import Project" でGitHubリポジトリを選択
3. **環境変数を設定**（全環境にチェック）:
   - Production, Preview, Development 全てにチェックを入れる
4. "Deploy" をクリック

## 🔑 API設定

### LINE Messaging API

1. [LINE Developers Console](https://developers.line.biz/console/) にアクセス
2. Business IDとProviderを作成
3. Messaging APIチャネルを作成
4. Channel Access Token と Channel Secret を取得
5. Webhook URL を設定: `https://your-domain.vercel.app/api/webhook`
6. **「Webhookの利用」を ON** にする

### 応答設定（重要）

LINE Official Account Manager で:
- **チャット**: ON
- **Webhook**: ON
- **応答メッセージ**: 自動的にOFF（チャットONで無効化）

### OpenAI API

1. [OpenAI Platform](https://platform.openai.com/) にアクセス
2. API Keyを作成
3. 使用量制限を設定（推奨: $10/月など）

## 📱 使い方

### 基本的な使い方

1. LINEでボットを友だち追加（QRコードまたは @554kosgu で検索）
2. メッセージを送信 → ChatGPTが返答
3. 画像を送信 → 画像の内容を説明

### コマンド

- `/stats` - 使用統計を表示
- `/help` - ヘルプメッセージを表示

### 制限事項

- 1日あたり50メッセージまで（デフォルト）
- 会話履歴は最新1往復のみ保持（推論トークン削減のため）
- サーバー再起動で会話履歴はリセット

## 💰 費用

### 無料で運用可能

- **Vercel**: 無料枠で十分
- **LINE Messaging API**: 無料（月1000通まで）
- **OpenAI API**: 従量課金

### GPT-5 nano の費用について

⚠️ **注意**: GPT-5 nanoは推論モデルのため、従来モデルより多くのトークンを消費します。

- 推論トークン: 2000〜10000トークン/メッセージ
- 出力トークン: 100〜1000トークン/メッセージ
- 合計: 3000〜15000トークン/メッセージ

使用量制限を設定することを強く推奨します。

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
│   ├── line.ts                    # LINE API ラッパー（遅延初期化）
│   ├── openai.ts                  # OpenAI API ラッパー（GPT-5 nano対応）
│   └── memory.ts                  # メモリ管理（会話履歴・制限）
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── README.md
\`\`\`

## 🔧 カスタマイズ

### メッセージ制限を変更

Vercel環境変数で設定:

\`\`\`bash
MAX_MESSAGES_PER_DAY=100  # 1日100メッセージまで
\`\`\`

### 会話履歴の長さを変更

⚠️ **注意**: 増やしすぎると推論トークンが増加し、応答が生成されない場合があります。

\`app/api/webhook/route.ts\`:

\`\`\`typescript
const recentHistory = history.slice(-4); // 最新2往復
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

### ビルドエラー: "no channel access token"

**原因**: ビルド時にLINE SDKが即座に初期化される

**解決**: 遅延初期化を実装済み（\`lib/line.ts\`参照）

### Webhookが動かない

1. Vercelの環境変数が**全環境**（Production, Preview, Development）に設定されているか確認
2. LINE側の「Webhookの利用」がONになっているか確認
3. 応答メッセージがOFFになっているか確認（チャットONで自動的にOFF）

### "すみません、応答を生成できませんでした。"

**原因**: 推論トークンが多すぎて出力用トークンが残らない

**解決**:
1. \`max_completion_tokens: 16000\` に設定済み
2. 会話履歴を1往復に制限済み
3. Vercelログで詳細なエラーを確認

### 会話履歴が消える

- メモリベースのため、サーバー再起動で消えます
- 永続化したい場合はデータベースを追加してください

## 👥 友達との共有

### 共有方法

1. **QRコード**: LINE Developers Console で取得
2. **リンク**: `https://line.me/R/ti/p/@554kosgu`
3. **ID検索**: `@554kosgu`

### ⚠️ 注意事項

- 友達が使った分の費用もあなたが支払います
- 使用制限機能で1日50メッセージ/ユーザーに制限済み
- OpenAIの使用量制限を設定することを推奨

## 📄 ライセンス

MIT

## 🙏 謝辞

- [OpenAI](https://openai.com/) - GPT-5 nano
- [LINE](https://line.me/) - Messaging API
- [Vercel](https://vercel.com/) - ホスティング

## 📮 お問い合わせ

問題や質問があれば、GitHubのIssueでお知らせください。

---

Made with ❤️ using GPT-5 nano and Next.js

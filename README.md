# 🤖 LINE ChatGPT Bot

OpenAI の GPT-6 Luna を使った LINE チャットボット

LINEアプリ上でAIと会話できます。画像認識、会話履歴の記憶、使用制限機能付き。

## ✨ 機能

- ✅ **自然な会話**: GPT-6 Luna による会話（モデルは環境変数で変更可能）
- ✅ **画像認識**: 写真を送るとAIが内容を説明
- ✅ **会話記憶**: 前回の会話を記憶（メモリ上）
- ✅ **入力中の表示**: 返事を待つ間、LINE に「…」を表示（1対1のトークのみ）
- ✅ **長い返事の分割**: 5000文字を超える返事は分けて送信（最大5通）
- ✅ **使用制限**: 1日50メッセージまで（設定変更可能・日本時間の0時にリセット）
- ✅ **エラーの種類別ログ**: 止まったときの原因がログで分かる（秘密の値はログに出さない）
- ✅ **データベース不要**: メモリベースのシンプル実装
- ✅ **低コスト**: Vercel の無料枠で運用可能（OpenAI API は従量課金）

## 🛠️ 技術スタック

- **フレームワーク**: Next.js 16 + React 19 + TypeScript
- **デプロイ**: Vercel
- **LINE SDK**: @line/bot-sdk（MessagingApiClient）
- **AI**: OpenAI API（既定のモデル: GPT-6 Luna）
- **スタイリング**: Tailwind CSS

## 🧠 モデルの設定

使うモデルと「答える前に考える量」は、環境変数で変えられます（コードの変更は不要）。

| 環境変数 | 既定値 | 説明 |
|---|---|---|
| `OPENAI_MODEL` | `gpt-6-luna` | 使うモデル |
| `OPENAI_REASONING_EFFORT` | `low` | 考える量: `none` / `low` / `medium` / `high` |

- 考える量を増やすほど、よく考えた答えになりますが、返事が遅くなり、料金も上がります
- gpt-6-luna は `minimal` に対応していません（`none` か `low` を使ってください）
- 値を変えたあとは、Vercel で再デプロイすると反映されます
- モデルが廃止されたときも、`OPENAI_MODEL` を書き換えて再デプロイするだけで切り替えられます

### コードの中の設定

- `max_completion_tokens: 16000`（考える分と返事の合計の上限）
- AI に渡す会話履歴は最新1往復のみ
- OpenAI の返事を待つのは1回20秒まで・やり直し1回（LINE の返信の有効時間内に収めるため）

## 🔒 セキュリティ

### 署名検証
- LINEからのリクエストのみ受け付けるよう署名検証を実装
- 不正なリクエストは自動的にブロック
- Channel Secretを使用したHMAC-SHA256検証

### 秘密の値の扱い
- APIキーやトークンはコードに書かず、Vercel の環境変数に保存
- Vercel では `LINE_CHANNEL_ACCESS_TOKEN`・`LINE_CHANNEL_SECRET`・`OPENAI_API_KEY` を **Secret 型**で保存するのがおすすめ（保存後は画面からも読み出せない）
- ログには秘密の値を出さない（エラーは1行の説明にしてから記録）

### 公開ページ
- トップページ（`/`）は誰でも見られるため、設定方法や使っている技術は載せず、検索結果にも出さない設定にしています

## 📦 セットアップ

Node.js 20.9 以上が必要です（Next.js 16 の要件）。

### 1. リポジトリをクローン

```bash
git clone https://github.com/nobu-suzuki345/line-chatgpt-bot.git
cd line-chatgpt-bot
```

### 2. パッケージをインストール

```bash
npm install
```

### 3. 環境変数を設定

`env.example.txt` を参考に `.env.local` を作成:

```bash
# .env.local
LINE_CHANNEL_ACCESS_TOKEN=your_line_channel_access_token
LINE_CHANNEL_SECRET=your_line_channel_secret
OPENAI_API_KEY=your_openai_api_key
MAX_MESSAGES_PER_DAY=50
MAX_CONVERSATION_HISTORY=5
# 任意（省略したときは下の値になります）
OPENAI_MODEL=gpt-6-luna
OPENAI_REASONING_EFFORT=low
```

⚠️ **重要**: `.env.local` はGitにコミットしないでください（.gitignoreで除外済み）

### 4. 開発サーバーを起動

```bash
npm run dev
```

http://localhost:3000 にアクセス

### 5. Vercelにデプロイ

#### GitHubにプッシュ

```bash
git add .
git commit -m "Initial commit"
git push origin main
```

#### Vercelで連携

1. [Vercel](https://vercel.com/)にアクセス
2. "Import Project" でGitHubリポジトリを選択
3. **環境変数を設定**:
   - `LINE_CHANNEL_ACCESS_TOKEN`・`LINE_CHANNEL_SECRET`・`OPENAI_API_KEY` は **Secret 型**で、Production に設定
   - `MAX_MESSAGES_PER_DAY` などの設定値は Config 型でよい
   - Webhook URL にプレビューの URL を使うときは Preview にも、ローカルで `vercel env pull` を使うときは Development にも設定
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

1. LINEでボットを友だち追加（QRコード、またはボットのIDで検索）
2. メッセージを送信 → AIが返答（待っている間は「…」が表示されます）
3. 画像を送信 → 画像の内容を説明

### コマンド

- `/stats` - 使用統計を表示
- `/help` - ヘルプメッセージを表示

### 制限事項

- 1日あたり50メッセージまで（デフォルト・日本時間の0時にリセット）
- AI に渡す会話履歴は最新1往復のみ
- サーバーの再起動で、会話履歴と利用回数はリセット
- 5000文字を超える返事は分けて送信（最大5通。入りきらない分は省略）

## 💰 費用

- **Vercel**: 無料枠で運用可能
- **LINE Messaging API**: 返信（Reply API）は無料で、配信の通数に数えられません（このBOTは返信だけを使います）
- **OpenAI API**: 従量課金

### GPT-6 Luna の料金（2026年12月時点）

- 入力: $0.10 / 100万トークン、出力: $0.50 / 100万トークン（考える分も出力として課金）
- 目安: 文字の会話1通あたり約0.05円（考える量 `low`、1ドル150円で計算した推定）
- 最新の料金は [OpenAI の料金ページ](https://developers.openai.com/api/docs/pricing) で確認してください

OpenAI の管理画面で、月の利用上限を設定しておくことを強くおすすめします。

## 🗂️ プロジェクト構造

```
line-chatgpt-bot/
├── app/
│   ├── api/
│   │   └── webhook/
│   │       └── route.ts          # LINEからのWebhookを受信
│   ├── page.tsx                   # トップページ
│   ├── layout.tsx                 # レイアウト
│   └── globals.css                # グローバルスタイル
├── lib/
│   ├── line.ts                    # LINE API ラッパー（返信・入力中の表示・長文の分割）
│   ├── openai.ts                  # OpenAI API ラッパー（モデル設定・待ち時間・エラーログ）
│   ├── memory.ts                  # メモリ管理（会話履歴・利用回数）
│   └── log.ts                     # ログ用（秘密の値を伏せる）
├── package.json
├── tsconfig.json
├── next.config.js
├── tailwind.config.ts
└── README.md
```

## 🔧 カスタマイズ

### メッセージ制限を変更

Vercel環境変数で設定:

```bash
MAX_MESSAGES_PER_DAY=100  # 1日100メッセージまで
```

### モデルや考える量を変更

Vercel環境変数で設定して、再デプロイ:

```bash
OPENAI_MODEL=gpt-6-luna
OPENAI_REASONING_EFFORT=medium  # もう少しよく考えさせる
```

### 会話履歴の長さを変更

⚠️ **注意**: 増やすと AI に渡す文章が増え、料金が上がります。

`app/api/webhook/route.ts`:

```typescript
const recentHistory = getConversationHistory(userId).slice(-4); // 最新2往復
```

`MAX_CONVERSATION_HISTORY` は「保存しておく往復数」です（AI に渡す数とは別）。

### システムプロンプトを変更

`app/api/webhook/route.ts` の以下を編集:

```typescript
{
  role: 'system',
  content: 'あなたは親切で役立つAIアシスタントです。日本語で簡潔に答えてください。',
}
```

## 🐛 トラブルシューティング

### 「エラーが発生しました」と返ってくる

Vercel の **Logs** で `[OpenAI]` を検索すると、原因が1行で記録されています。

| ログの文言 | 主な原因 | 対処 |
|---|---|---|
| モデルが使えません | モデルの廃止・名前の間違い | `OPENAI_MODEL` を変えて再デプロイ |
| APIキーが無効です | キーの間違い・削除 | `OPENAI_API_KEY` を確認 |
| 利用枠切れです | 残高不足・利用上限 | OpenAI の Billing を確認 |
| 回数制限にかかりました | 短い時間に送りすぎ | 少し待つ |
| タイムアウト | OpenAI の返事が遅い | 考える量を下げる |
| 送った内容が受け付けられませんでした | 設定値の誤り（例: 考える量） | `OPENAI_REASONING_EFFORT` を確認 |
| OpenAI 側の障害です | OpenAI の障害 | 時間をおいて試す |

### ビルドエラー: "no channel access token"

**原因**: ビルド時にLINE SDKが即座に初期化される

**解決**: 遅延初期化を実装済み（`lib/line.ts`参照）

### Webhookが動かない

1. Vercelの環境変数が、Webhook URL の環境（通常は Production）に設定されているか確認
2. LINE側の「Webhookの利用」がONになっているか確認
3. 応答メッセージがOFFになっているか確認（チャットONで自動的にOFF）

### "すみません、応答を生成できませんでした。"

**原因**: 考える分のトークンが多すぎて、返事の分が残らなかった

**解決**:
1. 考える量（`OPENAI_REASONING_EFFORT`）を下げる
2. 必要なら `lib/openai.ts` の `max_completion_tokens` を増やす
3. Vercelログで詳細を確認

### 会話履歴が消える

- メモリベースのため、サーバー再起動で消えます
- 永続化したい場合はデータベースを追加してください

## 👥 友達との共有

### 共有方法

1. **QRコード**: LINE Developers Console で取得
2. **リンク**: `https://line.me/R/ti/p/@your-bot-id`
3. **ID検索**: `@your-bot-id`

### ⚠️ 注意事項

- 友達が使った分の費用もあなたが支払います
- ボットのIDやQRコードは、このREADMEなど誰でも見られる場所に載せないでください（知らない人にも使われ、その費用もあなたの負担になります）
- 使用制限機能で1日50メッセージ/ユーザーに制限済み
- OpenAIの使用量制限を設定することを推奨

## 📄 ライセンス

MIT

## 🙏 謝辞

- [OpenAI](https://openai.com/) - GPT-6 Luna
- [LINE](https://line.me/) - Messaging API
- [Vercel](https://vercel.com/) - ホスティング

## 📮 お問い合わせ

問題や質問があれば、GitHubのIssueでお知らせください。

---

Made with ❤️ using GPT-6 Luna and Next.js

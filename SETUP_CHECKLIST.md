# 🚀 セットアップチェックリスト

プロジェクトを動かすための手順をチェックリスト形式でまとめました。

---

## ✅ 事前準備

### 1. アカウント作成

- [ ] LINE Developers アカウント作成
  - URL: https://developers.line.biz/console/
  - Business IDの作成が必要（個人利用でもOK）

- [ ] OpenAI アカウント作成
  - URL: https://platform.openai.com/
  - APIキーを取得
  - 使用量制限を設定（推奨: $10/月など）

- [ ] Vercel アカウント作成
  - URL: https://vercel.com/
  - GitHubアカウントで連携推奨

---

## 🔧 ローカル開発

### 2. パッケージインストール

```bash
npm install
```

- [ ] エラーなくインストール完了

### 3. 環境変数の設定

- [ ] `.env.local` ファイルを作成（`env.example.txt` を参考に）
- [ ] `LINE_CHANNEL_ACCESS_TOKEN` を設定
- [ ] `LINE_CHANNEL_SECRET` を設定
- [ ] `OPENAI_API_KEY` を設定
- [ ] `MAX_MESSAGES_PER_DAY` を設定（デフォルト: 50）
- [ ] `MAX_CONVERSATION_HISTORY` を設定（デフォルト: 5）

⚠️ **重要**: `.env.local` は絶対にGitにコミットしないでください

### 4. 開発サーバー起動

```bash
npm run dev
```

- [ ] http://localhost:3000 にアクセスできる
- [ ] エラーが出ていない
- [ ] トップページが表示される

---

## 🌐 Vercelデプロイ

### 5. GitHubにプッシュ

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/your-username/line-chatgpt-bot.git
git push -u origin main
```

- [ ] GitHubリポジトリ作成（Privateで開始推奨）
- [ ] プッシュ完了

### 6. Vercelで連携

- [ ] Vercelダッシュボードで "Import Project"
- [ ] GitHubリポジトリを選択
- [ ] **環境変数を全環境に設定**（重要！）:
  - [ ] `LINE_CHANNEL_ACCESS_TOKEN` → ☑ Production, Preview, Development
  - [ ] `LINE_CHANNEL_SECRET` → ☑ Production, Preview, Development
  - [ ] `OPENAI_API_KEY` → ☑ Production, Preview, Development
  - [ ] `MAX_MESSAGES_PER_DAY` (50) → ☑ 全環境
  - [ ] `MAX_CONVERSATION_HISTORY` (5) → ☑ 全環境
- [ ] "Deploy" をクリック
- [ ] デプロイ成功を確認

⚠️ **重要**: 環境変数は必ず全環境（Production, Preview, Development）にチェックを入れてください

### 7. デプロイURLを確認

- [ ] https://your-app-name.vercel.app にアクセス
- [ ] トップページが表示される

---

## 📱 LINE側の設定

### 8. LINE公式アカウント作成

- [ ] LINE Developers Console にアクセス
- [ ] Business IDを作成（個人名でOK）
- [ ] Provider を作成（例: My ChatGPT Bot）
- [ ] "Messaging API" を選択してチャネル作成:
  - アカウント名: 例「AI Assistant」
  - 業種: 「個人・個人（IT・コンピュータ）」
  - 運用目的: 「お問い合わせに対応」など

### 9. Messaging APIを有効化

- [ ] LINE Official Account Manager にアクセス
  - URL: https://manager.line.biz/
- [ ] 作成したアカウントを選択
- [ ] **設定** → **Messaging API**
- [ ] 「Messaging APIを利用する」をクリック
- [ ] Providerを選択して連携

### 10. Channel Access Token取得

- [ ] LINE Developers Console → AI Assistant チャネル
- [ ] "Messaging API" タブを開く
- [ ] "Channel access token" セクションで "Issue" をクリック
- [ ] トークンをコピー
- [ ] Vercelの環境変数に設定

### 11. Channel Secret取得

- [ ] "Basic settings" タブを開く
- [ ] "Channel secret" をコピー
- [ ] Vercelの環境変数に設定

### 12. Webhook URL設定

- [ ] "Messaging API" タブを開く
- [ ] "Webhook settings" セクション
- [ ] "Webhook URL" に以下を入力:
  ```
  https://your-app-name.vercel.app/api/webhook
  ```
- [ ] "更新" をクリック
- [ ] "検証" をクリックして成功を確認（「成功」と表示される）
- [ ] "Use webhook" を **ON** にする

### 13. 応答設定

- [ ] LINE Official Account Manager にアクセス
- [ ] **設定** → **応答設定**
- [ ] **チャット**: ON（必須）
- [ ] **Webhook**: ON（必須）
- [ ] **応答時間**: OFF（24時間対応）
- [ ] 応答メッセージはチャットONで自動的にOFFになる

⚠️ **重要**: チャットとWebhookがONでないと、Webhookリクエストが届きません

---

## 🧪 動作確認

### 14. 友だち追加

- [ ] LINE Developers の "Messaging API" タブでQRコードを取得
- [ ] スマホのLINEアプリでスキャン
- [ ] 友だち追加完了

### 15. テスト送信

**テスト1: 基本的な会話**
- [ ] LINEで「こんにちは」と送信
- [ ] ボットから返信が来る（数秒〜10秒程度）

**テスト2: 会話の記憶**
- [ ] 「私の名前は太郎です」と送信
- [ ] 「私の名前は何ですか？」と送信
- [ ] 「太郎」と正しく答えられる

**テスト3: 画像認識**
- [ ] 何か写真を送信
- [ ] ボットが画像の内容を説明する

**テスト4: コマンド**
- [ ] `/stats` と送信
- [ ] 統計情報が表示される
- [ ] `/help` と送信
- [ ] ヘルプメッセージが表示される

**テスト5: 使用制限**
- [ ] 50回メッセージを送信（環境変数で設定した数）
- [ ] 制限メッセージが表示される

---

## 🎉 完了！

全てにチェックが入ったら、完成です！

友達とシェアして楽しんでください 😊

### 友達との共有方法

- QRコード: LINE Developers Console で取得
- リンク: `https://line.me/R/ti/p/@your-bot-id`
- ID検索: `@your-bot-id`

⚠️ **注意**: 友達が使った分の費用もあなたが支払います

---

## 🐛 トラブルシューティング

### ビルドエラー: "no channel access token"

**原因**: Next.jsのビルド時にLINE SDKが初期化されてエラー

**解決**: 遅延初期化を実装済み（\`lib/line.ts\` 参照）

### Webhook検証エラー: 401 Unauthorized

**原因**:
1. Vercelの環境変数が未設定
2. 環境変数がPreview環境に適用されていない
3. 応答メッセージがONになっている

**解決**:
1. Vercel → Settings → Environment Variables で全環境にチェック
2. LINE Official Account Manager で応答設定を確認
3. チャットとWebhookをONにする

### Webhookにリクエストが来ない（POSTログがない）

**原因**: LINE側の応答設定が正しくない

**解決**:
1. LINE Official Account Manager → 設定 → 応答設定
2. チャット: ON
3. Webhook: ON
4. 応答メッセージ: OFFまたは表示されない（正常）

### "すみません、応答を生成できませんでした。"

**原因**: GPT-5 nanoの推論トークンが多すぎて出力用トークンが残らない

**解決**:
1. \`max_completion_tokens: 16000\` に設定済み
2. 会話履歴を最新1往復に制限済み
3. それでも発生する場合は、さらにトークン数を増やす

### GPT-5 nano パラメータエラー

**エラー例**:
- "max_tokens is not supported" → \`max_completion_tokens\` を使用
- "temperature does not support 0.7" → temperatureパラメータを削除

**解決**: 実装済み（\`lib/openai.ts\` 参照）

### ChatGPTが応答しない

1. OpenAI APIキーが正しいか確認
2. OpenAIの使用量制限を確認
   - https://platform.openai.com/usage
3. Vercelのログでエラーメッセージを確認
4. GPT-5 nanoモデルが利用可能か確認

### 画像認識が動かない

1. GPT-5 nanoが画像認識に対応しているか確認
2. 画像サイズが大きすぎないか確認（5MB以下推奨）
3. Vercelのログでエラーを確認

---

## 📮 サポート

問題が解決しない場合:

1. READMEを確認
2. Qiita記事のコメント欄で質問
3. GitHubのIssueを作成

---

## 📚 参考情報

### GPT-5 nano について

- 推論専用モデル
- 内部で「考える」プロセスがある
- 大量の推論トークンを消費
- \`max_completion_tokens\` を大きく設定する必要がある
- temperatureはデフォルト値(1)のみサポート

### デバッグ方法

Vercel Logs でリアルタイム確認:
```
https://vercel.com/your-project/logs
```

---

Happy Coding! 🚀

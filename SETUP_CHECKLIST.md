# 🚀 セットアップチェックリスト

プロジェクトを動かすための手順をチェックリスト形式でまとめました。

---

## ✅ 事前準備

### 1. アカウント作成

- [ ] LINE Developers アカウント作成
  - URL: https://developers.line.biz/console/
  - 無料で作成可能

- [ ] OpenAI アカウント作成
  - URL: https://platform.openai.com/
  - APIキーを取得（有料だが格安）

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
- [ ] `MAX_MESSAGES_PER_DAY` を設定（オプション）
- [ ] `MAX_CONVERSATION_HISTORY` を設定（オプション）

### 4. 開発サーバー起動

```bash
npm run dev
```

- [ ] http://localhost:3000 にアクセスできる
- [ ] エラーが出ていない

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

- [ ] GitHubリポジトリ作成
- [ ] プッシュ完了

### 6. Vercelで連携

- [ ] Vercelダッシュボードで "Import Project"
- [ ] GitHubリポジトリを選択
- [ ] 環境変数を設定:
  - [ ] `LINE_CHANNEL_ACCESS_TOKEN`
  - [ ] `LINE_CHANNEL_SECRET`
  - [ ] `OPENAI_API_KEY`
  - [ ] `MAX_MESSAGES_PER_DAY` (50)
  - [ ] `MAX_CONVERSATION_HISTORY` (5)
- [ ] "Deploy" をクリック
- [ ] デプロイ成功を確認

### 7. デプロイURLを確認

- [ ] https://your-app-name.vercel.app にアクセス
- [ ] トップページが表示される

---

## 📱 LINE側の設定

### 8. Messaging APIチャネル作成

- [ ] LINE Developers Console にアクセス
- [ ] Provider を作成（既にある場合はスキップ）
- [ ] "Create a Messaging API channel" をクリック
- [ ] 必要情報を入力:
  - Channel name: 任意の名前（例: ChatGPT Bot）
  - Channel description: 説明文
  - Category: その他
  - Subcategory: 個人
- [ ] チャネル作成完了

### 9. Channel Access Token取得

- [ ] 作成したチャネルの "Messaging API" タブを開く
- [ ] "Channel access token" セクションで "Issue" をクリック
- [ ] トークンをコピー
- [ ] Vercelの環境変数に設定（または `.env.local`）

### 10. Channel Secret取得

- [ ] "Basic settings" タブを開く
- [ ] "Channel secret" をコピー
- [ ] Vercelの環境変数に設定（または `.env.local`）

### 11. Webhook URL設定

- [ ] "Messaging API" タブを開く
- [ ] "Webhook settings" セクション
- [ ] "Webhook URL" に以下を入力:
  ```
  https://your-app-name.vercel.app/api/webhook
  ```
- [ ] "Verify" をクリックして成功を確認
- [ ] "Use webhook" を **ON** にする

### 12. その他の設定

- [ ] "Auto-reply messages" を **OFF** にする
- [ ] "Greeting messages" を **OFF** にする（お好みで）
- [ ] "Allow bot to join group chats" をONにする（グループで使いたい場合）

---

## 🧪 動作確認

### 13. 友だち追加

- [ ] LINE Developers の "Messaging API" タブでQRコードを取得
- [ ] スマホのLINEアプリでスキャン
- [ ] 友だち追加完了

### 14. テスト送信

**テスト1: 基本的な会話**
- [ ] LINEで「こんにちは」と送信
- [ ] ボットから返信が来る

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

---

## 🐛 トラブルシューティング

### Webhookが動かない場合

1. Vercelのログを確認:
   - Vercelダッシュボード → プロジェクト → "Logs"
   
2. LINE側のWebhook URLが正しいか確認
   - HTTPSになっているか
   - URLの末尾が `/api/webhook` になっているか

3. 環境変数が正しく設定されているか確認
   - Vercelダッシュボード → プロジェクト → "Settings" → "Environment Variables"

### ChatGPTが応答しない場合

1. OpenAI APIキーが正しいか確認
2. OpenAIの使用量制限を確認
   - https://platform.openai.com/usage
3. Vercelのログでエラーメッセージを確認

### 画像認識が動かない場合

1. GPT-5 nanoが画像認識に対応しているか確認
2. 画像サイズが大きすぎないか確認（5MB以下推奨）

---

## 📮 サポート

問題が解決しない場合:

1. READMEを確認
2. Qiita記事のコメント欄で質問
3. GitHubのIssueを作成

---

Happy Coding! 🚀


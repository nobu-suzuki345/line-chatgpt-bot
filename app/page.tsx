'use client';

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-16">
        {/* ヘッダー */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-800 dark:text-white mb-4">
            🤖 LINE ChatGPT Bot
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-300">
            GPT-5 nano を使った次世代LINEチャットボット
          </p>
        </div>

        {/* 機能紹介 */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon="💬"
            title="自然な会話"
            description="GPT-5 nanoの高度な言語理解で、自然で人間らしい会話が可能"
          />
          <FeatureCard
            icon="🖼️"
            title="画像認識"
            description="写真を送るだけで、AIが画像の内容を詳しく説明します"
          />
          <FeatureCard
            icon="🧠"
            title="会話記憶"
            description="過去の会話を記憶して、文脈を理解した応答を生成"
          />
        </div>

        {/* セットアップガイド */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8 mb-16">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
            🚀 セットアップ
          </h2>
          
          <div className="space-y-6">
            <SetupStep
              number={1}
              title="環境変数を設定"
              code={`# .env.local を作成
LINE_CHANNEL_ACCESS_TOKEN=your_token
LINE_CHANNEL_SECRET=your_secret
OPENAI_API_KEY=your_openai_key`}
            />
            
            <SetupStep
              number={2}
              title="パッケージをインストール"
              code="npm install"
            />
            
            <SetupStep
              number={3}
              title="開発サーバーを起動"
              code="npm run dev"
            />
            
            <SetupStep
              number={4}
              title="Vercelにデプロイ"
              code="vercel deploy"
            />
          </div>
        </div>

        {/* 使い方 */}
        <div className="max-w-4xl mx-auto bg-white dark:bg-gray-800 rounded-lg shadow-xl p-8">
          <h2 className="text-3xl font-bold text-gray-800 dark:text-white mb-6">
            📱 使い方
          </h2>
          
          <div className="space-y-4">
            <UsageItem
              command="メッセージを送信"
              description="普通にメッセージを送るとChatGPTが返答します"
            />
            <UsageItem
              command="画像を送信"
              description="画像を送ると内容を説明してくれます"
            />
            <UsageItem
              command="/stats"
              description="使用統計を表示"
            />
            <UsageItem
              command="/help"
              description="ヘルプメッセージを表示"
            />
          </div>

          <div className="mt-8 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
            <p className="text-sm text-yellow-800 dark:text-yellow-200">
              ⚠️ <strong>制限事項:</strong> 1日あたり50メッセージまで（デフォルト設定）
            </p>
          </div>
        </div>

        {/* フッター */}
        <footer className="text-center mt-16 text-gray-600 dark:text-gray-400">
          <p>
            Built with Next.js 14 + TypeScript + Vercel
          </p>
          <p className="mt-2">
            Powered by GPT-5 nano
          </p>
        </footer>
      </div>
    </main>
  );
}

function FeatureCard({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 text-center hover:shadow-xl transition-shadow">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
        {title}
      </h3>
      <p className="text-gray-600 dark:text-gray-300">
        {description}
      </p>
    </div>
  );
}

function SetupStep({ number, title, code }: { number: number; title: string; code: string }) {
  return (
    <div className="flex gap-4">
      <div className="flex-shrink-0 w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold">
        {number}
      </div>
      <div className="flex-1">
        <h3 className="font-bold text-gray-800 dark:text-white mb-2">{title}</h3>
        <pre className="bg-gray-100 dark:bg-gray-900 p-4 rounded-lg overflow-x-auto">
          <code className="text-sm text-gray-800 dark:text-gray-200">{code}</code>
        </pre>
      </div>
    </div>
  );
}

function UsageItem({ command, description }: { command: string; description: string }) {
  return (
    <div className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
      <span className="text-green-600 dark:text-green-400 text-xl">✓</span>
      <div>
        <code className="font-mono text-sm bg-gray-200 dark:bg-gray-600 px-2 py-1 rounded">
          {command}
        </code>
        <p className="text-gray-600 dark:text-gray-300 mt-1">{description}</p>
      </div>
    </div>
  );
}


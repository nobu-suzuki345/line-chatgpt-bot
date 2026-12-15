// このページは誰でも見られるので、設定方法・環境変数の名前・使っている技術などは載せない。
// 説明が必要なことは README に書く。
export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center px-4 bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-4">
          🤖 LINE Bot
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          このページは LINE BOT のサーバーです。
        </p>
        <p className="mt-1 text-gray-600 dark:text-gray-300">
          BOT は LINE アプリからご利用ください。
        </p>
      </div>
    </main>
  );
}

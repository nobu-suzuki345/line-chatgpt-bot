import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LINE Bot',
  // 検索結果に出さない（BOT のサーバーなので、人に見せるページではない）
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}


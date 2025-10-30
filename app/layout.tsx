import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'LINE ChatGPT Bot',
  description: 'GPT-5 nanoを使ったLINEチャットボット',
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


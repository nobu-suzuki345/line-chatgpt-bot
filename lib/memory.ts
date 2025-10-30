/**
 * メモリ上で会話履歴と使用制限を管理
 * データベース不要のシンプル実装
 */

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

// 設定
const MAX_CONVERSATION_HISTORY = parseInt(process.env.MAX_CONVERSATION_HISTORY || '5');
const MAX_MESSAGES_PER_DAY = parseInt(process.env.MAX_MESSAGES_PER_DAY || '50');

/**
 * ユーザーデータを取得（存在しない場合は初期化）
 */
function getUserData(userId: string): UserData {
  if (!userDataMap.has(userId)) {
    userDataMap.set(userId, {
      messages: [],
      dailyCount: 0,
      lastResetDate: getTodayDate(),
    });
  }
  
  const userData = userDataMap.get(userId)!;
  
  // 日付が変わっていたらカウントをリセット
  const today = getTodayDate();
  if (userData.lastResetDate !== today) {
    userData.dailyCount = 0;
    userData.lastResetDate = today;
  }
  
  return userData;
}

/**
 * 今日の日付を取得（YYYY-MM-DD形式）
 */
function getTodayDate(): string {
  const now = new Date();
  return now.toISOString().split('T')[0];
}

/**
 * 会話履歴を取得
 */
export function getConversationHistory(userId: string): Message[] {
  const userData = getUserData(userId);
  return userData.messages;
}

/**
 * メッセージを追加
 */
export function addMessage(userId: string, role: 'user' | 'assistant', content: string): void {
  const userData = getUserData(userId);
  
  // メッセージを追加
  userData.messages.push({
    role,
    content,
    timestamp: Date.now(),
  });
  
  // 履歴が長すぎる場合は古いものから削除（最新N往復 = 2N件のみ保持）
  const maxMessages = MAX_CONVERSATION_HISTORY * 2;
  if (userData.messages.length > maxMessages) {
    userData.messages.splice(0, userData.messages.length - maxMessages);
  }
}

/**
 * 1日の使用回数をチェック
 */
export function canSendMessage(userId: string): boolean {
  const userData = getUserData(userId);
  return userData.dailyCount < MAX_MESSAGES_PER_DAY;
}

/**
 * 使用回数をインクリメント
 */
export function incrementMessageCount(userId: string): void {
  const userData = getUserData(userId);
  userData.dailyCount++;
}

/**
 * 残りメッセージ数を取得
 */
export function getRemainingMessages(userId: string): number {
  const userData = getUserData(userId);
  return Math.max(0, MAX_MESSAGES_PER_DAY - userData.dailyCount);
}

/**
 * ユーザー統計を取得（デバッグ用）
 */
export function getUserStats() {
  return {
    totalUsers: userDataMap.size,
    users: Array.from(userDataMap.entries()).map(([userId, data]) => ({
      userId: userId.substring(0, 8) + '...',
      messageCount: data.messages.length,
      dailyCount: data.dailyCount,
      lastResetDate: data.lastResetDate,
    })),
  };
}


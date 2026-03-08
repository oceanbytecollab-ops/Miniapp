import { useTelegram } from '../contexts/TelegramContext';
import { User } from 'lucide-react';
import { motion } from 'framer-motion';

export function UserWelcome() {
  const { telegramUser, isLoading, isInTelegram } = useTelegram();

  // Don't show if not in Telegram or loading
  if (isLoading || !telegramUser) {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-4 mt-4 p-3 bg-card rounded-xl border border-border/50 flex items-center gap-3"
      data-testid="user-welcome"
    >
      {/* Avatar */}
      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0f5fd7] to-[#0ea5e9] flex items-center justify-center text-white font-bold text-sm flex-shrink-0 overflow-hidden">
        {telegramUser.photo_url ? (
          <img 
            src={telegramUser.photo_url} 
            alt={telegramUser.first_name}
            className="w-full h-full object-cover"
          />
        ) : (
          telegramUser.first_name?.[0]?.toUpperCase() || <User className="h-5 w-5" />
        )}
      </div>

      {/* User Info */}
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate">
          Benvenuto {telegramUser.first_name} 👋
        </p>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          {telegramUser.username && (
            <span>@{telegramUser.username}</span>
          )}
          <span className="opacity-50">•</span>
          <span>ID: {telegramUser.telegram_id}</span>
        </div>
      </div>

      {/* Telegram Badge */}
      {isInTelegram && (
        <div className="flex-shrink-0 px-2 py-1 bg-[#0088cc]/10 rounded-full">
          <span className="text-[10px] font-medium text-[#0088cc]">Telegram</span>
        </div>
      )}
    </motion.div>
  );
}

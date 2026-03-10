import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { useTelegram } from '../contexts/TelegramContext';
import { Moon, Sun, Send, Menu, Shield, User } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

// Admin Telegram ID
const ADMIN_TELEGRAM_ID = '7983244181';

export function Header() {
  const navigate = useNavigate();
  const { theme, toggleTheme, language, toggleLanguage, setSidebarOpen } = useApp();
  const { telegramUser, isInTelegram } = useTelegram();

  // Check if current user is admin
  const isAdmin = telegramUser?.telegram_id === ADMIN_TELEGRAM_ID;

  const handleTelegramClick = () => {
    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink('https://t.me/acebetrading');
    } else {
      window.open('https://t.me/acebetrading', '_blank');
    }
  };

  return (
    <header 
      className="sticky top-0 z-30 bg-background/80 header-blur border-b border-border/50 px-4 py-2"
      data-testid="header"
    >
      {/* Top row - User info and controls */}
      <div className="flex items-center justify-between">
        {/* Left - User Avatar and Name */}
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#0f5fd7] to-[#0ea5e9] flex items-center justify-center text-white font-bold text-sm overflow-hidden">
            {telegramUser?.photo_url ? (
              <img 
                src={telegramUser.photo_url} 
                alt={telegramUser.first_name}
                className="w-full h-full object-cover"
              />
            ) : telegramUser?.first_name ? (
              telegramUser.first_name[0].toUpperCase()
            ) : (
              <User className="h-5 w-5" />
            )}
          </div>
          
          {/* User Info */}
          <div className="flex flex-col">
            <span className="font-semibold text-sm">
              {telegramUser?.first_name ? `Ciao ${telegramUser.first_name}` : 'Benvenuto'} 👋
            </span>
            {telegramUser?.username && (
              <span className="text-xs text-muted-foreground">@{telegramUser.username}</span>
            )}
          </div>
        </div>

        {/* Right - Controls */}
        <div className="flex items-center gap-1">
          {/* Admin Button (only for admin) */}
          {isAdmin && (
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary"
              onClick={() => navigate('/admin')}
              data-testid="admin-button"
            >
              <Shield className="h-4 w-4" />
            </Button>
          )}

          {/* Language Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={toggleLanguage}
            data-testid="language-toggle"
          >
            <span className="text-sm">{language === 'it' ? '🇮🇹' : '🇬🇧'}</span>
          </Button>

          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={toggleTheme}
            data-testid="theme-toggle"
          >
            {theme === 'dark' ? (
              <Sun className="h-4 w-4" />
            ) : (
              <Moon className="h-4 w-4" />
            )}
          </Button>

          {/* Telegram Button */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-[#0088cc]"
            onClick={handleTelegramClick}
            data-testid="telegram-button"
          >
            <Send className="h-4 w-4" />
          </Button>

          {/* Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => setSidebarOpen(true)}
            data-testid="menu-button"
          >
            <Menu className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}

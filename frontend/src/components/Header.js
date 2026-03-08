import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { useTelegram } from '../contexts/TelegramContext';
import { Moon, Sun, Send, Menu, Shield } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

// Admin Telegram ID
const ADMIN_TELEGRAM_ID = '7983244181';

export function Header() {
  const navigate = useNavigate();
  const { theme, toggleTheme, language, toggleLanguage, setSidebarOpen, t } = useApp();
  const { telegramUser } = useTelegram();

  // Check if current user is admin
  const isAdmin = telegramUser?.telegram_id === ADMIN_TELEGRAM_ID;

  return (
    <header 
      className="sticky top-0 z-30 bg-background/80 header-blur border-b border-border/50 px-4 h-14 flex items-center justify-between"
      data-testid="header"
    >
      {/* Left - Admin Button (only for admin) */}
      <div className="flex items-center gap-2">
        {isAdmin && (
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-primary"
              onClick={() => navigate('/admin')}
              data-testid="admin-button"
            >
              <Shield className="h-5 w-5" />
            </Button>
          </motion.div>
        )}
      </div>

      {/* Right - Controls */}
      <div className="flex items-center gap-1">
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
          onClick={() => window.open('https://t.me/acebetrading', '_blank')}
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
    </header>
  );
}

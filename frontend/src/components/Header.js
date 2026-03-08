import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Moon, Sun, Globe, Send, Menu } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

export function Header() {
  const navigate = useNavigate();
  const { theme, toggleTheme, language, toggleLanguage, setSidebarOpen, t } = useApp();
  const [clickCount, setClickCount] = useState(0);
  const clickTimer = useRef(null);

  const handleLogoClick = () => {
    setClickCount(prev => {
      const newCount = prev + 1;
      
      // Reset after 2 seconds of no clicks
      if (clickTimer.current) {
        clearTimeout(clickTimer.current);
      }
      clickTimer.current = setTimeout(() => {
        setClickCount(0);
      }, 2000);
      
      // Navigate to admin after 5 clicks
      if (newCount >= 5) {
        setClickCount(0);
        navigate('/admin');
      }
      
      return newCount;
    });
  };

  return (
    <header 
      className="sticky top-0 z-30 bg-background/80 header-blur border-b border-border/50 px-4 h-14 flex items-center justify-between"
      data-testid="header"
    >
      {/* Left - Avatar & Name */}
      <div className="flex items-center gap-2">
        <motion.div
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleLogoClick}
          className="w-8 h-8 rounded-full bg-gradient-to-br from-[#0f5fd7] to-[#0ea5e9] flex items-center justify-center text-white font-bold text-sm cursor-pointer select-none"
          data-testid="logo-avatar"
        >
          AT
        </motion.div>
        <span className="font-semibold text-sm">{t('appName')}</span>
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
          onClick={() => window.open('https://t.me/atproteam', '_blank')}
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

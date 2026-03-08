import { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const TelegramContext = createContext(null);

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function TelegramProvider({ children }) {
  const [telegramUser, setTelegramUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [webApp, setWebApp] = useState(null);

  useEffect(() => {
    initTelegram();
  }, []);

  const initTelegram = async () => {
    try {
      // Check if running inside Telegram WebApp
      if (window.Telegram && window.Telegram.WebApp) {
        const tg = window.Telegram.WebApp;
        setWebApp(tg);
        
        // Initialize WebApp
        tg.ready();
        tg.expand();
        
        // Set theme colors
        if (tg.themeParams) {
          document.documentElement.style.setProperty('--tg-theme-bg-color', tg.themeParams.bg_color || '#0a0a0a');
          document.documentElement.style.setProperty('--tg-theme-text-color', tg.themeParams.text_color || '#ffffff');
        }

        // Get user data from Telegram
        const user = tg.initDataUnsafe?.user;
        
        if (user) {
          const userData = {
            telegram_id: String(user.id),
            first_name: user.first_name || '',
            last_name: user.last_name || '',
            username: user.username || '',
            language_code: user.language_code || 'it',
            photo_url: user.photo_url || '',
          };
          
          setTelegramUser(userData);
          
          // Register/update user in backend
          await registerUser(userData);
        }
      } else {
        console.log('Not running inside Telegram WebApp');
        // For testing outside Telegram, use mock data
        if (process.env.NODE_ENV === 'development') {
          const mockUser = {
            telegram_id: 'test_123456',
            first_name: 'Test',
            last_name: 'User',
            username: 'testuser',
            language_code: 'it',
          };
          setTelegramUser(mockUser);
        }
      }
    } catch (error) {
      console.error('Error initializing Telegram:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async (userData) => {
    try {
      await axios.post(`${API}/telegram-users/register`, userData);
    } catch (error) {
      console.error('Error registering user:', error);
    }
  };

  // Telegram WebApp methods
  const showAlert = (message) => {
    if (webApp) {
      webApp.showAlert(message);
    } else {
      alert(message);
    }
  };

  const showConfirm = (message, callback) => {
    if (webApp) {
      webApp.showConfirm(message, callback);
    } else {
      const result = window.confirm(message);
      callback(result);
    }
  };

  const hapticFeedback = (type = 'impact') => {
    if (webApp?.HapticFeedback) {
      if (type === 'impact') {
        webApp.HapticFeedback.impactOccurred('medium');
      } else if (type === 'notification') {
        webApp.HapticFeedback.notificationOccurred('success');
      } else if (type === 'selection') {
        webApp.HapticFeedback.selectionChanged();
      }
    }
  };

  const close = () => {
    if (webApp) {
      webApp.close();
    }
  };

  const value = {
    telegramUser,
    isLoading,
    webApp,
    showAlert,
    showConfirm,
    hapticFeedback,
    close,
    isInTelegram: !!webApp,
  };

  return (
    <TelegramContext.Provider value={value}>
      {children}
    </TelegramContext.Provider>
  );
}

export function useTelegram() {
  const context = useContext(TelegramContext);
  if (!context) {
    throw new Error('useTelegram must be used within a TelegramProvider');
  }
  return context;
}

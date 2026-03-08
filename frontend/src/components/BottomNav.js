import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Home, Trophy, Crown } from 'lucide-react';
import { motion } from 'framer-motion';

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useApp();

  const navItems = [
    { path: '/', icon: Home, label: t('home') },
    { path: '/pronostics', icon: Trophy, label: t('pronostics') },
    { path: '/vip', icon: Crown, label: t('vip') },
  ];

  // Don't show on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-lg border-t border-border h-16 flex items-center justify-around bottom-nav safe-area-bottom"
      data-testid="bottom-nav"
    >
      {navItems.map((item) => {
        const isActive = location.pathname === item.path;
        const Icon = item.icon;

        return (
          <motion.button
            key={item.path}
            onClick={() => navigate(item.path)}
            className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-lg transition-colors ${
              isActive 
                ? 'text-primary' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
            whileTap={{ scale: 0.9 }}
            data-testid={`nav-${item.path === '/' ? 'home' : item.path.slice(1)}`}
          >
            <Icon className={`h-5 w-5 ${isActive ? 'text-primary' : ''}`} />
            <span className="text-xs font-medium">{item.label}</span>
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-1 w-8 h-1 bg-primary rounded-full"
                initial={false}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </motion.button>
        );
      })}
    </nav>
  );
}

import { useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Trophy } from 'lucide-react';
import { motion } from 'framer-motion';

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { t } = useApp();

  // Don't show on admin pages
  if (location.pathname.startsWith('/admin')) {
    return null;
  }

  const isHomeActive = location.pathname === '/';
  const isPronosticsActive = location.pathname === '/pronostics';

  return (
    <nav 
      className="fixed bottom-0 left-0 right-0 z-40 bg-background/80 backdrop-blur-lg border-t border-border h-24 flex items-center justify-around bottom-nav safe-area-bottom"
      data-testid="bottom-nav"
    >
      {/* Home Button - Extra Big Icon */}
      <motion.button
        onClick={() => navigate('/')}
        className="flex flex-col items-center justify-center rounded-lg transition-all"
        whileTap={{ scale: 0.9 }}
        data-testid="nav-home"
      >
        <div 
          className="h-20 w-20 rounded-2xl shadow-lg overflow-hidden"
          style={{ 
            backgroundImage: 'url(https://customer-assets.emergentagent.com/job_3ce426cd-26d7-4e41-b292-a512d0b271cf/artifacts/le9hszaj_IMG_1765.png)',
            backgroundSize: '130%',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat',
            filter: isHomeActive ? 'none' : 'grayscale(40%) opacity(0.6)'
          }}
        />
      </motion.button>

      {/* Pronostics Button */}
      <motion.button
        onClick={() => navigate('/pronostics')}
        className={`flex flex-col items-center justify-center gap-1 px-6 py-2 rounded-lg transition-colors ${
          isPronosticsActive 
            ? 'text-primary' 
            : 'text-muted-foreground hover:text-foreground'
        }`}
        whileTap={{ scale: 0.9 }}
        data-testid="nav-pronostics"
      >
        <Trophy className={`h-8 w-8 ${isPronosticsActive ? 'text-primary' : ''}`} />
        <span className="text-sm font-semibold">{t('pronostics')}</span>
        {isPronosticsActive && (
          <motion.div
            layoutId="activeTab"
            className="absolute bottom-1 w-8 h-1 bg-primary rounded-full"
            initial={false}
            transition={{ type: 'spring', stiffness: 500, damping: 30 }}
          />
        )}
      </motion.button>
    </nav>
  );
}

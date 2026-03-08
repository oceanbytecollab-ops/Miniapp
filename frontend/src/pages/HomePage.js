import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { ChevronRight, Trophy, Gift } from 'lucide-react';
import { motion } from 'framer-motion';

// Bookmaker data
const bookmakers = [
  {
    id: 'netbet',
    name: 'NetBet',
    bonus: '100% bonus fino a 2000€',
    logo: 'https://via.placeholder.com/80x40.png?text=NetBet',
    url: '#',
  },
  {
    id: 'eplay24',
    name: 'E-Play24',
    bonus: '100% fino a 1000€',
    logo: 'https://via.placeholder.com/80x40.png?text=E-Play24',
    url: '#',
  },
  {
    id: 'planetwin365',
    name: 'Planetwin365',
    bonus: '5€ bonus sul primo deposito',
    logo: 'https://via.placeholder.com/80x40.png?text=PW365',
    url: '#',
  },
  {
    id: 'sportaza',
    name: 'Sportaza',
    bonus: '100% fino a 150€',
    logo: 'https://via.placeholder.com/80x40.png?text=Sportaza',
    url: '#',
  },
];

export function HomePage() {
  const navigate = useNavigate();
  const { t, setSidebarOpen } = useApp();

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 py-6 pb-24 space-y-8"
      data-testid="home-page"
    >
      {/* Hero Section */}
      <section className="text-center space-y-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br from-[#0f5fd7] to-[#0ea5e9] flex items-center justify-center shadow-lg shadow-blue-500/30"
        >
          <Trophy className="h-10 w-10 text-white" />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <h1 className="text-2xl font-bold tracking-tight">
            {t('heroTitle')}
          </h1>
          <p className="text-muted-foreground text-sm mt-2 max-w-xs mx-auto">
            {t('heroDescription')}
          </p>
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            size="lg"
            className="bg-gradient-to-r from-[#0f5fd7] to-[#0ea5e9] text-white font-semibold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all animate-pulse-glow"
            onClick={() => setSidebarOpen(true)}
            data-testid="go-to-pronostics-btn"
          >
            {t('goToPronostics')}
            <ChevronRight className="ml-2 h-4 w-4" />
          </Button>
        </motion.div>
      </section>

      {/* Bookmakers Section */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{t('bonusBookmakers')}</h2>
        </div>

        <div className="grid gap-3">
          {bookmakers.map((bookmaker, index) => (
            <motion.div
              key={bookmaker.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="bookmaker-card bg-card rounded-xl p-4 flex items-center justify-between gap-3 border border-border/50 shadow-sm touch-active"
              data-testid={`bookmaker-card-${bookmaker.id}`}
            >
              <div className="flex items-center gap-3">
                {/* Logo placeholder */}
                <div className="w-14 h-10 rounded-lg bg-muted flex items-center justify-center">
                  <span className="text-xs font-bold text-muted-foreground">
                    {bookmaker.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h3 className="font-semibold text-sm">{bookmaker.name}</h3>
                  <p className="text-xs text-muted-foreground">{bookmaker.bonus}</p>
                </div>
              </div>
              
              <Button
                size="sm"
                variant="outline"
                className="flex-shrink-0 text-xs"
                onClick={() => window.open(bookmaker.url, '_blank')}
                data-testid={`bookmaker-discover-${bookmaker.id}`}
              >
                {t('discoverNow')}
              </Button>
            </motion.div>
          ))}
        </div>
      </section>
    </motion.div>
  );
}

import { useEffect, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { TournamentsSidebar } from '../components/TournamentsSidebar';
import { Send, Gift, TrendingUp, Target, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Default 5 tournaments to create
const defaultTournaments = [
  {
    name: 'Australian Open',
    year: 2026,
    image_url: 'https://images.unsplash.com/photo-1617144520113-88ae706a86eb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHwxfHxhdXN0cmFsaWFuJTIwb3BlbiUyMHRlbm5pcyUyMGJsdWUlMjBjb3VydHxlbnwwfHx8fDE3NzI5NzQyNjF8MA&ixlib=rb-4.1.0&q=85',
  },
  {
    name: 'Roland Garros',
    year: 2026,
    image_url: 'https://images.unsplash.com/photo-1637670035854-c33063582f0d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwzfHxjbGF5JTIwdGVubmlzJTIwY291cnR8ZW58MHx8fHwxNzcyOTc0MjczfDA&ixlib=rb-4.1.0&q=85',
  },
  {
    name: 'Wimbledon',
    year: 2026,
    image_url: 'https://images.unsplash.com/photo-1719762888013-6ae1e96d0eb8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHx3aW1ibGVkb24lMjBncmFzcyUyMHRlbm5pcyUyMGNvdXJ0fGVufDB8fHx8MTc3Mjk3NDI2MXww&ixlib=rb-4.1.0&q=85',
  },
  {
    name: 'ATP Monte Carlo',
    year: 2026,
    image_url: 'https://images.unsplash.com/photo-1604259011171-2343696f776b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxjbGF5JTIwdGVubmlzJTIwY291cnR8ZW58MHx8fHwxNzcyOTc0MjczfDA&ixlib=rb-4.1.0&q=85',
  },
  {
    name: 'Indian Wells',
    year: 2026,
    image_url: 'https://images.unsplash.com/photo-1761927055615-f59ae714385b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHwzfHxhdXN0cmFsaWFuJTIwb3BlbiUyMHRlbm5pcyUyMGJsdWUlMjBjb3VydHxlbnwwfHx8fDE3NzI5NzQyNjF8MA&ixlib=rb-4.1.0&q=85',
  },
];

// Bookmaker data
const bookmakers = [
  {
    id: 'netbet',
    name: 'NetBet',
    bonus: '100% bonus fino a 2000€',
    url: '#',
  },
  {
    id: 'eplay24',
    name: 'E-Play24',
    bonus: '100% fino a 1000€',
    url: '#',
  },
  {
    id: 'planetwin365',
    name: 'Planetwin365',
    bonus: '5€ bonus sul primo deposito',
    url: '#',
  },
  {
    id: 'sportaza',
    name: 'Sportaza',
    bonus: '100% fino a 150€',
    url: '#',
  },
];

// Stats data
const stats = [
  { label: 'Win Rate', value: '78%', icon: Target, color: 'text-green-500' },
  { label: 'ROI', value: '+24.5%', icon: TrendingUp, color: 'text-blue-500' },
  { label: 'Pronostici', value: '156', icon: Trophy, color: 'text-amber-500' },
];

export function HomePage() {
  const { t } = useApp();
  const [tournaments, setTournaments] = useState([]);

  useEffect(() => {
    fetchAndEnsureTournaments();
  }, []);

  const fetchAndEnsureTournaments = async () => {
    try {
      const response = await axios.get(`${API}/tournaments`);
      let existingTournaments = response.data;

      // Create default tournaments if none exist
      if (existingTournaments.length === 0) {
        for (const tournament of defaultTournaments) {
          try {
            const createResponse = await axios.post(`${API}/tournaments`, tournament);
            existingTournaments.push(createResponse.data);
          } catch (err) {
            console.error('Error creating tournament:', err);
          }
        }
      }

      setTournaments(existingTournaments);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    }
  };

  const handleTelegramClick = () => {
    window.open('https://t.me/acebetrading', '_blank');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 py-6 pb-24 space-y-8"
      data-testid="home-page"
    >
      {/* Tournaments Sidebar on the right */}
      <TournamentsSidebar tournamentsData={tournaments} />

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
            className="bg-[#0088cc] hover:bg-[#0077b5] text-white font-semibold shadow-lg shadow-blue-500/30 hover:shadow-blue-500/50 transition-all"
            onClick={handleTelegramClick}
            data-testid="telegram-channel-btn"
          >
            <Send className="mr-2 h-4 w-4" />
            {t('followTelegram')}
          </Button>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="space-y-4">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="grid grid-cols-3 gap-3"
        >
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.4 + index * 0.1 }}
              className="bg-card rounded-xl p-4 border border-border/50 text-center"
              data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
            >
              <stat.icon className={`h-5 w-5 mx-auto mb-2 ${stat.color}`} />
              <p className={`text-xl font-bold ${stat.color}`}>{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </motion.div>
          ))}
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
              transition={{ delay: 0.5 + index * 0.1 }}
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

      {/* Disclaimer Section */}
      <section className="space-y-4 pt-6 border-t border-border/50">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-center space-y-4 text-muted-foreground text-xs leading-relaxed"
          data-testid="disclaimer-section"
        >
          <p className="font-bold text-foreground text-sm">
            Il gioco è vietato ai minori di 18 anni.
          </p>
          
          <p>
            Ricorda che le attività di gioco e scommessa possono comportare rischi economici e favorire l'insorgere di comportamenti compulsivi. Prima di partecipare, valuta sempre la tua situazione personale e finanziaria.
          </p>
          
          <p>
            Il gioco può causare dipendenza patologica: mantieni il controllo delle tue decisioni, imposta dei limiti e non considerare mai il gioco come una fonte di reddito o una soluzione ai problemi economici.
          </p>
          
          <p>
            Se senti di perdere il controllo o noti comportamenti a rischio, interrompi immediatamente l'attività e rivolgiti ai servizi di supporto dedicati alla prevenzione e al trattamento della dipendenza da gioco.
          </p>
          
          <p className="font-bold text-foreground">
            Gioca responsabilmente.
          </p>
          
          <p className="italic text-muted-foreground">
            Il divertimento deve sempre essere al primo posto.
          </p>
        </motion.div>
      </section>
    </motion.div>
  );
}

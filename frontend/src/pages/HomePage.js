import { useEffect, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { useTelegram } from '../contexts/TelegramContext';
import { Button } from '../components/ui/button';
import { TournamentsSidebar } from '../components/TournamentsSidebar';
import { Send, Gift, DollarSign } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { ComposedChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine, Cell } from 'recharts';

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
  {
    name: 'Miami Open',
    year: 2026,
    image_url: 'https://customer-assets.emergentagent.com/job_b9f20367-28aa-4111-aeb7-4c1560f93750/artifacts/0bhl65i9_IMG_1849.png',
  },
];

// Bookmaker data
const bookmakers = [
  {
    id: 'eplay24',
    name: 'E-Play24',
    bonus: '100% fino a 1000€',
    url: 'https://eplay24.it/fwlink/account-registration?father=FTacetrading',
    logo: 'https://customer-assets.emergentagent.com/job_3ce426cd-26d7-4e41-b292-a512d0b271cf/artifacts/te1o9hwp_IMG_1526.jpeg',
  },
];

// Generate or retrieve a unique session ID for users not in Telegram
const getOrCreateSessionId = () => {
  const STORAGE_KEY = 'tennis_app_session_id';
  let sessionId = localStorage.getItem(STORAGE_KEY);
  if (!sessionId) {
    // Generate a UUID v4
    sessionId = 'session_' + crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, sessionId);
  }
  return sessionId;
};

export function HomePage() {
  const { t } = useApp();
  const { telegramUser } = useTelegram();
  const [tournaments, setTournaments] = useState([]);
  const [userBalance, setUserBalance] = useState(0);
  const [bettingStats, setBettingStats] = useState({
    total_bets: 0,
    won_bets: 0,
    lost_bets: 0,
    win_rate: 0,
    total_stake: 0,
    total_profit: 0,
    roi: 0,
    chart_data: []
  });

  // Use Telegram user ID if available, otherwise use a unique session ID
  const userId = telegramUser?.telegram_id || getOrCreateSessionId();

  useEffect(() => {
    fetchAndEnsureTournaments();
    fetchBettingStats();
    fetchUserBalance();
  }, []);

  const fetchUserBalance = async () => {
    try {
      const response = await axios.get(`${API}/earnings/${userId}`);
      setUserBalance(response.data.balance || 0);
    } catch (error) {
      console.error('Error fetching user balance:', error);
    }
  };

  const fetchBettingStats = async () => {
    try {
      const response = await axios.get(`${API}/stats/betting`);
      setBettingStats(response.data);
    } catch (error) {
      console.error('Error fetching betting stats:', error);
    }
  };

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
    const tg = window.Telegram?.WebApp;
    if (tg?.openTelegramLink) {
      tg.openTelegramLink('https://t.me/acebetrading');
    } else {
      window.open('https://t.me/acebetrading', '_blank');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-3 pb-24"
      data-testid="home-page"
    >
      {/* Tournaments Sidebar on the right */}
      <TournamentsSidebar tournamentsData={tournaments} />

      {/* Hero Section */}
      <section className="space-y-2 pt-1">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="w-full mx-auto overflow-hidden rounded-lg"
          style={{ height: '85px' }}
          onClick={() => {
            const tg = window.Telegram?.WebApp;
            if (tg?.openLink) {
              tg.openLink('https://www.instagram.com/ace_betrading?igsh=djUzYWF2eWhhZjly&utm_source=qr');
            } else {
              window.open('https://www.instagram.com/ace_betrading?igsh=djUzYWF2eWhhZjly&utm_source=qr', '_blank');
            }
          }}
          data-clickable
        >
          <img 
            src="https://customer-assets.emergentagent.com/job_c7081c75-67ad-442e-a822-285eeab77103/artifacts/k6e5na8d_IMG_1779.png" 
            alt={t('followInstagram') || 'Follow me on Instagram'}
            className="w-full h-full object-cover object-center"
            style={{ 
              display: 'block',
              transform: 'scale(1.15)',
              cursor: 'pointer'
            }}
          />
        </motion.div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full"
        >
          <button
            onClick={handleTelegramClick}
            data-testid="telegram-channel-btn"
            className="w-full py-4 px-6 rounded-xl font-bold text-white text-lg flex items-center justify-center gap-3 transition-all active:scale-95"
            style={{
              background: 'linear-gradient(135deg, #0088cc 0%, #00aaff 50%, #0088cc 100%)',
              boxShadow: '0 4px 15px rgba(0, 136, 204, 0.4), inset 0 1px 0 rgba(255,255,255,0.2)',
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <Send className="h-5 w-5" />
            <span>{t('followTelegramChannel') || 'FOLLOW TELEGRAM CHANNEL'}</span>
          </button>
        </motion.div>

        {/* User Balance Widget */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="rounded-xl p-3 cursor-pointer"
          onClick={() => window.location.href = '/earn'}
          style={{
            background: 'linear-gradient(135deg, rgba(147, 51, 234, 0.2) 0%, rgba(124, 58, 237, 0.1) 100%)',
            border: '1px solid rgba(147, 51, 234, 0.3)'
          }}
          data-clickable
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                <DollarSign className="h-4 w-4 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{t('yourBalance') || 'Your Balance'}</p>
                <p className="text-lg font-bold text-purple-400">${userBalance.toFixed(3)}</p>
              </div>
            </div>
            <span className="text-xs text-purple-400 font-medium">{t('earnMore') || 'Earn'} →</span>
          </div>
        </motion.div>
      </section>

      {/* Stats Section - Candlestick Chart */}
      <section className="space-y-3 mt-3">
        {/* Profit Display */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="bg-card rounded-xl p-4 border border-border/50"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">{t('totalProfit') || 'Total Profit'}</span>
            <span className={`text-2xl font-bold ${bettingStats.total_profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {bettingStats.total_profit >= 0 ? '+' : ''}€{bettingStats.total_profit.toFixed(2)}
            </span>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span>{t('won') || 'Won'}: <span className="text-green-500 font-medium">{bettingStats.won_bets}</span></span>
            <span>{t('lost') || 'Lost'}: <span className="text-red-500 font-medium">{bettingStats.lost_bets}</span></span>
          </div>
        </motion.div>

        {/* Candlestick-style Chart */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-xl p-4 border border-border/50"
        >
          <h3 className="text-sm font-semibold mb-3">{t('profitHistory') || 'Profit History'}</h3>
          <div className="h-48">
            {bettingStats.chart_data.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={bettingStats.chart_data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis 
                    dataKey="match" 
                    tick={false}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                  />
                  <YAxis 
                    tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }}
                    axisLine={{ stroke: 'hsl(var(--border))' }}
                    tickFormatter={(value) => `€${value}`}
                  />
                  <Tooltip 
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-popover border border-border rounded-lg p-2 shadow-lg text-xs">
                            <p className="font-semibold">{data.match}</p>
                            <p className={data.status === 'won' ? 'text-green-500' : 'text-red-500'}>
                              {data.status === 'won' ? '✅ ' + (t('wonMatch') || 'Won') : '❌ ' + (t('lostMatch') || 'Lost')}
                            </p>
                            <p>{t('odds') || 'Odds'}: {data.odds} | {t('stake') || 'Stake'}: €{data.stake}</p>
                            <p className={data.profit >= 0 ? 'text-green-500' : 'text-red-500'}>
                              {t('profit') || 'Profit'}: {data.profit >= 0 ? '+' : ''}€{data.profit}
                            </p>
                            <p className="text-muted-foreground">{t('cumulative') || 'Cumulative'}: €{data.cumulative}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <ReferenceLine y={0} stroke="hsl(var(--border))" strokeDasharray="3 3" />
                  <Bar dataKey="profit" radius={[2, 2, 0, 0]}>
                    {bettingStats.chart_data.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.status === 'won' ? '#22c55e' : '#ef4444'}
                      />
                    ))}
                  </Bar>
                </ComposedChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center border border-dashed border-border/50 rounded-lg">
                <p className="text-muted-foreground text-sm">{t('noDataYet') || 'No data yet'}</p>
              </div>
            )}
          </div>
        </motion.div>
      </section>

      {/* Bookmakers Section */}
      <section className="space-y-3 mt-3">
        <div className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-semibold">{t('bonusBookmakers')}</h2>
        </div>

        <div className="grid gap-2">
          {bookmakers.map((bookmaker, index) => (
            <motion.div
              key={bookmaker.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.5 + index * 0.1 }}
              className="bookmaker-card bg-card rounded-xl p-4 flex items-center justify-between gap-3 border border-border/50 shadow-sm"
              data-testid={`bookmaker-card-${bookmaker.id}`}
            >
              <div className="flex items-center gap-3">
                {/* Logo */}
                <div className="w-14 h-10 rounded-lg bg-white flex items-center justify-center overflow-hidden">
                  {bookmaker.logo ? (
                    <img src={bookmaker.logo} alt={bookmaker.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-xs font-bold text-muted-foreground">
                      {bookmaker.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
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
                onClick={() => {
                  const tg = window.Telegram?.WebApp;
                  if (tg?.openLink) {
                    tg.openLink(bookmaker.url);
                  } else {
                    window.open(bookmaker.url, '_blank');
                  }
                }}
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

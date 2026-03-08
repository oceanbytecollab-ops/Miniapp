import { useEffect, useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { TournamentsSidebar } from '../components/TournamentsSidebar';
import { Send, Gift, TrendingUp, Target, Trophy } from 'lucide-react';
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

export function HomePage() {
  const { t } = useApp();
  const [tournaments, setTournaments] = useState([]);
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

  useEffect(() => {
    fetchAndEnsureTournaments();
    fetchBettingStats();
  }, []);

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
          className="w-full max-w-sm mx-auto"
        >
          <img 
            src="https://customer-assets.emergentagent.com/job_3ce426cd-26d7-4e41-b292-a512d0b271cf/artifacts/5cfn5n3o_CCD15575-8B54-4CDE-B321-2CA059EA95A4.png" 
            alt="Pronostici Tennis"
            className="w-full h-auto"
          />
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

      {/* Stats Section - Candlestick Chart */}
      <section className="space-y-4">
        {/* Stats Cards */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="grid grid-cols-3 gap-3"
        >
          <div className="bg-card rounded-xl p-4 border border-border/50 text-center">
            <Target className="h-5 w-5 mx-auto mb-2 text-green-500" />
            <p className="text-xl font-bold text-green-500">{bettingStats.win_rate}%</p>
            <p className="text-xs text-muted-foreground mt-1">Win Rate</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border/50 text-center">
            <TrendingUp className="h-5 w-5 mx-auto mb-2 text-blue-500" />
            <p className={`text-xl font-bold ${bettingStats.roi >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
              {bettingStats.roi >= 0 ? '+' : ''}{bettingStats.roi}%
            </p>
            <p className="text-xs text-muted-foreground mt-1">ROI</p>
          </div>
          <div className="bg-card rounded-xl p-4 border border-border/50 text-center">
            <Trophy className="h-5 w-5 mx-auto mb-2 text-amber-500" />
            <p className="text-xl font-bold text-amber-500">{bettingStats.total_bets}</p>
            <p className="text-xs text-muted-foreground mt-1">Pronostici</p>
          </div>
        </motion.div>

        {/* Profit Display */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-card rounded-xl p-4 border border-border/50"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-muted-foreground">Profitto Totale</span>
            <span className={`text-2xl font-bold ${bettingStats.total_profit >= 0 ? 'text-green-500' : 'text-red-500'}`}>
              {bettingStats.total_profit >= 0 ? '+' : ''}€{bettingStats.total_profit.toFixed(2)}
            </span>
          </div>
          <div className="flex gap-4 text-xs text-muted-foreground">
            <span>Vinte: <span className="text-green-500 font-medium">{bettingStats.won_bets}</span></span>
            <span>Perse: <span className="text-red-500 font-medium">{bettingStats.lost_bets}</span></span>
            <span>Stake: €{bettingStats.total_stake.toFixed(2)}</span>
          </div>
        </motion.div>

        {/* Candlestick-style Chart */}
        {bettingStats.chart_data.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="bg-card rounded-xl p-4 border border-border/50"
          >
            <h3 className="text-sm font-semibold mb-3">Storico Profitto</h3>
            <div className="h-48">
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
                              {data.status === 'won' ? '✅ Vinta' : '❌ Persa'}
                            </p>
                            <p>Quota: {data.odds} | Stake: €{data.stake}</p>
                            <p className={data.profit >= 0 ? 'text-green-500' : 'text-red-500'}>
                              Profitto: {data.profit >= 0 ? '+' : ''}€{data.profit}
                            </p>
                            <p className="text-muted-foreground">Cumulativo: €{data.cumulative}</p>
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
            </div>
          </motion.div>
        )}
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

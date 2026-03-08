import { useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { X, Trophy, ChevronRight } from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Default 5 Grand Slam tournaments with images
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

export function Sidebar() {
  const navigate = useNavigate();
  const { sidebarOpen, setSidebarOpen, t } = useApp();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (sidebarOpen) {
      fetchAndEnsureTournaments();
    }
  }, [sidebarOpen]);

  const fetchAndEnsureTournaments = async () => {
    setLoading(true);
    try {
      // First fetch existing tournaments
      const response = await axios.get(`${API}/tournaments`);
      let existingTournaments = response.data;

      // Check if we need to create default tournaments
      if (existingTournaments.length === 0) {
        // Create the 5 default tournaments
        const createdTournaments = [];
        for (const tournament of defaultTournaments) {
          try {
            const createResponse = await axios.post(`${API}/tournaments`, tournament);
            createdTournaments.push(createResponse.data);
          } catch (err) {
            console.error('Error creating tournament:', err);
          }
        }
        existingTournaments = createdTournaments;
      }

      setTournaments(existingTournaments);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTournamentClick = (tournament) => {
    setSidebarOpen(false);
    navigate(`/tournament/${tournament.id}`);
  };

  const getImageUrl = (tournament) => {
    // Find matching default tournament image
    const defaultT = defaultTournaments.find(t => t.name === tournament.name);
    return tournament.image_url || defaultT?.image_url || defaultTournaments[0].image_url;
  };

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 sidebar-overlay"
            onClick={() => setSidebarOpen(false)}
            data-testid="sidebar-overlay"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-4/5 max-w-sm bg-background/95 backdrop-blur-xl border-l border-border shadow-2xl"
            data-testid="sidebar"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border">
              <div className="flex items-center gap-2">
                <Trophy className="h-5 w-5 text-primary" />
                <h2 className="font-semibold">{t('tournaments')}</h2>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setSidebarOpen(false)}
                data-testid="sidebar-close"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Tournament List */}
            <div className="p-4 space-y-3 overflow-y-auto max-h-[calc(100vh-64px)]">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="spinner" />
                </div>
              ) : tournaments.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  {t('noData')}
                </p>
              ) : (
                tournaments.map((tournament, index) => (
                  <motion.div
                    key={tournament.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    onClick={() => handleTournamentClick(tournament)}
                    className="tournament-card relative h-24 rounded-xl overflow-hidden cursor-pointer group border border-border/50 touch-active"
                    data-testid={`tournament-card-${tournament.id}`}
                  >
                    {/* Background Image */}
                    <img
                      src={getImageUrl(tournament)}
                      alt={tournament.name}
                      className="absolute inset-0 w-full h-full object-cover tournament-card-image"
                    />
                    
                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
                    
                    {/* Content */}
                    <div className="absolute inset-0 p-3 flex flex-col justify-end">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-semibold text-sm">
                            {tournament.name}
                          </h3>
                          <p className="text-white/70 text-xs">{tournament.year}</p>
                        </div>
                        <ChevronRight className="h-5 w-5 text-white/70 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

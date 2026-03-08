import { useApp } from '../contexts/AppContext';
import { Trophy, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Default tournament images
const defaultImages = {
  'Australian Open': 'https://images.unsplash.com/photo-1617144520113-88ae706a86eb?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHwxfHxhdXN0cmFsaWFuJTIwb3BlbiUyMHRlbm5pcyUyMGJsdWUlMjBjb3VydHxlbnwwfHx8fDE3NzI5NzQyNjF8MA&ixlib=rb-4.1.0&q=85',
  'Roland Garros': 'https://images.unsplash.com/photo-1637670035854-c33063582f0d?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwzfHxjbGF5JTIwdGVubmlzJTIwY291cnR8ZW58MHx8fHwxNzcyOTc0MjczfDA&ixlib=rb-4.1.0&q=85',
  'Wimbledon': 'https://images.unsplash.com/photo-1719762888013-6ae1e96d0eb8?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2Nzh8MHwxfHNlYXJjaHwxfHx3aW1ibGVkb24lMjBncmFzcyUyMHRlbm5pcyUyMGNvdXJ0fGVufDB8fHx8MTc3Mjk3NDI2MXww&ixlib=rb-4.1.0&q=85',
  'ATP Monte Carlo': 'https://images.unsplash.com/photo-1604259011171-2343696f776b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NTYxODl8MHwxfHNlYXJjaHwxfHxjbGF5JTIwdGVubmlzJTIwY291cnR8ZW58MHx8fHwxNzcyOTc0MjczfDA&ixlib=rb-4.1.0&q=85',
  'Indian Wells': 'https://images.unsplash.com/photo-1761927055615-f59ae714385b?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA2ODl8MHwxfHNlYXJjaHwzfHxhdXN0cmFsaWFuJTIwb3BlbiUyMHRlbm5pcyUyMGJsdWUlMjBjb3VydHxlbnwwfHx8fDE3NzI5NzQyNjF8MA&ixlib=rb-4.1.0&q=85',
};

export function PronosticsPage() {
  const { t } = useApp();
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTournaments();
  }, []);

  const fetchTournaments = async () => {
    try {
      const response = await axios.get(`${API}/tournaments`);
      setTournaments(response.data);
    } catch (error) {
      console.error('Error fetching tournaments:', error);
    } finally {
      setLoading(false);
    }
  };

  const getImageUrl = (tournament) => {
    return tournament.image_url || defaultImages[tournament.name] || defaultImages['Australian Open'];
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 py-6 pb-24 space-y-6"
      data-testid="pronostics-page"
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <Trophy className="h-5 w-5 text-primary" />
        <h1 className="text-xl font-bold">{t('selectTournament')}</h1>
      </div>

      {/* Tournament Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="spinner" />
        </div>
      ) : tournaments.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">{t('noData')}</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {tournaments.map((tournament, index) => (
            <motion.div
              key={tournament.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => navigate(`/tournament/${tournament.id}`)}
              className="tournament-card relative h-32 rounded-xl overflow-hidden cursor-pointer group border border-border/50 touch-active"
              data-testid={`pronostics-tournament-${tournament.id}`}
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
              <div className="absolute inset-0 p-4 flex flex-col justify-end">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-white font-bold text-lg">
                      {tournament.name}
                    </h3>
                    <p className="text-white/70 text-sm">{tournament.year}</p>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-white/30 transition-colors">
                    <ChevronRight className="h-5 w-5 text-white" />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

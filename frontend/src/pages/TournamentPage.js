import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { MatchCard } from '../components/MatchCard';
import { ArrowLeft, Trophy } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function TournamentPage() {
  const { tournamentId } = useParams();
  const navigate = useNavigate();
  const { t } = useApp();

  const [tournament, setTournament] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [matches, setMatches] = useState([]);
  const [selectedRound, setSelectedRound] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTournamentData();
  }, [tournamentId]);

  useEffect(() => {
    if (selectedRound) {
      fetchMatches(selectedRound);
    }
  }, [selectedRound]);

  const fetchTournamentData = async () => {
    try {
      setLoading(true);
      const [tournamentRes, roundsRes, allMatchesRes] = await Promise.all([
        axios.get(`${API}/tournaments/${tournamentId}`),
        axios.get(`${API}/rounds?tournament_id=${tournamentId}`),
        axios.get(`${API}/matches?tournament_id=${tournamentId}`),
      ]);
      
      setTournament(tournamentRes.data);
      const roundsData = roundsRes.data;
      setRounds(roundsData);
      
      // Find the most recent round with matches (highest order)
      const allMatches = allMatchesRes.data;
      
      if (allMatches.length > 0 && roundsData.length > 0) {
        // Get unique round IDs that have matches
        const roundsWithMatches = [...new Set(allMatches.map(m => m.round_id))];
        
        // Find the round with highest order among those with matches
        const activeRound = roundsData
          .filter(r => roundsWithMatches.includes(r.id))
          .sort((a, b) => b.order - a.order)[0];
        
        if (activeRound) {
          setSelectedRound(activeRound.id);
        } else {
          // Fallback to first round
          setSelectedRound(roundsData[0].id);
        }
      } else if (roundsData.length > 0) {
        // No matches, select first round
        setSelectedRound(roundsData[0].id);
      }
    } catch (error) {
      console.error('Error fetching tournament data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatches = async (roundId) => {
    try {
      const response = await axios.get(`${API}/matches?round_id=${roundId}`);
      setMatches(response.data);
    } catch (error) {
      console.error('Error fetching matches:', error);
    }
  };

  // Get current round name for display
  const currentRound = rounds.find(r => r.id === selectedRound);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[50vh]">
        <div className="spinner" />
      </div>
    );
  }

  if (!tournament) {
    return (
      <div className="px-4 py-6 text-center">
        <p className="text-muted-foreground">{t('noData')}</p>
        <Button
          variant="outline"
          className="mt-4"
          onClick={() => navigate('/pronostics')}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          {t('pronostics')}
        </Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-24"
      data-testid="tournament-page"
    >
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0f5fd7] to-[#0ea5e9] px-4 py-6 text-white">
        <div className="flex items-center gap-2 mb-4">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-white hover:bg-white/20"
            onClick={() => navigate('/pronostics')}
            data-testid="back-button"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <Trophy className="h-5 w-5" />
        </div>
        
        <h1 className="text-2xl font-bold">{tournament.name}</h1>
        <p className="text-white/80">{tournament.year}</p>
        
        {/* Current Round Badge */}
        {currentRound && (
          <div className="mt-3 inline-flex items-center px-3 py-1 rounded-full bg-white/20 text-sm font-medium">
            {currentRound.name}
          </div>
        )}
      </div>

      {/* Round Selector */}
      <div className="px-4 py-4 border-b border-border">
        <Select value={selectedRound} onValueChange={setSelectedRound}>
          <SelectTrigger 
            className="w-full"
            data-testid="round-selector"
          >
            <SelectValue placeholder={t('selectRound')} />
          </SelectTrigger>
          <SelectContent>
            {rounds.map((round) => (
              <SelectItem 
                key={round.id} 
                value={round.id}
                data-testid={`round-option-${round.id}`}
              >
                {round.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Matches List */}
      <div className="px-4 py-4 space-y-3">
        {matches.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">{t('noPredictions')}</p>
          </div>
        ) : (
          matches.map((match, index) => (
            <MatchCard key={match.id} match={match} index={index} />
          ))
        )}
      </div>
    </motion.div>
  );
}

import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { MatchCard } from '../components/MatchCard';
import { AdUnlock } from '../components/AdUnlock';
import { ArrowLeft, Trophy, Layers, TrendingUp } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Inline MultipleCard component
function MultipleCard({ multiple, index }) {
  const { t, isPredictionUnlocked } = useApp();
  const isUnlocked = isPredictionUnlocked(`multiple-${multiple.id}`);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 text-card-foreground rounded-xl shadow-sm border border-amber-500/30 relative overflow-hidden"
      data-testid={`multiple-card-${multiple.id}`}
    >
      <div className={`${!isUnlocked ? 'blur-sm select-none pointer-events-none' : ''}`}>
        <div className="px-4 py-3 border-b border-amber-500/20 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Layers className="h-4 w-4 text-amber-600" />
            </div>
            <div>
              <h3 className="font-bold text-sm">{multiple.name}</h3>
              <p className="text-xs text-muted-foreground">
                {multiple.bets?.length || 0} {t('selections') || 'selezioni'}
              </p>
            </div>
          </div>
          
          {multiple.total_odds && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30">
              <TrendingUp className="h-3 w-3 text-amber-600" />
              <span className="font-bold text-amber-600 text-sm">
                @{multiple.total_odds}
              </span>
            </div>
          )}
        </div>
        
        <div className="p-4 space-y-2">
          {multiple.bets?.map((bet, betIndex) => (
            <div 
              key={betIndex}
              className="flex items-center justify-between gap-2 py-2 px-3 rounded-lg bg-background/50 border border-border/30"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium truncate">{bet.player1}</span>
                  <span className="text-muted-foreground">vs</span>
                  <span className="font-medium truncate">{bet.player2}</span>
                </div>
                {bet.tournament_name && (
                  <p className="text-[10px] text-muted-foreground mt-0.5 truncate">
                    {bet.tournament_name}
                  </p>
                )}
              </div>
              <div className="flex-shrink-0">
                <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-1 rounded">
                  {bet.prediction}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {!isUnlocked && <AdUnlock matchId={`multiple-${multiple.id}`} />}
    </motion.div>
  );
}

export function TournamentPage() {
  const { tournamentId } = useParams();
  const navigate = useNavigate();
  const { t } = useApp();

  const [tournament, setTournament] = useState(null);
  const [rounds, setRounds] = useState([]);
  const [matches, setMatches] = useState([]);
  const [multiples, setMultiples] = useState([]);
  const [selectedRound, setSelectedRound] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTournamentData();
  }, [tournamentId]);

  useEffect(() => {
    if (selectedRound) {
      fetchMatchesAndMultiples(selectedRound);
    }
  }, [selectedRound]);

  const fetchTournamentData = async () => {
    try {
      setLoading(true);
      const [tournamentRes, roundsRes, allMatchesRes, allMultiplesRes] = await Promise.all([
        axios.get(`${API}/tournaments/${tournamentId}`),
        axios.get(`${API}/rounds?tournament_id=${tournamentId}`),
        axios.get(`${API}/matches?tournament_id=${tournamentId}`),
        axios.get(`${API}/multiples`),
      ]);
      
      setTournament(tournamentRes.data);
      const roundsData = roundsRes.data;
      setRounds(roundsData);
      
      // Find the most recent round with matches or multiples (highest order)
      const allMatches = allMatchesRes.data;
      const allMultiples = allMultiplesRes.data.filter(m => m.tournament_id === tournamentId);
      
      // Get unique round IDs that have content
      const roundsWithMatches = [...new Set(allMatches.map(m => m.round_id))];
      const roundsWithMultiples = [...new Set(allMultiples.map(m => m.round_id))];
      const roundsWithContent = [...new Set([...roundsWithMatches, ...roundsWithMultiples])];
      
      if (roundsWithContent.length > 0 && roundsData.length > 0) {
        // Find the round with highest order among those with content
        const activeRound = roundsData
          .filter(r => roundsWithContent.includes(r.id))
          .sort((a, b) => b.order - a.order)[0];
        
        if (activeRound) {
          setSelectedRound(activeRound.id);
        } else {
          setSelectedRound(roundsData[0].id);
        }
      } else if (roundsData.length > 0) {
        setSelectedRound(roundsData[0].id);
      }
    } catch (error) {
      console.error('Error fetching tournament data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMatchesAndMultiples = async (roundId) => {
    try {
      const [matchesRes, multiplesRes] = await Promise.all([
        axios.get(`${API}/matches?round_id=${roundId}`),
        axios.get(`${API}/multiples?round_id=${roundId}`),
      ]);
      setMatches(matchesRes.data);
      setMultiples(multiplesRes.data);
    } catch (error) {
      console.error('Error fetching matches:', error);
    }
  };

  // Get current round name for display
  const currentRound = rounds.find(r => r.id === selectedRound);
  const hasContent = matches.length > 0 || multiples.length > 0;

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

      {/* Content List */}
      <div className="px-4 py-4 space-y-3">
        {!hasContent ? (
          <div className="text-center py-8">
            <p className="text-muted-foreground">{t('noPredictions')}</p>
          </div>
        ) : (
          <>
            {/* Multiples first */}
            {multiples.map((multiple, index) => (
              <MultipleCard key={multiple.id} multiple={multiple} index={index} />
            ))}
            
            {/* Then single matches */}
            {matches.map((match, index) => (
              <MatchCard key={match.id} match={match} index={index + multiples.length} />
            ))}
          </>
        )}
      </div>
    </motion.div>
  );
}

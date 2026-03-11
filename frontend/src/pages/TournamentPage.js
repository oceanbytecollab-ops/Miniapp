import { useParams, useNavigate } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { MatchCard } from '../components/MatchCard';
import { AdUnlock } from '../components/AdUnlock';
import { ArrowLeft, Trophy, Layers, TrendingUp, X, Sparkles, Target } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import React, { useEffect, useState } from 'react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Premium Multiple Details Modal
function MultipleDetailsModal({ multiple, isOpen, onClose }) {
  const scrollableRef = React.useRef(null);
  
  // Aggressive scroll lock for mobile
  useEffect(() => {
    if (!isOpen) return;
    
    // Save scroll position
    const scrollY = window.scrollY;
    
    // Lock body
    document.body.style.position = 'fixed';
    document.body.style.top = `-${scrollY}px`;
    document.body.style.left = '0';
    document.body.style.right = '0';
    document.body.style.width = '100%';
    document.body.style.overflow = 'hidden';
    
    // Prevent all touch moves except on scrollable area
    const preventScroll = (e) => {
      const scrollable = scrollableRef.current;
      if (scrollable && scrollable.contains(e.target)) {
        // Allow scroll inside the bets list
        return;
      }
      e.preventDefault();
    };
    
    // Add listener with passive: false to allow preventDefault
    document.addEventListener('touchmove', preventScroll, { passive: false });
    document.addEventListener('wheel', preventScroll, { passive: false });
    
    return () => {
      // Remove listeners
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('wheel', preventScroll);
      
      // Restore body
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.left = '';
      document.body.style.right = '';
      document.body.style.width = '';
      document.body.style.overflow = '';
      
      // Restore scroll position
      window.scrollTo(0, scrollY);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="w-full max-w-sm rounded-2xl overflow-hidden"
          style={{
            background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
            boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 40px rgba(79, 172, 254, 0.15)',
            maxHeight: '80vh',
            display: 'flex',
            flexDirection: 'column'
          }}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header with gradient */}
          <div 
            className="relative px-5 py-4"
            style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)'
            }}
          >
            <button
              onClick={onClose}
              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/20 flex items-center justify-center hover:bg-white/30 transition-colors"
            >
              <X className="h-4 w-4 text-white" />
            </button>
            
            <div className="flex items-center gap-3">
              <div 
                className="w-12 h-12 rounded-xl flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                  boxShadow: '0 4px 15px rgba(252, 182, 159, 0.4)'
                }}
              >
                <Sparkles className="h-6 w-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{multiple.name}</h2>
                <p className="text-white/80 text-sm flex items-center gap-1">
                  <Target className="h-3 w-3" />
                  {multiple.bets?.length || 0} selezioni
                </p>
              </div>
            </div>
          </div>

          {/* Bets List */}
          <div 
            ref={scrollableRef}
            className="px-4 py-4 space-y-2 overflow-y-auto flex-1"
            style={{ 
              overscrollBehavior: 'contain',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            {multiple.bets?.map((bet, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="rounded-xl p-3 relative overflow-hidden"
                style={{
                  background: 'linear-gradient(135deg, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0.05) 100%)',
                  border: '1px solid rgba(255,255,255,0.1)'
                }}
              >
                {/* Match number badge */}
                <div 
                  className="absolute -top-1 -left-1 w-6 h-6 rounded-br-lg flex items-center justify-center text-xs font-bold"
                  style={{
                    background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
                  }}
                >
                  {index + 1}
                </div>
                
                <div className="pl-4">
                  {/* Players */}
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-white font-semibold text-sm">{bet.player1}</span>
                    <span className="text-gray-400 text-xs">vs</span>
                    <span className="text-white font-semibold text-sm">{bet.player2}</span>
                  </div>
                  
                  {/* Tournament name if available */}
                  {bet.tournament_name && (
                    <p className="text-gray-400 text-xs mb-2">{bet.tournament_name}</p>
                  )}
                  
                  {/* Prediction and Odds Row */}
                  <div className="flex items-center justify-between">
                    <div 
                      className="px-3 py-1.5 rounded-lg text-xs font-bold"
                      style={{
                        background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                        color: '#fff',
                        boxShadow: '0 2px 10px rgba(56, 239, 125, 0.3)'
                      }}
                    >
                      {bet.prediction}
                    </div>
                    
                    {bet.odds && (
                      <div 
                        className="px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1"
                        style={{
                          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                          color: '#fff',
                          boxShadow: '0 2px 10px rgba(245, 87, 108, 0.3)'
                        }}
                      >
                        <TrendingUp className="h-3 w-3" />
                        @{bet.odds}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Total Odds Footer */}
          <div 
            className="px-5 py-4 border-t border-white/10"
            style={{
              background: 'linear-gradient(135deg, rgba(102, 126, 234, 0.2) 0%, rgba(118, 75, 162, 0.2) 100%)'
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-gray-300 font-medium">Quota Totale</span>
              <div 
                className="px-5 py-2 rounded-xl text-lg font-black flex items-center gap-2"
                style={{
                  background: 'linear-gradient(135deg, #f5af19 0%, #f12711 100%)',
                  color: '#fff',
                  boxShadow: '0 4px 20px rgba(241, 39, 17, 0.4)'
                }}
              >
                <TrendingUp className="h-5 w-5" />
                @{multiple.total_odds}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Inline MultipleCard component
function MultipleCard({ multiple, index }) {
  const { t, isPredictionUnlocked } = useApp();
  const isUnlocked = isPredictionUnlocked(`multiple-${multiple.id}`);
  const [showDetails, setShowDetails] = useState(false);

  const handleCardClick = () => {
    if (isUnlocked) {
      setShowDetails(true);
    }
  };

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: index * 0.05 }}
        className="bg-gradient-to-br from-amber-500/10 to-orange-500/10 text-card-foreground rounded-xl shadow-sm border border-amber-500/30 relative overflow-hidden cursor-pointer"
        onClick={handleCardClick}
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
          
          {/* Preview - show "Tap to view details" when unlocked */}
          <div className="p-4">
            {isUnlocked ? (
              <div className="flex items-center justify-center gap-2 py-2 text-amber-600">
                <Sparkles className="h-4 w-4" />
                <span className="text-sm font-medium">Tocca per vedere i dettagli</span>
              </div>
            ) : (
              <div className="space-y-2">
                {multiple.bets?.slice(0, 2).map((bet, betIndex) => (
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
                    </div>
                  </div>
                ))}
                {multiple.bets?.length > 2 && (
                  <p className="text-xs text-center text-muted-foreground">
                    +{multiple.bets.length - 2} altre partite
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {!isUnlocked && <AdUnlock matchId={`multiple-${multiple.id}`} />}
      </motion.div>

      {/* Premium Details Modal */}
      <MultipleDetailsModal 
        multiple={multiple} 
        isOpen={showDetails} 
        onClose={() => setShowDetails(false)} 
      />
    </>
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

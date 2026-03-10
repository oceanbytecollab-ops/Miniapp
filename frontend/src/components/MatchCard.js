import { useApp } from '../contexts/AppContext';
import { motion } from 'framer-motion';
import { AdUnlock } from './AdUnlock';
import { Check, X, TrendingUp } from 'lucide-react';

export function MatchCard({ match, index }) {
  const { t, isPredictionUnlocked } = useApp();
  const isUnlocked = isPredictionUnlocked(match.id);
  
  // Check if match is completed (won or lost)
  const isCompleted = match.status === 'won' || match.status === 'lost';
  const isWon = match.status === 'won';
  const isLost = match.status === 'lost';
  
  // Show content if unlocked OR if match is completed
  const showContent = isUnlocked || isCompleted;

  // Border color based on status
  const borderColor = isWon 
    ? 'border-green-500/50' 
    : isLost 
      ? 'border-red-500/50' 
      : 'border-border/50';

  // Background gradient for completed matches
  const bgClass = isWon 
    ? 'bg-gradient-to-br from-green-500/10 to-green-500/5' 
    : isLost 
      ? 'bg-gradient-to-br from-red-500/10 to-red-500/5' 
      : 'bg-card';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className={`${bgClass} text-card-foreground rounded-xl shadow-sm border ${borderColor} relative overflow-hidden`}
      data-testid={`match-card-${match.id}`}
    >
      {/* Match Content */}
      <div className={`p-4 ${!showContent ? 'blur-sm select-none pointer-events-none' : ''}`}>
        {/* Status Badge for completed matches */}
        {isCompleted && (
          <div className={`absolute top-2 right-2 flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold ${
            isWon ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
          }`}>
            {isWon ? <Check className="h-3 w-3" /> : <X className="h-3 w-3" />}
            {isWon ? 'VINTA' : 'PERSA'}
          </div>
        )}

        {/* Players Row */}
        <div className="flex items-center justify-center gap-2 mb-3">
          {/* Player 1 */}
          <p className={`font-semibold text-sm truncate max-w-[120px] text-right ${
            isWon ? 'text-green-400' : isLost ? 'text-red-400' : ''
          }`}>{match.player1}</p>
          
          {/* VS */}
          <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded flex-shrink-0">
            {t('vs')}
          </span>
          
          {/* Player 2 */}
          <p className={`font-semibold text-sm truncate max-w-[120px] text-left ${
            isWon ? 'text-green-400' : isLost ? 'text-red-400' : ''
          }`}>{match.player2}</p>
        </div>

        {/* Prediction and Odds Row */}
        <div className="flex items-stretch gap-2">
          {/* Prediction Box */}
          <div className={`flex-1 px-3 py-2 rounded-lg text-center ${
            isWon 
              ? 'bg-green-500/20 border border-green-500/30' 
              : isLost 
                ? 'bg-red-500/20 border border-red-500/30' 
                : 'bg-primary/10 border border-primary/20'
          }`}>
            <p className="text-[10px] uppercase text-muted-foreground font-medium mb-1">
              {t('prediction')}
            </p>
            <p className={`text-sm font-bold ${
              isWon ? 'text-green-400' : isLost ? 'text-red-400' : 'text-primary'
            }`}>
              {match.prediction}
            </p>
          </div>

          {/* Odds Box - Only show if odds exist */}
          {match.odds && (
            <div className={`px-4 py-2 rounded-lg text-center flex flex-col justify-center ${
              isWon 
                ? 'bg-green-500/20 border border-green-500/30' 
                : isLost 
                  ? 'bg-red-500/20 border border-red-500/30' 
                  : 'bg-amber-500/10 border border-amber-500/30'
            }`}>
              <p className="text-[10px] uppercase text-muted-foreground font-medium mb-1">
                Quota
              </p>
              <div className={`flex items-center justify-center gap-1 ${
                isWon ? 'text-green-400' : isLost ? 'text-red-400' : 'text-amber-500'
              }`}>
                <TrendingUp className="h-3 w-3" />
                <span className="text-sm font-bold">@{match.odds}</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Ad Unlock Overlay - show ONLY for pending matches that are not unlocked */}
      {!showContent && <AdUnlock matchId={match.id} />}
    </motion.div>
  );
}

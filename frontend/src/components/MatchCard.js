import { useApp } from '../contexts/AppContext';
import { motion } from 'framer-motion';
import { AdUnlock } from './AdUnlock';

export function MatchCard({ match, index }) {
  const { t, isPredictionUnlocked } = useApp();
  const isUnlocked = isPredictionUnlocked(match.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="bg-card text-card-foreground rounded-xl shadow-sm border border-border/50 relative overflow-hidden"
      data-testid={`match-card-${match.id}`}
    >
      {/* Match Content */}
      <div className={`p-4 ${!isUnlocked ? 'blur-sm select-none pointer-events-none' : ''}`}>
        {/* Players Row */}
        <div className="flex items-center justify-center gap-2 mb-3">
          {/* Player 1 */}
          <p className="font-semibold text-sm truncate max-w-[120px] text-right">{match.player1}</p>
          
          {/* VS */}
          <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded flex-shrink-0">
            {t('vs')}
          </span>
          
          {/* Player 2 */}
          <p className="font-semibold text-sm truncate max-w-[120px] text-left">{match.player2}</p>
        </div>

        {/* Prediction Box - Full Width */}
        <div className="px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 text-center">
          <p className="text-[10px] uppercase text-muted-foreground font-medium mb-1">
            {t('prediction')}
          </p>
          <p className="text-sm font-bold text-primary">
            {match.prediction}
          </p>
        </div>
      </div>

      {/* Ad Unlock Overlay - show for non-unlocked predictions */}
      {!isUnlocked && <AdUnlock matchId={match.id} />}
    </motion.div>
  );
}

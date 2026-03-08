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
        <div className="flex items-center justify-between gap-2">
          {/* Players */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              {/* Player 1 */}
              <div className="flex-1 text-center">
                <p className="font-semibold text-sm truncate">{match.player1}</p>
              </div>
              
              {/* VS */}
              <div className="flex-shrink-0 px-2">
                <span className="text-xs font-bold text-muted-foreground bg-muted px-2 py-1 rounded">
                  {t('vs')}
                </span>
              </div>
              
              {/* Player 2 */}
              <div className="flex-1 text-center">
                <p className="font-semibold text-sm truncate">{match.player2}</p>
              </div>
            </div>
          </div>

          {/* Prediction Box */}
          <div className="flex-shrink-0 ml-2">
            <div className="px-3 py-2 rounded-lg bg-primary/10 border border-primary/20 min-w-[100px] text-center">
              <p className="text-[10px] uppercase text-muted-foreground font-medium mb-1">
                {t('prediction')}
              </p>
              <p className="text-sm font-bold text-primary truncate">
                {match.prediction}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ad Unlock Overlay - show for non-unlocked predictions */}
      {!isUnlocked && <AdUnlock matchId={match.id} />}
    </motion.div>
  );
}

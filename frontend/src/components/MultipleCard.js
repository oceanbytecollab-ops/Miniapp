import { useApp } from '../contexts/AppContext';
import { motion } from 'framer-motion';
import { AdUnlock } from './AdUnlock';
import { Layers, TrendingUp } from 'lucide-react';

export function MultipleCard({ multiple, index }) {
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
      {/* Multiple Content */}
      <div className={`${!isUnlocked ? 'blur-sm select-none pointer-events-none' : ''}`}>
        {/* Header */}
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
          
          {/* Total Odds */}
          {multiple.total_odds && (
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500/20 border border-amber-500/30">
              <TrendingUp className="h-3 w-3 text-amber-600" />
              <span className="font-bold text-amber-600 text-sm">
                @{multiple.total_odds}
              </span>
            </div>
          )}
        </div>
        
        {/* Bets List */}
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

      {/* Ad Unlock Overlay - show for non-unlocked multiples */}
      {!isUnlocked && <AdUnlock matchId={`multiple-${multiple.id}`} />}
    </motion.div>
  );
}

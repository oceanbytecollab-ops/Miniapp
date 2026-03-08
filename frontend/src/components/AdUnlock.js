import { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { Play, Loader2 } from 'lucide-react';
import { Button } from './ui/button';
import { motion } from 'framer-motion';

export function AdUnlock({ matchId, onUnlock }) {
  const { t, isPredictionUnlocked, unlockPrediction } = useApp();
  const [state, setState] = useState('locked'); // locked, watching, unlocked
  const [countdown, setCountdown] = useState(5);

  const isUnlocked = isPredictionUnlocked(matchId);

  useEffect(() => {
    if (isUnlocked) {
      setState('unlocked');
    }
  }, [isUnlocked]);

  useEffect(() => {
    let timer;
    if (state === 'watching' && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (state === 'watching' && countdown === 0) {
      setState('unlocked');
      unlockPrediction(matchId);
      onUnlock?.();
    }
    return () => clearTimeout(timer);
  }, [state, countdown, matchId, unlockPrediction, onUnlock]);

  const handleWatchAd = () => {
    setState('watching');
    setCountdown(5);
  };

  if (isUnlocked || state === 'unlocked') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-br from-[#0f5fd7]/95 to-[#0ea5e9]/95 rounded-xl"
      data-testid={`ad-overlay-${matchId}`}
    >
      {state === 'locked' && (
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="flex flex-col items-center justify-center text-center px-4"
        >
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-3">
            <Play className="h-5 w-5 text-white" />
          </div>
          <Button
            onClick={handleWatchAd}
            className="bg-white text-primary hover:bg-white/90 font-semibold px-6"
            data-testid={`watch-ad-btn-${matchId}`}
          >
            {t('watchAdButton')}
          </Button>
        </motion.div>
      )}

      {state === 'watching' && (
        <motion.div
          initial={{ scale: 0.9 }}
          animate={{ scale: 1 }}
          className="flex flex-col items-center justify-center text-center px-4"
        >
          {/* Simulated Ad Video */}
          <div className="w-40 h-24 bg-black/30 rounded-lg flex items-center justify-center relative overflow-hidden mb-3">
            <div className="absolute inset-0 animate-shimmer" />
            <div className="flex flex-col items-center">
              <Loader2 className="h-6 w-6 text-white animate-spin" />
              <span className="text-white text-xs mt-1">{t('watchingAd')}</span>
            </div>
          </div>
          
          {/* Countdown */}
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-full border-2 border-white flex items-center justify-center">
              <span className="text-white font-bold">{countdown}</span>
            </div>
          </div>
          
          {/* Progress bar */}
          <div className="w-40 h-1 bg-white/30 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 5, ease: 'linear' }}
              className="h-full bg-white rounded-full"
            />
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

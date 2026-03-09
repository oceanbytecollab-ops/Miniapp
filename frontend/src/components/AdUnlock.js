import { useState, useEffect, useCallback } from 'react';
import { useApp } from '../contexts/AppContext';
import { Play, Loader2, AlertCircle, CheckCircle } from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'framer-motion';

// OnClickA API Key
const ONCLICKA_API_KEY = '5UBjm3NeDteT2zFHy48i0rEKrUaNlMDjBZ71MZ9hvlVJLgoMq1P1KgDaoFnM';

export function AdUnlock({ matchId, onUnlock }) {
  const { t, isPredictionUnlocked, unlockPrediction } = useApp();
  const [state, setState] = useState('locked'); // locked, loading, watching, success, error
  const [countdown, setCountdown] = useState(5);
  const [errorMessage, setErrorMessage] = useState('');

  const isUnlocked = isPredictionUnlocked(matchId);

  useEffect(() => {
    if (isUnlocked) {
      setState('success');
    }
  }, [isUnlocked]);

  // Countdown timer for ad watching
  useEffect(() => {
    let timer;
    if (state === 'watching' && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (state === 'watching' && countdown === 0) {
      // Ad completed successfully
      handleAdComplete();
    }
    return () => clearTimeout(timer);
  }, [state, countdown]);

  const handleAdComplete = useCallback(() => {
    setState('success');
    unlockPrediction(matchId);
    onUnlock?.();
    
    // Notify Telegram WebApp if available
    if (window.Telegram?.WebApp) {
      window.Telegram.WebApp.HapticFeedback?.impactOccurred('medium');
    }
  }, [matchId, unlockPrediction, onUnlock]);

  const handleWatchAd = async () => {
    setState('loading');
    setErrorMessage('');

    try {
      // Check if OnClickA is available
      const onclickaAvailable = typeof window !== 'undefined' && window.onclicka;
      
      if (onclickaAvailable && window.onclicka.showAd) {
        // Try to show OnClickA rewarded ad
        window.onclicka.showAd({
          type: 'rewarded',
          onComplete: () => {
            handleAdComplete();
          },
          onSkip: () => {
            setState('locked');
            setErrorMessage('Devi guardare l\'annuncio completo per sbloccare il pronostico');
          },
          onError: (error) => {
            console.log('OnClickA error, using fallback:', error);
            // Fallback to simulated ad
            startFallbackAd();
          }
        });
      } else {
        // OnClickA not loaded or not available - use fallback
        console.log('OnClickA not available, using fallback ad system');
        startFallbackAd();
      }
    } catch (error) {
      console.error('Ad error:', error);
      // Fallback to simulated ad
      startFallbackAd();
    }
  };

  const startFallbackAd = () => {
    // Fallback: Show interstitial-style ad simulation
    setState('watching');
    setCountdown(5);
    
    // Try to trigger OnClickA popunder/interstitial if available
    if (window.onclicka?.triggerAd) {
      try {
        window.onclicka.triggerAd();
      } catch (e) {
        console.log('OnClickA trigger failed:', e);
      }
    }
  };

  const handleSkipAttempt = () => {
    if (countdown > 0) {
      setErrorMessage('Attendi la fine dell\'annuncio');
      // Haptic feedback on Telegram
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
      }
    }
  };

  if (isUnlocked || state === 'success') {
    return null;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-10 flex items-center justify-center bg-gradient-to-br from-[#0f5fd7]/95 to-[#0ea5e9]/95 rounded-xl backdrop-blur-sm"
      data-testid={`ad-overlay-${matchId}`}
      onClick={state === 'watching' ? handleSkipAttempt : undefined}
    >
      <AnimatePresence mode="wait">
        {/* LOCKED STATE - Show watch ad button */}
        {state === 'locked' && (
          <motion.div
            key="locked"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center justify-center text-center px-4"
          >
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mb-3">
              <Play className="h-6 w-6 text-white" />
            </div>
            
            <p className="text-white/80 text-xs mb-3 max-w-[180px]">
              Guarda un breve annuncio per sbloccare il pronostico
            </p>
            
            <Button
              onClick={handleWatchAd}
              className="bg-white text-primary hover:bg-white/90 font-semibold px-6 shadow-lg"
              data-testid={`watch-ad-btn-${matchId}`}
            >
              <Play className="h-4 w-4 mr-2" />
              {t('watchAdButton')}
            </Button>

            {errorMessage && (
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-red-300 text-xs mt-3 flex items-center gap-1"
              >
                <AlertCircle className="h-3 w-3" />
                {errorMessage}
              </motion.p>
            )}
          </motion.div>
        )}

        {/* LOADING STATE */}
        {state === 'loading' && (
          <motion.div
            key="loading"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center justify-center text-center px-4"
          >
            <Loader2 className="h-10 w-10 text-white animate-spin mb-3" />
            <p className="text-white text-sm">Caricamento annuncio...</p>
          </motion.div>
        )}

        {/* WATCHING STATE - Ad in progress */}
        {state === 'watching' && (
          <motion.div
            key="watching"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center justify-center text-center px-4"
          >
            {/* Ad Container */}
            <div className="w-44 h-28 bg-black/40 rounded-lg flex items-center justify-center relative overflow-hidden mb-4 border border-white/20">
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
              <div className="flex flex-col items-center">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center mb-2">
                  <Play className="h-4 w-4 text-white" />
                </div>
                <span className="text-white/80 text-xs">Annuncio in corso</span>
              </div>
            </div>
            
            {/* Countdown Circle */}
            <div className="relative mb-3">
              <svg className="w-16 h-16 transform -rotate-90">
                <circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="rgba(255,255,255,0.2)"
                  strokeWidth="4"
                  fill="none"
                />
                <motion.circle
                  cx="32"
                  cy="32"
                  r="28"
                  stroke="white"
                  strokeWidth="4"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: "176", strokeDashoffset: "0" }}
                  animate={{ strokeDashoffset: "176" }}
                  transition={{ duration: 5, ease: "linear" }}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-white font-bold text-xl">{countdown}</span>
              </div>
            </div>
            
            <p className="text-white/60 text-xs">
              Attendere {countdown} secondi...
            </p>

            {errorMessage && (
              <motion.p 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-yellow-300 text-xs mt-2"
              >
                {errorMessage}
              </motion.p>
            )}
          </motion.div>
        )}

        {/* ERROR STATE */}
        {state === 'error' && (
          <motion.div
            key="error"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center justify-center text-center px-4"
          >
            <AlertCircle className="h-10 w-10 text-red-300 mb-3" />
            <p className="text-white text-sm mb-2">Errore nel caricamento</p>
            <p className="text-white/60 text-xs mb-3">{errorMessage}</p>
            <Button
              onClick={() => {
                setState('locked');
                setErrorMessage('');
              }}
              variant="outline"
              className="border-white/30 text-white hover:bg-white/10"
            >
              Riprova
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

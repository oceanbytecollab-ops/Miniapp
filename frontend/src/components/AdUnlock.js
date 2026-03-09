import { useState, useEffect, useCallback, useRef } from 'react';
import { useApp } from '../contexts/AppContext';
import { Play, Loader2, AlertCircle } from 'lucide-react';
import { Button } from './ui/button';
import { motion, AnimatePresence } from 'framer-motion';

// OnClickA Ad Spot ID
const ONCLICKA_SPOT_ID = '430389';

export function AdUnlock({ matchId, onUnlock }) {
  const { t, isPredictionUnlocked, unlockPrediction } = useApp();
  const [state, setState] = useState('locked'); // locked, loading, watching, success, error
  const [countdown, setCountdown] = useState(5);
  const [errorMessage, setErrorMessage] = useState('');
  const showAdRef = useRef(null);
  const adInitialized = useRef(false);

  const isUnlocked = isPredictionUnlocked(matchId);

  // Initialize OnClickA TMA SDK
  useEffect(() => {
    if (adInitialized.current) return;
    
    const initAd = async () => {
      try {
        if (window.initCdTma) {
          const showFn = await window.initCdTma({ id: ONCLICKA_SPOT_ID });
          showAdRef.current = showFn;
          adInitialized.current = true;
          console.log('OnClickA TMA initialized successfully');
        }
      } catch (error) {
        console.log('OnClickA TMA init error:', error);
      }
    };
    
    // Wait for script to load
    const checkAndInit = () => {
      if (window.initCdTma) {
        initAd();
      } else {
        setTimeout(checkAndInit, 500);
      }
    };
    
    checkAndInit();
  }, []);

  useEffect(() => {
    if (isUnlocked) {
      setState('success');
    }
  }, [isUnlocked]);

  // Fallback countdown timer
  useEffect(() => {
    let timer;
    if (state === 'watching' && countdown > 0) {
      timer = setTimeout(() => {
        setCountdown(prev => prev - 1);
      }, 1000);
    } else if (state === 'watching' && countdown === 0) {
      handleAdComplete();
    }
    return () => clearTimeout(timer);
  }, [state, countdown]);

  const handleAdComplete = useCallback(() => {
    setState('success');
    unlockPrediction(matchId);
    onUnlock?.();
    
    // Haptic feedback on Telegram
    if (window.Telegram?.WebApp?.HapticFeedback) {
      window.Telegram.WebApp.HapticFeedback.impactOccurred('medium');
    }
  }, [matchId, unlockPrediction, onUnlock]);

  const handleWatchAd = async () => {
    setState('loading');
    setErrorMessage('');

    // Check if we're in real Telegram environment
    const isRealTelegram = window.Telegram?.WebApp?.initData && window.Telegram.WebApp.initData.length > 0;
    
    if (isRealTelegram) {
      // Try OnClickA TMA
      try {
        let adShown = false;
        
        // Create a timeout promise
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('timeout')), 3000);
        });

        // Try to show ad with timeout
        const showAd = async () => {
          if (showAdRef.current) {
            await showAdRef.current();
            adShown = true;
            return;
          }
          
          if (window.initCdTma) {
            const show = await window.initCdTma({ id: ONCLICKA_SPOT_ID });
            showAdRef.current = show;
            await show();
            adShown = true;
            return;
          }
          
          throw new Error('OnClickA not available');
        };

        await Promise.race([showAd(), timeoutPromise]);
        
        if (adShown) {
          console.log('OnClickA TMA ad completed!');
          handleAdComplete();
          return;
        }
      } catch (error) {
        console.log('OnClickA error or timeout:', error.message);
        
        // If ad was closed/skipped by user
        if (error?.message?.includes('closed') || error?.message?.includes('skip') || error?.message?.includes('cancel')) {
          setState('locked');
          setErrorMessage('Devi guardare l\'annuncio completo');
          if (window.Telegram?.WebApp?.HapticFeedback) {
            window.Telegram.WebApp.HapticFeedback.notificationOccurred('error');
          }
          return;
        }
        
        // Timeout or other error - use fallback
        console.log('Using fallback ad system');
      }
    }

    // Fallback: simulated ad with countdown
    startFallbackAd();
  };

  const startFallbackAd = () => {
    setState('watching');
    setCountdown(5);
  };

  const handleSkipAttempt = () => {
    if (countdown > 0) {
      setErrorMessage('Attendi la fine dell\'annuncio');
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
        {/* LOCKED STATE */}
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

        {/* WATCHING STATE - Fallback ad */}
        {state === 'watching' && (
          <motion.div
            key="watching"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="flex flex-col items-center justify-center text-center px-4"
          >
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

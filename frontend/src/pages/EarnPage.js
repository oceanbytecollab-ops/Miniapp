import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Play, Lock, DollarSign, CheckCircle, Loader2, Gift, TrendingUp } from 'lucide-react';
import { Button } from '../components/ui/button';
import { useTelegram } from '../contexts/TelegramContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const TASK_REQUIREMENTS = {
  1: 30,
  2: 50,
  3: 30,
  4: 50,
  5: 30
};

export function EarnPage() {
  const { user } = useTelegram();
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [watchingAd, setWatchingAd] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  const userId = user?.id?.toString() || 'anonymous';

  // Fetch user earnings
  const fetchEarnings = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/earnings/${userId}`);
      setEarnings(response.data);
    } catch (error) {
      console.error('Error fetching earnings:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    fetchEarnings();
  }, [fetchEarnings]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  // Watch ad and earn
  const handleWatchAd = async (taskNumber) => {
    if (watchingAd || cooldown > 0) return;
    
    setWatchingAd(true);
    
    try {
      // Try to show Monetag ad
      if (window.show_preroll) {
        await new Promise((resolve, reject) => {
          const timeout = setTimeout(() => {
            resolve(); // Fallback after 30 seconds
          }, 30000);
          
          try {
            window.show_preroll(() => {
              clearTimeout(timeout);
              resolve();
            });
          } catch (e) {
            clearTimeout(timeout);
            // Fallback: simulate ad viewing with countdown
            simulateAd().then(resolve);
          }
        });
      } else {
        // Fallback: simulate ad viewing
        await simulateAd();
      }
      
      // Record ad watched
      const response = await axios.post(`${API}/earnings/watch-ad`, {
        user_id: userId,
        ad_completed: true
      });
      
      if (response.data.success) {
        setEarnings(prev => ({
          ...prev,
          balance: response.data.new_balance,
          total_ads_watched: response.data.total_ads_watched,
          [`task${taskNumber}_progress`]: response.data.task_progress,
          current_task: response.data.current_task
        }));
        
        toast.success(response.data.message);
        setCooldown(5); // 5 second cooldown
      }
    } catch (error) {
      if (error.response?.status === 429) {
        toast.error('Aspetta qualche secondo prima di guardare un altro annuncio');
      } else {
        toast.error('Errore durante la visione dell\'annuncio');
      }
    } finally {
      setWatchingAd(false);
    }
  };

  // Simulate ad for fallback
  const simulateAd = () => {
    return new Promise((resolve) => {
      let countdown = 5;
      const toastId = toast.loading(`Annuncio in corso... ${countdown}s`);
      
      const interval = setInterval(() => {
        countdown--;
        if (countdown <= 0) {
          clearInterval(interval);
          toast.dismiss(toastId);
          resolve();
        } else {
          toast.loading(`Annuncio in corso... ${countdown}s`, { id: toastId });
        }
      }, 1000);
    });
  };

  // Calculate task status
  const getTaskStatus = (taskNumber) => {
    if (!earnings) return 'locked';
    
    const progress = earnings[`task${taskNumber}_progress`] || 0;
    const required = TASK_REQUIREMENTS[taskNumber];
    
    if (progress >= required) return 'completed';
    
    // Check if previous tasks are completed
    for (let i = 1; i < taskNumber; i++) {
      const prevProgress = earnings[`task${i}_progress`] || 0;
      const prevRequired = TASK_REQUIREMENTS[i];
      if (prevProgress < prevRequired) return 'locked';
    }
    
    return 'active';
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 py-4 pb-28 space-y-4"
      data-testid="earn-page"
    >
      {/* Balance Card */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="rounded-2xl p-5 text-center"
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
          boxShadow: '0 10px 40px rgba(102, 126, 234, 0.3)'
        }}
      >
        <p className="text-white/80 text-sm mb-1">Il Tuo Saldo</p>
        <div className="flex items-center justify-center gap-2">
          <DollarSign className="h-8 w-8 text-yellow-300" />
          <span className="text-4xl font-black text-white">
            {earnings?.balance?.toFixed(3) || '0.000'}
          </span>
        </div>
        <p className="text-white/70 text-xs mt-2">
          {earnings?.total_ads_watched || 0} annunci guardati in totale
        </p>
      </motion.div>

      {/* Info Banner */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
        <Gift className="h-5 w-5 text-amber-500 flex-shrink-0" />
        <p className="text-xs text-amber-200">
          Guarda annunci e guadagna <span className="font-bold text-amber-400">$0.003</span> per ogni video completato!
        </p>
      </div>

      {/* Tasks */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          Task Disponibili
        </h2>

        {[1, 2, 3, 4, 5].map((taskNum) => {
          const status = getTaskStatus(taskNum);
          const progress = earnings?.[`task${taskNum}_progress`] || 0;
          const required = TASK_REQUIREMENTS[taskNum];
          const percentage = Math.min((progress / required) * 100, 100);

          return (
            <motion.div
              key={taskNum}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: taskNum * 0.1 }}
              className={`rounded-xl overflow-hidden ${
                status === 'locked' ? 'opacity-60' : ''
              }`}
              style={{
                background: status === 'completed' 
                  ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(16, 185, 129, 0.1) 100%)'
                  : status === 'active'
                    ? 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.1) 100%)'
                    : 'rgba(255, 255, 255, 0.05)',
                border: status === 'completed' 
                  ? '1px solid rgba(34, 197, 94, 0.3)'
                  : status === 'active'
                    ? '1px solid rgba(99, 102, 241, 0.3)'
                    : '1px solid rgba(255, 255, 255, 0.1)'
              }}
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        status === 'completed' 
                          ? 'bg-green-500' 
                          : status === 'active'
                            ? 'bg-indigo-500'
                            : 'bg-gray-600'
                      }`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle className="h-5 w-5 text-white" />
                      ) : status === 'locked' ? (
                        <Lock className="h-5 w-5 text-white" />
                      ) : (
                        <Play className="h-5 w-5 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Task {taskNum}</h3>
                      <p className="text-xs text-muted-foreground">
                        {status === 'completed' 
                          ? '✅ Completata!' 
                          : status === 'locked'
                            ? '🔒 Completa la task precedente'
                            : `Guarda ${required} annunci`
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Ricompensa</p>
                    <p className="font-bold text-amber-400">$0.003/ad</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-muted-foreground">Progresso</span>
                    <span className="font-medium">{progress} / {required} ads</span>
                  </div>
                  <div className="h-2 bg-black/30 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.5, delay: taskNum * 0.1 }}
                      className={`h-full rounded-full ${
                        status === 'completed' 
                          ? 'bg-gradient-to-r from-green-500 to-emerald-400' 
                          : 'bg-gradient-to-r from-indigo-500 to-purple-500'
                      }`}
                    />
                  </div>
                </div>

                {/* Watch Ad Button */}
                {status === 'active' && (
                  <Button
                    onClick={() => handleWatchAd(taskNum)}
                    disabled={watchingAd || cooldown > 0}
                    className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-bold"
                    data-testid={`watch-ad-task-${taskNum}`}
                  >
                    {watchingAd ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Guardando...
                      </>
                    ) : cooldown > 0 ? (
                      <>Attendi {cooldown}s</>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        Guarda Annuncio
                      </>
                    )}
                  </Button>
                )}

                {status === 'completed' && (
                  <div className="text-center py-2 text-green-400 font-medium text-sm">
                    ✓ Task Completata - ${(required * 0.003).toFixed(3)} guadagnati!
                  </div>
                )}

                {status === 'locked' && (
                  <div className="text-center py-2 text-gray-500 font-medium text-sm">
                    🔒 Sblocca completando Task {taskNum - 1}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Total Potential Earnings */}
      <div className="rounded-xl p-4 bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-muted-foreground">Guadagno Totale Potenziale</p>
            <p className="text-lg font-bold text-amber-400">
              ${((30 + 50 + 30 + 50 + 30) * 0.003).toFixed(3)}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs text-muted-foreground">Annunci Totali</p>
            <p className="text-lg font-bold">{30 + 50 + 30 + 50 + 30}</p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default EarnPage;

import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, Lock, DollarSign, CheckCircle, Loader2, Gift, TrendingUp, Clock, Wallet, Send, X, ArrowRightLeft, Users, Copy, Share2, Trophy } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { useTelegram } from '../contexts/TelegramContext';
import { useApp } from '../contexts/AppContext';
import { useTonConnectUI, useTonWallet } from '@tonconnect/ui-react';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const MIN_WITHDRAWAL_USD = 10;

// Convert raw TON address (0:xxx) to user-friendly format (EQ... or UQ...)
const toUserFriendlyAddress = (rawAddress, isBounceable = true) => {
  if (!rawAddress) return '';
  
  // If already in user-friendly format, return as is
  if (rawAddress.startsWith('EQ') || rawAddress.startsWith('UQ')) {
    return rawAddress;
  }
  
  try {
    // Parse raw address format "workchain:hex"
    const parts = rawAddress.split(':');
    if (parts.length !== 2) return rawAddress;
    
    const workchain = parseInt(parts[0]);
    const hexHash = parts[1];
    
    // Convert hex to bytes
    const hashBytes = new Uint8Array(32);
    for (let i = 0; i < 32; i++) {
      hashBytes[i] = parseInt(hexHash.substr(i * 2, 2), 16);
    }
    
    // Build address bytes: tag (1) + workchain (1) + hash (32) = 34 bytes
    const addressBytes = new Uint8Array(34);
    
    // Tag: 0x11 for bounceable, 0x51 for non-bounceable
    addressBytes[0] = isBounceable ? 0x11 : 0x51;
    addressBytes[1] = workchain & 0xff;
    addressBytes.set(hashBytes, 2);
    
    // Calculate CRC16
    const crc = crc16(addressBytes);
    
    // Final bytes: address (34) + crc (2) = 36 bytes
    const finalBytes = new Uint8Array(36);
    finalBytes.set(addressBytes);
    finalBytes[34] = (crc >> 8) & 0xff;
    finalBytes[35] = crc & 0xff;
    
    // Base64 URL-safe encoding
    let base64 = btoa(String.fromCharCode(...finalBytes));
    base64 = base64.replace(/\+/g, '-').replace(/\//g, '_');
    
    return base64;
  } catch (e) {
    console.error('Address conversion error:', e);
    return rawAddress;
  }
};

// CRC16 for TON address
const crc16 = (data) => {
  const poly = 0x1021;
  let crc = 0;
  for (let i = 0; i < data.length; i++) {
    crc ^= data[i] << 8;
    for (let j = 0; j < 8; j++) {
      if (crc & 0x8000) {
        crc = (crc << 1) ^ poly;
      } else {
        crc <<= 1;
      }
      crc &= 0xffff;
    }
  }
  return crc;
};

const TASK_REQUIREMENTS = {
  1: 30,
  2: 50,
  3: 30,
  4: 50,
  5: 30
};

const TASK_CONFIG = {
  1: { provider: 'monetag', available: true },
  2: { provider: 'monetag', available: true },
  3: { provider: 'onclicka', available: true },
  4: { provider: 'coming_soon', available: false },
  5: { provider: 'coming_soon', available: false }
};

// TON rate will be fetched from API

// Generate or retrieve a unique session ID for users not in Telegram
const getOrCreateSessionId = () => {
  const STORAGE_KEY = 'tennis_app_session_id';
  let sessionId = localStorage.getItem(STORAGE_KEY);
  if (!sessionId) {
    // Generate a UUID v4
    sessionId = 'session_' + crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY, sessionId);
  }
  return sessionId;
};

export function EarnPage() {
  const { telegramUser } = useTelegram();
  const { t } = useApp();
  const [tonConnectUI] = useTonConnectUI();
  const wallet = useTonWallet();
  const [earnings, setEarnings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [watchingAd, setWatchingAd] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);
  const [withdrawals, setWithdrawals] = useState([]);
  const [tonRate, setTonRate] = useState(5.50); // Default fallback
  const [nextResetHours, setNextResetHours] = useState(24);
  
  // Referral states
  const [referralCode, setReferralCode] = useState('');
  const [referralStats, setReferralStats] = useState(null);
  const [referralLeaderboard, setReferralLeaderboard] = useState([]);

  // Use Telegram user ID if available, otherwise use a unique session ID
  const userId = telegramUser?.telegram_id || getOrCreateSessionId();
  const telegramUsername = telegramUser?.username || '';
  
  // Generate referral link
  const referralLink = referralCode 
    ? `https://t.me/Acebetradingbot?start=REF_${referralCode}`
    : '';

  // Fetch TON rate from API
  const fetchTonRate = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/ton/rate`);
      if (response.data?.rate) {
        setTonRate(response.data.rate);
      }
    } catch (error) {
      console.error('Error fetching TON rate:', error);
    }
  }, []);

  // Fetch user earnings
  const fetchEarnings = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/earnings/${userId}`);
      setEarnings(response.data);
      // Update next reset timer
      if (response.data.next_reset_hours !== undefined) {
        setNextResetHours(response.data.next_reset_hours);
      }
    } catch (error) {
      console.error('Error fetching earnings:', error);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Fetch user withdrawals
  const fetchWithdrawals = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/withdrawals/user/${userId}`);
      setWithdrawals(response.data);
    } catch (error) {
      console.error('Error fetching withdrawals:', error);
    }
  }, [userId]);

  // Fetch referral stats
  const fetchReferralStats = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/referral/stats/${userId}`);
      setReferralStats(response.data);
      setReferralCode(response.data.referral_code || '');
    } catch (error) {
      console.error('Error fetching referral stats:', error);
    }
  }, [userId]);

  // Fetch referral leaderboard
  const fetchReferralLeaderboard = useCallback(async () => {
    try {
      const response = await axios.get(`${API}/referral/leaderboard`);
      setReferralLeaderboard(response.data || []);
    } catch (error) {
      console.error('Error fetching referral leaderboard:', error);
    }
  }, []);

  // Copy referral link to clipboard
  const copyReferralLink = () => {
    if (referralLink) {
      navigator.clipboard.writeText(referralLink);
      toast.success('Link copiato!');
    }
  };

  // Share referral link (mobile)
  const shareReferralLink = async () => {
    if (navigator.share && referralLink) {
      try {
        await navigator.share({
          title: 'Tennis Predictions App',
          text: 'Unisciti a me su Tennis Predictions! Guarda ads e guadagna insieme!',
          url: referralLink
        });
      } catch (err) {
        // User cancelled or error
        copyReferralLink();
      }
    } else {
      copyReferralLink();
    }
  };

  useEffect(() => {
    fetchTonRate();
    fetchEarnings();
    fetchWithdrawals();
    fetchReferralStats();
    fetchReferralLeaderboard();
    
    // Refresh TON rate every 60 seconds
    const rateInterval = setInterval(fetchTonRate, 60000);
    return () => clearInterval(rateInterval);
  }, [fetchTonRate, fetchEarnings, fetchWithdrawals, fetchReferralStats, fetchReferralLeaderboard]);

  // Cooldown timer
  useEffect(() => {
    if (cooldown > 0) {
      const timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [cooldown]);

  // Connect wallet
  const handleConnectWallet = async () => {
    try {
      await tonConnectUI.openModal();
    } catch (error) {
      toast.error('Errore nella connessione del wallet');
    }
  };

  // Disconnect wallet
  const handleDisconnectWallet = async () => {
    try {
      await tonConnectUI.disconnect();
      toast.success('Wallet disconnesso');
    } catch (error) {
      toast.error('Errore nella disconnessione');
    }
  };

  // Request withdrawal
  const handleWithdraw = async () => {
    if (!wallet) {
      toast.error('Connetti prima il tuo wallet TON');
      return;
    }

    const amount = parseFloat(withdrawAmount);
    if (isNaN(amount) || amount <= 0) {
      toast.error('Inserisci un importo valido');
      return;
    }

    if (amount < MIN_WITHDRAWAL_USD) {
      toast.error(`Il prelievo minimo è $${MIN_WITHDRAWAL_USD}`);
      return;
    }

    if (amount > (earnings?.balance || 0)) {
      toast.error('Saldo insufficiente');
      return;
    }

    // Get user-friendly address for the withdrawal
    const friendlyAddress = toUserFriendlyAddress(wallet.account.address);

    setWithdrawing(true);
    try {
      const response = await axios.post(`${API}/withdrawals/request`, {
        user_id: userId,
        telegram_username: telegramUsername,
        wallet_address: friendlyAddress,
        amount_usd: amount
      });

      if (response.data.success) {
        toast.success(response.data.message);
        setEarnings(prev => ({ ...prev, balance: response.data.new_balance }));
        setShowWithdrawModal(false);
        setWithdrawAmount('');
        fetchWithdrawals();
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Errore nella richiesta');
    } finally {
      setWithdrawing(false);
    }
  };

  // Show Monetag ad
  const showMonetagAd = () => {
    return new Promise((resolve, reject) => {
      console.log('Attempting to show Monetag ad...');
      console.log('Available functions:', {
        show_10705421: typeof window.show_10705421,
        show_preroll: typeof window.show_preroll,
        monetag: typeof window.monetag
      });
      
      // Primary method - zone-specific function
      if (typeof window.show_10705421 === 'function') {
        try {
          console.log('Using show_10705421...');
          window.show_10705421(() => {
            console.log('Monetag ad completed via show_10705421');
            resolve();
          });
          return;
        } catch (e) {
          console.error('show_10705421 error:', e);
        }
      }
      
      // Fallback - show_preroll
      if (typeof window.show_preroll === 'function') {
        try {
          console.log('Using show_preroll...');
          window.show_preroll(() => {
            console.log('Monetag ad completed via show_preroll');
            resolve();
          });
          return;
        } catch (e) {
          console.error('show_preroll error:', e);
        }
      }
      
      // If nothing worked, reject
      console.error('No Monetag function available');
      reject(new Error('Monetag not available'));
    });
  };

  // Show OnClicka TMA Rewarded Video ad
  const showOnClickaAd = () => {
    return new Promise(async (resolve, reject) => {
      console.log('OnClicka: Attempting to show ad...');
      
      // If not initialized yet, try to initialize now
      if (!window.onClickaShowAd && typeof window.initCdTma === 'function') {
        console.log('OnClicka: Initializing on demand...');
        try {
          window.onClickaShowAd = await window.initCdTma({ id: 6113387 });
          console.log('OnClicka: Initialized successfully');
        } catch (initErr) {
          console.log('OnClicka: Init failed', initErr);
          reject(new Error('OnClicka init failed'));
          return;
        }
      }
      
      if (!window.onClickaShowAd) {
        console.log('OnClicka: Not ready');
        reject(new Error('OnClicka not ready'));
        return;
      }
      
      console.log('OnClicka: Starting rewarded video...');
      window.onClickaShowAd()
        .then(() => {
          console.log('OnClicka: Ad completed successfully');
          resolve();
        })
        .catch((error) => {
          console.log('OnClicka: Ad not completed', error);
          reject(error);
        });
    });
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

  // Watch ad and earn
  const handleWatchAd = async (taskNumber) => {
    if (watchingAd || cooldown > 0) return;
    
    const taskConfig = TASK_CONFIG[taskNumber];
    if (!taskConfig.available) {
      toast.info('Questa task sarà disponibile presto!');
      return;
    }
    
    setWatchingAd(true);
    
    try {
      // Handle different ad providers
      if (taskConfig.provider === 'onclicka') {
        // OnClicka TMA Rewarded Video
        try {
          await showOnClickaAd();
          toast.success(t('videoCompleted'));
        } catch (adError) {
          console.log('OnClicka failed:', adError);
          toast.info(t('loadingAlt'));
          await simulateAd();
        }
      } else {
        // Monetag - use timeout (Task 1 and Task 2)
        const adPromise = new Promise(async (resolve, reject) => {
          try {
            await showMonetagAd();
            resolve();
          } catch (e) {
            reject(e);
          }
        });
        
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Ad timeout')), 3000);
        });
        
        try {
          await Promise.race([adPromise, timeoutPromise]);
          toast.success(t('adCompleted'));
        } catch (adError) {
          console.log('Monetag failed or timed out:', adError.message);
          toast.info(t('loadingAlt'));
          await simulateAd();
        }
      }
      
      const response = await axios.post(`${API}/earnings/watch-ad`, {
        user_id: userId,
        ad_completed: true,
        task_number: taskNumber
      });
      
      if (response.data.success) {
        // Use values from server instead of incrementing locally
        setEarnings(prev => ({
          ...prev,
          balance: response.data.new_balance,
          total_ads_watched: response.data.total_ads_watched,
          task1_progress: response.data.task1_progress,
          task2_progress: response.data.task2_progress,
          task3_progress: response.data.task3_progress,
          task4_progress: response.data.task4_progress,
          task5_progress: response.data.task5_progress
        }));
        
        toast.success(response.data.message);
        setCooldown(5);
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

  // Calculate task status
  const getTaskStatus = (taskNumber) => {
    if (!earnings) return 'active';
    
    const taskConfig = TASK_CONFIG[taskNumber];
    if (!taskConfig.available) return 'coming_soon';
    
    const progress = earnings[`task${taskNumber}_progress`] || 0;
    const required = TASK_REQUIREMENTS[taskNumber];
    
    if (progress >= required) return 'completed';
    
    return 'active';
  };

  // Shorten wallet address
  const shortenAddress = (address) => {
    if (!address) return '';
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  // Get user-friendly TON address (EQ... or UQ...)
  const getUserFriendlyAddress = (rawAddress) => {
    if (!rawAddress) return '';
    try {
      // Convert raw address (0:xxx) to user-friendly format (EQ... or UQ...)
      return toUserFriendlyAddress(rawAddress);
    } catch (e) {
      console.log('Address conversion error:', e);
      return rawAddress; // Fallback to raw if conversion fails
    }
  };

  // Get the wallet address in user-friendly format
  const walletAddress = wallet?.account?.address ? getUserFriendlyAddress(wallet.account.address) : '';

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
        <p className="text-white/80 text-sm mb-1">{t('yourBalance')}</p>
        <div className="flex items-center justify-center gap-2">
          <DollarSign className="h-8 w-8 text-yellow-300" />
          <span className="text-4xl font-black text-white">
            {earnings?.balance?.toFixed(3) || '0.000'}
          </span>
        </div>
        <p className="text-white/70 text-xs mt-2">
          ≈ {((earnings?.balance || 0) / tonRate).toFixed(6)} TON
        </p>
        <p className="text-white/60 text-xs">
          {earnings?.total_ads_watched || 0} {t('adsWatched')}
        </p>
      </motion.div>

      {/* Wallet Connection & Withdraw Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="rounded-xl p-4"
        style={{
          background: 'linear-gradient(135deg, rgba(0, 136, 204, 0.15) 0%, rgba(0, 102, 204, 0.1) 100%)',
          border: '1px solid rgba(0, 136, 204, 0.3)'
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Wallet className="h-5 w-5 text-cyan-400" />
            <h3 className="font-bold text-sm">{t('tonWallet')}</h3>
          </div>
          <span className="text-xs text-cyan-300 bg-cyan-500/20 px-2 py-1 rounded-full">
            Min. ${MIN_WITHDRAWAL_USD}
          </span>
        </div>

        {/* Progress to minimum withdrawal */}
        <div className="mb-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="text-muted-foreground">{t('progressToWithdraw') || 'Progresso prelievo'}</span>
            <span className={`font-medium ${(earnings?.balance || 0) >= MIN_WITHDRAWAL_USD ? 'text-green-400' : 'text-cyan-400'}`}>
              ${(earnings?.balance || 0).toFixed(2)} / ${MIN_WITHDRAWAL_USD}
            </span>
          </div>
          <div className="h-2 bg-black/30 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.min(((earnings?.balance || 0) / MIN_WITHDRAWAL_USD) * 100, 100)}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full rounded-full ${
                (earnings?.balance || 0) >= MIN_WITHDRAWAL_USD 
                  ? 'bg-gradient-to-r from-green-500 to-emerald-400' 
                  : 'bg-gradient-to-r from-cyan-500 to-blue-500'
              }`}
            />
          </div>
          {(earnings?.balance || 0) < MIN_WITHDRAWAL_USD && (
            <p className="text-[10px] text-muted-foreground mt-1 text-center">
              {t('needMore') || 'Ti mancano'} ${(MIN_WITHDRAWAL_USD - (earnings?.balance || 0)).toFixed(2)} {t('toWithdraw') || 'per prelevare'}
            </p>
          )}
        </div>

        {wallet ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-black/20 rounded-lg">
              <div>
                <p className="text-xs text-muted-foreground">{t('walletConnected')}</p>
                <p className="font-mono text-sm text-cyan-400">
                  {shortenAddress(walletAddress)}
                </p>
              </div>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={handleDisconnectWallet}
                className="text-red-400 hover:text-red-300"
              >
                {t('disconnect')}
              </Button>
            </div>

            <Button
              onClick={() => setShowWithdrawModal(true)}
              disabled={(earnings?.balance || 0) < MIN_WITHDRAWAL_USD}
              className={`w-full text-white font-bold ${
                (earnings?.balance || 0) >= MIN_WITHDRAWAL_USD
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 opacity-50 cursor-not-allowed'
              }`}
            >
              <Send className="h-4 w-4 mr-2" />
              {(earnings?.balance || 0) >= MIN_WITHDRAWAL_USD 
                ? (t('requestWithdraw') || 'Richiedi Prelievo')
                : (t('reachMinimum') || `Raggiungi $${MIN_WITHDRAWAL_USD} per prelevare`)
              }
            </Button>
          </div>
        ) : (
          <Button
            onClick={handleConnectWallet}
            className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold"
          >
            <Wallet className="h-4 w-4 mr-2" />
            {t('connectWallet')}
          </Button>
        )}
      </motion.div>

      {/* Pending Withdrawals */}
      {withdrawals.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.15 }}
          className="rounded-xl p-4 bg-amber-500/10 border border-amber-500/20"
        >
          <h3 className="font-bold text-sm mb-3 flex items-center gap-2">
            <ArrowRightLeft className="h-4 w-4 text-amber-400" />
            {t('withdrawalHistory')}
          </h3>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {withdrawals.slice(0, 3).map((w) => (
              <div key={w.id} className="flex items-center justify-between text-xs p-2 bg-black/20 rounded-lg">
                <div>
                  <span className="font-mono">{w.amount_ton.toFixed(6)} TON</span>
                  <span className="text-muted-foreground ml-1">(${w.amount_usd.toFixed(3)})</span>
                </div>
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                  w.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                  w.status === 'approved' ? 'bg-blue-500/20 text-blue-400' :
                  w.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                  'bg-amber-500/20 text-amber-400'
                }`}>
                  {w.status === 'pending' ? t('pending') :
                   w.status === 'approved' ? t('approved') :
                   w.status === 'completed' ? t('completed') : t('rejected')}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Info Banner */}
      <div className="flex items-center gap-3 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30">
        <Gift className="h-5 w-5 text-amber-500 flex-shrink-0" />
        <p className="text-xs text-amber-200">
          {t('earnInfo')} <span className="font-bold text-amber-400">$0.003</span> {t('perVideoCompleted')}
        </p>
      </div>

      {/* Reset Timer Banner */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-purple-500/10 border border-purple-500/30">
        <div className="flex items-center gap-2">
          <Clock className="h-4 w-4 text-purple-400" />
          <span className="text-xs text-purple-200">{t('dailyTaskReset')}</span>
        </div>
        <span className="text-xs font-bold text-purple-400">
          {nextResetHours > 0 
            ? `${Math.floor(nextResetHours)}h ${Math.round((nextResetHours % 1) * 60)}m`
            : 'Reset!'
          }
        </span>
      </div>

      {/* Referral Section */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl p-4"
        style={{
          background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.15) 0%, rgba(236, 72, 153, 0.1) 100%)',
          border: '1px solid rgba(139, 92, 246, 0.3)'
        }}
      >
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-purple-400" />
            <h3 className="font-bold text-sm">{t('inviteFriends') || 'Invita Amici'}</h3>
          </div>
          {referralStats && (
            <span className="text-xs bg-purple-500/20 px-2 py-1 rounded-full text-purple-300">
              {referralStats.referral_count || 0} {t('invited') || 'invitati'}
            </span>
          )}
        </div>

        {/* Referral Stats */}
        {referralStats && referralStats.referral_earnings > 0 && (
          <div className="bg-black/20 rounded-lg p-3 mb-3">
            <p className="text-xs text-muted-foreground">{t('earningsFromReferrals') || 'Guadagni da referral'}</p>
            <p className="text-lg font-bold text-green-400">${referralStats.referral_earnings.toFixed(3)}</p>
            <p className="text-[10px] text-muted-foreground">
              {t('commissionPerAd') || '10% su ogni ad dei tuoi amici'}
            </p>
          </div>
        )}

        {/* Referral Link */}
        {referralCode && (
          <div className="space-y-2 mb-3">
            <p className="text-xs text-muted-foreground">{t('yourReferralLink') || 'Il tuo link referral'}</p>
            <div className="flex gap-2">
              <div className="flex-1 bg-black/30 rounded-lg px-3 py-2 text-xs font-mono text-purple-300 truncate">
                {referralLink}
              </div>
              <Button
                size="sm"
                variant="ghost"
                onClick={copyReferralLink}
                className="bg-purple-500/20 hover:bg-purple-500/30"
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={shareReferralLink}
                className="bg-pink-500/20 hover:bg-pink-500/30"
              >
                <Share2 className="h-4 w-4" />
              </Button>
            </div>
            <p className="text-[10px] text-center text-purple-300/70">
              {t('referralBonus') || 'Tu ricevi $0.02 + 10% commissioni, il tuo amico riceve $0.05 di bonus!'}
            </p>
          </div>
        )}

        {/* Show if already referred */}
        {earnings?.referred_by && (
          <div className="pt-2 text-center">
            <span className="text-xs text-green-400 flex items-center justify-center gap-1">
              <CheckCircle className="h-3 w-3" />
              {t('referralApplied') || 'Codice referral già applicato'}
            </span>
          </div>
        )}
      </motion.div>

      {/* Referral Leaderboard */}
      {referralLeaderboard.length > 0 && (
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.25 }}
          className="rounded-xl p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 border border-amber-500/20"
        >
          <div className="flex items-center gap-2 mb-3">
            <Trophy className="h-5 w-5 text-amber-400" />
            <h3 className="font-bold text-sm">{t('topReferrers') || 'Top Referrer'}</h3>
          </div>
          <div className="space-y-2">
            {referralLeaderboard.slice(0, 5).map((user, index) => (
              <div 
                key={user.user_id} 
                className={`flex items-center justify-between p-2 rounded-lg ${
                  user.user_id === userId ? 'bg-amber-500/20 border border-amber-500/30' : 'bg-black/20'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    index === 0 ? 'bg-amber-500 text-black' :
                    index === 1 ? 'bg-gray-400 text-black' :
                    index === 2 ? 'bg-amber-700 text-white' :
                    'bg-gray-600 text-white'
                  }`}>
                    {index + 1}
                  </span>
                  <span className="text-xs font-mono truncate max-w-[100px]">
                    {user.user_id === userId ? (t('you') || 'Tu') : `${user.user_id.slice(0, 8)}...`}
                  </span>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-amber-400">{user.referral_count} {t('invited') || 'invitati'}</p>
                  <p className="text-[10px] text-muted-foreground">${(user.referral_earnings || 0).toFixed(3)}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Tasks */}
      <div className="space-y-3">
        <h2 className="text-lg font-bold flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-primary" />
          {t('availableTasks')}
        </h2>

        {[1, 2, 3, 4, 5].map((taskNum) => {
          const status = getTaskStatus(taskNum);
          const progress = earnings?.[`task${taskNum}_progress`] || 0;
          const required = TASK_REQUIREMENTS[taskNum];
          const percentage = Math.min((progress / required) * 100, 100);
          const taskConfig = TASK_CONFIG[taskNum];

          return (
            <motion.div
              key={taskNum}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: taskNum * 0.1 }}
              className={`rounded-xl overflow-hidden ${
                status === 'coming_soon' ? 'opacity-60' : ''
              }`}
              style={{
                background: status === 'completed' 
                  ? 'linear-gradient(135deg, rgba(34, 197, 94, 0.2) 0%, rgba(16, 185, 129, 0.1) 100%)'
                  : status === 'coming_soon'
                    ? 'rgba(255, 255, 255, 0.05)'
                    : 'linear-gradient(135deg, rgba(99, 102, 241, 0.2) 0%, rgba(139, 92, 246, 0.1) 100%)',
                border: status === 'completed' 
                  ? '1px solid rgba(34, 197, 94, 0.3)'
                  : status === 'coming_soon'
                    ? '1px solid rgba(255, 255, 255, 0.1)'
                    : '1px solid rgba(99, 102, 241, 0.3)'
              }}
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div 
                      className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        status === 'completed' 
                          ? 'bg-green-500' 
                          : status === 'coming_soon'
                            ? 'bg-gray-600'
                            : 'bg-indigo-500'
                      }`}
                    >
                      {status === 'completed' ? (
                        <CheckCircle className="h-5 w-5 text-white" />
                      ) : status === 'coming_soon' ? (
                        <Clock className="h-5 w-5 text-white" />
                      ) : (
                        <Play className="h-5 w-5 text-white" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-bold text-sm">Task {taskNum}</h3>
                      <p className="text-xs text-muted-foreground">
                        {status === 'completed' 
                          ? `✅ ${t('completed')}!` 
                          : status === 'coming_soon'
                            ? `🕐 ${t('comingSoon')}`
                            : `${t('watchAds')} ${required} ${t('ads')}`
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">{t('reward')}</p>
                    <p className="font-bold text-amber-400">$0.003/ad</p>
                  </div>
                </div>

                {status !== 'coming_soon' && (
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-muted-foreground">{t('progress')}</span>
                      <span className="font-medium">{progress} / {required} {t('ads')}</span>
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
                )}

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
                        {t('watching')}
                      </>
                    ) : cooldown > 0 ? (
                      <>{t('wait')} {cooldown}s</>
                    ) : (
                      <>
                        <Play className="h-4 w-4 mr-2" />
                        {t('watchAdBtn')}
                      </>
                    )}
                  </Button>
                )}

                {status === 'completed' && (
                  <div className="text-center py-2 text-green-400 font-medium text-sm">
                    ✓ {t('completed')} - ${(required * 0.003).toFixed(3)} earned!
                  </div>
                )}

                {status === 'coming_soon' && (
                  <div className="text-center py-3 text-gray-400 font-medium text-sm flex items-center justify-center gap-2">
                    <Clock className="h-4 w-4" />
                    {t('comingSoon')}
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Withdraw Modal */}
      <AnimatePresence>
        {showWithdrawModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowWithdrawModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-sm rounded-2xl p-5"
              style={{
                background: 'linear-gradient(145deg, #1a1a2e 0%, #16213e 100%)',
                border: '1px solid rgba(0, 136, 204, 0.3)'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold flex items-center gap-2">
                  <Send className="h-5 w-5 text-cyan-400" />
                  {t('withdrawModal')}
                </h3>
                <button onClick={() => setShowWithdrawModal(false)}>
                  <X className="h-5 w-5 text-gray-400 hover:text-white" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{t('availableBalance')}</p>
                  <p className="text-2xl font-bold text-green-400">${earnings?.balance?.toFixed(3) || '0.000'}</p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">{t('destinationWallet')}</p>
                  <p className="font-mono text-sm text-cyan-400 bg-black/30 p-2 rounded-lg break-all">
                    {walletAddress}
                  </p>
                </div>

                <div>
                  <p className="text-xs text-muted-foreground mb-1">{t('amountToWithdraw')}</p>
                  <p className="text-xs text-amber-400 mb-2">{t('minimum')}: ${MIN_WITHDRAWAL_USD}</p>
                  <Input
                    type="number"
                    step="0.001"
                    min={MIN_WITHDRAWAL_USD}
                    placeholder={`Min. $${MIN_WITHDRAWAL_USD}`}
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    className="bg-black/30 border-cyan-500/30"
                  />
                  {withdrawAmount && !isNaN(parseFloat(withdrawAmount)) && (
                    <p className="text-xs text-cyan-400 mt-1">
                      ≈ {(parseFloat(withdrawAmount) / tonRate).toFixed(6)} TON
                    </p>
                  )}
                </div>

                <div className="text-xs text-amber-400 bg-amber-500/10 p-2 rounded-lg">
                  {t('conversionRate')}: 1 TON = ${tonRate.toFixed(2)} USD
                </div>

                <Button
                  onClick={handleWithdraw}
                  disabled={withdrawing || !withdrawAmount || parseFloat(withdrawAmount) < MIN_WITHDRAWAL_USD}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold"
                >
                  {withdrawing ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      {t('sendingRequest')}
                    </>
                  ) : (
                    <>
                      <Send className="h-4 w-4 mr-2" />
                      {t('sendRequest')}
                    </>
                  )}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default EarnPage;

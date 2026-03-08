import { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Crown, CheckCircle, Sparkles, Zap, Bell } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export function VIPPage() {
  const { t, isVip, setIsVip, telegramId, setTelegramId } = useApp();
  const [inputId, setInputId] = useState(telegramId || '');
  const [loading, setLoading] = useState(false);

  const handleActivateVip = async () => {
    if (!inputId.trim()) {
      toast.error(t('enterTelegramId'));
      return;
    }

    setLoading(true);
    try {
      // Check if user is already VIP
      const checkResponse = await axios.get(`${API}/vip-users/check/${inputId}`);
      
      if (checkResponse.data.is_vip) {
        setTelegramId(inputId);
        setIsVip(true);
        toast.success(t('vipActivated'));
      } else {
        // Simulate VIP activation (in production, this would go through payment)
        await axios.post(`${API}/vip-users`, {
          telegram_id: inputId,
          username: `user_${inputId}`,
        });
        setTelegramId(inputId);
        setIsVip(true);
        toast.success(t('vipActivated'));
      }
    } catch (error) {
      // If user already exists or other error
      if (error.response?.status === 400) {
        setTelegramId(inputId);
        setIsVip(true);
        toast.success(t('vipActivated'));
      } else {
        console.error('Error activating VIP:', error);
        toast.error(t('error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const benefits = [
    { icon: Zap, text: t('vipBenefit1') },
    { icon: Sparkles, text: t('vipBenefit2') },
    { icon: Bell, text: t('vipBenefit3') },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="px-4 py-6 pb-24"
      data-testid="vip-page"
    >
      {/* VIP Card */}
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 p-6 text-white shadow-xl shadow-amber-500/30"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white rounded-full blur-3xl" />
          <div className="absolute bottom-0 left-0 w-40 h-40 bg-white rounded-full blur-3xl" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center">
              <Crown className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">{t('vipTitle')}</h1>
              <p className="text-white/80 text-sm">{t('vipDescription')}</p>
            </div>
          </div>

          {/* Benefits */}
          <div className="space-y-3 mt-6">
            {benefits.map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 + index * 0.1 }}
                className="flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
                  <benefit.icon className="h-4 w-4" />
                </div>
                <span className="text-sm">{benefit.text}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Status / Activation */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.4 }}
        className="mt-6"
      >
        {isVip ? (
          <div className="bg-card rounded-xl p-6 border border-border text-center" data-testid="vip-active-status">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-500/10 flex items-center justify-center mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
            <h2 className="text-xl font-bold text-green-500">{t('alreadyVip')}</h2>
            <p className="text-muted-foreground text-sm mt-2">
              Telegram ID: {telegramId}
            </p>
          </div>
        ) : (
          <div className="bg-card rounded-xl p-6 border border-border space-y-4" data-testid="vip-activation-form">
            <h2 className="font-semibold text-center">{t('unlockVip')}</h2>
            
            <div className="space-y-3">
              <Input
                type="text"
                placeholder={t('enterTelegramId')}
                value={inputId}
                onChange={(e) => setInputId(e.target.value)}
                className="text-center"
                data-testid="telegram-id-input"
              />
              
              <Button
                className="w-full animate-vip-gradient text-white font-bold shadow-lg shadow-amber-500/30"
                onClick={handleActivateVip}
                disabled={loading}
                data-testid="activate-vip-btn"
              >
                {loading ? (
                  <div className="spinner !w-5 !h-5 !border-white" />
                ) : (
                  <>
                    <Crown className="mr-2 h-4 w-4" />
                    {t('unlockVip')}
                  </>
                )}
              </Button>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

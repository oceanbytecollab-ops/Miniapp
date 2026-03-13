import { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext(null);

// Translations
const translations = {
  it: {
    // Header
    appName: 'ATP PRO TEAM',
    
    // Home
    heroTitle: 'Pronostici Tennis Premium',
    heroDescription: 'Seleziona un torneo per vedere i pronostici aggiornati.',
    goToPronostics: 'Vai ai Pronostici',
    followTelegram: 'Segui Canale Telegram',
    bonusBookmakers: 'Bonus Bookmakers',
    discoverNow: 'Scopri ora',
    followInstagram: 'Seguimi su Instagram',
    followTelegramChannel: 'SEGUI IL CANALE TELEGRAM',
    yourBalance: 'Il Tuo Saldo',
    earnMore: 'Guadagna',
    totalProfit: 'Profitto Totale',
    won: 'Vinte',
    lost: 'Perse',
    profitHistory: 'Storico Profitto',
    wonMatch: 'Vinta',
    lostMatch: 'Persa',
    odds: 'Quota',
    stake: 'Puntata',
    profit: 'Profitto',
    cumulative: 'Cumulativo',
    noDataYet: 'Nessun dato ancora',
    
    // Tournaments
    tournaments: 'Tornei',
    selectTournament: 'Seleziona Torneo',
    
    // Rounds
    selectRound: 'Seleziona Turno',
    round1: '1° Turno',
    round2: '2° Turno',
    round3: '3° Turno',
    roundOf16: 'Ottavi',
    quarterFinals: 'Quarti',
    semiFinals: 'Semifinali',
    final: 'Finale',
    
    // Matches
    matches: 'Partite',
    vs: 'VS',
    prediction: 'Pronostico',
    noPredictions: 'Nessun pronostico disponibile per questo turno.',
    
    // Ads
    watchAd: 'Guarda una breve pubblicità per sbloccare il pronostico.',
    watchAdButton: 'Guarda Ads e Sblocca',
    watchingAd: 'Pubblicità in corso...',
    adCompleted: 'Pronostico sbloccato!',
    
    // VIP
    vip: 'VIP',
    vipAccess: 'Accesso VIP',
    vipTitle: 'Diventa VIP',
    vipDescription: 'Sblocca tutti i pronostici senza pubblicità',
    vipBenefit1: 'Accesso immediato a tutti i pronostici',
    vipBenefit2: 'Nessuna pubblicità',
    vipBenefit3: 'Notifiche prioritarie',
    unlockVip: 'Sblocca VIP',
    alreadyVip: 'Sei già VIP!',
    vipActivated: 'VIP Attivato',
    enterTelegramId: 'Inserisci il tuo Telegram ID',
    activate: 'Attiva',
    
    // Admin
    admin: 'Admin',
    adminPanel: 'Pannello Admin',
    adminLogin: 'Login Admin',
    password: 'Password',
    login: 'Accedi',
    logout: 'Esci',
    invalidPassword: 'Password non valida',
    
    // Admin - Tournaments
    addTournament: 'Aggiungi Torneo',
    tournamentName: 'Nome Torneo',
    imageUrl: 'URL Immagine',
    year: 'Anno',
    save: 'Salva',
    delete: 'Elimina',
    
    // Admin - Rounds
    addRound: 'Aggiungi Turno',
    roundName: 'Nome Turno',
    order: 'Ordine',
    
    // Admin - Matches
    addMatch: 'Aggiungi Partita',
    player1: 'Giocatore 1',
    player2: 'Giocatore 2',
    
    // Admin - VIP Users
    vipUsers: 'Utenti VIP',
    addVipUser: 'Aggiungi Utente VIP',
    telegramId: 'Telegram ID',
    username: 'Username',
    
    // Admin - Settings
    settings: 'Impostazioni',
    telegramBotToken: 'Token Bot Telegram',
    telegramChannelId: 'ID Canale Telegram',
    sendTestNotification: 'Invia Notifica Test',
    notificationSent: 'Notifica inviata!',
    
    // Navigation
    home: 'Home',
    pronostics: 'Pronostici',
    earn: 'Guadagna',
    
    // Earn Page
    yourBalance: 'Il Tuo Saldo',
    adsWatched: 'annunci guardati in totale',
    tonWallet: 'TON Wallet',
    connectWallet: 'Connetti Wallet TON',
    walletConnected: 'Wallet Connesso',
    disconnect: 'Disconnetti',
    requestWithdraw: 'Richiedi Prelievo',
    earnInfo: 'Guarda annunci e guadagna',
    perVideoCompleted: 'per ogni video completato!',
    dailyTaskReset: 'Reset Task Giornaliero',
    availableTasks: 'Task Disponibili',
    watchAds: 'Guarda',
    ads: 'annunci',
    reward: 'Ricompensa',
    progress: 'Progresso',
    watchAdBtn: 'Guarda Annuncio',
    watching: 'Guardando...',
    wait: 'Attendi',
    comingSoon: 'Coming Soon',
    taskLocked: 'Questa task sarà disponibile presto',
    completed: 'Completata',
    withdrawModal: 'Richiesta Prelievo',
    availableBalance: 'Saldo Disponibile',
    destinationWallet: 'Wallet destinazione',
    amountToWithdraw: 'Importo da prelevare (USD)',
    minimum: 'Minimo',
    conversionRate: 'Tasso di conversione',
    sendingRequest: 'Invio richiesta...',
    sendRequest: 'Invia Richiesta',
    withdrawalHistory: 'Storico Prelievi',
    noWithdrawals: 'Nessun prelievo effettuato',
    pending: 'In attesa',
    approved: 'Approvato',
    rejected: 'Rifiutato',
    adCompleted: 'Annuncio completato!',
    videoCompleted: 'Video completato!',
    loadingAlt: 'Caricamento annuncio alternativo...',
    taskNotAvailable: 'Questa task sarà disponibile presto!',
    waitBeforeNext: 'Aspetta qualche secondo prima di guardare un altro annuncio',
    errorWatching: 'Errore durante la visione dell\'annuncio',
    connectWalletFirst: 'Connetti prima il tuo wallet TON',
    enterValidAmount: 'Inserisci un importo valido',
    minWithdrawal: 'Il prelievo minimo è',
    insufficientBalance: 'Saldo insufficiente',
    
    // Referral
    inviteFriends: 'Invita Amici',
    invited: 'invitati',
    earningsFromReferrals: 'Guadagni da referral',
    commissionPerAd: 'Guadagni il 10% ogni volta che guardano ads',
    yourReferralLink: 'Il tuo link referral',
    referralBonus: 'Invita: tu +$0.02 subito + 10% su ogni loro guadagno. Amico: +$0.05 bonus!',
    haveReferralCode: 'Hai un codice referral?',
    enterCode: 'Inserisci codice',
    apply: 'Applica',
    referralApplied: 'Codice referral già applicato',
    topReferrers: 'Top Referrer',
    you: 'Tu',
    progressToWithdraw: 'Progresso prelievo',
    needMore: 'Ti mancano',
    toWithdraw: 'per prelevare',
    reachMinimum: 'Raggiungi $10 per prelevare',
    
    // General
    loading: 'Caricamento...',
    error: 'Errore',
    success: 'Successo',
    noData: 'Nessun dato disponibile',
  },
  en: {
    // Header
    appName: 'ATP PRO TEAM',
    
    // Home
    heroTitle: 'Premium Tennis Predictions',
    heroDescription: 'Select a tournament to see the latest predictions.',
    goToPronostics: 'View Predictions',
    followTelegram: 'Follow Telegram Channel',
    bonusBookmakers: 'Bookmaker Bonuses',
    discoverNow: 'Discover now',
    followInstagram: 'Follow me on Instagram',
    followTelegramChannel: 'FOLLOW TELEGRAM CHANNEL',
    yourBalance: 'Your Balance',
    earnMore: 'Earn',
    totalProfit: 'Total Profit',
    won: 'Won',
    lost: 'Lost',
    profitHistory: 'Profit History',
    wonMatch: 'Won',
    lostMatch: 'Lost',
    odds: 'Odds',
    stake: 'Stake',
    profit: 'Profit',
    cumulative: 'Cumulative',
    noDataYet: 'No data yet',
    
    // Tournaments
    tournaments: 'Tournaments',
    selectTournament: 'Select Tournament',
    
    // Rounds
    selectRound: 'Select Round',
    round1: '1st Round',
    round2: '2nd Round',
    round3: '3rd Round',
    roundOf16: 'Round of 16',
    quarterFinals: 'Quarter Finals',
    semiFinals: 'Semi Finals',
    final: 'Final',
    
    // Matches
    matches: 'Matches',
    vs: 'VS',
    prediction: 'Prediction',
    noPredictions: 'No predictions available for this round.',
    
    // Ads
    watchAd: 'Watch a short ad to unlock the prediction.',
    watchAdButton: 'Watch Ad & Unlock',
    watchingAd: 'Ad playing...',
    adCompleted: 'Prediction unlocked!',
    
    // VIP
    vip: 'VIP',
    vipAccess: 'VIP Access',
    vipTitle: 'Become VIP',
    vipDescription: 'Unlock all predictions without ads',
    vipBenefit1: 'Instant access to all predictions',
    vipBenefit2: 'No advertisements',
    vipBenefit3: 'Priority notifications',
    unlockVip: 'Unlock VIP',
    alreadyVip: 'You are already VIP!',
    vipActivated: 'VIP Activated',
    enterTelegramId: 'Enter your Telegram ID',
    activate: 'Activate',
    
    // Admin
    admin: 'Admin',
    adminPanel: 'Admin Panel',
    adminLogin: 'Admin Login',
    password: 'Password',
    login: 'Login',
    logout: 'Logout',
    invalidPassword: 'Invalid password',
    
    // Admin - Tournaments
    addTournament: 'Add Tournament',
    tournamentName: 'Tournament Name',
    imageUrl: 'Image URL',
    year: 'Year',
    save: 'Save',
    delete: 'Delete',
    
    // Admin - Rounds
    addRound: 'Add Round',
    roundName: 'Round Name',
    order: 'Order',
    
    // Admin - Matches
    addMatch: 'Add Match',
    player1: 'Player 1',
    player2: 'Player 2',
    
    // Admin - VIP Users
    vipUsers: 'VIP Users',
    addVipUser: 'Add VIP User',
    telegramId: 'Telegram ID',
    username: 'Username',
    
    // Admin - Settings
    settings: 'Settings',
    telegramBotToken: 'Telegram Bot Token',
    telegramChannelId: 'Telegram Channel ID',
    sendTestNotification: 'Send Test Notification',
    notificationSent: 'Notification sent!',
    
    // Navigation
    home: 'Home',
    pronostics: 'Predictions',
    earn: 'Earn',
    
    // Earn Page
    yourBalance: 'Your Balance',
    adsWatched: 'ads watched in total',
    tonWallet: 'TON Wallet',
    connectWallet: 'Connect TON Wallet',
    walletConnected: 'Wallet Connected',
    disconnect: 'Disconnect',
    requestWithdraw: 'Request Withdrawal',
    earnInfo: 'Watch ads and earn',
    perVideoCompleted: 'per completed video!',
    dailyTaskReset: 'Daily Task Reset',
    availableTasks: 'Available Tasks',
    watchAds: 'Watch',
    ads: 'ads',
    reward: 'Reward',
    progress: 'Progress',
    watchAdBtn: 'Watch Ad',
    watching: 'Watching...',
    wait: 'Wait',
    comingSoon: 'Coming Soon',
    taskLocked: 'This task will be available soon',
    completed: 'Completed',
    withdrawModal: 'Withdrawal Request',
    availableBalance: 'Available Balance',
    destinationWallet: 'Destination wallet',
    amountToWithdraw: 'Amount to withdraw (USD)',
    minimum: 'Minimum',
    conversionRate: 'Conversion rate',
    sendingRequest: 'Sending request...',
    sendRequest: 'Send Request',
    withdrawalHistory: 'Withdrawal History',
    noWithdrawals: 'No withdrawals yet',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    adCompleted: 'Ad completed!',
    videoCompleted: 'Video completed!',
    loadingAlt: 'Loading alternative ad...',
    taskNotAvailable: 'This task will be available soon!',
    waitBeforeNext: 'Please wait a few seconds before watching another ad',
    errorWatching: 'Error while watching the ad',
    connectWalletFirst: 'Connect your TON wallet first',
    enterValidAmount: 'Enter a valid amount',
    minWithdrawal: 'Minimum withdrawal is',
    insufficientBalance: 'Insufficient balance',
    
    // Referral
    inviteFriends: 'Invite Friends',
    invited: 'invited',
    earningsFromReferrals: 'Earnings from referrals',
    commissionPerAd: 'You earn 10% every time they watch ads',
    yourReferralLink: 'Your referral link',
    referralBonus: 'Invite: you +$0.02 instantly + 10% of their earnings. Friend: +$0.05 bonus!',
    haveReferralCode: 'Have a referral code?',
    enterCode: 'Enter code',
    apply: 'Apply',
    referralApplied: 'Referral code already applied',
    topReferrers: 'Top Referrers',
    you: 'You',
    progressToWithdraw: 'Progress to withdraw',
    needMore: 'You need',
    toWithdraw: 'more to withdraw',
    reachMinimum: 'Reach $10 to withdraw',
    
    // General
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    noData: 'No data available',
  }
};

export function AppProvider({ children }) {
  // Theme state - forced to dark mode only
  const [theme] = useState('dark');

  // Language state - default to 'en', will be set based on IP detection
  const [language, setLanguage] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('language') || 'en'; // Default to English
    }
    return 'en';
  });

  // Admin auth
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  // Unlocked predictions (session only)
  const [unlockedPredictions, setUnlockedPredictions] = useState(new Set());

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Detect language from IP on first load
  useEffect(() => {
    const detectLanguage = async () => {
      // Only detect if no language is saved
      if (localStorage.getItem('language')) return;
      
      try {
        // Use free IP geolocation API
        const response = await fetch('https://ipapi.co/json/');
        const data = await response.json();
        
        // Check if country is Italy
        if (data.country_code === 'IT' || data.country === 'Italy') {
          setLanguage('it');
          localStorage.setItem('language', 'it');
        } else {
          setLanguage('en');
          localStorage.setItem('language', 'en');
        }
      } catch (error) {
        console.log('Could not detect location, defaulting to English');
        setLanguage('en');
      }
    };
    
    detectLanguage();
  }, []);

  // Apply dark theme to document (forced)
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light');
    root.classList.add('dark');
  }, []);

  // Save language to localStorage
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  // Toggle language
  const toggleLanguage = () => {
    setLanguage(prev => prev === 'it' ? 'en' : 'it');
  };

  // Get translation
  const t = (key) => {
    return translations[language]?.[key] || translations['it'][key] || key;
  };

  // Unlock prediction
  const unlockPrediction = (matchId) => {
    setUnlockedPredictions(prev => new Set([...prev, matchId]));
  };

  // Check if prediction is unlocked
  const isPredictionUnlocked = (matchId) => {
    return unlockedPredictions.has(matchId);
  };

  const value = {
    // Theme (dark mode only)
    theme,
    
    // Language
    language,
    setLanguage,
    toggleLanguage,
    t,
    
    // Admin
    isAdminAuth,
    setIsAdminAuth,
    
    // Predictions
    unlockedPredictions,
    unlockPrediction,
    isPredictionUnlocked,
    
    // Sidebar
    sidebarOpen,
    setSidebarOpen,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

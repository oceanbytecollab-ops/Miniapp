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
    bonusBookmakers: 'Bonus Bookmakers',
    discoverNow: 'Scopri ora',
    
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
    bonusBookmakers: 'Bookmaker Bonuses',
    discoverNow: 'Discover now',
    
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
    
    // General
    loading: 'Loading...',
    error: 'Error',
    success: 'Success',
    noData: 'No data available',
  }
};

export function AppProvider({ children }) {
  // Theme state
  const [theme, setTheme] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') || 'dark';
    }
    return 'dark';
  });

  // Language state
  const [language, setLanguage] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('language') || 'it';
    }
    return 'it';
  });

  // VIP status
  const [isVip, setIsVip] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('isVip') === 'true';
    }
    return false;
  });

  // Telegram ID
  const [telegramId, setTelegramId] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('telegramId') || '';
    }
    return '';
  });

  // Admin auth
  const [isAdminAuth, setIsAdminAuth] = useState(false);

  // Unlocked predictions (session only)
  const [unlockedPredictions, setUnlockedPredictions] = useState(new Set());

  // Sidebar state
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Apply theme to document
  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove('light', 'dark');
    root.classList.add(theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Save language to localStorage
  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  // Save VIP status
  useEffect(() => {
    localStorage.setItem('isVip', isVip.toString());
  }, [isVip]);

  // Save Telegram ID
  useEffect(() => {
    localStorage.setItem('telegramId', telegramId);
  }, [telegramId]);

  // Toggle theme
  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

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
    return isVip || unlockedPredictions.has(matchId);
  };

  const value = {
    // Theme
    theme,
    setTheme,
    toggleTheme,
    
    // Language
    language,
    setLanguage,
    toggleLanguage,
    t,
    
    // VIP
    isVip,
    setIsVip,
    telegramId,
    setTelegramId,
    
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

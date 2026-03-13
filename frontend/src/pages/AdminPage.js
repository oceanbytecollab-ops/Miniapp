import { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Shield, Trophy, Settings, Send, Trash2, Plus, LogOut, Users, TrendingUp, Layers, Check, X, Wallet, ArrowRightLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

// Default round options
const defaultRounds = [
  { name: '1° Turno', order: 1 },
  { name: '2° Turno', order: 2 },
  { name: '3° Turno', order: 3 },
  { name: 'Ottavi', order: 4 },
  { name: 'Quarti', order: 5 },
  { name: 'Semifinali', order: 6 },
  { name: 'Finale', order: 7 },
];

export function AdminPage() {
  const { t, isAdminAuth, setIsAdminAuth } = useApp();
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Data states
  const [tournaments, setTournaments] = useState([]);
  const [rounds, setRounds] = useState([]);
  const [roundsForMatches, setRoundsForMatches] = useState([]);
  const [matches, setMatches] = useState([]);
  const [allMatches, setAllMatches] = useState([]);
  const [settings, setSettings] = useState({ telegram_bot_token: '', telegram_channel_id: '' });
  const [telegramUsers, setTelegramUsers] = useState([]);
  const [appStats, setAppStats] = useState({ total_users: 0, total_accesses: 0, today_accesses: 0 });
  const [multiples, setMultiples] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);

  // Form states
  const [newTournament, setNewTournament] = useState({ name: '', image_url: '', year: 2026 });
  const [newRound, setNewRound] = useState({ tournament_id: '', name: '', order: 1 });
  const [newMatch, setNewMatch] = useState({ tournament_id: '', round_id: '', player1: '', player2: '', prediction: '', odds: '', stake: '' });
  
  // Multiple form states
  const [newMultiple, setNewMultiple] = useState({ name: '', total_odds: '', stake: '', bets: [], tournament_id: '', round_id: '' });
  const [currentBet, setCurrentBet] = useState({ player1: '', player2: '', prediction: '', odds: '', tournament_name: '' });
  const [roundsForMultiple, setRoundsForMultiple] = useState([]);

  // Selected filters
  const [selectedTournamentForRounds, setSelectedTournamentForRounds] = useState('');
  const [selectedTournamentForMatches, setSelectedTournamentForMatches] = useState('');
  const [selectedRoundForMatches, setSelectedRoundForMatches] = useState('');
  const [selectedTournamentForMultiple, setSelectedTournamentForMultiple] = useState('');

  useEffect(() => {
    if (isAdminAuth) {
      fetchAllData();
      fetchAllMatches();
    }
  }, [isAdminAuth]);

  useEffect(() => {
    if (selectedTournamentForRounds) {
      fetchRounds(selectedTournamentForRounds);
    }
  }, [selectedTournamentForRounds]);

  useEffect(() => {
    if (selectedTournamentForMatches) {
      fetchRoundsForMatch(selectedTournamentForMatches);
    }
  }, [selectedTournamentForMatches]);

  useEffect(() => {
    if (selectedRoundForMatches) {
      fetchMatches(selectedRoundForMatches);
    }
  }, [selectedRoundForMatches]);

  useEffect(() => {
    if (selectedTournamentForMultiple) {
      fetchRoundsForMultiple(selectedTournamentForMultiple);
    }
  }, [selectedTournamentForMultiple]);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await axios.post(`${API}/admin/login`, { password });
      if (response.data.success) {
        setIsAdminAuth(true);
        toast.success('Login successful');
      }
    } catch (error) {
      toast.error(t('invalidPassword'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setIsAdminAuth(false);
    setPassword('');
  };

  const fetchAllData = async () => {
    try {
      const [tournamentsRes, settingsRes, usersRes, statsRes, multiplesRes, withdrawalsRes] = await Promise.all([
        axios.get(`${API}/tournaments`),
        axios.get(`${API}/settings`),
        axios.get(`${API}/telegram-users`),
        axios.get(`${API}/telegram-users/stats`),
        axios.get(`${API}/multiples`),
        axios.get(`${API}/withdrawals/all`),
      ]);
      setTournaments(tournamentsRes.data);
      setSettings(settingsRes.data);
      setTelegramUsers(usersRes.data);
      setAppStats(statsRes.data);
      setMultiples(multiplesRes.data);
      setWithdrawals(withdrawalsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  const fetchRounds = async (tournamentId) => {
    try {
      const response = await axios.get(`${API}/rounds?tournament_id=${tournamentId}`);
      setRounds(response.data);
    } catch (error) {
      console.error('Error fetching rounds:', error);
    }
  };

  const fetchRoundsForMatch = async (tournamentId) => {
    try {
      const response = await axios.get(`${API}/rounds?tournament_id=${tournamentId}`);
      setRoundsForMatches(response.data);
      // Reset round selection when tournament changes
      setNewMatch(prev => ({ ...prev, round_id: '' }));
      setSelectedRoundForMatches('');
      setMatches([]);
    } catch (error) {
      console.error('Error fetching rounds:', error);
    }
  };

  const fetchMatches = async (roundId) => {
    try {
      const response = await axios.get(`${API}/matches?round_id=${roundId}`);
      setMatches(response.data);
    } catch (error) {
      console.error('Error fetching matches:', error);
    }
  };

  const fetchAllMatches = async () => {
    try {
      const response = await axios.get(`${API}/matches`);
      setAllMatches(response.data);
    } catch (error) {
      console.error('Error fetching all matches:', error);
    }
  };

  const fetchRoundsForMultiple = async (tournamentId) => {
    try {
      const response = await axios.get(`${API}/rounds?tournament_id=${tournamentId}`);
      setRoundsForMultiple(response.data);
      // Reset round selection when tournament changes
      setNewMultiple(prev => ({ ...prev, round_id: '' }));
    } catch (error) {
      console.error('Error fetching rounds:', error);
    }
  };

  // CRUD Operations
  const handleAddTournament = async () => {
    if (!newTournament.name) return;
    try {
      await axios.post(`${API}/tournaments`, newTournament);
      setNewTournament({ name: '', image_url: '', year: 2026 });
      fetchAllData();
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleDeleteTournament = async (id) => {
    try {
      await axios.delete(`${API}/tournaments/${id}`);
      fetchAllData();
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleAddRound = async () => {
    if (!newRound.tournament_id || !newRound.name) return;
    try {
      await axios.post(`${API}/rounds`, newRound);
      setNewRound({ ...newRound, name: '', order: newRound.order + 1 });
      if (selectedTournamentForRounds) fetchRounds(selectedTournamentForRounds);
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleDeleteRound = async (id) => {
    try {
      await axios.delete(`${API}/rounds/${id}`);
      if (selectedTournamentForRounds) fetchRounds(selectedTournamentForRounds);
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleAddMatch = async () => {
    if (!newMatch.tournament_id) {
      toast.error('Seleziona un torneo');
      return;
    }
    if (!newMatch.round_id) {
      toast.error('Seleziona un turno');
      return;
    }
    if (!newMatch.player1 || !newMatch.player2 || !newMatch.prediction) {
      toast.error('Compila tutti i campi');
      return;
    }
    
    try {
      const matchData = {
        ...newMatch,
        odds: newMatch.odds ? parseFloat(newMatch.odds) : null,
        stake: newMatch.stake ? parseFloat(newMatch.stake) : null,
      };
      await axios.post(`${API}/matches`, matchData);
      setNewMatch({ ...newMatch, player1: '', player2: '', prediction: '', odds: '', stake: '' });
      if (selectedRoundForMatches) fetchMatches(selectedRoundForMatches);
      
      // Send notification
      if (settings.telegram_bot_token && settings.telegram_channel_id) {
        const tournament = tournaments.find(t => t.id === newMatch.tournament_id);
        try {
          await axios.post(`${API}/notify`, {
            message: `🎾 Nuovi pronostici disponibili per ${tournament?.name || 'torneo'}!`
          });
        } catch (notifyError) {
          console.log('Notification not sent:', notifyError);
        }
      }
      
      toast.success('Partita aggiunta!');
    } catch (error) {
      console.error('Error adding match:', error);
      toast.error('Errore nel salvataggio');
    }
  };

  const handleDeleteMatch = async (id) => {
    try {
      await axios.delete(`${API}/matches/${id}`);
      if (selectedRoundForMatches) fetchMatches(selectedRoundForMatches);
      fetchAllMatches();
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleUpdateMatchStatus = async (matchId, status) => {
    try {
      await axios.put(`${API}/matches/${matchId}`, { status });
      if (selectedRoundForMatches) fetchMatches(selectedRoundForMatches);
      fetchAllMatches();
      toast.success(status === 'won' ? 'Partita segnata come VINTA!' : 'Partita segnata come PERSA');
    } catch (error) {
      toast.error('Errore nell\'aggiornamento');
    }
  };

  const handleSaveSettings = async () => {
    try {
      await axios.put(`${API}/settings`, settings);
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
    }
  };

  const handleSendTestNotification = async () => {
    try {
      await axios.post(`${API}/notify`, {
        message: '🎾 Test notification from ATP PRO TEAM!'
      });
      toast.success(t('notificationSent'));
    } catch (error) {
      toast.error(error.response?.data?.detail || t('error'));
    }
  };

  // Multiple handlers
  const handleAddBetToMultiple = () => {
    if (!currentBet.player1 || !currentBet.player2 || !currentBet.prediction) {
      toast.error('Compila tutti i campi della giocata');
      return;
    }
    const betToAdd = {
      ...currentBet,
      odds: currentBet.odds ? parseFloat(currentBet.odds) : null
    };
    setNewMultiple({
      ...newMultiple,
      bets: [...newMultiple.bets, betToAdd]
    });
    setCurrentBet({ player1: '', player2: '', prediction: '', odds: '', tournament_name: '' });
    toast.success('Giocata aggiunta alla schedina');
  };

  const handleRemoveBetFromMultiple = (index) => {
    setNewMultiple({
      ...newMultiple,
      bets: newMultiple.bets.filter((_, i) => i !== index)
    });
  };

  const handleCreateMultiple = async () => {
    if (!newMultiple.tournament_id) {
      toast.error('Seleziona un torneo');
      return;
    }
    if (!newMultiple.round_id) {
      toast.error('Seleziona un turno');
      return;
    }
    if (!newMultiple.name) {
      toast.error('Inserisci un nome per la schedina');
      return;
    }
    if (newMultiple.bets.length < 2) {
      toast.error('Aggiungi almeno 2 giocate alla schedina');
      return;
    }
    
    try {
      const multipleData = {
        ...newMultiple,
        stake: newMultiple.stake ? parseFloat(newMultiple.stake) : null
      };
      await axios.post(`${API}/multiples`, multipleData);
      
      // Send notification for new multiple
      if (settings.telegram_bot_token && settings.telegram_channel_id) {
        const tournament = tournaments.find(t => t.id === newMultiple.tournament_id);
        try {
          await axios.post(`${API}/notify`, {
            message: `🎰 Nuova schedina multipla disponibile!\n\n📍 ${tournament?.name || 'Torneo'}\n📋 ${newMultiple.name}\n💰 Quota totale: ${newMultiple.total_odds || 'N/A'}`
          });
        } catch (notifyError) {
          console.log('Notification not sent:', notifyError);
        }
      }
      
      setNewMultiple({ name: '', total_odds: '', stake: '', bets: [], tournament_id: '', round_id: '' });
      setSelectedTournamentForMultiple('');
      setRoundsForMultiple([]);
      fetchAllData();
      toast.success('Schedina multipla creata!');
    } catch (error) {
      toast.error('Errore nella creazione');
    }
  };

  const handleDeleteMultiple = async (id) => {
    try {
      await axios.delete(`${API}/multiples/${id}`);
      fetchAllData();
      toast.success('Schedina eliminata');
    } catch (error) {
      toast.error('Errore');
    }
  };

  const handleUpdateMultipleStatus = async (id, status) => {
    try {
      // Find the multiple to get its stake
      const multiple = multiples.find(m => m.id === id);
      const stake = multiple?.stake || 10; // Default stake if not set
      
      await axios.patch(`${API}/multiples/${id}/status?status=${status}&stake=${stake}`);
      fetchAllData();
      toast.success(`Schedina segnata come ${status === 'won' ? 'VINTA' : 'PERSA'}`);
    } catch (error) {
      toast.error('Errore nell\'aggiornamento');
    }
  };

  const handleUpdateWithdrawalStatus = async (id, status) => {
    try {
      await axios.patch(`${API}/withdrawals/${id}/status?status=${status}`);
      fetchAllData();
      toast.success(`Prelievo ${status === 'approved' ? 'approvato' : status === 'completed' ? 'completato' : 'rifiutato'}`);
    } catch (error) {
      toast.error('Errore nell\'aggiornamento');
    }
  };

  // Login Screen
  if (!isAdminAuth) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen flex items-center justify-center px-4"
        data-testid="admin-login-page"
      >
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <div className="w-14 h-14 mx-auto rounded-full bg-primary/10 flex items-center justify-center mb-4">
              <Shield className="h-7 w-7 text-primary" />
            </div>
            <CardTitle>{t('adminLogin')}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              type="password"
              placeholder={t('password')}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
              data-testid="admin-password-input"
            />
            <Button 
              className="w-full" 
              onClick={handleLogin}
              disabled={loading}
              data-testid="admin-login-btn"
            >
              {loading ? <div className="spinner !w-5 !h-5" /> : t('login')}
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  // Admin Panel
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pb-8"
      data-testid="admin-panel"
    >
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0f5fd7] to-[#0ea5e9] px-4 py-4 text-white flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5" />
          <h1 className="font-bold">{t('adminPanel')}</h1>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="text-white hover:bg-white/20"
          onClick={handleLogout}
          data-testid="admin-logout-btn"
        >
          <LogOut className="h-4 w-4 mr-2" />
          {t('logout')}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="matches" className="px-4 pt-4">
        <TabsList className="grid grid-cols-5 w-full">
          <TabsTrigger value="matches" className="text-xs">
            <Trophy className="h-3 w-3 mr-1" />
            Partite
          </TabsTrigger>
          <TabsTrigger value="multiples" className="text-xs">
            <Layers className="h-3 w-3 mr-1" />
            Multiple
          </TabsTrigger>
          <TabsTrigger value="withdrawals" className="text-xs">
            <Wallet className="h-3 w-3 mr-1" />
            Prelievi
          </TabsTrigger>
          <TabsTrigger value="users" className="text-xs">
            <Users className="h-3 w-3 mr-1" />
            Utenti
          </TabsTrigger>
          <TabsTrigger value="settings" className="text-xs">
            <Settings className="h-3 w-3 mr-1" />
            {t('settings')}
          </TabsTrigger>
        </TabsList>

        {/* Matches Tab */}
        <TabsContent value="matches" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">{t('addMatch')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select 
                value={newMatch.tournament_id} 
                onValueChange={(v) => {
                  setNewMatch({ ...newMatch, tournament_id: v, round_id: '' });
                  setSelectedTournamentForMatches(v);
                }}
              >
                <SelectTrigger data-testid="match-tournament-select">
                  <SelectValue placeholder={t('selectTournament')} />
                </SelectTrigger>
                <SelectContent>
                  {tournaments.map((tournament) => (
                    <SelectItem key={tournament.id} value={tournament.id}>{tournament.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select 
                value={newMatch.round_id} 
                onValueChange={(v) => {
                  setNewMatch({ ...newMatch, round_id: v });
                  setSelectedRoundForMatches(v);
                }}
                disabled={roundsForMatches.length === 0}
              >
                <SelectTrigger data-testid="match-round-select">
                  <SelectValue placeholder={roundsForMatches.length === 0 ? 'Seleziona prima un torneo' : t('selectRound')} />
                </SelectTrigger>
                <SelectContent>
                  {roundsForMatches.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder={t('player1')}
                value={newMatch.player1}
                onChange={(e) => setNewMatch({ ...newMatch, player1: e.target.value })}
                data-testid="match-player1-input"
              />
              <Input
                placeholder={t('player2')}
                value={newMatch.player2}
                onChange={(e) => setNewMatch({ ...newMatch, player2: e.target.value })}
                data-testid="match-player2-input"
              />
              <Input
                placeholder={t('prediction')}
                value={newMatch.prediction}
                onChange={(e) => setNewMatch({ ...newMatch, prediction: e.target.value })}
                data-testid="match-prediction-input"
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Quota (es: 1.85)"
                  type="number"
                  step="0.01"
                  value={newMatch.odds}
                  onChange={(e) => setNewMatch({ ...newMatch, odds: e.target.value })}
                />
                <Input
                  placeholder="Puntata € (es: 10)"
                  type="number"
                  step="0.01"
                  value={newMatch.stake}
                  onChange={(e) => setNewMatch({ ...newMatch, stake: e.target.value })}
                />
              </div>
              <Button onClick={handleAddMatch} className="w-full" data-testid="add-match-btn">
                <Plus className="h-4 w-4 mr-2" />
                {t('save')}
              </Button>
            </CardContent>
          </Card>

          {/* Existing Matches */}
          {matches.length > 0 && (
            <div className="space-y-2 mt-4">
              <p className="text-sm font-medium text-muted-foreground">Partite esistenti ({matches.length}):</p>
              {matches.map((m) => (
                <div key={m.id} className="bg-card p-3 rounded-lg border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-sm flex-1">
                      <p className="font-medium">{m.player1} vs {m.player2}</p>
                      <p className="text-primary text-xs">{m.prediction}</p>
                      {(m.odds || m.stake) && (
                        <p className="text-muted-foreground text-xs mt-1">
                          {m.odds && `Quota: ${m.odds}`} {m.stake && `| Puntata: €${m.stake}`}
                        </p>
                      )}
                    </div>
                    {/* Status Badge */}
                    <div className={`px-2 py-1 rounded text-xs font-medium ${
                      m.status === 'won' ? 'bg-green-500/20 text-green-500' :
                      m.status === 'lost' ? 'bg-red-500/20 text-red-500' :
                      'bg-yellow-500/20 text-yellow-500'
                    }`}>
                      {m.status === 'won' ? '✅ VINTA' : m.status === 'lost' ? '❌ PERSA' : '⏳ In attesa'}
                    </div>
                  </div>
                  
                  {/* Action Buttons */}
                  <div className="flex gap-2 mt-2">
                    {m.status === 'pending' && (
                      <>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 border-green-500 text-green-500 hover:bg-green-500/10"
                          onClick={() => handleUpdateMatchStatus(m.id, 'won')}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Vinta
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          className="flex-1 border-red-500 text-red-500 hover:bg-red-500/10"
                          onClick={() => handleUpdateMatchStatus(m.id, 'lost')}
                        >
                          <X className="h-4 w-4 mr-1" />
                          Persa
                        </Button>
                      </>
                    )}
                    <Button 
                      variant="destructive" 
                      size="sm"
                      onClick={() => handleDeleteMatch(m.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ALL MATCHES Section - Always Visible */}
          <Card className="mt-6">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Trophy className="h-4 w-4" />
                Tutte le Partite ({allMatches.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-96 overflow-y-auto">
              {allMatches.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">Nessuna partita inserita</p>
              ) : (
                allMatches.map((m) => {
                  const tournament = tournaments.find(t => t.id === m.tournament_id);
                  return (
                    <div key={m.id} className="bg-muted/50 p-3 rounded-lg border border-border">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex-1 min-w-0 pr-2">
                          <p className="font-medium text-sm truncate">{m.player1} vs {m.player2}</p>
                          <p className="text-primary text-xs truncate">{m.prediction}</p>
                          <p className="text-muted-foreground text-[10px]">
                            {tournament?.name || 'Torneo'} {m.odds && `| Quota: ${m.odds}`} {m.stake && `| €${m.stake}`}
                          </p>
                        </div>
                        <div className={`px-2 py-1 rounded text-xs font-medium flex-shrink-0 ${
                          m.status === 'won' ? 'bg-green-500/20 text-green-500' :
                          m.status === 'lost' ? 'bg-red-500/20 text-red-500' :
                          'bg-yellow-500/20 text-yellow-500'
                        }`}>
                          {m.status === 'won' ? '✅' : m.status === 'lost' ? '❌' : '⏳'}
                        </div>
                      </div>
                      
                      {m.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex-1 border-green-500 text-green-500 hover:bg-green-500/10 h-8 text-xs"
                            onClick={() => handleUpdateMatchStatus(m.id, 'won')}
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Vinta
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            className="flex-1 border-red-500 text-red-500 hover:bg-red-500/10 h-8 text-xs"
                            onClick={() => handleUpdateMatchStatus(m.id, 'lost')}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Persa
                          </Button>
                          <Button 
                            variant="destructive" 
                            size="sm"
                            className="h-8"
                            onClick={() => handleDeleteMatch(m.id)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Multiples Tab */}
        <TabsContent value="multiples" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Crea Schedina Multipla</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Tournament selection */}
              <Select 
                value={newMultiple.tournament_id} 
                onValueChange={(v) => {
                  setNewMultiple({ ...newMultiple, tournament_id: v, round_id: '' });
                  setSelectedTournamentForMultiple(v);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Seleziona Torneo" />
                </SelectTrigger>
                <SelectContent>
                  {tournaments.map((tournament) => (
                    <SelectItem key={tournament.id} value={tournament.id}>{tournament.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Round selection */}
              <Select 
                value={newMultiple.round_id} 
                onValueChange={(v) => setNewMultiple({ ...newMultiple, round_id: v })}
                disabled={roundsForMultiple.length === 0}
              >
                <SelectTrigger>
                  <SelectValue placeholder={roundsForMultiple.length === 0 ? 'Seleziona prima un torneo' : 'Seleziona Turno'} />
                </SelectTrigger>
                <SelectContent>
                  {roundsForMultiple.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Input
                placeholder="Nome schedina (es: Schedina del 08/03)"
                value={newMultiple.name}
                onChange={(e) => setNewMultiple({ ...newMultiple, name: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Quota totale (es: 5.50)"
                  value={newMultiple.total_odds}
                  onChange={(e) => setNewMultiple({ ...newMultiple, total_odds: e.target.value })}
                />
                <Input
                  placeholder="Puntata € (es: 10)"
                  type="number"
                  value={newMultiple.stake || ''}
                  onChange={(e) => setNewMultiple({ ...newMultiple, stake: e.target.value })}
                />
              </div>

              {/* Current bets in the multiple */}
              {newMultiple.bets.length > 0 && (
                <div className="space-y-2 p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs font-medium text-muted-foreground">Giocate nella schedina ({newMultiple.bets.length}):</p>
                  {newMultiple.bets.map((bet, index) => (
                    <div key={index} className="flex items-center justify-between bg-card p-2 rounded-lg text-xs">
                      <div>
                        <p className="font-medium">{bet.player1} vs {bet.player2}</p>
                        <p className="text-muted-foreground">{bet.prediction} {bet.odds ? `@${bet.odds}` : ''}</p>
                      </div>
                      <Button 
                        variant="ghost" 
                        size="icon" 
                        className="h-6 w-6"
                        onClick={() => handleRemoveBetFromMultiple(index)}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              {/* Add bet form */}
              <div className="space-y-2 p-3 border border-dashed border-border rounded-lg">
                <p className="text-xs font-medium">Aggiungi giocata:</p>
                <Select 
                  value={currentBet.tournament_name} 
                  onValueChange={(v) => setCurrentBet({ ...currentBet, tournament_name: v })}
                >
                  <SelectTrigger className="text-xs">
                    <SelectValue placeholder="Torneo (opzionale)" />
                  </SelectTrigger>
                  <SelectContent>
                    {tournaments.map((t) => (
                      <SelectItem key={t.id} value={t.name}>{t.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="grid grid-cols-2 gap-2">
                  <Input
                    placeholder="Giocatore 1"
                    value={currentBet.player1}
                    onChange={(e) => setCurrentBet({ ...currentBet, player1: e.target.value })}
                    className="text-xs"
                  />
                  <Input
                    placeholder="Giocatore 2"
                    value={currentBet.player2}
                    onChange={(e) => setCurrentBet({ ...currentBet, player2: e.target.value })}
                    className="text-xs"
                  />
                </div>
                <Input
                  placeholder="Pronostico (es: Over 22.5 Games)"
                  value={currentBet.prediction}
                  onChange={(e) => setCurrentBet({ ...currentBet, prediction: e.target.value })}
                  className="text-xs"
                />
                <Input
                  placeholder="Quota (es: 1.85)"
                  type="number"
                  step="0.01"
                  value={currentBet.odds}
                  onChange={(e) => setCurrentBet({ ...currentBet, odds: e.target.value })}
                  className="text-xs"
                />
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={handleAddBetToMultiple}
                >
                  <Plus className="h-3 w-3 mr-1" />
                  Aggiungi alla schedina
                </Button>
              </div>

              <Button 
                onClick={handleCreateMultiple} 
                className="w-full"
                disabled={newMultiple.bets.length < 2}
              >
                <Layers className="h-4 w-4 mr-2" />
                Crea Schedina ({newMultiple.bets.length} giocate)
              </Button>
            </CardContent>
          </Card>

          {/* Existing Multiples */}
          {multiples.length > 0 && (
            <div className="space-y-3 mt-4">
              <p className="text-sm font-medium text-muted-foreground">Schedine esistenti ({multiples.length}):</p>
              {multiples.map((multiple) => (
                <Card key={multiple.id} className={`overflow-hidden ${
                  multiple.status === 'won' ? 'border-green-500/50 bg-green-500/5' : 
                  multiple.status === 'lost' ? 'border-red-500/50 bg-red-500/5' : 
                  'border-amber-500/30'
                }`}>
                  <CardHeader className={`py-3 ${
                    multiple.status === 'won' ? 'bg-green-500/10' : 
                    multiple.status === 'lost' ? 'bg-red-500/10' : 
                    'bg-amber-500/10'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <CardTitle className="text-sm flex items-center gap-2">
                          {multiple.name}
                          {multiple.status === 'won' && <span className="text-green-500 text-xs">✅ VINTA</span>}
                          {multiple.status === 'lost' && <span className="text-red-500 text-xs">❌ PERSA</span>}
                        </CardTitle>
                        <p className="text-xs text-muted-foreground">
                          Quota: {multiple.total_odds} | Puntata: €{multiple.stake || 0}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {multiple.status === 'pending' && (
                          <>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-green-500 text-green-500 hover:bg-green-500/10"
                              onClick={() => handleUpdateMultipleStatus(multiple.id, 'won')}
                            >
                              ✓ Vinta
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              className="border-red-500 text-red-500 hover:bg-red-500/10"
                              onClick={() => handleUpdateMultipleStatus(multiple.id, 'lost')}
                            >
                              ✗ Persa
                            </Button>
                          </>
                        )}
                        <Button 
                          variant="destructive" 
                          size="sm"
                          onClick={() => handleDeleteMultiple(multiple.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="py-3 space-y-2">
                    {multiple.bets.map((bet, index) => (
                      <div key={index} className="text-xs p-2 bg-muted/50 rounded flex justify-between items-center">
                        <div>
                          <p className="font-medium">{bet.player1} vs {bet.player2}</p>
                          <p className="text-primary">{bet.prediction} {bet.odds ? `@${bet.odds}` : ''}</p>
                          {bet.tournament_name && (
                            <p className="text-muted-foreground text-[10px]">{bet.tournament_name}</p>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Telegram</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder={t('telegramBotToken')}
                value={settings.telegram_bot_token || ''}
                onChange={(e) => setSettings({ ...settings, telegram_bot_token: e.target.value })}
                data-testid="telegram-bot-token-input"
              />
              <Input
                placeholder={t('telegramChannelId')}
                value={settings.telegram_channel_id || ''}
                onChange={(e) => setSettings({ ...settings, telegram_channel_id: e.target.value })}
                data-testid="telegram-channel-id-input"
              />
              <div className="flex gap-2">
                <Button onClick={handleSaveSettings} className="flex-1" data-testid="save-settings-btn">
                  {t('save')}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={handleSendTestNotification}
                  data-testid="test-notification-btn"
                >
                  <Send className="h-4 w-4 mr-2" />
                  Test
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Withdrawals Tab */}
        <TabsContent value="withdrawals" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <ArrowRightLeft className="h-4 w-4" />
                Richieste di Prelievo ({withdrawals.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {withdrawals.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">Nessuna richiesta di prelievo</p>
              ) : (
                <div className="space-y-3 max-h-[60vh] overflow-y-auto">
                  {withdrawals.map((w) => (
                    <div 
                      key={w.id} 
                      className={`p-4 rounded-lg border ${
                        w.status === 'completed' ? 'border-green-500/30 bg-green-500/5' :
                        w.status === 'approved' ? 'border-blue-500/30 bg-blue-500/5' :
                        w.status === 'rejected' ? 'border-red-500/30 bg-red-500/5' :
                        'border-amber-500/30 bg-amber-500/5'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <p className="font-bold text-sm">
                            {w.amount_ton?.toFixed(6)} TON
                            <span className="text-muted-foreground font-normal ml-1">(${w.amount_usd?.toFixed(3)})</span>
                          </p>
                          <p className="text-xs text-muted-foreground">
                            User: {w.telegram_username || w.user_id}
                          </p>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-bold ${
                          w.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                          w.status === 'approved' ? 'bg-blue-500/20 text-blue-400' :
                          w.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                          'bg-amber-500/20 text-amber-400'
                        }`}>
                          {w.status === 'pending' ? 'In attesa' :
                           w.status === 'approved' ? 'Approvato' :
                           w.status === 'completed' ? 'Completato' : 'Rifiutato'}
                        </span>
                      </div>

                      <div className="text-xs text-muted-foreground mb-3">
                        <p className="font-mono break-all">Wallet: {w.wallet_address}</p>
                        <p className="mt-1">Data: {new Date(w.created_at).toLocaleString('it-IT')}</p>
                      </div>

                      {w.status === 'pending' && (
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            className="flex-1 bg-green-600 hover:bg-green-700"
                            onClick={() => handleUpdateWithdrawalStatus(w.id, 'approved')}
                          >
                            <Check className="h-3 w-3 mr-1" />
                            Approva
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            className="flex-1"
                            onClick={() => handleUpdateWithdrawalStatus(w.id, 'rejected')}
                          >
                            <X className="h-3 w-3 mr-1" />
                            Rifiuta
                          </Button>
                        </div>
                      )}

                      {w.status === 'approved' && (
                        <Button 
                          size="sm" 
                          className="w-full bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleUpdateWithdrawalStatus(w.id, 'completed')}
                        >
                          <Check className="h-3 w-3 mr-1" />
                          Segna come Completato
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Users Tab */}
        <TabsContent value="users" className="space-y-4 mt-4">
          {/* Stats Cards */}
          <div className="grid grid-cols-3 gap-3">
            <Card>
              <CardContent className="p-4 text-center">
                <Users className="h-5 w-5 mx-auto mb-2 text-primary" />
                <p className="text-2xl font-bold text-primary">{appStats.total_users}</p>
                <p className="text-xs text-muted-foreground">Utenti Totali</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-5 w-5 mx-auto mb-2 text-green-500" />
                <p className="text-2xl font-bold text-green-500">{appStats.total_accesses}</p>
                <p className="text-xs text-muted-foreground">Accessi Totali</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <TrendingUp className="h-5 w-5 mx-auto mb-2 text-amber-500" />
                <p className="text-2xl font-bold text-amber-500">{appStats.today_accesses}</p>
                <p className="text-xs text-muted-foreground">Oggi</p>
              </CardContent>
            </Card>
          </div>

          {/* Users List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Utenti Registrati ({telegramUsers.length})</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 max-h-80 overflow-y-auto">
              {telegramUsers.length === 0 ? (
                <p className="text-center text-muted-foreground py-4">Nessun utente registrato</p>
              ) : (
                telegramUsers.map((user) => (
                  <div key={user.id} className="flex items-center justify-between bg-muted/50 p-3 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-xs">
                        {user.first_name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <div>
                        <p className="text-sm font-medium">
                          {user.first_name} {user.last_name}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          @{user.username || 'N/A'} • ID: {user.telegram_id}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-medium text-primary">{user.access_count} accessi</p>
                      <p className="text-[10px] text-muted-foreground">
                        {new Date(user.last_access).toLocaleDateString('it-IT')}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </motion.div>
  );
}

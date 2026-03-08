import { useState, useEffect } from 'react';
import { useApp } from '../contexts/AppContext';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Shield, Trophy, Settings, Send, Trash2, Plus, LogOut, Users, TrendingUp } from 'lucide-react';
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
  const [settings, setSettings] = useState({ telegram_bot_token: '', telegram_channel_id: '' });
  const [telegramUsers, setTelegramUsers] = useState([]);
  const [appStats, setAppStats] = useState({ total_users: 0, total_accesses: 0, today_accesses: 0 });

  // Form states
  const [newTournament, setNewTournament] = useState({ name: '', image_url: '', year: 2026 });
  const [newRound, setNewRound] = useState({ tournament_id: '', name: '', order: 1 });
  const [newMatch, setNewMatch] = useState({ tournament_id: '', round_id: '', player1: '', player2: '', prediction: '' });

  // Selected filters
  const [selectedTournamentForRounds, setSelectedTournamentForRounds] = useState('');
  const [selectedTournamentForMatches, setSelectedTournamentForMatches] = useState('');
  const [selectedRoundForMatches, setSelectedRoundForMatches] = useState('');

  useEffect(() => {
    if (isAdminAuth) {
      fetchAllData();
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
      const [tournamentsRes, settingsRes, usersRes, statsRes] = await Promise.all([
        axios.get(`${API}/tournaments`),
        axios.get(`${API}/settings`),
        axios.get(`${API}/telegram-users`),
        axios.get(`${API}/telegram-users/stats`),
      ]);
      setTournaments(tournamentsRes.data);
      setSettings(settingsRes.data);
      setTelegramUsers(usersRes.data);
      setAppStats(statsRes.data);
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
      await axios.post(`${API}/matches`, newMatch);
      setNewMatch({ ...newMatch, player1: '', player2: '', prediction: '' });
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
      toast.success(t('success'));
    } catch (error) {
      toast.error(t('error'));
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
      <Tabs defaultValue="tournaments" className="px-4 pt-4">
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="tournaments" className="text-xs">
            <Trophy className="h-3 w-3 mr-1" />
            {t('tournaments')}
          </TabsTrigger>
          <TabsTrigger value="matches" className="text-xs">
            {t('matches')}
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

        {/* Tournaments Tab */}
        <TabsContent value="tournaments" className="space-y-4 mt-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">{t('addTournament')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder={t('tournamentName')}
                value={newTournament.name}
                onChange={(e) => setNewTournament({ ...newTournament, name: e.target.value })}
                data-testid="tournament-name-input"
              />
              <Input
                placeholder={t('imageUrl')}
                value={newTournament.image_url}
                onChange={(e) => setNewTournament({ ...newTournament, image_url: e.target.value })}
              />
              <Input
                type="number"
                placeholder={t('year')}
                value={newTournament.year}
                onChange={(e) => setNewTournament({ ...newTournament, year: parseInt(e.target.value) })}
              />
              <Button onClick={handleAddTournament} className="w-full" data-testid="add-tournament-btn">
                <Plus className="h-4 w-4 mr-2" />
                {t('save')}
              </Button>
            </CardContent>
          </Card>

          {/* Existing Tournaments */}
          <div className="space-y-2">
            {tournaments.map((tournament) => (
              <div key={tournament.id} className="flex items-center justify-between bg-card p-3 rounded-lg border">
                <span className="text-sm font-medium">{tournament.name} ({tournament.year})</span>
                <Button variant="ghost" size="icon" onClick={() => handleDeleteTournament(tournament.id)}>
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
          </div>

          {/* Rounds Section */}
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">{t('addRound')}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Select 
                value={newRound.tournament_id} 
                onValueChange={(v) => {
                  setNewRound({ ...newRound, tournament_id: v });
                  setSelectedTournamentForRounds(v);
                }}
              >
                <SelectTrigger data-testid="round-tournament-select">
                  <SelectValue placeholder={t('selectTournament')} />
                </SelectTrigger>
                <SelectContent>
                  {tournaments.map((tournament) => (
                    <SelectItem key={tournament.id} value={tournament.id}>{tournament.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Select 
                value={newRound.name} 
                onValueChange={(v) => {
                  const round = defaultRounds.find(r => r.name === v);
                  setNewRound({ ...newRound, name: v, order: round?.order || 1 });
                }}
              >
                <SelectTrigger data-testid="round-name-select">
                  <SelectValue placeholder={t('roundName')} />
                </SelectTrigger>
                <SelectContent>
                  {defaultRounds.map((r) => (
                    <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              
              <Button onClick={handleAddRound} className="w-full" data-testid="add-round-btn">
                <Plus className="h-4 w-4 mr-2" />
                {t('save')}
              </Button>
            </CardContent>
          </Card>

          {/* Existing Rounds */}
          {rounds.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Turni esistenti:</p>
              {rounds.map((r) => (
                <div key={r.id} className="flex items-center justify-between bg-card p-3 rounded-lg border">
                  <span className="text-sm">{r.name}</span>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteRound(r.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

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
                  <SelectValue placeholder={roundsForMatches.length === 0 ? 'Nessun turno disponibile' : t('selectRound')} />
                </SelectTrigger>
                <SelectContent>
                  {roundsForMatches.map((r) => (
                    <SelectItem key={r.id} value={r.id}>{r.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {newMatch.tournament_id && roundsForMatches.length === 0 && (
                <p className="text-xs text-amber-500">⚠️ Prima crea i turni per questo torneo nella tab Tornei</p>
              )}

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
              <Button onClick={handleAddMatch} className="w-full" data-testid="add-match-btn">
                <Plus className="h-4 w-4 mr-2" />
                {t('save')}
              </Button>
            </CardContent>
          </Card>

          {/* Existing Matches */}
          {matches.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-medium text-muted-foreground">Partite esistenti:</p>
              {matches.map((m) => (
                <div key={m.id} className="flex items-center justify-between bg-card p-3 rounded-lg border">
                  <div className="text-sm">
                    <p className="font-medium">{m.player1} vs {m.player2}</p>
                    <p className="text-muted-foreground text-xs">{m.prediction}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDeleteMatch(m.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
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

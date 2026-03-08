# Tennis Predictions Mini App - PRD

## Problem Statement
Mini web app professionale per pronostici tennis ottimizzata per Telegram WebApp mobile. L'app permette agli utenti di vedere pronostici dopo una pubblicità simulata.

## User Personas
1. **Scommettitore Tennis** - Cerca pronostici affidabili per le partite
2. **Admin/Tipster** - Gestisce tornei, partite e pronostici

## Core Requirements
- Mobile-first design (max-w-md container)
- Tema chiaro/scuro
- Lingua IT/EN
- Sistema ads (5 sec countdown) per sbloccare pronostici
- Pannello admin protetto

## What's Been Implemented (08/03/2026)

### Frontend (React + TailwindCSS + Framer Motion)
- ✅ Header con avatar, nome tipster, toggle tema/lingua, pulsante Telegram
- ✅ Bottom Navigation (Home, Pronostici) - rimosso VIP
- ✅ Home Page con Hero section, bottone "Segui Canale Telegram", statistiche Win Rate/ROI/Pronostici
- ✅ Sezione Bonus Bookmakers (NetBet, E-Play24, Planetwin365, Sportaza)
- ✅ Sidebar tornei con animazione slide da destra (5 Slam precaricati)
- ✅ Pagina Pronostici con lista tornei con immagini
- ✅ Pagina Torneo con dropdown turni e card partite
- ✅ Sistema Ads Unlock (5 sec countdown simulato per ogni partita)
- ✅ Pannello Admin completo (CRUD tornei, turni, partite, settings Telegram)

### Backend (FastAPI + MongoDB)
- ✅ API Tornei (CRUD)
- ✅ API Turni (CRUD con filtro per torneo)
- ✅ API Partite (CRUD con filtro per turno)
- ✅ API Settings (bot token, channel ID)
- ✅ API Notifiche Telegram
- ✅ Admin Login (password: Ownato123!)

### Tornei Precaricati
1. Australian Open
2. Roland Garros
3. Wimbledon
4. ATP Monte Carlo
5. Indian Wells

### Design
- Colori: Blu #0f5fd7, gradiente blu → azzurro
- Font: Inter
- Stile moderno app scommesse sportive
- Animazioni Framer Motion

## Prioritized Backlog

### P0 (Done)
- [x] Core app structure
- [x] CRUD APIs
- [x] Admin panel
- [x] Ads unlock system
- [x] 5 Slam precaricati
- [x] Statistiche Win Rate/ROI

### P1 (User to configure)
- [ ] Configurare bot Telegram con token reale
- [ ] Integrare AdSgram o altra piattaforma ads reale
- [ ] Aggiungere pronostici reali tramite admin

### P2 (Future Enhancements)
- [ ] Statistiche dinamiche dal database
- [ ] Storico pronostici
- [ ] Push notifications native
- [ ] Multi-sport support

## Next Tasks
1. Inserire token bot Telegram nelle impostazioni admin
2. Aggiungere turni e partite per i tornei tramite pannello admin
3. Integrare piattaforma ads reale (AdSgram)
4. Collegare canale Telegram per notifiche automatiche

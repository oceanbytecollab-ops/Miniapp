# Tennis Predictions Mini App - PRD

## Problem Statement
Mini web app professionale per pronostici tennis ottimizzata per Telegram WebApp mobile. L'app permette agli utenti di vedere pronostici dopo una pubblicità simulata, con sistema VIP per accesso senza ads.

## User Personas
1. **Scommettitore Tennis** - Cerca pronostici affidabili per le partite
2. **Utente VIP** - Vuole accesso immediato senza pubblicità
3. **Admin/Tipster** - Gestisce tornei, partite e pronostici

## Core Requirements
- Mobile-first design (max-w-md container)
- Tema chiaro/scuro
- Lingua IT/EN
- Sistema ads (5 sec countdown) per sbloccare pronostici
- Sistema VIP per bypass ads
- Pannello admin protetto

## What's Been Implemented (08/03/2026)

### Frontend (React + TailwindCSS + Framer Motion)
- ✅ Header con avatar, nome tipster, toggle tema/lingua, pulsante Telegram
- ✅ Bottom Navigation (Home, Pronostici, VIP)
- ✅ Home Page con Hero section e Bonus Bookmakers
- ✅ Sidebar tornei con animazione slide da destra
- ✅ Pagina Pronostici con lista tornei
- ✅ Pagina Torneo con dropdown turni e card partite
- ✅ Sistema Ads Unlock (5 sec countdown simulato)
- ✅ Pagina VIP con card gradiente dorata
- ✅ Pannello Admin completo (CRUD tornei, turni, partite, utenti VIP, settings)

### Backend (FastAPI + MongoDB)
- ✅ API Tornei (CRUD)
- ✅ API Turni (CRUD con filtro per torneo)
- ✅ API Partite (CRUD con filtro per turno)
- ✅ API Utenti VIP (CRUD + verifica status)
- ✅ API Settings (bot token, channel ID)
- ✅ API Notifiche Telegram
- ✅ Admin Login (password: Ownato123!)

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
- [x] VIP system
- [x] Ads unlock system

### P1 (User to configure)
- [ ] Configurare bot Telegram con token reale
- [ ] Integrare AdSgram o altra piattaforma ads reale
- [ ] Aggiungere dati tornei reali

### P2 (Future Enhancements)
- [ ] Statistiche tipster (win rate, ROI)
- [ ] Storico pronostici
- [ ] Push notifications native
- [ ] Multi-sport support

## Next Tasks
1. Inserire token bot Telegram nelle impostazioni admin
2. Aggiungere tornei reali tramite pannello admin
3. Integrare piattaforma ads reale (AdSgram)
4. Collegare canale Telegram per notifiche automatiche

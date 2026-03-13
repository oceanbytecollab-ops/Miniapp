# Tennis Predictions Mini App - PRD

## Problem Statement
Mini web app professionale per pronostici tennis ottimizzata per Telegram WebApp mobile. L'app permette agli utenti di vedere pronostici dopo una pubblicità simulata, guadagnare guardando ads, e ritirare i guadagni in TON.

## User Personas
1. **Scommettitore Tennis** - Cerca pronostici affidabili per le partite
2. **Admin/Tipster** - Gestisce tornei, partite e pronostici
3. **Utente Earning** - Guarda ads per guadagnare e ritirare in TON

## Core Requirements
- Mobile-first design (max-w-md container)
- Tema chiaro/scuro
- Lingua IT/EN
- Sistema ads (5 sec countdown) per sbloccare pronostici
- Pannello admin protetto
- Sistema "Watch Ads & Earn" con prelievi TON

## What's Been Implemented

### 13/03/2026 - Fix Critical Bug + Telegram Bot + Referral System + Miami Open + Traduzioni
- ✅ **Fix Progresso Condiviso** - Risolto bug critico dove utenti senza Telegram condividevano lo stesso progresso
- ✅ **Telegram Bot Welcome Message** - Bot risponde a /start con messaggio di benvenuto (webhook integrato)
- ✅ **Sistema Referral Completo** - Invita amici e guadagna commissioni (bonus $0.05/$0.02, 10% commissioni)
- ✅ **Modalità Notte Forzata** - Rimosso toggle tema, solo dark mode
- ✅ **Miami Open** - Aggiunto nuovo torneo con logo ufficiale
  - Disponibile nella barra tornei sidebar
  - Selezionabile nel pannello admin per partite e multiple
  - Notifiche Telegram per pronostici con nome torneo
- ✅ **Notifiche Multiple** - Aggiunte notifiche Telegram quando si crea una schedina multipla
- ✅ **Traduzioni Home Complete** - Tradotti tutti i testi hardcoded in inglese:
  - "FOLLOW TELEGRAM CHANNEL", "Your Balance", "Earn", "Total Profit", "Won/Lost"
  - "Profit History", "Bookmaker Bonuses", "No data yet", etc.

### 11/03/2026 - Fix Ads & TON Live Price & Reset Automatico
- ✅ **Prezzo TON Live** - Integrazione CryptoCompare API per prezzo real-time (era hardcoded a $5.50)
- ✅ **Fix Monetag Ads (Task 1)** - Aggiunto timeout 3s e fallback automatico se l'ad non carica
- ✅ **Fix RichPartners Ads (Task 2)** - Implementato metodo corretto con `process()`
  - ⚠️ **NOTA**: RichPartners funziona SOLO dentro Telegram (richiede Telegram ID)
  - Fuori da Telegram, usa automaticamente il fallback simulato
- ✅ **Reset Automatico Task 24h** - Ogni 24 ore le task si azzerano permettendo di riguadagnare
  - Timer visibile nella pagina Guadagna
  - Il balance totale NON viene resettato, solo i progressi delle task

### 10/03/2026 - Watch Ads & Earn + TON Connect
- ✅ **Pagina Guadagna** - Nuova sezione per guardare ads e guadagnare
- ✅ **Task System** - 5 task (Task 1: Monetag, Task 2: RichPartners, Task 3-5: Coming Soon)
- ✅ **TON Connect** - Integrazione wallet TON per prelievi
- ✅ **Sistema Prelievi** - Richieste prelievo gestite da admin
- ✅ **Tab Prelievi Admin** - Nuovo tab per approvare/rifiutare prelievi

### Frontend (React + TailwindCSS + Framer Motion)
- ✅ Header con avatar, nome tipster, toggle tema/lingua, pulsante Telegram
- ✅ **Bottom Navigation Premium** - 3 pulsanti (HOME, PRONOSTICI, GUADAGNA)
- ✅ Home Page con Hero section, statistiche Win Rate/ROI/Pronostici
- ✅ Sezione Bonus Bookmakers
- ✅ Sidebar tornei con animazione
- ✅ Pagina Pronostici con lista tornei
- ✅ Pagina Torneo con dropdown turni e card partite + schedine multiple
- ✅ Sistema Ads Unlock (Monetag + fallback)
- ✅ Pannello Admin completo (CRUD + Prelievi)
- ✅ **MultipleCard component** - Card per schedine accumulator
- ✅ **Grafico Storico Profitto** - Bar chart dinamico
- ✅ **EarnPage** - Pagina guadagni con task e TON wallet
- ✅ **Suono click globale** - Audio feedback su tutti i pulsanti

### Backend (FastAPI + MongoDB)
- ✅ API Tornei (CRUD)
- ✅ API Turni (CRUD con filtro per torneo)
- ✅ API Partite (CRUD con filtro per turno)
- ✅ API Multiples (CRUD con filtro per round_id)
- ✅ API Settings (bot token, channel ID)
- ✅ API Notifiche Telegram
- ✅ **API Earnings** - Gestione saldo utenti e progressi task
- ✅ **API Withdrawals** - Richieste prelievo TON
- ✅ **API TON Rate** - Prezzo TON live da CryptoCompare
- ✅ Admin Login (password: Ownato123!)

### Integrazioni
- **Monetag** - Zone ID: 10705421 (Task 1)
- **RichPartners** - Pub ID: 1004723, App ID: 6478 (Task 2)
- **TON Connect** - Wallet integration
- **CryptoCompare** - Prezzo TON live

## Prioritized Backlog

### P0 (Done)
- [x] Core app structure
- [x] CRUD APIs
- [x] Admin panel
- [x] Ads unlock system
- [x] Statistiche Win Rate/ROI
- [x] Schedine Multiple
- [x] Watch Ads & Earn system
- [x] TON Connect integration
- [x] Prezzo TON live
- [x] Fix ads providers
- [x] **Fix shared task progress bug** - Session ID univoco per utente

### P1 (In Verifica)
- [ ] Verificare fix scroll modal "multiple bet"
- [ ] Test ads in ambiente Telegram reale

### P2 (Future Enhancements)
- [ ] Refactoring AdminPage.jsx (split in componenti)
- [ ] Refactoring EarnPage.js (split in componenti)
- [ ] Push notifications native
- [ ] Multi-sport support

## Credentials
- **Admin URL**: /admin
- **Admin Password**: Ownato123!
- **Admin Telegram ID**: 7983244181

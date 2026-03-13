from fastapi import FastAPI, APIRouter, HTTPException, Depends
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import httpx

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# ==================== MODELS ====================

class Tournament(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    image_url: Optional[str] = None
    year: int = 2026
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TournamentCreate(BaseModel):
    name: str
    image_url: Optional[str] = None
    year: int = 2026

class Round(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tournament_id: str
    name: str
    order: int

class RoundCreate(BaseModel):
    tournament_id: str
    name: str
    order: int

class Match(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    tournament_id: str
    round_id: str
    player1: str
    player2: str
    prediction: str
    odds: Optional[float] = None  # Quota (es: 1.85)
    stake: Optional[float] = None  # Puntata in euro
    status: str = "pending"  # pending, won, lost
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class MatchCreate(BaseModel):
    tournament_id: str
    round_id: str
    player1: str
    player2: str
    prediction: str
    odds: Optional[float] = None
    stake: Optional[float] = None

class MatchUpdate(BaseModel):
    status: Optional[str] = None
    odds: Optional[float] = None
    stake: Optional[float] = None

class VIPUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    telegram_id: str
    username: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class VIPUserCreate(BaseModel):
    telegram_id: str
    username: Optional[str] = None

class AdminLogin(BaseModel):
    password: str

class TelegramNotification(BaseModel):
    message: str
    chat_id: Optional[str] = None

class Settings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = "app_settings"
    telegram_bot_token: Optional[str] = None
    telegram_channel_id: Optional[str] = None

class SettingsUpdate(BaseModel):
    telegram_bot_token: Optional[str] = None
    telegram_channel_id: Optional[str] = None

# ==================== TELEGRAM USERS ====================

class TelegramUser(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    telegram_id: str
    first_name: str = ""
    last_name: str = ""
    username: str = ""
    language_code: str = "it"
    first_access: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    last_access: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    access_count: int = 1

class TelegramUserRegister(BaseModel):
    telegram_id: str
    first_name: str = ""
    last_name: str = ""
    username: str = ""
    language_code: str = "it"

class AppStats(BaseModel):
    total_users: int
    total_accesses: int
    today_accesses: int

# ==================== MULTIPLE (SCHEDINE) ====================

class MultipleBet(BaseModel):
    """Single bet within a multiple"""
    player1: str
    player2: str
    prediction: str
    odds: Optional[float] = None
    tournament_name: str = ""

class Multiple(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str  # e.g., "Schedina del 08/03"
    tournament_id: Optional[str] = None  # Optional for legacy data
    round_id: Optional[str] = None  # Optional for legacy data
    bets: List[MultipleBet] = []
    total_odds: Optional[str] = None  # e.g., "5.50"
    stake: Optional[float] = None  # Puntata
    status: str = "pending"  # pending, won, lost
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    is_active: bool = True

class MultipleCreate(BaseModel):
    name: str
    tournament_id: str
    round_id: str
    bets: List[MultipleBet] = []
    total_odds: Optional[str] = None
    stake: Optional[float] = None

# ==================== EARNINGS MODELS ====================

AD_REWARD = 0.003  # Reward per ad watched
AD_COOLDOWN_SECONDS = 5  # Minimum seconds between ads
TASK_RESET_HOURS = 24  # Reset tasks every 24 hours

# Referral System Constants
REFERRAL_COMMISSION_RATE = 0.10  # 10% commission on referred user's ad earnings
REFERRAL_WELCOME_BONUS = 0.05  # $0.05 bonus for new user who uses referral
REFERRER_BONUS = 0.02  # $0.02 bonus for referrer when someone joins

TASK_REQUIREMENTS = {
    1: 30,
    2: 50,
    3: 30,
    4: 50,
    5: 30
}

def generate_referral_code(user_id: str) -> str:
    """Generate a unique referral code from user_id"""
    import hashlib
    hash_obj = hashlib.md5(user_id.encode())
    return hash_obj.hexdigest()[:8].upper()

class UserEarnings(BaseModel):
    model_config = ConfigDict(extra="ignore")
    user_id: str
    balance: float = 0.0
    total_ads_watched: int = 0
    task1_progress: int = 0
    task2_progress: int = 0
    task3_progress: int = 0
    task4_progress: int = 0
    task5_progress: int = 0
    last_ad_watched: Optional[datetime] = None
    last_task_reset: Optional[datetime] = None  # When tasks were last reset
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    # Referral fields
    referral_code: Optional[str] = None  # User's unique referral code
    referred_by: Optional[str] = None  # User ID of who referred this user
    referral_earnings: float = 0.0  # Total earned from referrals
    referral_count: int = 0  # Number of users referred

class WatchAdRequest(BaseModel):
    user_id: str
    ad_completed: bool = True
    task_number: int = 1  # Which task the user is watching ads for

class WatchAdResponse(BaseModel):
    success: bool
    new_balance: float
    reward: float
    current_task: int
    task_progress: int
    task_total: int
    total_ads_watched: int
    message: str
    # Individual task progresses for frontend sync
    task1_progress: int = 0
    task2_progress: int = 0
    task3_progress: int = 0
    task4_progress: int = 0
    task5_progress: int = 0

class WithdrawalRequest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    telegram_username: Optional[str] = None
    wallet_address: str
    amount_usd: float
    amount_ton: float
    status: str = "pending"  # pending, approved, rejected, completed
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class WithdrawalRequestCreate(BaseModel):
    user_id: str
    telegram_username: Optional[str] = None
    wallet_address: str
    amount_usd: float

# TON conversion rate - fetched live from CoinGecko
TON_USD_RATE_FALLBACK = 5.50  # Fallback rate if API fails

# ==================== ADMIN PASSWORD ====================
ADMIN_PASSWORD = os.environ.get('ADMIN_PASSWORD', 'change_me_in_production')

# ==================== API ROUTES ====================

@api_router.get("/")
async def root():
    return {"message": "Tennis Predictions API"}

# ==================== TOURNAMENTS ====================

@api_router.get("/tournaments", response_model=List[Tournament])
async def get_tournaments():
    tournaments = await db.tournaments.find({}, {"_id": 0, "id": 1, "name": 1, "image_url": 1, "year": 1, "created_at": 1}).to_list(100)
    for t in tournaments:
        if isinstance(t.get('created_at'), str):
            t['created_at'] = datetime.fromisoformat(t['created_at'])
    return tournaments

@api_router.get("/tournaments/{tournament_id}", response_model=Tournament)
async def get_tournament(tournament_id: str):
    tournament = await db.tournaments.find_one({"id": tournament_id}, {"_id": 0})
    if not tournament:
        raise HTTPException(status_code=404, detail="Tournament not found")
    if isinstance(tournament.get('created_at'), str):
        tournament['created_at'] = datetime.fromisoformat(tournament['created_at'])
    return tournament

@api_router.post("/tournaments", response_model=Tournament)
async def create_tournament(input: TournamentCreate):
    tournament = Tournament(**input.model_dump())
    doc = tournament.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.tournaments.insert_one(doc)
    return tournament

@api_router.delete("/tournaments/{tournament_id}")
async def delete_tournament(tournament_id: str):
    result = await db.tournaments.delete_one({"id": tournament_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Tournament not found")
    # Delete related rounds and matches
    await db.rounds.delete_many({"tournament_id": tournament_id})
    await db.matches.delete_many({"tournament_id": tournament_id})
    return {"message": "Tournament deleted"}

# ==================== ROUNDS ====================

@api_router.get("/rounds", response_model=List[Round])
async def get_rounds(tournament_id: Optional[str] = None):
    query = {"tournament_id": tournament_id} if tournament_id else {}
    rounds = await db.rounds.find(query, {"_id": 0, "id": 1, "tournament_id": 1, "name": 1, "order": 1}).sort("order", 1).to_list(100)
    return rounds

@api_router.post("/rounds", response_model=Round)
async def create_round(input: RoundCreate):
    round_obj = Round(**input.model_dump())
    doc = round_obj.model_dump()
    await db.rounds.insert_one(doc)
    return round_obj

@api_router.delete("/rounds/{round_id}")
async def delete_round(round_id: str):
    result = await db.rounds.delete_one({"id": round_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Round not found")
    await db.matches.delete_many({"round_id": round_id})
    return {"message": "Round deleted"}

# ==================== MATCHES ====================

@api_router.get("/matches", response_model=List[Match])
async def get_matches(tournament_id: Optional[str] = None, round_id: Optional[str] = None):
    query = {}
    if tournament_id:
        query["tournament_id"] = tournament_id
    if round_id:
        query["round_id"] = round_id
    matches = await db.matches.find(query, {"_id": 0, "id": 1, "tournament_id": 1, "round_id": 1, "player1": 1, "player2": 1, "prediction": 1, "odds": 1, "stake": 1, "status": 1, "created_at": 1}).to_list(100)
    for m in matches:
        if isinstance(m.get('created_at'), str):
            m['created_at'] = datetime.fromisoformat(m['created_at'])
    return matches

@api_router.post("/matches", response_model=Match)
async def create_match(input: MatchCreate):
    match = Match(**input.model_dump())
    doc = match.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.matches.insert_one(doc)
    return match

@api_router.delete("/matches/{match_id}")
async def delete_match(match_id: str):
    result = await db.matches.delete_one({"id": match_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Match not found")
    return {"message": "Match deleted"}

@api_router.put("/matches/{match_id}", response_model=Match)
async def update_match(match_id: str, input: MatchUpdate):
    update_data = {k: v for k, v in input.model_dump().items() if v is not None}
    if not update_data:
        raise HTTPException(status_code=400, detail="No data to update")
    
    result = await db.matches.update_one(
        {"id": match_id},
        {"$set": update_data}
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Match not found")
    
    updated = await db.matches.find_one({"id": match_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.get("/stats/betting")
async def get_betting_stats():
    """Get betting statistics for the candlestick chart (includes matches AND multiples)"""
    # Get all matches with results (won or lost)
    matches = await db.matches.find(
        {"status": {"$in": ["won", "lost"]}},
        {"_id": 0, "player1": 1, "player2": 1, "status": 1, "odds": 1, "stake": 1, "created_at": 1}
    ).sort("created_at", 1).to_list(200)
    
    # Get all multiples with results (won or lost)
    multiples = await db.multiples.find(
        {"status": {"$in": ["won", "lost"]}},
        {"_id": 0, "name": 1, "status": 1, "total_odds": 1, "stake": 1, "created_at": 1}
    ).sort("created_at", 1).to_list(200)
    
    total_bets = 0
    won_bets = 0
    lost_bets = 0
    total_stake = 0.0
    total_profit = 0.0
    cumulative_profit = 0.0
    
    # Data for candlestick chart (each bet is a data point)
    chart_data = []
    
    # Combine and sort all bets by date
    all_bets = []
    
    for match in matches:
        if isinstance(match.get('created_at'), str):
            match['created_at'] = datetime.fromisoformat(match['created_at'])
        all_bets.append({
            "type": "match",
            "name": f"{match.get('player1', '')} vs {match.get('player2', '')}",
            "status": match.get('status', 'pending'),
            "odds": match.get('odds', 0) or 0,
            "stake": match.get('stake', 0) or 0,
            "created_at": match.get('created_at')
        })
    
    for multiple in multiples:
        if isinstance(multiple.get('created_at'), str):
            multiple['created_at'] = datetime.fromisoformat(multiple['created_at'])
        # Parse total_odds from string to float
        try:
            odds = float(multiple.get('total_odds', 0) or 0)
        except (ValueError, TypeError):
            odds = 0
        all_bets.append({
            "type": "multiple",
            "name": f"🎯 {multiple.get('name', 'Multipla')}",
            "status": multiple.get('status', 'pending'),
            "odds": odds,
            "stake": multiple.get('stake', 0) or 0,
            "created_at": multiple.get('created_at')
        })
    
    # Sort all bets by date
    all_bets.sort(key=lambda x: x['created_at'] if x['created_at'] else datetime.min.replace(tzinfo=timezone.utc))
    
    for bet in all_bets:
        stake = bet['stake']
        odds = bet['odds']
        status = bet['status']
        
        if stake > 0:
            total_bets += 1
            total_stake += stake
            
            if status == 'won':
                won_bets += 1
                profit = (odds * stake) - stake  # Profitto netto
                cumulative_profit += profit
            elif status == 'lost':
                lost_bets += 1
                profit = -stake  # Perdita
                cumulative_profit += profit
            else:
                profit = 0
            
            # Add data point for chart
            chart_data.append({
                "date": bet['created_at'].isoformat() if bet['created_at'] else None,
                "match": bet['name'],
                "status": status,
                "stake": stake,
                "odds": odds,
                "profit": round(profit, 2),
                "cumulative": round(cumulative_profit, 2)
            })
    
    # Calculate ROI and win rate
    win_rate = (won_bets / total_bets * 100) if total_bets > 0 else 0
    roi = (cumulative_profit / total_stake * 100) if total_stake > 0 else 0
    
    return {
        "total_bets": total_bets,
        "won_bets": won_bets,
        "lost_bets": lost_bets,
        "win_rate": round(win_rate, 1),
        "total_stake": round(total_stake, 2),
        "total_profit": round(cumulative_profit, 2),
        "roi": round(roi, 1),
        "chart_data": chart_data
    }

# ==================== VIP USERS ====================

@api_router.get("/vip-users", response_model=List[VIPUser])
async def get_vip_users():
    users = await db.vip_users.find({}, {"_id": 0, "id": 1, "telegram_id": 1, "username": 1, "is_active": 1, "created_at": 1}).to_list(100)
    for u in users:
        if isinstance(u.get('created_at'), str):
            u['created_at'] = datetime.fromisoformat(u['created_at'])
    return users

@api_router.post("/vip-users", response_model=VIPUser)
async def create_vip_user(input: VIPUserCreate):
    # Check if user already exists
    existing = await db.vip_users.find_one({"telegram_id": input.telegram_id}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="VIP user already exists")
    user = VIPUser(**input.model_dump())
    doc = user.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.vip_users.insert_one(doc)
    return user

@api_router.get("/vip-users/check/{telegram_id}")
async def check_vip_status(telegram_id: str):
    user = await db.vip_users.find_one({"telegram_id": telegram_id, "is_active": True}, {"_id": 0})
    return {"is_vip": user is not None}

@api_router.delete("/vip-users/{user_id}")
async def delete_vip_user(user_id: str):
    result = await db.vip_users.delete_one({"id": user_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="VIP user not found")
    return {"message": "VIP user deleted"}

# ==================== ADMIN ====================

@api_router.post("/admin/login")
async def admin_login(input: AdminLogin):
    if input.password == ADMIN_PASSWORD:
        return {"success": True, "token": "admin_authenticated"}
    raise HTTPException(status_code=401, detail="Invalid password")

# ==================== SETTINGS ====================

@api_router.get("/settings", response_model=Settings)
async def get_settings():
    settings = await db.settings.find_one({"id": "app_settings"}, {"_id": 0})
    if not settings:
        return Settings()
    return settings

@api_router.put("/settings", response_model=Settings)
async def update_settings(input: SettingsUpdate):
    settings_data = input.model_dump(exclude_none=True)
    settings_data["id"] = "app_settings"
    await db.settings.update_one(
        {"id": "app_settings"},
        {"$set": settings_data},
        upsert=True
    )
    updated = await db.settings.find_one({"id": "app_settings"}, {"_id": 0})
    return updated

# ==================== TELEGRAM NOTIFICATIONS ====================

@api_router.post("/notify")
async def send_telegram_notification(input: TelegramNotification):
    settings = await db.settings.find_one({"id": "app_settings"}, {"_id": 0})
    
    if not settings or not settings.get("telegram_bot_token"):
        raise HTTPException(status_code=400, detail="Telegram bot token not configured")
    
    chat_id = input.chat_id or settings.get("telegram_channel_id")
    if not chat_id:
        raise HTTPException(status_code=400, detail="Chat ID not provided")
    
    bot_token = settings["telegram_bot_token"]
    url = f"https://api.telegram.org/bot{bot_token}/sendMessage"
    
    try:
        async with httpx.AsyncClient() as client:
            response = await client.post(url, json={
                "chat_id": chat_id,
                "text": input.message,
                "parse_mode": "HTML"
            })
            if response.status_code != 200:
                logger.error(f"Telegram API error: {response.text}")
                raise HTTPException(status_code=500, detail="Failed to send Telegram notification")
            return {"success": True, "message": "Notification sent"}
    except Exception as e:
        logger.error(f"Error sending Telegram notification: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# ==================== TELEGRAM USERS (WebApp Auth) ====================

@api_router.post("/telegram-users/register", response_model=TelegramUser)
async def register_telegram_user(input: TelegramUserRegister):
    """Register or update a Telegram user when they open the mini app"""
    existing = await db.telegram_users.find_one({"telegram_id": input.telegram_id}, {"_id": 0})
    
    now = datetime.now(timezone.utc)
    
    if existing:
        # User exists - update last_access and increment access_count
        await db.telegram_users.update_one(
            {"telegram_id": input.telegram_id},
            {
                "$set": {
                    "last_access": now.isoformat(),
                    "first_name": input.first_name,
                    "last_name": input.last_name,
                    "username": input.username,
                    "language_code": input.language_code,
                },
                "$inc": {"access_count": 1}
            }
        )
        updated = await db.telegram_users.find_one({"telegram_id": input.telegram_id}, {"_id": 0})
        if isinstance(updated.get('first_access'), str):
            updated['first_access'] = datetime.fromisoformat(updated['first_access'])
        if isinstance(updated.get('last_access'), str):
            updated['last_access'] = datetime.fromisoformat(updated['last_access'])
        return updated
    else:
        # New user - create record
        user = TelegramUser(
            telegram_id=input.telegram_id,
            first_name=input.first_name,
            last_name=input.last_name,
            username=input.username,
            language_code=input.language_code,
            first_access=now,
            last_access=now,
            access_count=1
        )
        doc = user.model_dump()
        doc['first_access'] = doc['first_access'].isoformat()
        doc['last_access'] = doc['last_access'].isoformat()
        await db.telegram_users.insert_one(doc)
        return user

@api_router.get("/telegram-users", response_model=List[TelegramUser])
async def get_telegram_users():
    """Get all registered Telegram users"""
    users = await db.telegram_users.find({}, {"_id": 0, "id": 1, "telegram_id": 1, "first_name": 1, "last_name": 1, "username": 1, "access_count": 1, "first_access": 1, "last_access": 1}).sort("last_access", -1).to_list(100)
    for u in users:
        if isinstance(u.get('first_access'), str):
            u['first_access'] = datetime.fromisoformat(u['first_access'])
        if isinstance(u.get('last_access'), str):
            u['last_access'] = datetime.fromisoformat(u['last_access'])
    return users

@api_router.get("/telegram-users/stats", response_model=AppStats)
async def get_app_stats():
    """Get app statistics: total users, total accesses"""
    # Count total users
    total_users = await db.telegram_users.count_documents({})
    
    # Sum all access_count
    pipeline = [
        {"$group": {"_id": None, "total": {"$sum": "$access_count"}}}
    ]
    result = await db.telegram_users.aggregate(pipeline).to_list(1)
    total_accesses = result[0]["total"] if result else 0
    
    # Count today's accesses (users who accessed today)
    today_start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    today_accesses = await db.telegram_users.count_documents({
        "last_access": {"$gte": today_start.isoformat()}
    })
    
    return AppStats(
        total_users=total_users,
        total_accesses=total_accesses,
        today_accesses=today_accesses
    )

# ==================== MULTIPLE (SCHEDINE) ====================

@api_router.get("/multiples", response_model=List[Multiple])
async def get_multiples(active_only: bool = False, round_id: Optional[str] = None):
    """Get all multiples, optionally filtered by round_id"""
    query = {}
    if active_only:
        query["is_active"] = True
    if round_id:
        query["round_id"] = round_id
    multiples = await db.multiples.find(query, {"_id": 0, "id": 1, "name": 1, "tournament_id": 1, "round_id": 1, "bets": 1, "total_odds": 1, "created_at": 1, "is_active": 1}).sort("created_at", -1).to_list(100)
    for m in multiples:
        if isinstance(m.get('created_at'), str):
            m['created_at'] = datetime.fromisoformat(m['created_at'])
    return multiples

@api_router.get("/multiples/{multiple_id}", response_model=Multiple)
async def get_multiple(multiple_id: str):
    multiple = await db.multiples.find_one({"id": multiple_id}, {"_id": 0})
    if not multiple:
        raise HTTPException(status_code=404, detail="Multiple not found")
    if isinstance(multiple.get('created_at'), str):
        multiple['created_at'] = datetime.fromisoformat(multiple['created_at'])
    return multiple

@api_router.post("/multiples", response_model=Multiple)
async def create_multiple(input: MultipleCreate):
    multiple = Multiple(**input.model_dump())
    doc = multiple.model_dump()
    doc['created_at'] = doc['created_at'].isoformat()
    await db.multiples.insert_one(doc)
    return multiple

@api_router.put("/multiples/{multiple_id}", response_model=Multiple)
async def update_multiple(multiple_id: str, input: MultipleCreate):
    existing = await db.multiples.find_one({"id": multiple_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Multiple not found")
    
    update_data = input.model_dump()
    await db.multiples.update_one(
        {"id": multiple_id},
        {"$set": update_data}
    )
    updated = await db.multiples.find_one({"id": multiple_id}, {"_id": 0})
    if isinstance(updated.get('created_at'), str):
        updated['created_at'] = datetime.fromisoformat(updated['created_at'])
    return updated

@api_router.delete("/multiples/{multiple_id}")
async def delete_multiple(multiple_id: str):
    result = await db.multiples.delete_one({"id": multiple_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Multiple not found")
    return {"message": "Multiple deleted"}

@api_router.patch("/multiples/{multiple_id}/toggle")
async def toggle_multiple(multiple_id: str):
    """Toggle active status of a multiple"""
    existing = await db.multiples.find_one({"id": multiple_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Multiple not found")
    
    new_status = not existing.get("is_active", True)
    await db.multiples.update_one(
        {"id": multiple_id},
        {"$set": {"is_active": new_status}}
    )
    return {"is_active": new_status}

@api_router.patch("/multiples/{multiple_id}/status")
async def update_multiple_status(multiple_id: str, status: str, stake: Optional[float] = None):
    """Update status of a multiple (pending, won, lost)"""
    if status not in ["pending", "won", "lost"]:
        raise HTTPException(status_code=400, detail="Invalid status. Must be: pending, won, lost")
    
    existing = await db.multiples.find_one({"id": multiple_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Multiple not found")
    
    update_data = {"status": status}
    if stake is not None:
        update_data["stake"] = stake
    
    await db.multiples.update_one(
        {"id": multiple_id},
        {"$set": update_data}
    )
    
    updated = await db.multiples.find_one({"id": multiple_id}, {"_id": 0})
    return updated

# ==================== ADSGRAM REWARD CALLBACK ====================
class AdsgramRewardRequest(BaseModel):
    model_config = ConfigDict(extra="allow")
    user_id: Optional[str] = None
    reward: Optional[str] = None
    event_id: Optional[str] = None

@api_router.post("/adsgram/reward")
async def adsgram_reward_callback(request: AdsgramRewardRequest):
    """
    Callback endpoint for Adsgram when user completes watching an ad.
    Adsgram will call this URL to confirm the reward.
    """
    logger.info(f"Adsgram reward callback received: user_id={request.user_id}, reward={request.reward}, event_id={request.event_id}")
    
    # Log the reward event (optional: save to database for tracking)
    try:
        await db.ad_rewards.insert_one({
            "id": str(uuid.uuid4()),
            "user_id": request.user_id,
            "reward": request.reward,
            "event_id": request.event_id,
            "source": "adsgram",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    except Exception as e:
        logger.error(f"Error saving reward: {e}")
    
    # Return success response (Adsgram expects 200 OK)
    return {"success": True, "message": "Reward processed"}

@api_router.get("/adsgram/reward")
async def adsgram_reward_callback_get(user_id: Optional[str] = None, reward: Optional[str] = None, event_id: Optional[str] = None):
    """
    GET version of the callback (some ad networks use GET instead of POST)
    """
    logger.info(f"Adsgram reward callback (GET): user_id={user_id}, reward={reward}, event_id={event_id}")
    
    try:
        await db.ad_rewards.insert_one({
            "id": str(uuid.uuid4()),
            "user_id": user_id,
            "reward": reward,
            "event_id": event_id,
            "source": "adsgram",
            "created_at": datetime.now(timezone.utc).isoformat()
        })
    except Exception as e:
        logger.error(f"Error saving reward: {e}")
    
    return {"success": True, "message": "Reward processed"}

# ==================== EARNINGS API ====================

async def check_and_reset_tasks(earnings: dict, user_id: str) -> dict:
    """Check if 24 hours have passed and reset tasks if needed"""
    now = datetime.now(timezone.utc)
    last_reset = earnings.get('last_task_reset')
    
    if last_reset:
        if isinstance(last_reset, str):
            last_reset = datetime.fromisoformat(last_reset.replace('Z', '+00:00'))
        
        hours_since_reset = (now - last_reset).total_seconds() / 3600
        
        if hours_since_reset >= TASK_RESET_HOURS:
            # Reset all task progress (but keep balance and total_ads_watched)
            await db.earnings.update_one(
                {"user_id": user_id},
                {"$set": {
                    "task1_progress": 0,
                    "task2_progress": 0,
                    "task3_progress": 0,
                    "task4_progress": 0,
                    "task5_progress": 0,
                    "last_task_reset": now.isoformat()
                }}
            )
            # Update local copy
            earnings['task1_progress'] = 0
            earnings['task2_progress'] = 0
            earnings['task3_progress'] = 0
            earnings['task4_progress'] = 0
            earnings['task5_progress'] = 0
            earnings['last_task_reset'] = now.isoformat()
            logger.info(f"Tasks reset for user {user_id} after {hours_since_reset:.1f} hours")
    else:
        # First time - set the reset timestamp
        await db.earnings.update_one(
            {"user_id": user_id},
            {"$set": {"last_task_reset": now.isoformat()}}
        )
        earnings['last_task_reset'] = now.isoformat()
    
    return earnings

@api_router.get("/earnings/{user_id}")
async def get_user_earnings(user_id: str):
    """Get user earnings and progress"""
    earnings = await db.earnings.find_one({"user_id": user_id}, {"_id": 0})
    
    if not earnings:
        # Create new user earnings record with referral code
        now = datetime.now(timezone.utc)
        referral_code = generate_referral_code(user_id)
        earnings = UserEarnings(
            user_id=user_id, 
            last_task_reset=now,
            referral_code=referral_code
        ).model_dump()
        earnings['created_at'] = earnings['created_at'].isoformat()
        earnings['last_task_reset'] = now.isoformat()
        if earnings.get('last_ad_watched'):
            earnings['last_ad_watched'] = earnings['last_ad_watched'].isoformat()
        await db.earnings.insert_one(earnings)
        # Remove MongoDB _id from the response (insert_one mutates the dict)
        earnings.pop('_id', None)
    else:
        # Generate referral code if user doesn't have one
        if not earnings.get('referral_code'):
            referral_code = generate_referral_code(user_id)
            await db.earnings.update_one(
                {"user_id": user_id},
                {"$set": {"referral_code": referral_code}}
            )
            earnings['referral_code'] = referral_code
        
        # Check if tasks need to be reset (24h passed)
        earnings = await check_and_reset_tasks(earnings, user_id)
    
    # Calculate time until next reset
    last_reset = earnings.get('last_task_reset')
    next_reset_hours = TASK_RESET_HOURS
    if last_reset:
        if isinstance(last_reset, str):
            last_reset = datetime.fromisoformat(last_reset.replace('Z', '+00:00'))
        hours_since_reset = (datetime.now(timezone.utc) - last_reset).total_seconds() / 3600
        next_reset_hours = max(0, TASK_RESET_HOURS - hours_since_reset)
    
    # Calculate current active task
    current_task = 1
    task_progress = earnings.get('task1_progress', 0)
    task_total = TASK_REQUIREMENTS[1]
    
    if earnings.get('task1_progress', 0) >= TASK_REQUIREMENTS[1]:
        current_task = 2
        task_progress = earnings.get('task2_progress', 0)
        task_total = TASK_REQUIREMENTS[2]
    if earnings.get('task2_progress', 0) >= TASK_REQUIREMENTS[2]:
        current_task = 3
        task_progress = earnings.get('task3_progress', 0)
        task_total = TASK_REQUIREMENTS[3]
    if earnings.get('task3_progress', 0) >= TASK_REQUIREMENTS[3]:
        current_task = 4
        task_progress = earnings.get('task4_progress', 0)
        task_total = TASK_REQUIREMENTS[4]
    if earnings.get('task4_progress', 0) >= TASK_REQUIREMENTS[4]:
        current_task = 5
        task_progress = earnings.get('task5_progress', 0)
        task_total = TASK_REQUIREMENTS[5]
    if earnings.get('task5_progress', 0) >= TASK_REQUIREMENTS[5]:
        current_task = 6  # All tasks completed
        task_progress = 0
        task_total = 0
    
    return {
        **earnings,
        "current_task": current_task,
        "task_progress": task_progress,
        "task_total": task_total,
        "ad_reward": AD_REWARD,
        "next_reset_hours": round(next_reset_hours, 1),
        "reset_hours": TASK_RESET_HOURS
    }

@api_router.post("/earnings/watch-ad", response_model=WatchAdResponse)
async def watch_ad(request: WatchAdRequest):
    """Record ad watched and update balance"""
    if not request.ad_completed:
        raise HTTPException(status_code=400, detail="Ad must be completed to receive reward")
    
    # Validate task number
    if request.task_number < 1 or request.task_number > 5:
        raise HTTPException(status_code=400, detail="Invalid task number")
    
    # Get or create user earnings
    earnings = await db.earnings.find_one({"user_id": request.user_id}, {"_id": 0})
    
    if not earnings:
        earnings = UserEarnings(user_id=request.user_id).model_dump()
        earnings['created_at'] = earnings['created_at'].isoformat()
        earnings['last_ad_watched'] = None
        await db.earnings.insert_one(earnings)
    
    # Check cooldown
    last_ad = earnings.get('last_ad_watched')
    if last_ad:
        if isinstance(last_ad, str):
            last_ad = datetime.fromisoformat(last_ad.replace('Z', '+00:00'))
        time_diff = (datetime.now(timezone.utc) - last_ad).total_seconds()
        if time_diff < AD_COOLDOWN_SECONDS:
            raise HTTPException(
                status_code=429, 
                detail=f"Please wait {int(AD_COOLDOWN_SECONDS - time_diff)} seconds before watching another ad"
            )
    
    # Use the task number from the request
    current_task = request.task_number
    task_field = f"task{current_task}_progress"
    
    # Update earnings
    new_balance = round(earnings.get('balance', 0) + AD_REWARD, 3)
    new_total_ads = earnings.get('total_ads_watched', 0) + 1
    
    current_progress = earnings.get(task_field, 0)
    new_progress = current_progress + 1
    
    update_data = {
        "balance": new_balance,
        "total_ads_watched": new_total_ads,
        "last_ad_watched": datetime.now(timezone.utc).isoformat(),
        task_field: new_progress
    }
    
    await db.earnings.update_one(
        {"user_id": request.user_id},
        {"$set": update_data}
    )
    
    # ===== REFERRAL COMMISSION =====
    # If this user was referred by someone, give the referrer a commission
    referred_by = earnings.get('referred_by')
    if referred_by:
        referral_commission = round(AD_REWARD * REFERRAL_COMMISSION_RATE, 6)
        # Update referrer's balance and referral_earnings
        await db.earnings.update_one(
            {"user_id": referred_by},
            {
                "$inc": {
                    "balance": referral_commission,
                    "referral_earnings": referral_commission
                }
            }
        )
        logger.info(f"Referral commission ${referral_commission:.6f} credited to {referred_by}")
    
    # Calculate task info for response
    task_total = TASK_REQUIREMENTS.get(current_task, 0)
    task_progress = new_progress
    
    # Check if task was just completed
    message = f"+${AD_REWARD:.3f} guadagnato!"
    if task_progress >= task_total:
        message = f"🎉 Task {current_task} completata! +${AD_REWARD:.3f}"
    
    return WatchAdResponse(
        success=True,
        new_balance=new_balance,
        reward=AD_REWARD,
        current_task=current_task,
        task_progress=task_progress,
        task_total=task_total,
        total_ads_watched=new_total_ads,
        message=message,
        # Include all task progresses for frontend sync
        task1_progress=update_data.get('task1_progress', earnings.get('task1_progress', 0)),
        task2_progress=update_data.get('task2_progress', earnings.get('task2_progress', 0)),
        task3_progress=update_data.get('task3_progress', earnings.get('task3_progress', 0)),
        task4_progress=update_data.get('task4_progress', earnings.get('task4_progress', 0)),
        task5_progress=update_data.get('task5_progress', earnings.get('task5_progress', 0))
    )

@api_router.get("/earnings/leaderboard")
async def get_leaderboard():
    """Get top earners"""
    top_users = await db.earnings.find(
        {},
        {"_id": 0, "user_id": 1, "balance": 1, "total_ads_watched": 1}
    ).sort("balance", -1).limit(10).to_list(10)
    return top_users

# ==================== REFERRAL API ====================

class ApplyReferralRequest(BaseModel):
    user_id: str
    referral_code: str

@api_router.post("/referral/apply")
async def apply_referral_code(request: ApplyReferralRequest):
    """Apply a referral code for a new user"""
    # Get the user who is applying the code
    user_earnings = await db.earnings.find_one({"user_id": request.user_id}, {"_id": 0})
    
    if not user_earnings:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Check if user already has a referrer
    if user_earnings.get('referred_by'):
        raise HTTPException(status_code=400, detail="Hai già utilizzato un codice referral")
    
    # Check if user is trying to use their own code
    if user_earnings.get('referral_code') == request.referral_code.upper():
        raise HTTPException(status_code=400, detail="Non puoi usare il tuo stesso codice")
    
    # Find the referrer by their code
    referrer = await db.earnings.find_one(
        {"referral_code": request.referral_code.upper()}, 
        {"_id": 0}
    )
    
    if not referrer:
        raise HTTPException(status_code=404, detail="Codice referral non valido")
    
    referrer_id = referrer.get('user_id')
    
    # Apply the referral
    # 1. Update the new user with referred_by and give welcome bonus
    new_user_balance = round(user_earnings.get('balance', 0) + REFERRAL_WELCOME_BONUS, 3)
    await db.earnings.update_one(
        {"user_id": request.user_id},
        {"$set": {
            "referred_by": referrer_id,
            "balance": new_user_balance
        }}
    )
    
    # 2. Update the referrer: increment referral_count and give bonus
    referrer_new_balance = round(referrer.get('balance', 0) + REFERRER_BONUS, 3)
    await db.earnings.update_one(
        {"user_id": referrer_id},
        {
            "$inc": {"referral_count": 1},
            "$set": {"balance": referrer_new_balance}
        }
    )
    
    logger.info(f"Referral applied: {request.user_id} referred by {referrer_id}")
    
    return {
        "success": True,
        "message": f"Codice applicato! Hai ricevuto ${REFERRAL_WELCOME_BONUS:.2f} di bonus!",
        "welcome_bonus": REFERRAL_WELCOME_BONUS,
        "new_balance": new_user_balance
    }

@api_router.get("/referral/stats/{user_id}")
async def get_referral_stats(user_id: str):
    """Get referral statistics for a user"""
    earnings = await db.earnings.find_one({"user_id": user_id}, {"_id": 0})
    
    if not earnings:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Get list of referred users
    referred_users = await db.earnings.find(
        {"referred_by": user_id},
        {"_id": 0, "user_id": 1, "total_ads_watched": 1, "created_at": 1}
    ).to_list(100)
    
    return {
        "referral_code": earnings.get('referral_code', ''),
        "referral_count": earnings.get('referral_count', 0),
        "referral_earnings": round(earnings.get('referral_earnings', 0), 3),
        "commission_rate": REFERRAL_COMMISSION_RATE,
        "welcome_bonus": REFERRAL_WELCOME_BONUS,
        "referrer_bonus": REFERRER_BONUS,
        "referred_users": referred_users
    }

@api_router.get("/referral/leaderboard")
async def get_referral_leaderboard():
    """Get top referrers"""
    top_referrers = await db.earnings.find(
        {"referral_count": {"$gt": 0}},
        {"_id": 0, "user_id": 1, "referral_count": 1, "referral_earnings": 1}
    ).sort("referral_count", -1).limit(10).to_list(10)
    return top_referrers

# ==================== WITHDRAWAL API ====================

@api_router.post("/withdrawals/request")
async def create_withdrawal_request(request: WithdrawalRequestCreate):
    """Create a withdrawal request"""
    # Get user earnings to verify balance
    earnings = await db.earnings.find_one({"user_id": request.user_id}, {"_id": 0})
    
    if not earnings:
        raise HTTPException(status_code=404, detail="User not found")
    
    current_balance = earnings.get('balance', 0)
    
    if request.amount_usd <= 0:
        raise HTTPException(status_code=400, detail="Amount must be positive")
    
    if request.amount_usd > current_balance:
        raise HTTPException(status_code=400, detail="Insufficient balance")
    
    # Get live TON rate
    ton_rate = TON_USD_RATE_FALLBACK
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                "https://min-api.cryptocompare.com/data/price",
                params={"fsym": "TON", "tsyms": "USD"}
            )
            if response.status_code == 200:
                data = response.json()
                rate = data.get("USD")
                if rate and rate > 0:
                    ton_rate = rate
    except Exception as e:
        logger.error(f"Error fetching TON rate for withdrawal: {e}")
    
    # Convert USD to TON
    amount_ton = round(request.amount_usd / ton_rate, 6)
    
    # Create withdrawal request
    withdrawal = WithdrawalRequest(
        user_id=request.user_id,
        telegram_username=request.telegram_username,
        wallet_address=request.wallet_address,
        amount_usd=request.amount_usd,
        amount_ton=amount_ton
    )
    
    withdrawal_dict = withdrawal.model_dump()
    withdrawal_dict['created_at'] = withdrawal_dict['created_at'].isoformat()
    
    await db.withdrawals.insert_one(withdrawal_dict)
    
    # Deduct balance from user
    new_balance = round(current_balance - request.amount_usd, 3)
    await db.earnings.update_one(
        {"user_id": request.user_id},
        {"$set": {"balance": new_balance}}
    )
    
    return {
        "success": True,
        "withdrawal_id": withdrawal.id,
        "amount_usd": request.amount_usd,
        "amount_ton": amount_ton,
        "ton_rate": ton_rate,
        "new_balance": new_balance,
        "message": f"Richiesta di prelievo di {amount_ton:.6f} TON inviata!"
    }

@api_router.get("/withdrawals/user/{user_id}")
async def get_user_withdrawals(user_id: str):
    """Get all withdrawal requests for a user"""
    withdrawals = await db.withdrawals.find(
        {"user_id": user_id},
        {"_id": 0}
    ).sort("created_at", -1).to_list(50)
    return withdrawals

@api_router.get("/withdrawals/all")
async def get_all_withdrawals():
    """Get all withdrawal requests (admin)"""
    withdrawals = await db.withdrawals.find(
        {},
        {"_id": 0}
    ).sort("created_at", -1).to_list(100)
    return withdrawals

@api_router.patch("/withdrawals/{withdrawal_id}/status")
async def update_withdrawal_status(withdrawal_id: str, status: str):
    """Update withdrawal request status (admin)"""
    if status not in ["pending", "approved", "rejected", "completed"]:
        raise HTTPException(status_code=400, detail="Invalid status")
    
    existing = await db.withdrawals.find_one({"id": withdrawal_id}, {"_id": 0})
    if not existing:
        raise HTTPException(status_code=404, detail="Withdrawal not found")
    
    # If rejecting, refund the balance
    if status == "rejected" and existing.get("status") == "pending":
        user_earnings = await db.earnings.find_one({"user_id": existing["user_id"]}, {"_id": 0})
        if user_earnings:
            new_balance = round(user_earnings.get("balance", 0) + existing["amount_usd"], 3)
            await db.earnings.update_one(
                {"user_id": existing["user_id"]},
                {"$set": {"balance": new_balance}}
            )
    
    await db.withdrawals.update_one(
        {"id": withdrawal_id},
        {"$set": {"status": status}}
    )
    
    updated = await db.withdrawals.find_one({"id": withdrawal_id}, {"_id": 0})
    return updated

@api_router.get("/ton/rate")
async def get_ton_rate():
    """Get current TON/USD conversion rate from CryptoCompare"""
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            # Use CryptoCompare API (more reliable)
            response = await client.get(
                "https://min-api.cryptocompare.com/data/price",
                params={"fsym": "TON", "tsyms": "USD"}
            )
            if response.status_code == 200:
                data = response.json()
                rate = data.get("USD")
                if rate and rate > 0:
                    return {"rate": rate, "currency": "USD", "source": "cryptocompare"}
    except Exception as e:
        logger.error(f"Error fetching TON rate: {e}")
    
    return {"rate": TON_USD_RATE_FALLBACK, "currency": "USD", "source": "fallback"}

# ==================== TELEGRAM BOT WEBHOOK ====================

WEBAPP_URL = os.environ.get('APP_URL', 'https://ton-predict-ads.preview.emergentagent.com')

WELCOME_MESSAGE = """🎾 Benvenuto nel mondo dei pronostici di tennis!

Ogni giorno riceverai pronostici esclusivi sui match più caldi e avrai la possibilità di guadagnare fino a 5$ a settimana semplicemente guardando le ads! 😎💸

Non perdere l'occasione di restare sempre un passo avanti sugli altri e trasformare ogni match in una potenziale vincita! ⚡

⬇️ Clicca sul bottone qui sotto per aprire l'app e iniziare subito!"""

class TelegramUpdate(BaseModel):
    """Telegram webhook update model"""
    model_config = ConfigDict(extra="allow")
    update_id: int
    message: Optional[dict] = None

@api_router.post("/telegram/webhook")
async def telegram_webhook(update: TelegramUpdate):
    """Handle Telegram webhook updates - responds to /start command with optional referral"""
    try:
        # Get bot token from settings
        settings = await db.settings.find_one({"id": "app_settings"}, {"_id": 0})
        if not settings or not settings.get("telegram_bot_token"):
            logger.error("Telegram bot token not configured")
            return {"ok": True}  # Return OK to not block Telegram
        
        bot_token = settings["telegram_bot_token"]
        
        # Check if this is a message with /start command
        message = update.message
        if not message:
            return {"ok": True}
        
        text = message.get("text", "")
        chat_id = message.get("chat", {}).get("id")
        user = message.get("from", {})
        telegram_user_id = str(user.get('id', ''))
        
        # Log the interaction
        logger.info(f"Telegram update from user {telegram_user_id} ({user.get('username')}): {text}")
        
        # Respond to /start command
        if text.startswith("/start"):
            # Check if there's a referral code in the start command
            # Format: /start REF_XXXXXXXX
            referral_code = None
            parts = text.split()
            if len(parts) > 1 and parts[1].startswith("REF_"):
                referral_code = parts[1].replace("REF_", "")
                logger.info(f"Referral code detected: {referral_code}")
            
            # If user has a referral code, try to apply it
            referral_message = ""
            if referral_code and telegram_user_id:
                try:
                    # Check if user exists, if not create them first
                    user_earnings = await db.earnings.find_one({"user_id": telegram_user_id}, {"_id": 0})
                    
                    if not user_earnings:
                        # Create new user with referral code
                        now = datetime.now(timezone.utc)
                        new_user_referral_code = generate_referral_code(telegram_user_id)
                        new_earnings = {
                            "user_id": telegram_user_id,
                            "balance": 0.0,
                            "total_ads_watched": 0,
                            "task1_progress": 0,
                            "task2_progress": 0,
                            "task3_progress": 0,
                            "task4_progress": 0,
                            "task5_progress": 0,
                            "last_task_reset": now.isoformat(),
                            "created_at": now.isoformat(),
                            "referral_code": new_user_referral_code,
                            "referral_earnings": 0.0,
                            "referral_count": 0
                        }
                        await db.earnings.insert_one(new_earnings)
                        user_earnings = new_earnings
                        logger.info(f"Created new user {telegram_user_id} via referral link")
                    
                    # Now try to apply referral if user doesn't have one yet
                    if not user_earnings.get('referred_by'):
                        # Find referrer
                        referrer = await db.earnings.find_one(
                            {"referral_code": referral_code.upper()}, 
                            {"_id": 0}
                        )
                        
                        if referrer and referrer.get('user_id') != telegram_user_id:
                            referrer_id = referrer.get('user_id')
                            
                            # Apply referral
                            new_balance = round(user_earnings.get('balance', 0) + REFERRAL_WELCOME_BONUS, 3)
                            await db.earnings.update_one(
                                {"user_id": telegram_user_id},
                                {"$set": {
                                    "referred_by": referrer_id,
                                    "balance": new_balance
                                }}
                            )
                            
                            # Update referrer
                            await db.earnings.update_one(
                                {"user_id": referrer_id},
                                {
                                    "$inc": {"referral_count": 1, "balance": REFERRER_BONUS}
                                }
                            )
                            
                            referral_message = f"\n\n🎁 Bonus referral applicato! +${REFERRAL_WELCOME_BONUS:.2f}"
                            logger.info(f"Referral applied via Telegram: {telegram_user_id} referred by {referrer_id}")
                        else:
                            logger.info(f"Referral code {referral_code} not found or self-referral")
                    else:
                        logger.info(f"User {telegram_user_id} already has a referrer")
                except Exception as ref_error:
                    logger.error(f"Error applying referral: {ref_error}")
            
            # Build the welcome message
            final_message = WELCOME_MESSAGE + referral_message
            
            # Send welcome message with inline keyboard button to open WebApp
            keyboard = {
                "inline_keyboard": [[
                    {
                        "text": "🎾 Apri App Pronostici",
                        "web_app": {"url": WEBAPP_URL}
                    }
                ]]
            }
            
            async with httpx.AsyncClient() as http_client:
                response = await http_client.post(
                    f"https://api.telegram.org/bot{bot_token}/sendMessage",
                    json={
                        "chat_id": chat_id,
                        "text": final_message,
                        "reply_markup": keyboard
                    }
                )
                
                if response.status_code == 200:
                    logger.info(f"Welcome message sent to user {telegram_user_id}")
                else:
                    logger.error(f"Failed to send message: {response.text}")
        
        return {"ok": True}
        
    except Exception as e:
        logger.error(f"Error processing Telegram webhook: {e}")
        return {"ok": True}  # Always return OK to Telegram

@api_router.post("/telegram/setup-webhook")
async def setup_telegram_webhook():
    """Setup Telegram webhook - call this once to register the webhook URL"""
    try:
        settings = await db.settings.find_one({"id": "app_settings"}, {"_id": 0})
        if not settings or not settings.get("telegram_bot_token"):
            raise HTTPException(status_code=400, detail="Bot token not configured")
        
        bot_token = settings["telegram_bot_token"]
        webhook_url = f"{WEBAPP_URL}/api/telegram/webhook"
        
        async with httpx.AsyncClient() as http_client:
            # First delete any existing webhook
            await http_client.post(f"https://api.telegram.org/bot{bot_token}/deleteWebhook")
            
            # Set new webhook
            response = await http_client.post(
                f"https://api.telegram.org/bot{bot_token}/setWebhook",
                json={"url": webhook_url}
            )
            
            result = response.json()
            
            if result.get("ok"):
                logger.info(f"Webhook set successfully to: {webhook_url}")
                return {"success": True, "webhook_url": webhook_url, "message": "Webhook configured!"}
            else:
                raise HTTPException(status_code=500, detail=f"Failed to set webhook: {result}")
                
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error setting up webhook: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.get("/telegram/webhook-info")
async def get_webhook_info():
    """Get current webhook status"""
    try:
        settings = await db.settings.find_one({"id": "app_settings"}, {"_id": 0})
        if not settings or not settings.get("telegram_bot_token"):
            raise HTTPException(status_code=400, detail="Bot token not configured")
        
        bot_token = settings["telegram_bot_token"]
        
        async with httpx.AsyncClient() as http_client:
            response = await http_client.get(
                f"https://api.telegram.org/bot{bot_token}/getWebhookInfo"
            )
            return response.json()
            
    except Exception as e:
        logger.error(f"Error getting webhook info: {e}")
        raise HTTPException(status_code=500, detail=str(e))

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

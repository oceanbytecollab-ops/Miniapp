"""
Telegram Bot for Tennis Predictions Mini App
Handles /start command and welcomes new users with a button to open the app
"""

import asyncio
import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup, WebAppInfo
from telegram.ext import Application, CommandHandler, ContextTypes, MessageHandler, filters
import os
from dotenv import load_dotenv
from pathlib import Path

# Load environment
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Configure logging
logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# Bot configuration - will be loaded from database settings
BOT_TOKEN = None
WEBAPP_URL = "https://ton-predict-ads.preview.emergentagent.com"

WELCOME_MESSAGE = """🎾 Benvenuto nel mondo dei pronostici di tennis!

Ogni giorno riceverai pronostici esclusivi sui match più caldi e avrai la possibilità di guadagnare fino a 5$ a settimana semplicemente guardando le ads! 😎💸

Non perdere l'occasione di restare sempre un passo avanti sugli altri e trasformare ogni match in una potenziale vincita! ⚡

⬇️ Clicca sul bottone qui sotto per aprire l'app e iniziare subito!"""


async def start_command(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle the /start command - send welcome message with WebApp button"""
    user = update.effective_user
    logger.info(f"User {user.id} ({user.username}) started the bot")
    
    # Create inline keyboard with WebApp button
    keyboard = [
        [InlineKeyboardButton(
            "🎾 Apri App Pronostici",
            web_app=WebAppInfo(url=WEBAPP_URL)
        )]
    ]
    reply_markup = InlineKeyboardMarkup(keyboard)
    
    await update.message.reply_text(
        WELCOME_MESSAGE,
        reply_markup=reply_markup
    )


async def handle_new_chat_member(update: Update, context: ContextTypes.DEFAULT_TYPE) -> None:
    """Handle new users joining - send welcome message"""
    # This handles when the bot is added to a chat or when user first interacts
    if update.message and update.message.new_chat_members:
        for member in update.message.new_chat_members:
            if member.id == context.bot.id:
                # Bot was added to a chat
                continue
            
            logger.info(f"New user {member.id} ({member.username}) joined")
            
            keyboard = [
                [InlineKeyboardButton(
                    "🎾 Apri App Pronostici",
                    web_app=WebAppInfo(url=WEBAPP_URL)
                )]
            ]
            reply_markup = InlineKeyboardMarkup(keyboard)
            
            await update.message.reply_text(
                WELCOME_MESSAGE,
                reply_markup=reply_markup
            )


def get_bot_token_from_db():
    """Fetch bot token from MongoDB settings"""
    from pymongo import MongoClient
    
    mongo_url = os.environ.get('MONGO_URL', 'mongodb://localhost:27017')
    db_name = os.environ.get('DB_NAME', 'test_database')
    
    client = MongoClient(mongo_url)
    db = client[db_name]
    
    settings = db.settings.find_one({"id": "app_settings"}, {"_id": 0})
    client.close()
    
    if settings and settings.get("telegram_bot_token"):
        return settings["telegram_bot_token"]
    return None


def main() -> None:
    """Start the bot"""
    global BOT_TOKEN
    
    # Try to get token from database
    BOT_TOKEN = get_bot_token_from_db()
    
    if not BOT_TOKEN:
        logger.error("No bot token found in database settings!")
        logger.error("Please configure the bot token in the Admin Panel -> Settings")
        return
    
    logger.info(f"Starting bot with token: {BOT_TOKEN[:10]}...")
    
    # Create application
    application = Application.builder().token(BOT_TOKEN).build()
    
    # Add handlers
    application.add_handler(CommandHandler("start", start_command))
    application.add_handler(MessageHandler(filters.StatusUpdate.NEW_CHAT_MEMBERS, handle_new_chat_member))
    
    # Start polling
    logger.info("Bot started! Listening for /start commands...")
    application.run_polling(allowed_updates=Update.ALL_TYPES)


if __name__ == "__main__":
    main()

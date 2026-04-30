import os

try:
    from dotenv import load_dotenv
    load_dotenv()
except ImportError:
    pass  # dotenv not installed, rely on system env vars

# MongoDB
MONGO_URI = os.getenv("MONGO_URI", "")
DB_NAME = "NyayaAI"

# Groq
GROQ_API_KEY = os.getenv("GROQ_API_KEY", "")

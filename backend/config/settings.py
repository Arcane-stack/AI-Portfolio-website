import os 
from pathlib import Path
from dotenv import load_dotenv
from groq import Groq
from typing import Optional
import json

load_dotenv()
my_api_key = os.getenv("GROQ_API_KEY")

if not my_api_key:
    raise  ValueError("API Key not found")
client = Groq(api_key = my_api_key)
MODEL = "openai/gpt-oss-120b"
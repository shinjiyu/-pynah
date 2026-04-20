import copy
import json
import os
from pathlib import Path

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

BASE_DIR = Path(__file__).parent
DATA_FILE = BASE_DIR / "data" / "sounds.json"
AUDIO_DIR = BASE_DIR / "audio"
AUDIO_BASE_URL = os.environ.get("AUDIO_BASE_URL", "")

app = FastAPI(title="电子八哥 API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

AUDIO_DIR.mkdir(exist_ok=True)
app.mount("/audio", StaticFiles(directory=str(AUDIO_DIR)), name="audio")

_config_cache = None


def _load_config():
    global _config_cache
    if _config_cache is None:
        with open(DATA_FILE, "r", encoding="utf-8") as f:
            _config_cache = json.load(f)
    return copy.deepcopy(_config_cache)


@app.get("/api/v1/health")
def health_check():
    return {"status": "ok"}


@app.get("/api/v1/config")
def get_config(request: Request):
    config = _load_config()
    base = AUDIO_BASE_URL or str(request.base_url).rstrip("/")
    for cat in config["categories"]:
        for sound in cat["sounds"]:
            sound["url"] = f"{base}/audio/{sound['filename']}"
    return config


@app.post("/api/v1/config/reload")
def reload_config():
    """Hot-reload sounds.json without restarting the server."""
    global _config_cache
    _config_cache = None
    return {"status": "reloaded"}

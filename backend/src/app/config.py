"""Typed settings. The only module that reads the environment."""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND.parent / ".env", extra="ignore")

    data_dir: Path = BACKEND / "data"
    runner_dir: Path = BACKEND / "runner"
    prompts_dir: Path = BACKEND / "prompts"
    demo_mode: bool = True  # sample accounts and the demo reset
    cookie_secure: bool = False  # set true when served over HTTPS
    frontend_origin: str = "http://localhost:3000"
    java_home: str = ""
    anthropic_api_key: str = ""
    llm_model: str = "claude-opus-5-6"


settings = Settings()

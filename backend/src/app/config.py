"""Typed settings. The only module that reads the environment."""
from pathlib import Path

from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=BACKEND.parent / ".env", extra="ignore")

    data_dir: Path = BACKEND / "data"
    runner_dir: Path = BACKEND / "runner"
    prompts_dir: Path = BACKEND / "prompts"
    token_secret: str = ""  # empty: a key is generated in data_dir
    frontend_origin: str = "http://localhost:3000"
    java_home: str = ""
    anthropic_api_key: str = ""
    llm_model: str = "claude-opus-5-6"


settings = Settings()

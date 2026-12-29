"""Optional Claude adapter. Returns None on any failure so callers use their rules fallback."""
import logging
from typing import TypeVar

from pydantic import BaseModel

from app.config import settings

T = TypeVar("T", bound=BaseModel)
log = logging.getLogger(__name__)


def enabled() -> bool:
    return bool(settings.anthropic_api_key)


def ask(prompt_file: str, user: str, shape: type[T], **values: str) -> T | None:
    if not enabled():
        return None
    try:
        import anthropic

        system = (settings.prompts_dir / prompt_file).read_text(encoding="utf-8")
        for key, value in values.items():
            system = system.replace("{" + key + "}", value)
        client = anthropic.Anthropic(api_key=settings.anthropic_api_key, timeout=30, max_retries=1)
        reply = client.messages.parse(
            model=settings.llm_model, max_tokens=4000, system=system,
            messages=[{"role": "user", "content": user}], output_format=shape,
        )
        return reply.parsed_output if reply.stop_reason == "end_turn" else None
    except Exception as error:  # network, quota, schema: the demo must go on
        log.warning("LLM call failed, using rules: %s", type(error).__name__)
        return None

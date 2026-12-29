"""The only entry point services use."""
import time
from collections.abc import Iterator

from app.agents import nodes
from app.agents.graph import PAPER_GRAPH
from app.agents.state import PaperState


def prepare_paper(brief: str, minutes: int, fresh: bool = True) -> Iterator[dict]:
    state: PaperState = {"brief": brief, "minutes": minutes, "fresh": fresh}
    for key, name, node in PAPER_GRAPH:
        yield {"event": "step", "key": key, "name": name, "state": "running"}
        start = time.perf_counter()
        detail = node(state)
        yield {"event": "step", "key": key, "name": name, "state": "done", "detail": detail, "ms": round((time.perf_counter() - start) * 1000)}
    yield {"event": "result", "paper": {k: v for k, v in state.items() if k not in ("brief", "minutes", "fresh")}}


def follow_up_questions(code: str, failed: list[str]) -> dict:
    return nodes.follow_up(code, failed)

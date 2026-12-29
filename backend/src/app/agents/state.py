from typing import TypedDict


class PaperState(TypedDict, total=False):
    brief: str
    minutes: int
    fresh: bool  # False reuses stored check runs, for demo resets
    skills: list[dict]
    strikes: list[dict]
    questions: list[str]
    sections: list[dict]
    uncovered: list[str]
    task: dict
    validation: list[dict]
    valid: bool
    source: str

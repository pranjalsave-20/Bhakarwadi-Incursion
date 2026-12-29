"""Fixed order, no loops. Publishing is a human step outside the graph."""
from app.agents import nodes

PAPER_GRAPH = [
    ("requirement", "Read the brief", nodes.requirement),
    ("plan", "Plan the sections", nodes.plan),
    ("task", "Choose the task", nodes.select_task),
    ("validate", "Prove the task works", nodes.validate),
]

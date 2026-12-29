"""Compiles and tests candidate Java in a separate, permission-stripped JVM.

Limits: no file, network, process or exit access (Java 17 security policy),
256 MB heap, wall-clock timeouts, and a cap on parallel runs. This is suitable
for a supervised demo. Hostile public traffic needs gVisor or a microVM.
"""
import os
import secrets
import shutil
import subprocess
import tempfile
import threading
from pathlib import Path

from app.config import settings
from app.core.exceptions import AppError, RunnerUnavailable
from app.core.security import sha256
from app.repositories import documents as db

ALL_GROUPS = ("public", "correctness", "edge", "mutation", "performance")
MAX_SOURCE = 40_000
_slots = threading.BoundedSemaphore(4)
_build_lock = threading.Lock()
_harness_source = (settings.runner_dir / "harness" / "Harness.java").read_text(encoding="utf-8")
HARNESS_VERSION = sha256(_harness_source)[:12]
_harness_dir = Path(tempfile.gettempdir()) / f"skillproof-harness-{HARNESS_VERSION}"


def _tool(name: str) -> str:
    home = settings.java_home or os.environ.get("JAVA_HOME", "")
    path = shutil.which(name, path=str(Path(home) / "bin")) if home else None
    path = path or shutil.which(name)
    if not path:
        raise RunnerUnavailable("Java 17 was not found. Install JDK 17 or set JAVA_HOME.")
    return path


def _harness() -> Path:
    with _build_lock:
        if not (_harness_dir / "Harness.class").exists():
            _harness_dir.mkdir(parents=True, exist_ok=True)
            built = subprocess.run(
                [_tool("javac"), "-nowarn", "-d", str(_harness_dir), str(settings.runner_dir / "harness" / "Harness.java")],
                capture_output=True, text=True, timeout=60,
            )
            if built.returncode:
                raise RunnerUnavailable("The test harness did not compile.")
    return _harness_dir


def run(code: str, groups: tuple[str, ...] = ALL_GROUPS, *, fresh: bool = False) -> dict:
    """Returns {status, tests, output}. status: ok | compile_error | rejected | timeout."""
    if len(code) > MAX_SOURCE:
        raise AppError("The file is larger than 40,000 characters.")
    key = sha256([code, HARNESS_VERSION, sorted(groups)])
    if not fresh and (cached := db.runs.find(key)):
        return cached
    if not _slots.acquire(timeout=30):
        raise RunnerUnavailable("All test slots are busy. Try again in a moment.")
    try:
        result = _execute(code, groups)
    finally:
        _slots.release()
    if result["status"] != "timeout":
        db.runs.save(key, "", result)
    return result


def _execute(code: str, groups: tuple[str, ...]) -> dict:
    harness = _harness()
    with tempfile.TemporaryDirectory(prefix="skillproof-", ignore_cleanup_errors=True) as tmp:
        work = Path(tmp).resolve()
        (work / "src").mkdir()
        (work / "out").mkdir()
        source = work / "src" / "Checkout.java"
        source.write_text(code, encoding="utf-8")
        env = {k: v for k, v in os.environ.items() if k.upper() in {"SYSTEMROOT", "PATH", "TEMP", "TMP"}}
        try:
            built = subprocess.run(
                [_tool("javac"), "-proc:none", "-nowarn", "-encoding", "UTF-8", "-J-Xmx256m", "-d", str(work / "out"), str(source)],
                capture_output=True, text=True, encoding="utf-8", errors="replace", timeout=20, cwd=work, env=env,
            )
            if built.returncode:
                message = built.stderr.replace(str(source), "Checkout.java").replace(str(work), "")
                return {"status": "compile_error", "tests": [], "output": message[:3000]}
            nonce = secrets.token_hex(16)
            ran = subprocess.run(
                [
                    _tool("java"), "-Xmx256m", "-XX:TieredStopAtLevel=4", "-Djava.security.manager",
                    f"-Djava.security.policy=={settings.runner_dir / 'sandbox.policy'}",
                    f"-Dskillproof.harness={harness.resolve().as_uri()}/",
                    "-cp", str(harness), "Harness", str(work / "out"), ",".join(groups),
                ],
                input=nonce + "\n", capture_output=True, text=True, encoding="utf-8", errors="replace",
                timeout=25, cwd=work, env=env,
            )
        except subprocess.TimeoutExpired:
            return {"status": "timeout", "tests": [], "output": "The run passed the overall time limit."}

    tests = []
    for raw in ran.stdout.splitlines():
        parts = raw.split("\t")
        if parts[0] != nonce:
            continue
        if parts[1] == "FATAL":
            return {"status": "rejected", "tests": [], "output": parts[2]}
        tests.append({"id": parts[1], "group": parts[2], "status": parts[3], "ms": int(parts[4]), "message": parts[5]})
    if not tests:
        return {"status": "rejected", "tests": [], "output": "The program stopped before any test finished."}
    return {"status": "ok", "tests": tests, "output": ""}

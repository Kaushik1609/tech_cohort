"""
Focus-plan builder: cross-references candidate missions against curriculum
to produce a prioritized list of topics to cover during the interview.
"""

from __future__ import annotations

import json
import os
from typing import Any

_DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")


def _load_curriculum() -> dict:
    with open(os.path.join(_DATA_DIR, "curriculum.json"), encoding="utf-8") as f:
        return json.load(f)


def _day_to_module(day: int, modules: list[dict]) -> int:
    """Return the module number (1-8) a given day belongs to."""
    for m in modules:
        start, end = m["days"]
        if start <= day <= end:
            return m["n"]
    return 0


def _find_day_entry(day_num: int, days: list[dict]) -> dict | None:
    for d in days:
        if d["day"] == day_num:
            return d
    return None


def build_focus_plan(candidate: dict) -> list[dict]:
    """
    Build a prioritized focus plan for the interview.

    Priority rules:
      1. skipped missions        → highest priority ("previously skipped")
      2. passed=false missions   → high priority   ("not yet passed")
      3. attempts >= 3, passed   → medium priority ("struggled but passed")
      4. attempts == 1, passed   → low priority    ("aced — ask harder follow-up")
      5. other passed missions   → normal priority

    Returns a list sorted by priority (highest first), each entry:
      { day, title, priority, reason, moduleN, objectives, tools }
    """
    curriculum = _load_curriculum()
    modules = curriculum["modules"]
    days = curriculum["days"]
    missions = candidate.get("missions", [])

    plan: list[dict] = []

    for mission in missions:
        day_num = mission["day"]
        day_entry = _find_day_entry(day_num, days)
        if not day_entry:
            continue

        module_n = _day_to_module(day_num, modules)

        entry: dict[str, Any] = {
            "day": day_num,
            "title": mission["title"],
            "moduleN": module_n,
            "objectives": day_entry.get("objectives", []),
            "tools": day_entry.get("tools", []),
        }

        if mission.get("skipped"):
            entry["priority"] = 1
            entry["reason"] = f"Day {day_num} · previously skipped"
        elif mission.get("passed") is False:
            entry["priority"] = 2
            entry["reason"] = f"Day {day_num} · not yet passed ({mission.get('attempts', 0)} attempts)"
        elif mission.get("attempts", 0) >= 3 and mission.get("passed"):
            entry["priority"] = 3
            entry["reason"] = f"Day {day_num} · struggled ({mission['attempts']} attempts)"
        elif mission.get("attempts") == 1 and mission.get("passed"):
            entry["priority"] = 5
            entry["reason"] = f"Day {day_num} · aced first try"
        else:
            entry["priority"] = 4
            entry["reason"] = f"Day {day_num} · completed"

        plan.append(entry)

    # Sort: lowest priority number = highest importance
    plan.sort(key=lambda x: x["priority"])

    return plan


def get_curriculum_modules() -> list[dict]:
    """Return the list of curriculum modules for coverage tracking."""
    return _load_curriculum()["modules"]

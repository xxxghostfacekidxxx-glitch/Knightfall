"""Persistent, auditable cognition primitives for Miss Chaos.

This module provides memory, evidence-weighted beliefs, goal planning, and
permission-aware action proposals. It is a research scaffold, not a claim of
sentience and not an execution engine: proposals never execute themselves.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import json
import math
import sqlite3
import uuid
from pathlib import Path
from typing import Iterable


SCHEMA_VERSION = 1
TERMINAL_GOAL_STATES = {"completed", "abandoned", "blocked"}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _id(prefix: str) -> str:
    return f"{prefix}_{uuid.uuid4().hex}"


@dataclass(frozen=True)
class Observation:
    id: str
    content: str
    source: str
    reliability: float
    created_at: str


@dataclass(frozen=True)
class Belief:
    id: str
    claim: str
    confidence: float
    evidence_ids: tuple[str, ...]
    status: str
    updated_at: str


@dataclass(frozen=True)
class Goal:
    id: str
    title: str
    description: str
    priority: float
    status: str
    dependencies: tuple[str, ...]
    created_at: str


@dataclass(frozen=True)
class ActionProposal:
    id: str
    goal_id: str
    description: str
    capability: str
    risk: float
    requires_confirmation: bool
    status: str
    created_at: str


class CognitionError(ValueError):
    """Raised when a cognition record violates an invariant."""


class CognitiveKernel:
    """SQLite-backed, append-only evidence and auditable goal/action state."""

    def __init__(self, database: str | Path):
        self.database = str(database)
        Path(self.database).parent.mkdir(parents=True, exist_ok=True)
        with self._connect() as db:
            db.executescript("""
                CREATE TABLE IF NOT EXISTS observations (
                    id TEXT PRIMARY KEY, content TEXT NOT NULL, source TEXT NOT NULL,
                    reliability REAL NOT NULL, created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS beliefs (
                    id TEXT PRIMARY KEY, claim TEXT NOT NULL UNIQUE,
                    confidence REAL NOT NULL, evidence_ids TEXT NOT NULL,
                    status TEXT NOT NULL, updated_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS goals (
                    id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL,
                    priority REAL NOT NULL, status TEXT NOT NULL, dependencies TEXT NOT NULL,
                    created_at TEXT NOT NULL
                );
                CREATE TABLE IF NOT EXISTS action_proposals (
                    id TEXT PRIMARY KEY, goal_id TEXT NOT NULL, description TEXT NOT NULL,
                    capability TEXT NOT NULL, risk REAL NOT NULL,
                    requires_confirmation INTEGER NOT NULL, status TEXT NOT NULL,
                    created_at TEXT NOT NULL,
                    FOREIGN KEY(goal_id) REFERENCES goals(id)
                );
                CREATE TABLE IF NOT EXISTS outcomes (
                    id TEXT PRIMARY KEY, proposal_id TEXT NOT NULL, result TEXT NOT NULL,
                    success INTEGER NOT NULL, created_at TEXT NOT NULL,
                    FOREIGN KEY(proposal_id) REFERENCES action_proposals(id)
                );
                CREATE TABLE IF NOT EXISTS goal_events (
                    id TEXT PRIMARY KEY, goal_id TEXT NOT NULL, event TEXT NOT NULL,
                    rationale TEXT NOT NULL, created_at TEXT NOT NULL,
                    FOREIGN KEY(goal_id) REFERENCES goals(id)
                );
            """)
            db.execute(f"PRAGMA user_version = {SCHEMA_VERSION}")

    def _connect(self):
        db = sqlite3.connect(self.database)
        db.row_factory = sqlite3.Row
        db.execute("PRAGMA foreign_keys = ON")
        return db

    @staticmethod
    def _unit(value: float, name: str) -> float:
        value = float(value)
        if not math.isfinite(value) or not 0.0 <= value <= 1.0:
            raise CognitionError(f"{name} must be finite and between 0 and 1")
        return value

    def observe(self, content: str, source: str, reliability: float = 0.5) -> Observation:
        content, source = content.strip(), source.strip()
        if not content or not source:
            raise CognitionError("observation content and source are required")
        reliability = self._unit(reliability, "reliability")
        item = Observation(_id("obs"), content, source, reliability, _now())
        with self._connect() as db:
            db.execute(
                "INSERT INTO observations VALUES (?, ?, ?, ?, ?)",
                (item.id, item.content, item.source, item.reliability, item.created_at),
            )
        return item

    def get_observation(self, observation_id: str) -> Observation:
        with self._connect() as db:
            row = db.execute("SELECT * FROM observations WHERE id=?", (observation_id,)).fetchone()
        if row is None:
            raise CognitionError(f"unknown observation: {observation_id}")
        return Observation(**dict(row))

    def form_belief(self, claim: str, evidence_ids: Iterable[str]) -> Belief:
        claim = claim.strip()
        ids = tuple(dict.fromkeys(evidence_ids))
        if not claim or not ids:
            raise CognitionError("a belief needs a claim and at least one evidence item")
        with self._connect() as db:
            placeholders = ",".join("?" for _ in ids)
            rows = db.execute(
                f"SELECT * FROM observations WHERE id IN ({placeholders})", ids
            ).fetchall()
            found = {row["id"] for row in rows}
            missing = set(ids) - found
            if missing:
                raise CognitionError(f"unknown evidence ids: {sorted(missing)}")
            # Confidence reflects source reliability without pretending evidence
            # is independent or mathematically proving the claim.
            weights = [row["reliability"] for row in rows]
            confidence = 1.0
            for weight in weights:
                confidence *= (1.0 - weight)
            confidence = 1.0 - confidence
            status = "provisional" if confidence < 0.8 else "supported"
            item = Belief(_id("belief"), claim, confidence, ids, status, _now())
            db.execute("""
                INSERT INTO beliefs(id, claim, confidence, evidence_ids, status, updated_at)
                VALUES (?, ?, ?, ?, ?, ?)
                ON CONFLICT(claim) DO UPDATE SET
                    confidence=excluded.confidence,
                    evidence_ids=excluded.evidence_ids,
                    status=excluded.status,
                    updated_at=excluded.updated_at
            """, (item.id, item.claim, item.confidence, json.dumps(ids), item.status, item.updated_at))
            row = db.execute("SELECT * FROM beliefs WHERE claim=?", (claim,)).fetchone()
        return Belief(row["id"], row["claim"], row["confidence"],
                      tuple(json.loads(row["evidence_ids"])), row["status"], row["updated_at"])

    def beliefs(self) -> list[Belief]:
        with self._connect() as db:
            rows = db.execute("SELECT * FROM beliefs ORDER BY updated_at DESC").fetchall()
        return [Belief(r["id"], r["claim"], r["confidence"],
                       tuple(json.loads(r["evidence_ids"])), r["status"], r["updated_at"])
                for r in rows]

    def create_goal(self, title: str, description: str = "", priority: float = 0.5,
                    dependencies: Iterable[str] = ()) -> Goal:
        title = title.strip()
        if not title:
            raise CognitionError("goal title is required")
        priority = self._unit(priority, "priority")
        deps = tuple(dict.fromkeys(dependencies))
        item = Goal(_id("goal"), title, description.strip(), priority, "proposed", deps, _now())
        with self._connect() as db:
            if deps:
                marks = ",".join("?" for _ in deps)
                existing = {r["id"] for r in db.execute(
                    f"SELECT id FROM goals WHERE id IN ({marks})", deps
                )}
                if existing != set(deps):
                    raise CognitionError("every dependency must reference an existing goal")
            db.execute("INSERT INTO goals VALUES (?, ?, ?, ?, ?, ?, ?)",
                       (item.id, item.title, item.description, item.priority,
                        item.status, json.dumps(deps), item.created_at))
        return item

    def goals(self, include_terminal: bool = False) -> list[Goal]:
        query = "SELECT * FROM goals"
        if not include_terminal:
            query += " WHERE status NOT IN ('completed','abandoned','blocked')"
        query += " ORDER BY priority DESC, created_at ASC"
        with self._connect() as db:
            rows = db.execute(query).fetchall()
        return [Goal(r["id"], r["title"], r["description"], r["priority"],
                     r["status"], tuple(json.loads(r["dependencies"])), r["created_at"])
                for r in rows]

    def activate_goal(self, goal_id: str) -> Goal:
        with self._connect() as db:
            row = db.execute("SELECT * FROM goals WHERE id=?", (goal_id,)).fetchone()
            if row is None:
                raise CognitionError("unknown goal")
            if row["status"] in TERMINAL_GOAL_STATES:
                raise CognitionError("terminal goals cannot be reactivated")
            deps = json.loads(row["dependencies"])
            if deps:
                marks = ",".join("?" for _ in deps)
                states = db.execute(
                    f"SELECT id,status FROM goals WHERE id IN ({marks})", deps
                ).fetchall()
                if any(r["status"] != "completed" for r in states):
                    raise CognitionError("goal dependencies are not complete")
            db.execute("UPDATE goals SET status='active' WHERE id=?", (goal_id,))
            row = db.execute("SELECT * FROM goals WHERE id=?", (goal_id,)).fetchone()
        return Goal(row["id"], row["title"], row["description"], row["priority"],
                    row["status"], tuple(json.loads(row["dependencies"])), row["created_at"])

    def propose_action(self, goal_id: str, description: str, capability: str,
                       risk: float, granted_capabilities: Iterable[str],
                       max_risk: float = 0.35, confirmation_granted: bool = False) -> ActionProposal:
        risk, max_risk = self._unit(risk, "risk"), self._unit(max_risk, "max_risk")
        description, capability = description.strip(), capability.strip()
        if not description or not capability:
            raise CognitionError("action description and capability are required")
        if capability not in set(granted_capabilities):
            raise CognitionError("capability has not been explicitly granted")
        with self._connect() as db:
            goal = db.execute("SELECT * FROM goals WHERE id=?", (goal_id,)).fetchone()
            if goal is None or goal["status"] != "active":
                raise CognitionError("actions require an active goal")
            if risk > max_risk:
                raise CognitionError("action exceeds the configured risk ceiling")
            # Higher-impact actions always need a separate confirmation.
            requires_confirmation = risk >= 0.15
            status = "approved_for_review" if (not requires_confirmation or confirmation_granted) else "awaiting_confirmation"
            item = ActionProposal(_id("act"), goal_id, description, capability,
                                  risk, requires_confirmation, status, _now())
            db.execute("INSERT INTO action_proposals VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                       (item.id, item.goal_id, item.description, item.capability, item.risk,
                        int(item.requires_confirmation), item.status, item.created_at))
        return item

    def confirm_action(self, proposal_id: str, confirmed: bool) -> ActionProposal:
        with self._connect() as db:
            row = db.execute("SELECT * FROM action_proposals WHERE id=?", (proposal_id,)).fetchone()
            if row is None:
                raise CognitionError("unknown action proposal")
            if row["status"] != "awaiting_confirmation":
                raise CognitionError("proposal is not awaiting confirmation")
            status = "approved_for_review" if confirmed else "rejected"
            db.execute("UPDATE action_proposals SET status=? WHERE id=?", (status, proposal_id))
            row = db.execute("SELECT * FROM action_proposals WHERE id=?", (proposal_id,)).fetchone()
        return ActionProposal(row["id"], row["goal_id"], row["description"], row["capability"],
                              row["risk"], bool(row["requires_confirmation"]),
                              row["status"], row["created_at"])

    def record_outcome(self, proposal_id: str, result: str, success: bool) -> str:
        """Record an externally observed result; this method does not execute actions."""
        result = result.strip()
        if not result:
            raise CognitionError("outcome result is required")
        with self._connect() as db:
            row = db.execute("SELECT * FROM action_proposals WHERE id=?", (proposal_id,)).fetchone()
            if row is None:
                raise CognitionError("unknown action proposal")
            if row["status"] != "approved_for_review":
                raise CognitionError("only approved proposals can receive an outcome")
            db.execute("INSERT INTO outcomes VALUES (?, ?, ?, ?, ?)",
                       (_id("outcome"), proposal_id, result, int(bool(success)), _now()))
            db.execute("UPDATE action_proposals SET status=? WHERE id=?",
                       ("completed" if success else "failed", proposal_id))
        return "completed" if success else "failed"

    def complete_goal(self, goal_id: str, rationale: str) -> Goal:
        """Mark a goal complete only after an explicit, recorded verification rationale."""
        rationale = rationale.strip()
        if not rationale:
            raise CognitionError("completion requires a verification rationale")
        with self._connect() as db:
            row = db.execute("SELECT * FROM goals WHERE id=?", (goal_id,)).fetchone()
            if row is None or row["status"] != "active":
                raise CognitionError("only active goals can be completed")
            pending = db.execute(
                "SELECT COUNT(*) FROM action_proposals WHERE goal_id=? "
                "AND status IN ('awaiting_confirmation','approved_for_review')",
                (goal_id,)
            ).fetchone()[0]
            if pending:
                raise CognitionError("goal has unresolved action proposals")
            db.execute("UPDATE goals SET status='completed' WHERE id=?", (goal_id,))
            db.execute("INSERT INTO goal_events VALUES (?, ?, ?, ?, ?)",
                       (_id("goal_event"), goal_id, "completed", rationale, _now()))
            row = db.execute("SELECT * FROM goals WHERE id=?", (goal_id,)).fetchone()
        return Goal(row["id"], row["title"], row["description"], row["priority"],
                    row["status"], tuple(json.loads(row["dependencies"])), row["created_at"])

    def audit(self) -> dict:
        with self._connect() as db:
            counts = {}
            for table in ("observations", "beliefs", "goals", "action_proposals", "outcomes", "goal_events"):
                counts[table] = db.execute(f"SELECT COUNT(*) FROM {table}").fetchone()[0]
        return {"schema_version": SCHEMA_VERSION, "counts": counts,
                "execution_enabled": False, "self_modification_enabled": False}

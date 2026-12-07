"""Regression coverage for the additive Moon Journal question migration."""
import sqlite3
import unittest
from pathlib import Path

MIGRATION = Path(__file__).resolve().parents[1] / "backend/migrations/0222_moon_journal_question.sql"


class MoonJournalQuestionMigrationTest(unittest.TestCase):
    def setUp(self):
        self.db = sqlite3.connect(":memory:")
        self.db.execute("PRAGMA foreign_keys = ON")
        self.db.executescript("""
            CREATE TABLE users (id INTEGER PRIMARY KEY);
            INSERT INTO users(id) VALUES (17);
            CREATE TABLE moon_journal (
              user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
              entry_date TEXT NOT NULL,
              phase_index INTEGER NOT NULL CHECK (phase_index BETWEEN 0 AND 7),
              phase_at TEXT NOT NULL,
              time_zone TEXT NOT NULL,
              title TEXT NOT NULL,
              body TEXT NOT NULL,
              created_at TEXT NOT NULL,
              updated_at TEXT NOT NULL,
              version TEXT NOT NULL,
              PRIMARY KEY (user_id, entry_date)
            );
            INSERT INTO moon_journal
              (user_id, entry_date, phase_index, phase_at, time_zone, title, body, created_at, updated_at, version)
            VALUES
              (17, '2026-12-08', 0, '2026-12-08T18:00:00.000Z', 'America/Chicago',
               'Existing entry', 'Existing writing', '2026-12-08T18:01:00Z',
               '2026-12-08T18:01:00Z', 'legacy-version');
        """)

    def tearDown(self):
        self.db.close()

    def test_adds_nullable_question_without_changing_existing_entries(self):
        self.db.executescript(MIGRATION.read_text(encoding="utf-8"))
        columns = {row[1] for row in self.db.execute("PRAGMA table_info(moon_journal)")}
        self.assertIn("prompt_text", columns)
        row = self.db.execute(
            "SELECT title, body, prompt_text FROM moon_journal WHERE user_id=17 AND entry_date='2026-12-08'"
        ).fetchone()
        self.assertEqual(row, ("Existing entry", "Existing writing", None))

    def test_new_or_updated_question_is_stored_on_that_date(self):
        self.db.executescript(MIGRATION.read_text(encoding="utf-8"))
        question = "What possibility do I want to explore?"
        self.db.execute(
            "UPDATE moon_journal SET prompt_text=? WHERE user_id=? AND entry_date=?",
            (question, 17, "2026-12-08"),
        )
        self.assertEqual(
            self.db.execute(
                "SELECT prompt_text FROM moon_journal WHERE user_id=17 AND entry_date='2026-12-08'"
            ).fetchone()[0],
            question,
        )


if __name__ == "__main__":
    unittest.main()

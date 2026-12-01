-- Persistent, server-owned pumpkin consumption progression. Apply before deploying the updated Worker.
ALTER TABLE mascot_pets ADD COLUMN pumpkin_essence INTEGER NOT NULL DEFAULT 0 CHECK(pumpkin_essence BETWEEN 0 AND 500000);

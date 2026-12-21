-- Replace legacy leadership ticker setting keys with the current Knightfall ranks.
-- Preserve existing copy and metadata; rerunning this migration is safe.
INSERT OR IGNORE INTO site_settings (key,value,updated_by,updated_at)
SELECT 'ticker_lord_vader',value,updated_by,updated_at
FROM site_settings WHERE key='ticker_osiris';

INSERT OR IGNORE INTO site_settings (key,value,updated_by,updated_at)
SELECT 'ticker_inquisitor',value,updated_by,updated_at
FROM site_settings WHERE key='ticker_isis';

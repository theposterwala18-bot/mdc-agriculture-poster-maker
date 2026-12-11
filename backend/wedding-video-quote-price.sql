CREATE TABLE IF NOT EXISTS wedding_video_quote_price (
  singleton INTEGER PRIMARY KEY CHECK (singleton = 1),
  amount_paise INTEGER NOT NULL CHECK (amount_paise BETWEEN 100 AND 1000000),
  revision INTEGER NOT NULL DEFAULT 0,
  last_changed_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO wedding_video_quote_price(singleton, amount_paise, revision) VALUES (1, 14900, 0);

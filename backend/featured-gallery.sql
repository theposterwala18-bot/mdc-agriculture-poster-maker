-- Use only with the brand-new isolated gallery database. No existing production tables.
CREATE TABLE IF NOT EXISTS gallery_config(
 id INTEGER PRIMARY KEY CHECK(id=1),
 config_json TEXT NOT NULL,
 revision INTEGER NOT NULL CHECK(revision>0)
);

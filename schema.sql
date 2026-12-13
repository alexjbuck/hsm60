CREATE TABLE IF NOT EXISTS leads (
  id         INTEGER PRIMARY KEY,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  phone      TEXT NOT NULL DEFAULT '',
  background TEXT NOT NULL DEFAULT '',
  message    TEXT NOT NULL DEFAULT '',
  status     TEXT NOT NULL DEFAULT 'new',  -- new | contacted | in-process | not-a-fit
  notes      TEXT NOT NULL DEFAULT '',
  available  TEXT NOT NULL DEFAULT '',  -- YYYY-MM the person could start, optional
  overrides  TEXT NOT NULL DEFAULT '{}' -- JSON of admin corrections; the submitted columns are never edited
);
-- Existing databases: ALTER TABLE leads ADD COLUMN available TEXT NOT NULL DEFAULT '';
--                     ALTER TABLE leads ADD COLUMN overrides TEXT NOT NULL DEFAULT '{}';

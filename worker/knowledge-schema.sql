-- Additive migration. Existing documents, shots and client reviews are untouched.
CREATE TABLE IF NOT EXISTS kb_records (
 id TEXT PRIMARY KEY,
 version INTEGER NOT NULL DEFAULT 1,
 content TEXT NOT NULL,
 updated_at TEXT NOT NULL
);

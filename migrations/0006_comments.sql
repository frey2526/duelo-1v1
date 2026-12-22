-- Comentarios por sección (abierto a visitantes y usuarios registrados).

CREATE TABLE IF NOT EXISTS section_comments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  section_id INTEGER NOT NULL REFERENCES sections(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  author_name TEXT NOT NULL DEFAULT 'Anónimo',
  body TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_section_comments_section
  ON section_comments(section_id, created_at DESC, id DESC);

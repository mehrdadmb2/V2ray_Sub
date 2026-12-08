-- Telegram raw-config upload queue.
-- The source text is stored temporarily in D1 chunks, never committed to the public repository.
CREATE TABLE IF NOT EXISTS config_uploads (
  upload_id TEXT PRIMARY KEY,
  chat_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  file_name TEXT NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'telegram_document',
  status TEXT NOT NULL DEFAULT 'received',
  input_sha256 TEXT NOT NULL,
  input_bytes INTEGER NOT NULL DEFAULT 0,
  candidate_count INTEGER NOT NULL DEFAULT 0,
  config_count INTEGER NOT NULL DEFAULT 0,
  duplicate_count INTEGER NOT NULL DEFAULT 0,
  invalid_count INTEGER NOT NULL DEFAULT 0,
  version_number INTEGER,
  update_count INTEGER,
  output_sha256 TEXT,
  github_commit_sha TEXT,
  staged_path TEXT,
  archive_path TEXT,
  error_message TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  completed_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_config_uploads_user_created
  ON config_uploads(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_config_uploads_status_created
  ON config_uploads(status, created_at DESC);

CREATE TABLE IF NOT EXISTS config_upload_chunks (
  upload_id TEXT NOT NULL,
  chunk_index INTEGER NOT NULL,
  chunk_base64 TEXT NOT NULL,
  PRIMARY KEY (upload_id, chunk_index)
);
CREATE INDEX IF NOT EXISTS idx_config_upload_chunks_upload
  ON config_upload_chunks(upload_id, chunk_index);

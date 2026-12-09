-- V2ray_Sub v5.4: Telegram-managed external subscription sources.
-- Safe to apply repeatedly. The original Mix archive and subscription tables are untouched.
CREATE TABLE IF NOT EXISTS external_subscriptions (
  source_id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  url TEXT NOT NULL,
  url_sha256 TEXT NOT NULL UNIQUE,
  provider TEXT NOT NULL DEFAULT 'Telegram',
  category TEXT NOT NULL DEFAULT 'telegram',
  enabled INTEGER NOT NULL DEFAULT 1,
  created_by TEXT,
  created_by_chat TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_external_subscriptions_enabled_created
  ON external_subscriptions(enabled, created_at);

CREATE INDEX IF NOT EXISTS idx_external_subscriptions_created_by
  ON external_subscriptions(created_by, created_at DESC);

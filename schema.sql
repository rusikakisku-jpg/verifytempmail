-- Verify TempMail D1 Database Schema

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS custom_domains (
  id TEXT PRIMARY KEY,
  domain TEXT UNIQUE NOT NULL,
  label TEXT NOT NULL DEFAULT 'Custom Mail Domain (Email Routing)',
  is_active INTEGER NOT NULL DEFAULT 1,
  is_default INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS mailboxes (
  address TEXT PRIMARY KEY,
  provider TEXT NOT NULL DEFAULT 'local',
  source TEXT NOT NULL DEFAULT 'user',
  created_at TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  address TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'local',
  sender_name TEXT NOT NULL DEFAULT '',
  sender_address TEXT NOT NULL,
  subject TEXT NOT NULL,
  intro TEXT NOT NULL,
  text_body TEXT NOT NULL DEFAULT '',
  html_body TEXT NOT NULL DEFAULT '',
  raw_source TEXT NOT NULL DEFAULT '',
  attachments_json TEXT NOT NULL DEFAULT '[]',
  otps_json TEXT NOT NULL DEFAULT '[]',
  links_json TEXT NOT NULL DEFAULT '[]',
  seen INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_messages_address_created ON messages (address, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_messages_expires ON messages (expires_at);
CREATE INDEX IF NOT EXISTS idx_mailboxes_expires ON mailboxes (expires_at);

CREATE TABLE IF NOT EXISTS attachments (
  id TEXT PRIMARY KEY,
  message_id TEXT NOT NULL,
  filename TEXT NOT NULL,
  content_type TEXT NOT NULL,
  size INTEGER NOT NULL,
  content_base64 TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_attachments_msg ON attachments (message_id);

CREATE TABLE IF NOT EXISTS used_addresses (
  address_hash TEXT PRIMARY KEY,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS generation_logs (
  id TEXT PRIMARY KEY,
  address TEXT NOT NULL,
  provider TEXT NOT NULL DEFAULT 'local',
  source TEXT NOT NULL DEFAULT 'user',
  client_ip TEXT NOT NULL DEFAULT '',
  country TEXT NOT NULL DEFAULT 'XX',
  city TEXT NOT NULL DEFAULT '',
  region TEXT NOT NULL DEFAULT '',
  isp TEXT NOT NULL DEFAULT '',
  timezone TEXT NOT NULL DEFAULT '',
  created_at TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_gen_logs_created ON generation_logs (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_gen_logs_expires ON generation_logs (expires_at);

-- matam-tv: حالة الشاشة الموحدة على Cloudflare D1
-- التطبيق: wrangler d1 execute matam-tv --remote --file cloudflare/d1/schema.sql
CREATE TABLE IF NOT EXISTS screen_state (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  mode TEXT NOT NULL DEFAULT 'normal' CHECK (mode IN ('normal','live','dua','emergency','off')),
  target_screen TEXT NOT NULL DEFAULT '',
  emergency_text TEXT NOT NULL DEFAULT '',
  pinned_slide TEXT NOT NULL DEFAULT '',
  nav TEXT CHECK (nav IN ('next','prev','pause','resume')),
  nav_seq INTEGER NOT NULL DEFAULT 0,
  speaker_name TEXT NOT NULL DEFAULT '',
  majlis_title TEXT NOT NULL DEFAULT '',
  overlay_show INTEGER NOT NULL DEFAULT 0,
  dua_id TEXT NOT NULL DEFAULT 'kumayl',
  dua_index INTEGER NOT NULL DEFAULT 0,
  dua_show INTEGER NOT NULL DEFAULT 0,
  ticker_custom TEXT NOT NULL DEFAULT '',
  ticker_on INTEGER NOT NULL DEFAULT 1,
  override_occasion TEXT NOT NULL DEFAULT '',
  override_partner TEXT NOT NULL DEFAULT '',
  override_message TEXT NOT NULL DEFAULT '',
  slide_schedule TEXT NOT NULL DEFAULT '{}',
  settings_json TEXT NOT NULL DEFAULT '{}',
  updated_by TEXT NOT NULL DEFAULT '',
  updated_at TEXT NOT NULL DEFAULT ''
);
INSERT OR IGNORE INTO screen_state (id) VALUES (1);
CREATE TABLE IF NOT EXISTS screen_audit (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  command TEXT NOT NULL, detail TEXT NOT NULL DEFAULT '',
  by_user TEXT NOT NULL DEFAULT '', at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS screen_audit_at ON screen_audit (at DESC);
CREATE TABLE IF NOT EXISTS screen_screens (
  screen_id TEXT PRIMARY KEY, label TEXT NOT NULL DEFAULT '', last_seen TEXT NOT NULL
);

-- ترقية قاعدة موجودة: ALTER TABLE screen_state ADD COLUMN settings_json TEXT NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS ptz_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  camera INTEGER NOT NULL, action TEXT NOT NULL, params TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL, acked_at TEXT
);
CREATE INDEX IF NOT EXISTS ptz_queue_pending ON ptz_queue (acked_at, id);

-- serverless/schema.sql
-- This schema can be run in Cloudflare D1 or Supabase to store PulseBio data.

CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT UNIQUE NOT NULL,
    title TEXT,
    bio TEXT,
    avatar_url TEXT,
    theme TEXT DEFAULT 'slate',
    is_pro BOOLEAN DEFAULT FALSE,
    stripe_customer_id TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS links (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    url TEXT NOT NULL,
    icon TEXT,
    animation TEXT DEFAULT 'none',
    position INTEGER DEFAULT 0,
    FOREIGN KEY(user_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS page_views (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    referer TEXT
);

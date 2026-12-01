import { hashPassword, verifyPasswordHash, randomHex, sha256Hex } from './cryptoAuth.js';
import { extractVerificationArtifacts, sanitizeEmailHtml } from './otpExtractor.js';

const DOMAIN_REGEX = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/;

const CACHE_TTL_MS = 30 * 1000;
const PRUNE_INTERVAL_MS = 5 * 60 * 1000;

let schemaInitialized = false;
let bootstrapDone = false;
let settingsCache = { value: null, at: 0 };
let domainsCache = { value: null, at: 0 };
let blogCache = { list: null, at: 0 };
let lastPruneAt = 0;

function invalidateConfigCaches() {
  settingsCache = { value: null, at: 0 };
  domainsCache = { value: null, at: 0 };
}

function invalidateBlogCache() {
  blogCache = { list: null, at: 0 };
}

const DEFAULT_STARTER_BLOGS = [
  {
    slug: 'how-temporary-email-protects-your-privacy',
    title: 'How Temporary Email Protects Your Primary Inbox From Data Breaches & Spam',
    excerpt:
      'Every time you enter your personal email on an unfamiliar website, it risks being sold or leaked. Learn how disposable addresses isolate your real identity.',
    category: 'Privacy',
    readTime: '5 min read',
    author: 'Mangal',
    featured: 1,
    publishedAt: '2026-11-24T10:00:00.000Z',
    contentHtml: `<h2>Why Your Personal Email Is More Sensitive Than You Think</h2>
<p>Most people treat their email address like public contact information, typing it into dozens of online stores, coupon popups, SaaS trials, and Wi-Fi login portals every year. Unlike a password, your primary email address rarely changes—making it a permanent identifier across the web.</p>
<p>When even one small website suffers a database leak or sells its subscriber list to third-party brokers, your real inbox immediately begins receiving spam, phishing lures, and automated credential-stuffing attempts.</p>
<h2>Creating a Firewall Between Sign-Ups and Your Real Identity</h2>
<p>Using a disposable address from Verify TempMail puts a clean buffer between untrusted forms and your personal inbox. You can still confirm registrations, download gated resources, and receive verification codes within seconds without exposing where you actually read private mail.</p>
<ul>
  <li>Keep promotional newsletters and automated drip campaigns out of your main inbox.</li>
  <li>Prevent unrelated websites from linking your activity across leaked marketing databases.</li>
  <li>Avoid tedious unsubscribe links that often confirm your address is active to spammers.</li>
</ul>
<h2>Best Practices for Safe Disposable Email Usage</h2>
<p>Disposable email works best for low-trust or short-term interactions. Whenever a registration is purely temporary—such as testing a new tool, reading a gated guide, or joining a one-time webinar—generate a fresh address and retire it as soon as you finish.</p>
<blockquote><strong>Important Note:</strong> Never use a temporary inbox for banking, healthcare, government portals, or long-term accounts that require future password recovery.</blockquote>`,
  },
  {
    slug: 'email-tracking-pixels-explained',
    title: 'Email Tracking Pixels Explained: How Marketers Track Opens & How We Protect You',
    excerpt:
      'Hidden 1x1 remote images reveal your IP address, device type, and exact open time. Discover how invisible email tracking works and how to avoid it.',
    category: 'Security',
    readTime: '6 min read',
    author: 'Mangal',
    featured: 0,
    publishedAt: '2026-11-18T10:00:00.000Z',
    contentHtml: `<h2>What Is an Email Tracking Pixel?</h2>
<p>A tracking pixel is a tiny transparent image—usually just 1×1 pixel—hidden inside the HTML layout of a newsletter or promotional email. Each recipient is given a unique image URL containing an encoded tracking ID.</p>
<p>The moment your email app renders that image, it connects to the sender’s analytics server. Even if you never click a single link, the sender learns when you opened the email, how many times you viewed it, and which network or device you used.</p>
<h2>Why Unknown HTML Emails Also Carry Browser Risks</h2>
<p>Beyond tracking pixels, poorly filtered HTML emails can contain malicious JavaScript, hidden iframes, deceptive form elements, or clickable elements disguised with misleading styling.</p>
<ul>
  <li>Stripping <code>&lt;script&gt;</code>, <code>&lt;iframe&gt;</code>, <code>&lt;object&gt;</code>, and inline event handlers blocks active XSS payloads.</li>
  <li>Rendering message HTML inside an isolated sandbox prevents access to browser storage.</li>
  <li>Separating disposable sign-ups from your main inbox ensures marketing trackers cannot profile your real address.</li>
</ul>`,
  },
  {
    slug: 'instant-otp-verification-without-personal-email',
    title: 'How Automatic OTP Extraction Speeds Up Verification Safely',
    excerpt:
      'Stop digging through long HTML marketing templates to find a 6-digit code. See how instant OTP parsing surfaces codes in one click.',
    category: 'Guides',
    readTime: '4 min read',
    author: 'Mangal',
    featured: 0,
    publishedAt: '2026-11-12T10:00:00.000Z',
    contentHtml: `<h2>Why Finding Verification Codes Takes Longer Than It Should</h2>
<p>Many modern services send heavily styled transactional emails packed with hero graphics, social icons, and promotional links. On a mobile screen, scrolling past headers just to highlight a 6-digit number wastes time and leads to typos.</p>
<h2>Instant OTP Badges &amp; Verification Links</h2>
<p>Verify TempMail automatically scans incoming subject lines and message bodies for numeric passcodes and activation URLs. As soon as an email arrives, an interactive green <strong>Copy OTP</strong> badge appears directly in your inbox list and above the message body.</p>
<ul>
  <li>Detects standard 4-to-8 digit security codes and hyphenated formats like <code>123-456</code>.</li>
  <li>Filters out false positives such as calendar years or invoice numbers.</li>
  <li>Surfaces primary activation links so you can verify with a single tap.</li>
</ul>`,
  },
  {
    slug: 'automating-qa-signup-tests-with-temp-mail-api',
    title: 'How Software Teams Test Email Sign-Ups Without Polluting Real Inboxes',
    excerpt:
      'Learn how QA engineers isolate test registrations, check verification flows, and validate OTP delivery across staging environments.',
    category: 'Guides',
    readTime: '5 min read',
    author: 'Mangal',
    featured: 0,
    publishedAt: '2026-11-05T10:00:00.000Z',
    contentHtml: `<h2>The Problem With Shared QA Test Inboxes</h2>
<p>When multiple developers or testers reuse the same staging email address, verification emails overlap and trigger rate limits or "email already exists" errors. Cleaning up old accounts after every test run slows down release cycles.</p>
<h2>Isolated Mailboxes for Every Test Run</h2>
<p>Generating a fresh temporary address for each test session guarantees clean delivery, isolated OTP codes, and fast verification—without leaving stale test accounts tied to anyone’s real inbox.</p>
<blockquote><strong>Pro Tip:</strong> Download the <code>.eml</code> source of test emails whenever you need to inspect SPF/DKIM headers or raw MIME formatting.</blockquote>`,
  },
  {
    slug: 'disposable-email-vs-email-aliases',
    title: 'Disposable Email vs. Email Aliases: Which One Should You Use?',
    excerpt:
      'Not sure whether you need a throwaway inbox or a forwarding alias? Compare both approaches for everyday online privacy.',
    category: 'Privacy',
    readTime: '4 min read',
    author: 'Mangal',
    featured: 0,
    publishedAt: '2026-10-29T10:00:00.000Z',
    contentHtml: `<h2>When Disposable Email Is the Right Choice</h2>
<p>If you only need to unlock a single PDF download, connect to public Wi-Fi, preview a free trial, or test a service once, creating a forwarding alias is unnecessary overhead. A disposable inbox gives you an address instantly and never forwards future spam back to your real mailbox.</p>
<h2>When You Need a Permanent Address or Alias</h2>
<p>For accounts you intend to maintain—such as online banking, tax portals, work tools, or paid subscriptions—always use a permanent email address or a dedicated long-term alias you control.</p>`,
  },
];

export function normalizeDomain(input = '') {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/^https?:\/\//, '')
    .replace(/^@/, '')
    .split('/')[0]
    .split(':')[0];
}

export function isValidDomain(domain) {
  return DOMAIN_REGEX.test(normalizeDomain(domain));
}

export async function ensureInitialized(db, env = {}) {
  if (!db) {
    throw new Error('D1 database binding "DB" is missing in wrangler configuration.');
  }

  if (!schemaInitialized) {
    await db.batch([
      db.prepare(`CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS custom_domains (
        id TEXT PRIMARY KEY,
        domain TEXT UNIQUE NOT NULL,
        label TEXT NOT NULL DEFAULT 'Custom Mail Domain (Email Routing)',
        is_active INTEGER NOT NULL DEFAULT 1,
        is_default INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS mailboxes (
        address TEXT PRIMARY KEY,
        provider TEXT NOT NULL DEFAULT 'local',
        source TEXT NOT NULL DEFAULT 'user',
        created_at TEXT NOT NULL,
        expires_at INTEGER NOT NULL
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS messages (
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
      )`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_address_created ON messages (address, created_at DESC)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_recent ON messages (created_at DESC)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_messages_expires ON messages (expires_at)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_mailboxes_expires ON mailboxes (expires_at)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_mailboxes_created ON mailboxes (created_at DESC)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS attachments (
        id TEXT PRIMARY KEY,
        message_id TEXT NOT NULL,
        filename TEXT NOT NULL,
        content_type TEXT NOT NULL,
        size INTEGER NOT NULL,
        content_base64 TEXT NOT NULL
      )`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_attachments_msg ON attachments (message_id)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS used_addresses (
        address_hash TEXT PRIMARY KEY,
        created_at TEXT NOT NULL
      )`),
      db.prepare(`CREATE TABLE IF NOT EXISTS generation_logs (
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
      )`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_gen_logs_created ON generation_logs (created_at DESC)`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_gen_logs_expires ON generation_logs (expires_at)`),
      db.prepare(`CREATE TABLE IF NOT EXISTS blog_posts (
        id TEXT PRIMARY KEY,
        slug TEXT UNIQUE NOT NULL,
        title TEXT NOT NULL,
        excerpt TEXT NOT NULL DEFAULT '',
        content_html TEXT NOT NULL DEFAULT '',
        category TEXT NOT NULL DEFAULT 'Guides',
        cover_image TEXT NOT NULL DEFAULT '',
        author TEXT NOT NULL DEFAULT 'Mangal',
        read_time TEXT NOT NULL DEFAULT '4 min read',
        featured INTEGER NOT NULL DEFAULT 0,
        status TEXT NOT NULL DEFAULT 'published',
        published_at TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      )`),
      db.prepare(`CREATE INDEX IF NOT EXISTS idx_blog_posts_status_pub ON blog_posts (status, published_at DESC)`),
    ]);
    schemaInitialized = true;
  }

  if (bootstrapDone) return;

  const existingPass = await db
    .prepare(`SELECT value FROM settings WHERE key = 'admin_password_hash'`)
    .first();

  if (!existingPass) {
    const initialPass = env.ADMIN_PASSWORD || env.DEFAULT_ADMIN_PASSWORD || '';
    const passHash = initialPass ? await hashPassword(initialPass) : '';
    const jwtSecret = randomHex(32);
    const mainDomain = normalizeDomain(env.MAIN_DOMAIN || '');

    await db.batch([
      db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES ('admin_password_hash', ?)`).bind(passHash),
      db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES ('jwt_secret', ?)`).bind(jwtSecret),
      db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES ('main_domain', ?)`).bind(mainDomain),
      db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES ('enable_mailtm_pool', 'true')`),
      db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES ('enable_guerrilla_pool', 'true')`),
      db.prepare(`INSERT OR IGNORE INTO settings (key, value) VALUES ('ttl_minutes', '60')`),
    ]);
  }

  const blogSeeded = await db
    .prepare(`SELECT value FROM settings WHERE key = 'blogs_seeded'`)
    .first();

  if (!blogSeeded) {
    const cntRow = await db.prepare(`SELECT COUNT(*) AS cnt FROM blog_posts`).first();
    if (!cntRow || Number(cntRow.cnt || 0) === 0) {
      const nowIso = new Date().toISOString();
      const seedOps = DEFAULT_STARTER_BLOGS.map((post, idx) =>
        db
          .prepare(
            `INSERT OR IGNORE INTO blog_posts (
              id, slug, title, excerpt, content_html, category, cover_image,
              author, read_time, featured, status, published_at, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, ?, '', ?, ?, ?, 'published', ?, ?, ?)`
          )
          .bind(
            `blog_seed_${idx + 1}`,
            post.slug,
            post.title,
            post.excerpt,
            post.contentHtml,
            post.category,
            post.author,
            post.readTime,
            post.featured ? 1 : 0,
            post.publishedAt,
            nowIso,
            nowIso
          )
      );
      seedOps.push(
        db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('blogs_seeded', 'true')`)
      );
      await db.batch(seedOps);
    } else {
      await db
        .prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('blogs_seeded', 'true')`)
        .run();
    }
  }

  const authorMigrated = await db
    .prepare(`SELECT value FROM settings WHERE key = 'blog_author_mangal'`)
    .first();
  if (!authorMigrated) {
    await db.batch([
      db.prepare(`UPDATE blog_posts SET author = 'Mangal' WHERE author = 'Verify TempMail Editorial'`),
      db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('blog_author_mangal', 'true')`),
    ]);
    invalidateBlogCache();
  }
  bootstrapDone = true;
}

export async function getSettings(db, env, { bypassCache = false } = {}) {
  await ensureInitialized(db, env);
  const now = Date.now();
  if (!bypassCache && settingsCache.value && now - settingsCache.at < CACHE_TTL_MS) {
    return settingsCache.value;
  }
  const { results } = await db.prepare(`SELECT key, value FROM settings`).all();
  const map = {};
  for (const row of results || []) map[row.key] = row.value;

  const resolved = {
    mainDomain: normalizeDomain(map.main_domain || env?.MAIN_DOMAIN || ''),
    enableMailtmPool: map.enable_mailtm_pool !== 'false',
    enableGuerrillaPool: map.enable_guerrilla_pool !== 'false',
    smtpEnabled: true,
    smtpPort: 25,
    ttlMinutes: Number(map.ttl_minutes || 60),
    jwtSecret: map.jwt_secret || '',
    adminPasswordHash: map.admin_password_hash || '',
  };
  settingsCache = { value: resolved, at: now };
  return resolved;
}

export async function updateSettings(db, env, patch = {}) {
  const current = await getSettings(db, env);
  const ops = [];

  if (patch.mainDomain !== undefined) {
    const normalized = normalizeDomain(patch.mainDomain);
    if (normalized && !isValidDomain(normalized)) {
      throw new Error('Invalid Main UI Domain format.');
    }
    if (normalized) {
      const conflict = await db
        .prepare(`SELECT domain FROM custom_domains WHERE domain = ?`)
        .bind(normalized)
        .first();
      if (conflict) {
        throw new Error(
          `"${normalized}" is currently listed as a Temp Mail domain. Remove it before setting it as Main UI Domain.`
        );
      }
    }
    ops.push(
      db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('main_domain', ?)`).bind(normalized)
    );
  }

  if (typeof patch.enableMailtmPool === 'boolean') {
    ops.push(
      db
        .prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('enable_mailtm_pool', ?)`)
        .bind(String(patch.enableMailtmPool))
    );
  }

  if (typeof patch.enableGuerrillaPool === 'boolean') {
    ops.push(
      db
        .prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('enable_guerrilla_pool', ?)`)
        .bind(String(patch.enableGuerrillaPool))
    );
  }

  if (typeof patch.ttlMinutes === 'number' && patch.ttlMinutes >= 5 && patch.ttlMinutes <= 1440) {
    ops.push(
      db
        .prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('ttl_minutes', ?)`)
        .bind(String(Math.round(patch.ttlMinutes)))
    );
  }

  if (ops.length > 0) {
    await db.batch(ops);
    invalidateConfigCaches();
  }
  return getSettings(db, env, { bypassCache: true });
}

export function isMainDomainCheck(domain, configuredMain = '', reqHostname = '') {
  const clean = normalizeDomain(domain);
  if (!clean) return false;
  const main = normalizeDomain(configuredMain);
  if (
    main &&
    (clean === main ||
      clean === `www.${main}` ||
      clean === `setup.${main}` ||
      `www.${clean}` === main ||
      `setup.${clean}` === main)
  ) {
    return true;
  }
  const hostClean = normalizeDomain(reqHostname);
  if (hostClean && isValidDomain(hostClean)) {
    const bareHost = hostClean.replace(/^(?:www|setup)\./, '');
    const bareDomain = clean.replace(/^(?:www|setup)\./, '');
    if (bareHost === bareDomain) return true;
  }
  return false;
}

export async function verifyAdminCredentials(db, env, password) {
  const settings = await getSettings(db, env);
  if (env.ADMIN_PASSWORD && password === env.ADMIN_PASSWORD) {
    return { ok: true, jwtSecret: settings.jwtSecret };
  }
  if (!settings.adminPasswordHash) {
    if (!env.ADMIN_PASSWORD && !env.DEFAULT_ADMIN_PASSWORD) {
      throw new Error('ADMIN_PASSWORD secret is not configured in Cloudflare Worker Settings.');
    }
    return { ok: false, jwtSecret: settings.jwtSecret };
  }
  const ok = await verifyPasswordHash(String(password || ''), settings.adminPasswordHash);
  return { ok, jwtSecret: settings.jwtSecret };
}

export async function updateAdminPassword(db, env, currentPassword, newPassword) {
  const check = await verifyAdminCredentials(db, env, currentPassword);
  if (!check.ok) {
    throw new Error('Current password is incorrect.');
  }
  if (!newPassword || String(newPassword).length < 8) {
    throw new Error('New password must be at least 8 characters.');
  }
  const newHash = await hashPassword(String(newPassword));
  const newSecret = randomHex(32);
  await db.batch([
    db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('admin_password_hash', ?)`).bind(newHash),
    db.prepare(`INSERT OR REPLACE INTO settings (key, value) VALUES ('jwt_secret', ?)`).bind(newSecret),
  ]);
  invalidateConfigCaches();
  return newSecret;
}

export async function listCustomDomains(db, env, { bypassCache = false } = {}) {
  await ensureInitialized(db, env);
  const now = Date.now();
  if (!bypassCache && domainsCache.value && now - domainsCache.at < CACHE_TTL_MS) {
    return domainsCache.value;
  }
  const { results } = await db
    .prepare(`SELECT id, domain, label, is_active, is_default, created_at FROM custom_domains ORDER BY is_default DESC, created_at DESC`)
    .all();
  const list = (results || []).map((r) => ({
    id: r.id,
    domain: r.domain,
    label: r.label,
    isActive: Boolean(r.is_active),
    isDefault: Boolean(r.is_default),
    createdAt: r.created_at,
  }));
  domainsCache = { value: list, at: now };
  return list;
}

export async function getActiveCustomDomains(db, env, reqHostname = '') {
  const settings = await getSettings(db, env);
  const all = await listCustomDomains(db, env);
  return all.filter((d) => d.isActive && !isMainDomainCheck(d.domain, settings.mainDomain, reqHostname));
}

export async function addCustomDomain(db, env, { domain, label = 'Custom Mail Domain (Email Routing)', isDefault = false }, reqHostname = '') {
  const settings = await getSettings(db, env);
  const clean = normalizeDomain(domain);
  if (!isValidDomain(clean)) {
    throw new Error('Please enter a valid domain name (e.g. mailhub.xyz).');
  }
  if (isMainDomainCheck(clean, settings.mainDomain, reqHostname)) {
    throw new Error(`"${clean}" is your Main UI Domain and cannot be used for temporary emails.`);
  }
  const existing = await db.prepare(`SELECT id FROM custom_domains WHERE domain = ?`).bind(clean).first();
  if (existing) {
    throw new Error(`Domain "${clean}" already exists.`);
  }

  const countRow = await db.prepare(`SELECT COUNT(*) as cnt FROM custom_domains`).first();
  const makeDefault = Boolean(isDefault) || (countRow?.cnt || 0) === 0;
  const ops = [];
  if (makeDefault) {
    ops.push(db.prepare(`UPDATE custom_domains SET is_default = 0`));
  }

  const entry = {
    id: randomHex(6),
    domain: clean,
    label: String(label || 'Custom Mail Domain (Email Routing)').trim().slice(0, 48),
    isActive: true,
    isDefault: makeDefault,
    createdAt: new Date().toISOString(),
  };

  ops.push(
    db
      .prepare(`INSERT INTO custom_domains (id, domain, label, is_active, is_default, created_at) VALUES (?, ?, ?, 1, ?, ?)`)
      .bind(entry.id, entry.domain, entry.label, makeDefault ? 1 : 0, entry.createdAt)
  );
  await db.batch(ops);
  invalidateConfigCaches();
  return entry;
}

export async function updateCustomDomain(db, env, id, patch = {}) {
  await ensureInitialized(db, env);
  const existing = await db.prepare(`SELECT * FROM custom_domains WHERE id = ?`).bind(id).first();
  if (!existing) throw new Error('Domain not found.');

  const ops = [];
  if (patch.isDefault === true) {
    ops.push(db.prepare(`UPDATE custom_domains SET is_default = 0`));
    ops.push(db.prepare(`UPDATE custom_domains SET is_default = 1 WHERE id = ?`).bind(id));
  }
  if (typeof patch.isActive === 'boolean') {
    ops.push(db.prepare(`UPDATE custom_domains SET is_active = ? WHERE id = ?`).bind(patch.isActive ? 1 : 0, id));
  }
  if (typeof patch.label === 'string' && patch.label.trim()) {
    ops.push(db.prepare(`UPDATE custom_domains SET label = ? WHERE id = ?`).bind(patch.label.trim().slice(0, 48), id));
  }
  if (ops.length > 0) {
    await db.batch(ops);
    invalidateConfigCaches();
  }

  const updated = await db.prepare(`SELECT * FROM custom_domains WHERE id = ?`).bind(id).first();
  return {
    id: updated.id,
    domain: updated.domain,
    label: updated.label,
    isActive: Boolean(updated.is_active),
    isDefault: Boolean(updated.is_default),
    createdAt: updated.created_at,
  };
}

export async function deleteCustomDomain(db, env, id) {
  await ensureInitialized(db, env);
  const existing = await db.prepare(`SELECT * FROM custom_domains WHERE id = ?`).bind(id).first();
  if (!existing) throw new Error('Domain not found.');
  await db.prepare(`DELETE FROM custom_domains WHERE id = ?`).bind(id).run();
  if (existing.is_default) {
    const next = await db.prepare(`SELECT id FROM custom_domains ORDER BY created_at DESC LIMIT 1`).first();
    if (next) {
      await db.prepare(`UPDATE custom_domains SET is_default = 1 WHERE id = ?`).bind(next.id).run();
    }
  }
  invalidateConfigCaches();
  return existing;
}

export async function pruneExpired(db, env, { force = false } = {}) {
  await ensureInitialized(db, env);
  const now = Date.now();
  if (!force && now - lastPruneAt < PRUNE_INTERVAL_MS) return;
  lastPruneAt = now;
  await db.batch([
    db.prepare(`DELETE FROM attachments WHERE message_id IN (SELECT id FROM messages WHERE expires_at < ?)`).bind(now),
    db.prepare(`DELETE FROM messages WHERE expires_at < ?`).bind(now),
    db.prepare(`DELETE FROM mailboxes WHERE expires_at < ?`).bind(now),
    db.prepare(`DELETE FROM generation_logs WHERE expires_at < ?`).bind(now),
  ]);
}

export async function logMailboxGeneration(
  db,
  env,
  {
    address,
    provider = 'local',
    source = 'user',
    clientIp = '',
    country = 'XX',
    city = '',
    region = '',
    isp = '',
    timezone = '',
  }
) {
  if (!address) return;
  await ensureInitialized(db, env);
  const nowIso = new Date().toISOString();
  const expiresAt = Date.now() + 30 * 24 * 60 * 60 * 1000; // Keep analytics logs 30 days
  await db
    .prepare(
      `INSERT INTO generation_logs (
        id, address, provider, source, client_ip, country, city, region, isp, timezone, created_at, expires_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      `gen_${randomHex(8)}`,
      address.toLowerCase().trim(),
      provider,
      source,
      String(clientIp || '').slice(0, 64),
      String(country || 'XX').toUpperCase().slice(0, 8),
      String(city || '').slice(0, 80),
      String(region || '').slice(0, 80),
      String(isp || '').slice(0, 120),
      String(timezone || '').slice(0, 64),
      nowIso,
      expiresAt
    )
    .run();
}

export async function getGenerationAnalytics(db, env) {
  await ensureInitialized(db, env);
  const { results } = await db
    .prepare(
      `SELECT id, address, provider, source, client_ip, country, city, region, isp, timezone, created_at
       FROM generation_logs
       ORDER BY created_at DESC
       LIMIT 300`
    )
    .all();

  const rows = results || [];
  const totalGenerated = rows.length;
  const countryMap = new Map();
  const cityMap = new Map();
  const ipSet = new Set();

  // 24h hourly buckets
  const now = Date.now();
  const hourlyBuckets = [];
  const hourIndexMap = new Map();
  for (let i = 23; i >= 0; i--) {
    const t = new Date(now - i * 3600 * 1000);
    const key = `${t.getUTCFullYear()}-${t.getUTCMonth()}-${t.getUTCDate()}-${t.getUTCHours()}`;
    const label = `${String(t.getUTCHours()).padStart(2, '0')}:00`;
    hourIndexMap.set(key, hourlyBuckets.length);
    hourlyBuckets.push({ hourLabel: label, count: 0 });
  }

  for (const r of rows) {
    if (r.client_ip && r.client_ip !== 'Unknown') ipSet.add(r.client_ip);
    const cCode = r.country || 'XX';
    countryMap.set(cCode, (countryMap.get(cCode) || 0) + 1);

    if (r.city) {
      const cityKey = `${r.city}|${cCode}`;
      cityMap.set(cityKey, (cityMap.get(cityKey) || 0) + 1);
    }

    const dt = new Date(r.created_at);
    const hKey = `${dt.getUTCFullYear()}-${dt.getUTCMonth()}-${dt.getUTCDate()}-${dt.getUTCHours()}`;
    if (hourIndexMap.has(hKey)) {
      hourlyBuckets[hourIndexMap.get(hKey)].count += 1;
    }
  }

  const countries = Array.from(countryMap.entries())
    .map(([country, count]) => ({
      country,
      count,
      pct: totalGenerated > 0 ? Math.round((count / totalGenerated) * 100) : 0,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const cities = Array.from(cityMap.entries())
    .map(([key, count]) => {
      const [city, country] = key.split('|');
      return { city, country, count };
    })
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return {
    totalGenerated,
    uniqueCountries: Array.from(countryMap.keys()).filter((c) => c && c !== 'XX').length,
    uniqueIps: ipSet.size,
    countries,
    cities,
    hourly: hourlyBuckets,
    recentLogs: rows.slice(0, 100).map((r) => ({
      id: r.id,
      address: r.address,
      provider: r.provider,
      source: r.source,
      clientIp: r.client_ip,
      country: r.country,
      city: r.city,
      region: r.region,
      isp: r.isp,
      timezone: r.timezone,
      createdAt: r.created_at,
    })),
  };
}

export async function clearGenerationLogs(db, env) {
  await ensureInitialized(db, env);
  await db.prepare(`DELETE FROM generation_logs`).run();
  return true;
}

export async function mailboxExists(db, env, address) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  const addrHash = await sha256Hex(key);
  const [activeRow, usedRow] = await Promise.all([
    db
      .prepare(`SELECT address FROM mailboxes WHERE address = ? AND expires_at >= ?`)
      .bind(key, Date.now())
      .first(),
    db
      .prepare(`SELECT address_hash FROM used_addresses WHERE address_hash = ?`)
      .bind(addrHash)
      .first(),
  ]);
  return Boolean(activeRow || usedRow);
}

export async function registerMailbox(db, env, address, { provider = 'local', source = 'user' } = {}) {
  const settings = await getSettings(db, env);
  const key = address.toLowerCase().trim();
  const addrHash = await sha256Hex(key);
  const nowIso = new Date().toISOString();
  const expiresAt = Date.now() + settings.ttlMinutes * 60 * 1000;

  await db.batch([
    db
      .prepare(
        `INSERT INTO mailboxes (address, provider, source, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(address) DO UPDATE SET expires_at = excluded.expires_at`
      )
      .bind(key, provider, source, nowIso, expiresAt),
    db
      .prepare(`INSERT OR IGNORE INTO used_addresses (address_hash, created_at) VALUES (?, ?)`)
      .bind(addrHash, nowIso),
  ]);
}

export async function addMessage(db, env, address, rawMsg) {
  const settings = await getSettings(db, env);
  const key = address.toLowerCase().trim();
  const addrHash = await sha256Hex(key);
  const id = rawMsg.id || `local_${randomHex(8)}`;
  const createdAt = rawMsg.createdAt || new Date().toISOString();
  const expiresAt = Date.now() + settings.ttlMinutes * 60 * 1000;

  const html = rawMsg.html || '';
  const text = rawMsg.text || '';
  const subject = rawMsg.subject || '(No Subject)';
  const intro = (text || html.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim().slice(0, 140);
  const artifacts = extractVerificationArtifacts({ subject, text, html });
  const rawSource =
    rawMsg.rawSource ||
    [
      `From: ${rawMsg.from?.name ? `${rawMsg.from.name} <${rawMsg.from.address}>` : rawMsg.from?.address || 'noreply@verifytempmail.app'}`,
      `To: ${key}`,
      `Subject: ${subject}`,
      `Date: ${new Date(createdAt).toUTCString()}`,
      `MIME-Version: 1.0`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      text || html.replace(/<[^>]+>/g, ''),
    ].join('\r\n');

  const attachmentMeta = [];
  const ops = [
    db
      .prepare(
        `INSERT INTO mailboxes (address, provider, source, created_at, expires_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(address) DO UPDATE SET expires_at = excluded.expires_at`
      )
      .bind(key, rawMsg.provider || 'local', rawMsg.source || 'inbound', createdAt, expiresAt),
    db
      .prepare(`INSERT OR IGNORE INTO used_addresses (address_hash, created_at) VALUES (?, ?)`)
      .bind(addrHash, createdAt),
    db
      .prepare(`UPDATE messages SET expires_at = ? WHERE address = ?`)
      .bind(expiresAt, key),
  ];

  if (Array.isArray(rawMsg.attachments)) {
    for (let i = 0; i < rawMsg.attachments.length; i++) {
      const att = rawMsg.attachments[i];
      const attId = att.id || `att_${randomHex(6)}`;
      attachmentMeta.push({
        id: attId,
        filename: att.filename || `attachment-${i + 1}`,
        contentType: att.contentType || 'application/octet-stream',
        size: att.size || 0,
        downloadUrl: `/local-attachment/${attId}`,
      });
      if (att.contentBase64) {
        ops.push(
          db
            .prepare(
              `INSERT INTO attachments (id, message_id, filename, content_type, size, content_base64)
               VALUES (?, ?, ?, ?, ?, ?)`
            )
            .bind(
              attId,
              id,
              att.filename || `attachment-${i + 1}`,
              att.contentType || 'application/octet-stream',
              att.size || 0,
              att.contentBase64
            )
        );
      }
    }
  }

  ops.push(
    db
      .prepare(
        `INSERT INTO messages (
          id, address, provider, sender_name, sender_address, subject, intro,
          text_body, html_body, raw_source, attachments_json, otps_json, links_json,
          seen, created_at, expires_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?)`
      )
      .bind(
        id,
        key,
        rawMsg.provider || 'local',
        rawMsg.from?.name || '',
        rawMsg.from?.address || 'unknown@sender',
        subject,
        intro,
        text,
        html,
        rawSource,
        JSON.stringify(attachmentMeta),
        JSON.stringify(artifacts.otps),
        JSON.stringify(artifacts.verificationLinks),
        createdAt,
        expiresAt
      )
  );

  await db.batch(ops);

  return {
    id,
    provider: rawMsg.provider || 'local',
    from: rawMsg.from || { name: '', address: 'unknown@sender' },
    to: [{ name: '', address: key }],
    subject,
    intro,
    text,
    html,
    rawSource,
    seen: false,
    hasAttachments: attachmentMeta.length > 0,
    attachments: attachmentMeta,
    createdAt,
    otps: artifacts.otps,
    verificationLinks: artifacts.verificationLinks,
    isLocal: true,
  };
}

function formatMessageRow(r) {
  const atts = JSON.parse(r.attachments_json || '[]');
  return {
    id: r.id,
    provider: r.provider,
    from: { name: r.sender_name, address: r.sender_address },
    subject: r.subject,
    intro: r.intro,
    seen: Boolean(r.seen),
    hasAttachments: atts.length > 0,
    createdAt: r.created_at,
    otps: JSON.parse(r.otps_json || '[]'),
    verificationLinks: JSON.parse(r.links_json || '[]'),
    isLocal: true,
  };
}

export async function isMailboxExpired(db, env, address) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  const now = Date.now();
  const mb = await db
    .prepare(`SELECT expires_at FROM mailboxes WHERE address = ?`)
    .bind(key)
    .first();

  if (mb) {
    if (Number(mb.expires_at) < now) {
      await purgeMailbox(db, env, key);
      return true;
    }
    return false;
  }

  const addrHash = await sha256Hex(key);
  const used = await db
    .prepare(`SELECT address_hash FROM used_addresses WHERE address_hash = ?`)
    .bind(addrHash)
    .first();
  return Boolean(used);
}

export async function syncLocalMailboxMessages(db, env, address) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  const now = Date.now();
  const mb = await db
    .prepare(`SELECT expires_at FROM mailboxes WHERE address = ?`)
    .bind(key)
    .first();

  if (mb && Number(mb.expires_at) < now) {
    await purgeMailbox(db, env, key);
    return { messages: [], expired: true };
  }

  if (!mb) {
    const addrHash = await sha256Hex(key);
    const used = await db
      .prepare(`SELECT address_hash FROM used_addresses WHERE address_hash = ?`)
      .bind(addrHash)
      .first();
    if (used) {
      return { messages: [], expired: true };
    }
    return { messages: [], expired: false };
  }

  const { results } = await db
    .prepare(
      `SELECT id, provider, sender_name, sender_address, subject, intro, attachments_json, otps_json, links_json, seen, created_at
       FROM messages WHERE address = ? ORDER BY created_at DESC LIMIT 50`
    )
    .bind(key)
    .all();

  return {
    messages: (results || []).map(formatMessageRow),
    expired: false,
  };
}

export async function listMessagesForAddress(db, env, address) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  const now = Date.now();
  const { results } = await db
    .prepare(
      `SELECT id, provider, sender_name, sender_address, subject, intro, attachments_json, otps_json, links_json, seen, created_at
       FROM messages WHERE address = ? AND expires_at >= ? ORDER BY created_at DESC LIMIT 50`
    )
    .bind(key, now)
    .all();

  return (results || []).map(formatMessageRow);
}

export async function getMessageById(db, env, address, id, { blockImages = false } = {}) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  const r = await db
    .prepare(`SELECT * FROM messages WHERE address = ? AND id = ?`)
    .bind(key, id)
    .first();
  if (!r) return null;

  if (!r.seen) {
    await db.prepare(`UPDATE messages SET seen = 1 WHERE id = ?`).bind(id).run();
  }

  return {
    id: r.id,
    provider: r.provider,
    from: { name: r.sender_name, address: r.sender_address },
    to: [{ name: '', address: r.address }],
    subject: r.subject,
    intro: r.intro,
    text: r.text_body,
    html: r.html_body,
    sanitizedHtml: sanitizeEmailHtml(r.html_body, { blockImages }),
    rawSource: r.raw_source,
    seen: true,
    hasAttachments: JSON.parse(r.attachments_json || '[]').length > 0,
    attachments: JSON.parse(r.attachments_json || '[]'),
    createdAt: r.created_at,
    otps: JSON.parse(r.otps_json || '[]'),
    verificationLinks: JSON.parse(r.links_json || '[]'),
    isLocal: true,
  };
}

export async function deleteMessageById(db, env, address, id) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  await db.batch([
    db.prepare(`DELETE FROM attachments WHERE message_id = ?`).bind(id),
    db.prepare(`DELETE FROM messages WHERE address = ? AND id = ?`).bind(key, id),
  ]);
  return true;
}

export async function getAttachmentById(db, env, attachmentId) {
  await ensureInitialized(db, env);
  return await db.prepare(`SELECT * FROM attachments WHERE id = ?`).bind(attachmentId).first();
}

export async function listAllMailboxes(db, env) {
  await pruneExpired(db, env);
  const now = Date.now();
  const { results: mbRows } = await db
    .prepare(
      `SELECT address, provider, source, created_at
       FROM mailboxes
       WHERE expires_at >= ?
       ORDER BY created_at DESC
       LIMIT 80`
    )
    .bind(now)
    .all();

  const list = mbRows || [];
  if (list.length === 0) return [];

  const placeholders = list.map(() => '?').join(', ');
  const { results: statRows } = await db
    .prepare(
      `SELECT address, COUNT(*) AS message_count, MAX(created_at) AS latest_at
       FROM messages
       WHERE address IN (${placeholders})
       GROUP BY address`
    )
    .bind(...list.map((r) => r.address))
    .all();

  const statsMap = new Map();
  for (const s of statRows || []) {
    statsMap.set(s.address, {
      messageCount: Number(s.message_count || 0),
      latestAt: s.latest_at || null,
    });
  }

  return list
    .map((r) => {
      const st = statsMap.get(r.address);
      return {
        address: r.address,
        provider: r.provider,
        source: r.source,
        createdAt: r.created_at,
        messageCount: st?.messageCount || 0,
        latestAt: st?.latestAt || r.created_at,
      };
    })
    .sort((a, b) => new Date(b.latestAt).getTime() - new Date(a.latestAt).getTime());
}

export async function listRecentMessages(db, env, limit = 50) {
  await pruneExpired(db, env);
  const { results } = await db
    .prepare(
      `SELECT id, address, provider, sender_name, sender_address, subject, intro, seen, otps_json, created_at
       FROM messages ORDER BY created_at DESC LIMIT ?`
    )
    .bind(limit)
    .all();

  return (results || []).map((r) => ({
    id: r.id,
    address: r.address,
    provider: r.provider,
    from: { name: r.sender_name, address: r.sender_address },
    subject: r.subject,
    intro: r.intro,
    seen: Boolean(r.seen),
    otps: JSON.parse(r.otps_json || '[]'),
    createdAt: r.created_at,
  }));
}

export async function purgeMailbox(db, env, address) {
  await ensureInitialized(db, env);
  const key = address.toLowerCase().trim();
  await db.batch([
    db.prepare(`DELETE FROM attachments WHERE message_id IN (SELECT id FROM messages WHERE address = ?)`).bind(key),
    db.prepare(`DELETE FROM messages WHERE address = ?`).bind(key),
    db.prepare(`DELETE FROM mailboxes WHERE address = ?`).bind(key),
  ]);
  return true;
}

export async function createSimulatedEmail(db, env, address) {
  const otp = String(100000 + Math.floor(Math.random() * 900000));
  const token = randomHex(16);
  const verifyUrl = `https://verifytempmail.app/demo/verify?token=${token}&code=${otp}`;
  const services = [
    { name: 'CloudAuth Security', email: 'security@cloudauth.io' },
    { name: 'NovaPay Account Guard', email: 'verify@novapay.dev' },
    { name: 'DevStack Workspace', email: 'noreply@devstack.cloud' },
  ];
  const svc = services[Math.floor(Math.random() * services.length)];

  const subject = `[${svc.name}] Your verification code is ${otp}`;
  const text = `${svc.name}\n\nHello,\n\nUse the verification code below to complete your sign-in:\n\n${otp}\n\nOr click the verification link:\n${verifyUrl}\n\nThis code expires in 10 minutes.\n`;
  const html = `
  <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 560px; margin: 0 auto; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 16px; overflow: hidden;">
    <div style="background: linear-gradient(135deg, #4f46e5, #0ea5e9); padding: 28px 32px; color: #ffffff;">
      <div style="font-size: 13px; letter-spacing: 0.08em; text-transform: uppercase; opacity: 0.9; font-weight: 600;">${svc.name}</div>
      <h1 style="margin: 8px 0 0; font-size: 22px; font-weight: 700;">Verify Your Email Address</h1>
    </div>
    <div style="padding: 32px; color: #1e293b; line-height: 1.6;">
      <p style="margin: 0 0 16px;">Hello <strong>${address}</strong>,</p>
      <p style="margin: 0 0 24px; color: #475569;">Enter the one-time verification code below to confirm your account. Verify TempMail automatically detects and surfaces this code for 1-click copy.</p>
      <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 12px; padding: 20px; text-align: center; margin: 0 0 24px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.1em; color: #64748b; margin-bottom: 6px;">One-Time Passcode</div>
        <div style="font-family: 'Courier New', monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: #4f46e5;">${otp}</div>
      </div>
      <div style="text-align: center; margin: 0 0 24px;">
        <a href="${verifyUrl}" style="display: inline-block; background: #4f46e5; color: #ffffff; text-decoration: none; font-weight: 600; padding: 12px 28px; border-radius: 10px;">Confirm Verification Link</a>
      </div>
    </div>
  </div>`;

  return addMessage(db, env, address, {
    provider: 'local-sim',
    source: 'simulated',
    from: { name: svc.name, address: svc.email },
    subject,
    text,
    html,
  });
}

// ------------------------------------------------------------------
// Blog CMS (D1 + 30s Isolate Cache)
// ------------------------------------------------------------------

export function slugifyBlogTitle(input = '') {
  return String(input || '')
    .toLowerCase()
    .trim()
    .replace(/['"`]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 96);
}

export function estimateBlogReadTime(html = '') {
  const plain = String(html || '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const words = plain ? plain.split(' ').length : 0;
  const mins = Math.max(1, Math.ceil(words / 200));
  return `${mins} min read`;
}

export function sanitizeBlogHtml(html = '') {
  return String(html || '')
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<(iframe|object|embed|form|meta|base|link)\b[^>]*>.*?<\/\1>/gis, '')
    .replace(/<(iframe|object|embed|meta|base|link)\b[^>]*\/?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*(["'])\s*(?:javascript|vbscript):[^"']*\2/gi, '$1="#"')
    .trim()
    .slice(0, 500000);
}

function sanitizeCoverImage(url = '') {
  const clean = String(url || '').trim();
  if (!clean) return '';
  if (
    clean.startsWith('https://') ||
    clean.startsWith('http://') ||
    clean.startsWith('/') ||
    clean.startsWith('data:image/')
  ) {
    return clean.slice(0, 600000);
  }
  return '';
}

function mapBlogRow(r) {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    excerpt: r.excerpt || '',
    contentHtml: r.content_html || '',
    category: r.category || 'Guides',
    coverImage: r.cover_image || '',
    author: r.author || 'Mangal',
    readTime: r.read_time || '4 min read',
    featured: Boolean(r.featured),
    status: r.status || 'published',
    publishedAt: r.published_at,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  };
}

export async function listPublishedBlogs(db, env, { bypassCache = false } = {}) {
  await ensureInitialized(db, env);
  const now = Date.now();
  if (!bypassCache && blogCache.list && now - blogCache.at < CACHE_TTL_MS) {
    return blogCache.list;
  }
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, excerpt, content_html, category, cover_image,
              author, read_time, featured, status, published_at, created_at, updated_at
       FROM blog_posts
       WHERE status = 'published'
       ORDER BY featured DESC, published_at DESC
       LIMIT 100`
    )
    .all();
  const list = (results || []).map(mapBlogRow);
  blogCache = { list, at: now };
  return list;
}

export async function getPublishedBlogBySlug(db, env, slug) {
  const cleanSlug = slugifyBlogTitle(slug);
  if (!cleanSlug) return null;
  const cached = await listPublishedBlogs(db, env);
  const hit = cached.find((p) => p.slug === cleanSlug);
  if (hit) return hit;

  const row = await db
    .prepare(
      `SELECT id, slug, title, excerpt, content_html, category, cover_image,
              author, read_time, featured, status, published_at, created_at, updated_at
       FROM blog_posts
       WHERE slug = ? AND status = 'published'
       LIMIT 1`
    )
    .bind(cleanSlug)
    .first();
  return row ? mapBlogRow(row) : null;
}

export async function listAllBlogsAdmin(db, env) {
  await ensureInitialized(db, env);
  const { results } = await db
    .prepare(
      `SELECT id, slug, title, excerpt, content_html, category, cover_image,
              author, read_time, featured, status, published_at, created_at, updated_at
       FROM blog_posts
       ORDER BY updated_at DESC, published_at DESC
       LIMIT 200`
    )
    .all();
  return (results || []).map(mapBlogRow);
}

export async function createBlogPost(db, env, payload = {}) {
  await ensureInitialized(db, env);
  const title = String(payload.title || '').trim();
  if (title.length < 3) {
    throw new Error('Blog title must be at least 3 characters.');
  }
  const contentHtml = sanitizeBlogHtml(payload.contentHtml || '');
  if (!contentHtml) {
    throw new Error('Blog article content cannot be empty.');
  }

  let slug = slugifyBlogTitle(payload.slug || title);
  if (!slug) slug = `post-${randomHex(4)}`;
  const dup = await db.prepare(`SELECT id FROM blog_posts WHERE slug = ?`).bind(slug).first();
  if (dup) {
    slug = `${slug.slice(0, 84)}-${randomHex(3)}`;
  }

  const nowIso = new Date().toISOString();
  const status = payload.status === 'draft' ? 'draft' : 'published';
  const featured = payload.featured ? 1 : 0;
  const category = String(payload.category || 'Guides').trim().slice(0, 32) || 'Guides';
  const author = String(payload.author || 'Mangal').trim().slice(0, 64) || 'Mangal';
  const excerptRaw = String(payload.excerpt || '').trim();
  const excerpt =
    excerptRaw ||
    contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180);
  const readTime = String(payload.readTime || '').trim() || estimateBlogReadTime(contentHtml);
  const coverImage = sanitizeCoverImage(payload.coverImage || '');
  const id = `blog_${randomHex(6)}`;

  const ops = [];
  if (featured) {
    ops.push(db.prepare(`UPDATE blog_posts SET featured = 0`));
  }
  ops.push(
    db
      .prepare(
        `INSERT INTO blog_posts (
          id, slug, title, excerpt, content_html, category, cover_image,
          author, read_time, featured, status, published_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        id,
        slug,
        title.slice(0, 200),
        excerpt.slice(0, 400),
        contentHtml,
        category,
        coverImage,
        author,
        readTime.slice(0, 24),
        featured,
        status,
        nowIso,
        nowIso,
        nowIso
      )
  );
  await db.batch(ops);
  invalidateBlogCache();

  const row = await db.prepare(`SELECT * FROM blog_posts WHERE id = ?`).bind(id).first();
  return mapBlogRow(row);
}

export async function updateBlogPost(db, env, id, payload = {}) {
  await ensureInitialized(db, env);
  const existing = await db.prepare(`SELECT * FROM blog_posts WHERE id = ?`).bind(id).first();
  if (!existing) throw new Error('Blog post not found.');

  const title = payload.title !== undefined ? String(payload.title).trim() : existing.title;
  if (title.length < 3) throw new Error('Blog title must be at least 3 characters.');

  let slug = payload.slug !== undefined ? slugifyBlogTitle(payload.slug || title) : existing.slug;
  if (!slug) slug = existing.slug;
  const dup = await db
    .prepare(`SELECT id FROM blog_posts WHERE slug = ? AND id != ?`)
    .bind(slug, id)
    .first();
  if (dup) throw new Error(`Slug "${slug}" is already used by another post.`);

  const contentHtml =
    payload.contentHtml !== undefined ? sanitizeBlogHtml(payload.contentHtml) : existing.content_html;
  if (!contentHtml) throw new Error('Blog article content cannot be empty.');

  const excerpt =
    payload.excerpt !== undefined
      ? String(payload.excerpt).trim().slice(0, 400) ||
        contentHtml.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 180)
      : existing.excerpt;
  const category =
    payload.category !== undefined
      ? String(payload.category || 'Guides').trim().slice(0, 32) || 'Guides'
      : existing.category;
  const author =
    payload.author !== undefined
      ? String(payload.author || 'Mangal').trim().slice(0, 64) || 'Mangal'
      : existing.author;
  const readTime =
    payload.readTime !== undefined
      ? String(payload.readTime).trim().slice(0, 24) || estimateBlogReadTime(contentHtml)
      : existing.read_time;
  const coverImage =
    payload.coverImage !== undefined ? sanitizeCoverImage(payload.coverImage) : existing.cover_image;
  const status = payload.status !== undefined ? (payload.status === 'draft' ? 'draft' : 'published') : existing.status;
  const featured = payload.featured !== undefined ? (payload.featured ? 1 : 0) : existing.featured;
  const nowIso = new Date().toISOString();
  const publishedAt =
    existing.status === 'draft' && status === 'published' ? nowIso : existing.published_at;

  const ops = [];
  if (featured) {
    ops.push(db.prepare(`UPDATE blog_posts SET featured = 0 WHERE id != ?`).bind(id));
  }
  ops.push(
    db
      .prepare(
        `UPDATE blog_posts
         SET slug = ?, title = ?, excerpt = ?, content_html = ?, category = ?,
             cover_image = ?, author = ?, read_time = ?, featured = ?, status = ?,
             published_at = ?, updated_at = ?
         WHERE id = ?`
      )
      .bind(
        slug,
        title.slice(0, 200),
        excerpt,
        contentHtml,
        category,
        coverImage,
        author,
        readTime,
        featured,
        status,
        publishedAt,
        nowIso,
        id
      )
  );
  await db.batch(ops);
  invalidateBlogCache();

  const updated = await db.prepare(`SELECT * FROM blog_posts WHERE id = ?`).bind(id).first();
  return mapBlogRow(updated);
}

export async function deleteBlogPost(db, env, id) {
  await ensureInitialized(db, env);
  const existing = await db.prepare(`SELECT id FROM blog_posts WHERE id = ?`).bind(id).first();
  if (!existing) throw new Error('Blog post not found.');
  await db.prepare(`DELETE FROM blog_posts WHERE id = ?`).bind(id).run();
  invalidateBlogCache();
  return true;
}

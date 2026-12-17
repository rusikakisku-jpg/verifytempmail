import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import PostalMime from 'postal-mime';
import qrcode from 'qrcode-generator';

import { randomHex, signAdminToken, verifyAdminToken } from './cryptoAuth.js';
import {
  getSettings,
  updateSettings,
  isMainDomainCheck,
  verifyAdminCredentials,
  updateAdminPassword,
  listCustomDomains,
  getActiveCustomDomains,
  addCustomDomain,
  updateCustomDomain,
  deleteCustomDomain,
  registerMailbox,
  mailboxExists,
  isMailboxExpired,
  addMessage,
  listMessagesForAddress,
  syncLocalMailboxMessages,
  getMessageById,
  deleteMessageById,
  getAttachmentById,
  listAllMailboxes,
  listRecentMessages,
  purgeMailbox,
  pruneExpired,
  createSimulatedEmail,
  logMailboxGeneration,
  getGenerationAnalytics,
  clearGenerationLogs,
  listPublishedBlogs,
  getPublishedBlogBySlug,
  listAllBlogsAdmin,
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
} from './d1Store.js';
import {
  getMailTmDomains,
  createMailTmAccount,
  refreshMailTmToken,
  listMailTmMessages,
  getMailTmMessage,
  deleteMailTmMessage,
  fetchMailTmSource,
  fetchMailTmAttachment,
} from './providers/mailtm.js';
import {
  getGuerrillaDomains,
  GUERRILLA_DOMAINS,
  createGuerrillaAccount,
  listGuerrillaMessages,
  getGuerrillaMessage,
  deleteGuerrillaMessage,
} from './providers/guerrilla.js';
import { buildBlogSsrHtml } from './blogSsr.js';
import { sha256Hex as adminSha256Hex } from './cryptoAuth.js';
import {
  STATIC_SEO_PAGES,
  STATIC_PAGES_LASTMOD,
  isStaticSeoPath,
  isSeoExemptHost,
  buildStaticPageHtml,
  buildNotFoundHtml,
  addNoindexToHtml,
} from './seoPages.js';
import { registerLanguagePages } from './i18nPages.js';

const FIRST_NAMES = [
  'alex', 'maya', 'nova', 'ryan', 'aria', 'liam', 'zara', 'dev', 'kian', 'sara',
  'leo', 'nina', 'omar', 'priya', 'rohan', 'elena', 'lucas', 'meera', 'arjun', 'chloe',
];
const TAGS = ['mail', 'box', 'sec', 'dev', 'cloud', 'id', 'fast', 'hub', 'net', 'inbox'];

const ALNUM = 'abcdefghjkmnpqrstuvwxyz23456789';

function generateRandomUsername() {
  const bytes = new Uint8Array(7);
  crypto.getRandomValues(bytes);
  const first = FIRST_NAMES[bytes[0] % FIRST_NAMES.length];
  let suffix = '';
  for (let i = 1; i < bytes.length; i++) {
    suffix += ALNUM[bytes[i] % ALNUM.length];
  }
  return `${first}${suffix}`;
}

function sanitizeUsername(input = '') {
  return String(input)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9._-]/g, '')
    .replace(/^[._-]+|[._-]+$/g, '')
    .slice(0, 32);
}

function getReqHost(c) {
  try {
    return new URL(c.req.url).hostname;
  } catch {
    return '';
  }
}

async function logGenSafe(db, env, payload) {
  try {
    await logMailboxGeneration(db, env, payload);
  } catch (err) {
    console.error('[GenLog]', err?.message || err);
  }
}

function extractClientGeo(c) {
  const cf = c.req.raw?.cf || {};
  const ip =
    c.req.header('cf-connecting-ip') ||
    (c.req.header('x-forwarded-for') || '').split(',')[0].trim() ||
    '127.0.0.1';
  return {
    clientIp: ip,
    country: String(cf.country || c.req.header('cf-ipcountry') || 'XX').toUpperCase(),
    city: String(cf.city || ''),
    region: String(cf.region || ''),
    isp: String(cf.asOrganization || ''),
    timezone: String(cf.timezone || ''),
  };
}

function uint8ToBase64(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < arr.length; i += chunk) {
    binary += String.fromCharCode(...arr.subarray(i, i + chunk));
  }
  return btoa(binary);
}

function base64ToUint8(b64) {
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

const app = new Hono();

// SEO: canonical host & URL normalization (www -> apex, trailing slash, /index.html)
// plus noindex for the *.workers.dev preview hostname. Skips admin/dev hosts and the API.
app.use('*', async (c, next) => {
  const method = c.req.method;
  const url = new URL(c.req.url);
  const host = url.hostname.toLowerCase();
  if ((method === 'GET' || method === 'HEAD') && !isSeoExemptHost(host) && !url.pathname.startsWith('/api/')) {
    let target = null;
    if (host.startsWith('www.')) {
      target = new URL(url.toString());
      target.hostname = host.slice(4);
    }
    const path = (target || url).pathname;
    let cleanPath = path;
    if (cleanPath === '/index.html') cleanPath = '/';
    if (cleanPath.length > 1 && cleanPath.endsWith('/')) cleanPath = cleanPath.replace(/\/+$/, '') || '/';
    if (cleanPath !== path) {
      target = target || new URL(url.toString());
      target.pathname = cleanPath;
    }
    if (target && target.toString() !== url.toString()) {
      return c.redirect(target.toString(), 301);
    }
  }
  await next();
  if (host.endsWith('.workers.dev') && c.res) {
    try {
      const res = new Response(c.res.body, c.res);
      res.headers.set('X-Robots-Tag', 'noindex, nofollow');
      c.res = undefined;
      c.res = res;
    } catch {}
  }
});
app.use('/api/*', cors());

// ------------------------------------------------------------------
// Public API Routes
// ------------------------------------------------------------------

app.get('/api/health', async (c) => {
  const settings = await getSettings(c.env.DB, c.env);
  const customActive = await getActiveCustomDomains(c.env.DB, c.env, getReqHost(c));
  let mailtmOk = false;
  if (settings.enableMailtmPool) {
    try {
      const doms = await getMailTmDomains();
      mailtmOk = doms.length > 0;
    } catch {
      mailtmOk = false;
    }
  }

  return c.json({
    ok: true,
    service: 'Verify TempMail (Cloudflare Workers)',
    version: '2.0.0-cf',
    providers: {
      mailtm: mailtmOk,
      guerrilla: settings.enableGuerrillaPool,
      emailRoutingCustom: true,
      customDomainsCount: customActive.length,
    },
  });
});

app.get('/api/domains', async (c) => {
  const host = getReqHost(c);
  const settings = await getSettings(c.env.DB, c.env);
  const domains = [];

  const customActive = await getActiveCustomDomains(c.env.DB, c.env, host);
  for (const d of customActive) {
    domains.push({
      domain: d.domain,
      provider: 'local',
      label: d.label || 'Custom Mail Domain (Email Routing)',
      isDefault: d.isDefault,
    });
  }

  if (settings.enableMailtmPool) {
    try {
      const mailtm = await getMailTmDomains();
      for (const d of mailtm) {
        if (!isMainDomainCheck(d.domain, settings.mainDomain, host)) {
          domains.push(d);
        }
      }
    } catch {}
  }

  if (settings.enableGuerrillaPool) {
    for (const d of getGuerrillaDomains()) {
      if (!isMainDomainCheck(d.domain, settings.mainDomain, host)) {
        domains.push(d);
      }
    }
  }

  return c.json({ domains });
});

app.get('/api/blogs', async (c) => {
  try {
    const posts = await listPublishedBlogs(c.env.DB, c.env);
    c.header('Cache-Control', 'no-store');
    return c.json({ posts });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to load blog posts.' }, 500);
  }
});

app.get('/api/blogs/:slug', async (c) => {
  try {
    const post = await getPublishedBlogBySlug(c.env.DB, c.env, c.req.param('slug'));
    c.header('Cache-Control', 'no-store');
    if (!post) return c.json({ error: 'Article not found.' }, 404);
    return c.json({ post });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to load article.' }, 500);
  }
});

app.post('/api/mailbox/create', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const host = getReqHost(c);
    const settings = await getSettings(c.env.DB, c.env);

    const requestedPrefix = sanitizeUsername(body.username || '');
    const requestedDomain = String(body.domain || '').toLowerCase().trim();
    let provider = String(body.provider || '').toLowerCase().trim();
    let domain = requestedDomain;

    if (domain && isMainDomainCheck(domain, settings.mainDomain, host)) {
      return c.json(
        { error: 'The main website domain is reserved for the UI only and cannot receive temporary emails.' },
        403
      );
    }

    const customActive = await getActiveCustomDomains(c.env.DB, c.env, host);
    let mailtmDomains = [];
    if (settings.enableMailtmPool) {
      try {
        mailtmDomains = (await getMailTmDomains()).filter(
          (d) => !isMainDomainCheck(d.domain, settings.mainDomain, host)
        );
      } catch {}
    }

    if (!domain) {
      if (provider === 'local' && customActive.length > 0) {
        domain = customActive[0].domain;
      } else if (provider === 'guerrilla' && settings.enableGuerrillaPool) {
        domain = GUERRILLA_DOMAINS[0];
      } else if (!provider && customActive.some((d) => d.isDefault)) {
        const def = customActive.find((d) => d.isDefault) || customActive[0];
        provider = 'local';
        domain = def.domain;
      } else if (settings.enableMailtmPool && mailtmDomains.length > 0 && provider !== 'local') {
        provider = 'mailtm';
        domain = mailtmDomains[0].domain;
      } else if (settings.enableGuerrillaPool) {
        provider = 'guerrilla';
        domain = GUERRILLA_DOMAINS[0];
      } else if (customActive.length > 0) {
        provider = 'local';
        domain = customActive[0].domain;
      } else {
        return c.json({ error: 'No active temporary email domains are enabled right now.' }, 503);
      }
    } else if (!provider) {
      if (customActive.some((d) => d.domain === domain)) {
        provider = 'local';
      } else if (settings.enableMailtmPool && mailtmDomains.some((d) => d.domain === domain)) {
        provider = 'mailtm';
      } else if (settings.enableGuerrillaPool && GUERRILLA_DOMAINS.includes(domain)) {
        provider = 'guerrilla';
      } else {
        return c.json({ error: `Domain "${domain}" is not active or available.` }, 400);
      }
    }

    const geo = extractClientGeo(c);

    if (provider === 'local') {
      if (!customActive.some((d) => d.domain === domain)) {
        return c.json({ error: 'Selected custom domain is not active.' }, 400);
      }
      let username = requestedPrefix || generateRandomUsername();
      let address = `${username}@${domain}`;
      if (!requestedPrefix) {
        for (let attempt = 0; attempt < 3; attempt++) {
          const taken = await mailboxExists(c.env.DB, c.env, address);
          if (!taken) break;
          username = generateRandomUsername();
          address = `${username}@${domain}`;
        }
      }
      await registerMailbox(c.env.DB, c.env, address, { provider: 'local', source: 'user' });
      await logGenSafe(c.env.DB, c.env, { address, provider: 'local', source: 'user', ...geo });
      return c.json({
        mailbox: {
          provider: 'local',
          address,
          token: randomHex(16),
          createdAt: new Date().toISOString(),
        },
      });
    }

    if (provider === 'mailtm') {
      const password = randomHex(12);
      const maxAttempts = requestedPrefix ? 1 : 3;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        const username = requestedPrefix || generateRandomUsername();
        const address = `${username}@${domain}`;
        try {
          const mailbox = await createMailTmAccount(address, password);
          await logGenSafe(c.env.DB, c.env, { address: mailbox.address, provider: 'mailtm', source: 'user', ...geo });
          return c.json({ mailbox });
        } catch (err) {
          if (requestedPrefix && (err.status === 422 || err.status === 409)) {
            return c.json(
              { error: `The address "${address}" is already taken. Choose a different alias or click Randomize.` },
              409
            );
          }
          if (attempt === maxAttempts - 1) {
            if (!requestedPrefix && !requestedDomain && settings.enableGuerrillaPool) {
              const fallback = await createGuerrillaAccount(generateRandomUsername(), GUERRILLA_DOMAINS[0]);
              await logGenSafe(c.env.DB, c.env, { address: fallback.address, provider: 'guerrilla', source: 'user', ...geo });
              return c.json({ mailbox: fallback });
            }
            throw err;
          }
        }
      }
    }

    const username = requestedPrefix || generateRandomUsername();
    const mailbox = await createGuerrillaAccount(username, domain);
    await logGenSafe(c.env.DB, c.env, { address: mailbox.address, provider: 'guerrilla', source: 'user', ...geo });
    return c.json({ mailbox });
  } catch (err) {
    return c.json({ error: err.message || 'Unable to provision mailbox right now.' }, 502);
  }
});

app.post('/api/mailbox/messages', async (c) => {
  try {
    const { provider, address, token, password } = await c.req.json().catch(() => ({}));
    if (!address) return c.json({ error: 'Mailbox address is required.' }, 400);

    let activeToken = token;
    let upstreamMessages = [];

    if (provider === 'mailtm' && activeToken) {
      try {
        upstreamMessages = await listMailTmMessages(activeToken);
      } catch (err) {
        if (err.status === 401 && password) {
          activeToken = await refreshMailTmToken(address, password);
          upstreamMessages = await listMailTmMessages(activeToken);
        } else if (err.status !== 429) {
          throw err;
        }
      }
    } else if (provider === 'guerrilla' && activeToken) {
      upstreamMessages = await listGuerrillaMessages(activeToken);
    }

    if (!provider || provider === 'local') {
      const localSync = await syncLocalMailboxMessages(c.env.DB, c.env, address);
      return c.json({
        messages: localSync.messages,
        expired: localSync.expired,
        checkedAt: new Date().toISOString(),
      });
    }

    const localMessages = await listMessagesForAddress(c.env.DB, c.env, address);
    const merged = [...localMessages, ...upstreamMessages].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return c.json({
      messages: merged,
      expired: false,
      refreshedToken: activeToken !== token ? activeToken : undefined,
      checkedAt: new Date().toISOString(),
    });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to sync inbox.' }, 502);
  }
});

app.post('/api/mailbox/message', async (c) => {
  try {
    const { provider, address, token, password, messageId, blockImages = false } = await c.req
      .json()
      .catch(() => ({}));
    if (!messageId || !address) {
      return c.json({ error: 'address and messageId are required.' }, 400);
    }

    if (String(messageId).startsWith('local_')) {
      const localMsg = await getMessageById(c.env.DB, c.env, address, messageId, { blockImages });
      if (!localMsg) return c.json({ error: 'Message not found or expired.' }, 404);
      return c.json({ message: localMsg });
    }

    if (provider === 'mailtm') {
      let activeToken = token;
      try {
        const msg = await getMailTmMessage(activeToken, messageId, { blockImages });
        return c.json({ message: msg });
      } catch (err) {
        if (err.status === 401 && password) {
          activeToken = await refreshMailTmToken(address, password);
          const msg = await getMailTmMessage(activeToken, messageId, { blockImages });
          return c.json({ message: msg, refreshedToken: activeToken });
        }
        throw err;
      }
    }

    if (provider === 'guerrilla') {
      const msg = await getGuerrillaMessage(token, messageId, { blockImages });
      return c.json({ message: msg });
    }

    return c.json({ error: 'Unsupported mailbox provider.' }, 400);
  } catch (err) {
    return c.json({ error: err.message || 'Could not load message.' }, 502);
  }
});

app.post('/api/mailbox/delete-message', async (c) => {
  try {
    const { provider, address, token, messageId } = await c.req.json().catch(() => ({}));
    if (!messageId || !address) {
      return c.json({ error: 'address and messageId are required.' }, 400);
    }

    if (String(messageId).startsWith('local_')) {
      await deleteMessageById(c.env.DB, c.env, address, messageId);
      return c.json({ deleted: true });
    }

    if (provider === 'mailtm') {
      await deleteMailTmMessage(token, messageId);
      return c.json({ deleted: true });
    }

    if (provider === 'guerrilla') {
      await deleteGuerrillaMessage(token, messageId);
      return c.json({ deleted: true });
    }

    return c.json({ deleted: true });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to delete message.' }, 502);
  }
});

app.post('/api/mailbox/simulate', async (c) => {
  const { address } = await c.req.json().catch(() => ({}));
  if (!address || !String(address).includes('@')) {
    return c.json({ error: 'Valid email address is required.' }, 400);
  }
  const settings = await getSettings(c.env.DB, c.env);
  const domain = String(address).split('@')[1] || '';
  if (isMainDomainCheck(domain, settings.mainDomain, getReqHost(c))) {
    return c.json({ error: 'Main UI domain cannot receive temporary email.' }, 403);
  }
  const created = await createSimulatedEmail(c.env.DB, c.env, address);
  return c.json({ message: created });
});

app.post('/api/mailbox/source', async (c) => {
  try {
    const { provider, address, token, messageId } = await c.req.json().catch(() => ({}));
    if (!messageId || !address) {
      return c.json({ error: 'address and messageId are required.' }, 400);
    }
    if (String(messageId).startsWith('local_')) {
      const msg = await getMessageById(c.env.DB, c.env, address, messageId);
      if (!msg) return c.json({ error: 'Message not found.' }, 404);
      return c.json({ rawSource: msg.rawSource });
    }
    if (provider === 'mailtm' && token) {
      const rawSource = await fetchMailTmSource(token, messageId);
      return c.json({ rawSource });
    }
    return c.json({ error: 'Raw source is unavailable for this provider.' }, 400);
  } catch (err) {
    return c.json({ error: err.message || 'Failed to fetch raw source.' }, 502);
  }
});

app.post('/api/mailbox/attachment', async (c) => {
  try {
    const { provider, token, downloadUrl, filename } = await c.req.json().catch(() => ({}));
    if (String(downloadUrl || '').startsWith('/local-attachment/')) {
      const attId = downloadUrl.replace('/local-attachment/', '');
      const att = await getAttachmentById(c.env.DB, c.env, attId);
      if (!att) return c.json({ error: 'Attachment not found.' }, 404);
      const bytes = base64ToUint8(att.content_base64);
      const safeName = (att.filename || filename || 'attachment').replace(/["\r\n]/g, '');
      return new Response(bytes, {
        headers: {
          'Content-Type': att.content_type || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${safeName}"`,
        },
      });
    }

    if (provider !== 'mailtm' || !token || !downloadUrl) {
      return c.json({ error: 'Invalid attachment request.' }, 400);
    }
    const upstream = await fetchMailTmAttachment(token, downloadUrl);
    const safeName = (filename || 'attachment').replace(/["\r\n]/g, '');
    return new Response(upstream.body, {
      headers: {
        'Content-Type': upstream.headers.get('content-type') || 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${safeName}"`,
      },
    });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to download attachment.' }, 502);
  }
});

app.get('/api/qr', (c) => {
  const text = String(c.req.query('text') || '').trim();
  if (!text || text.length > 256) {
    return c.json({ error: 'Invalid QR text.' }, 400);
  }
  const qr = qrcode(0, 'M');
  qr.addData(text);
  qr.make();
  const svg = qr.createSvgTag({ cellSize: 5, margin: 2, scalable: true });
  return new Response(svg, {
    headers: {
      'Content-Type': 'image/svg+xml',
      'Cache-Control': 'public, max-age=3600',
    },
  });
});

// ------------------------------------------------------------------
// Admin API Routes
// ------------------------------------------------------------------

function extractAdminToken(c) {
  const auth = c.req.header('authorization') || '';
  if (auth.startsWith('Bearer ')) return auth.slice(7).trim();
  return getCookie(c, 'vtm_admin') || '';
}

async function requireAdmin(c, next) {
  const settings = await getSettings(c.env.DB, c.env);
  const token = extractAdminToken(c);
  const valid = await verifyAdminToken(token, settings.jwtSecret);
  if (!valid) {
    return c.json({ error: 'Admin authentication required.' }, 401);
  }
  await next();
}

function isAdminHostAllowed(hostname, env = {}) {
  const host = String(hostname || '').toLowerCase().trim();
  if (!host) return true;
  if (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    /^\d{1,3}(\.\d{1,3}){3}$/.test(host) ||
    host.startsWith('setup.')
  ) {
    return true;
  }
  const configuredAdminHost = String(env.ADMIN_HOST || '').toLowerCase().trim();
  if (configuredAdminHost && host === configuredAdminHost) {
    return true;
  }
  return false;
}

app.use('/api/admin/*', async (c, next) => {
  if (!isAdminHostAllowed(getReqHost(c), c.env)) {
    return c.json({ error: 'Not found.' }, 404);
  }
  if (['/api/admin/login', '/api/admin/logout', '/api/admin/session'].includes(c.req.path)) {
    return next();
  }
  return requireAdmin(c, next);
});

// ------------------------------------------------------------------
// Admin auth lock: ONLY the Cloudflare ADMIN_PASSWORD variable/secret can unlock
// the admin panel. The D1-stored password hash is ignored, in-panel password
// changes are disabled, and every admin session is bound to the current
// ADMIN_PASSWORD value (changing it in Cloudflare logs out all sessions).
// ------------------------------------------------------------------
const ADMIN_FP_COOKIE = 'vtm_admin_fp';

function adminEnvPassword(env) {
  return typeof env?.ADMIN_PASSWORD === 'string' ? env.ADMIN_PASSWORD : '';
}

function adminSafeEqual(a, b) {
  const x = String(a);
  const y = String(b);
  let diff = x.length ^ y.length;
  const len = Math.max(x.length, y.length);
  for (let i = 0; i < len; i++) {
    diff |= (x.charCodeAt(i) || 0) ^ (y.charCodeAt(i) || 0);
  }
  return diff === 0;
}

async function adminPasswordFingerprint(c) {
  const settings = await getSettings(c.env.DB, c.env);
  return adminSha256Hex(`vtm-admin-fp:${settings.jwtSecret}:${adminEnvPassword(c.env)}`);
}

app.use('/api/admin/*', async (c, next) => {
  const path = c.req.path;
  const envPass = adminEnvPassword(c.env);

  if (path === '/api/admin/logout') {
    await next();
    try {
      c.res.headers.append('Set-Cookie', `${ADMIN_FP_COOKIE}=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0`);
    } catch {}
    return;
  }

  if (path === '/api/admin/login') {
    if (!envPass) {
      return c.json(
        { error: 'ADMIN_PASSWORD is not configured. Add it as a Secret in Cloudflare Worker Settings → Variables and Secrets.' },
        503
      );
    }
    const body = await c.req.json().catch(() => ({}));
    if (!adminSafeEqual(String(body?.password || ''), envPass)) {
      return c.json({ error: 'Invalid admin password.' }, 401);
    }
    await next();
    if (c.res && c.res.status === 200) {
      const fp = await adminPasswordFingerprint(c);
      try {
        c.res.headers.append(
          'Set-Cookie',
          `${ADMIN_FP_COOKIE}=${fp}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${24 * 60 * 60}`
        );
      } catch {}
    }
    return;
  }

  if (path === '/api/admin/change-password') {
    return c.json(
      {
        error:
          'Admin password is managed only through the Cloudflare ADMIN_PASSWORD secret. Change it in Worker Settings → Variables and Secrets.',
      },
      403
    );
  }

  let valid = false;
  if (envPass) {
    const fp = await adminPasswordFingerprint(c);
    valid = adminSafeEqual(getCookie(c, ADMIN_FP_COOKIE) || '', fp);
  }
  if (!valid) {
    if (path === '/api/admin/session') return c.json({ authenticated: false });
    return c.json({ error: 'Admin authentication required.' }, 401);
  }
  return next();
});

app.post('/api/admin/login', async (c) => {
  try {
    const { password } = await c.req.json().catch(() => ({}));
    const check = await verifyAdminCredentials(c.env.DB, c.env, password);
    if (!check.ok) {
      return c.json({ error: 'Invalid admin password.' }, 401);
    }
    const token = await signAdminToken(check.jwtSecret, 24);
    setCookie(c, 'vtm_admin', token, {
      httpOnly: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 24 * 60 * 60,
    });
    return c.json({ ok: true, token });
  } catch (err) {
    return c.json({ error: err.message || 'Admin login failed.' }, 400);
  }
});

app.post('/api/admin/logout', (c) => {
  deleteCookie(c, 'vtm_admin', { path: '/' });
  return c.json({ ok: true });
});

app.get('/api/admin/session', async (c) => {
  const settings = await getSettings(c.env.DB, c.env);
  const authenticated = await verifyAdminToken(extractAdminToken(c), settings.jwtSecret);
  return c.json({ authenticated });
});

app.post('/api/admin/change-password', async (c) => {
  try {
    const { currentPassword, newPassword } = await c.req.json().catch(() => ({}));
    const newSecret = await updateAdminPassword(c.env.DB, c.env, currentPassword, newPassword);
    const token = await signAdminToken(newSecret, 24);
    setCookie(c, 'vtm_admin', token, {
      httpOnly: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 24 * 60 * 60,
    });
    return c.json({ ok: true, token });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

app.get('/api/admin/overview', async (c) => {
  const settings = await getSettings(c.env.DB, c.env);
  let mailtmDomains = [];
  try {
    mailtmDomains = await getMailTmDomains();
  } catch {}

  const [customDomains, mailboxes, recentMessages, analytics, blogs] = await Promise.all([
    listCustomDomains(c.env.DB, c.env),
    listAllMailboxes(c.env.DB, c.env),
    listRecentMessages(c.env.DB, c.env, 50),
    getGenerationAnalytics(c.env.DB, c.env),
    listAllBlogsAdmin(c.env.DB, c.env),
  ]);

  return c.json({
    settings: {
      mainDomain: settings.mainDomain,
      enableMailtmPool: settings.enableMailtmPool,
      enableGuerrillaPool: settings.enableGuerrillaPool,
      ttlMinutes: settings.ttlMinutes,
    },
    smtp: { listening: true, port: 'CF Email Routing' },
    customDomains,
    cloudPools: {
      mailtm: mailtmDomains.map((d) => d.domain),
      guerrilla: GUERRILLA_DOMAINS,
    },
    mailboxes,
    recentMessages,
    analytics,
    blogs,
    detectedHost: getReqHost(c),
  });
});

app.get('/api/admin/blogs', async (c) => {
  c.header('Cache-Control', 'no-store');
  const blogs = await listAllBlogsAdmin(c.env.DB, c.env);
  return c.json({ blogs });
});

app.post('/api/admin/blogs', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const post = await createBlogPost(c.env.DB, c.env, body);
    const blogs = await listAllBlogsAdmin(c.env.DB, c.env);
    return c.json({ post, blogs }, 201);
  } catch (err) {
    return c.json({ error: err.message || 'Failed to create blog post.' }, 400);
  }
});

app.put('/api/admin/blogs/:id', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const post = await updateBlogPost(c.env.DB, c.env, c.req.param('id'), body);
    const blogs = await listAllBlogsAdmin(c.env.DB, c.env);
    return c.json({ post, blogs });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to update blog post.' }, 400);
  }
});

app.delete('/api/admin/blogs/:id', async (c) => {
  try {
    await deleteBlogPost(c.env.DB, c.env, c.req.param('id'));
    const blogs = await listAllBlogsAdmin(c.env.DB, c.env);
    return c.json({ deleted: true, blogs });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to delete blog post.' }, 404);
  }
});

app.delete('/api/admin/analytics', async (c) => {
  await clearGenerationLogs(c.env.DB, c.env);
  return c.json({ cleared: true });
});

app.patch('/api/admin/settings', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const updated = await updateSettings(c.env.DB, c.env, body);
    return c.json({
      settings: {
        mainDomain: updated.mainDomain,
        enableMailtmPool: updated.enableMailtmPool,
        enableGuerrillaPool: updated.enableGuerrillaPool,
        ttlMinutes: updated.ttlMinutes,
      },
    });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

app.post('/api/admin/domains', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const created = await addCustomDomain(c.env.DB, c.env, body, getReqHost(c));
    const domains = await listCustomDomains(c.env.DB, c.env);
    return c.json({ domain: created, domains });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

app.patch('/api/admin/domains/:id', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const updated = await updateCustomDomain(c.env.DB, c.env, c.req.param('id'), body);
    const domains = await listCustomDomains(c.env.DB, c.env);
    return c.json({ domain: updated, domains });
  } catch (err) {
    return c.json({ error: err.message }, 400);
  }
});

app.delete('/api/admin/domains/:id', async (c) => {
  try {
    const removed = await deleteCustomDomain(c.env.DB, c.env, c.req.param('id'));
    const domains = await listCustomDomains(c.env.DB, c.env);
    return c.json({ removed, domains });
  } catch (err) {
    return c.json({ error: err.message }, 404);
  }
});

app.post('/api/admin/domains/:id/verify-dns', async (c) => {
  const domains = await listCustomDomains(c.env.DB, c.env);
  const target = domains.find((d) => d.id === c.req.param('id'));
  if (!target) return c.json({ error: 'Domain not found.' }, 404);

  const queryDoh = async (type) => {
    const res = await fetch(
      `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(target.domain)}&type=${type}`,
      { headers: { Accept: 'application/dns-json' } }
    );
    const data = await res.json().catch(() => ({}));
    return Array.isArray(data.Answer) ? data.Answer : [];
  };

  const [mxAns, aAns] = await Promise.all([queryDoh('MX'), queryDoh('A')]);
  return c.json({
    domain: target.domain,
    mx: mxAns.map((a) => {
      const parts = String(a.data || '').split(' ');
      return { priority: Number(parts[0] || 0), exchange: (parts[1] || a.data || '').replace(/\.$/, '') };
    }),
    a: aAns.map((a) => a.data),
  });
});

app.post('/api/admin/mailbox/generate', async (c) => {
  try {
    const body = await c.req.json().catch(() => ({}));
    const host = getReqHost(c);
    const settings = await getSettings(c.env.DB, c.env);

    const rawUser = sanitizeUsername(body.username || '');
    const username = rawUser || `adm${1000 + Math.floor(Math.random() * 89999)}`;
    const domain = String(body.domain || '').toLowerCase().trim();
    const provider = String(body.provider || '').toLowerCase().trim();

    if (!domain) return c.json({ error: 'Please select a domain.' }, 400);
    if (isMainDomainCheck(domain, settings.mainDomain, host)) {
      return c.json({ error: 'Main UI domain cannot be used for temp mail.' }, 403);
    }

    const geo = extractClientGeo(c);

    if (provider === 'mailtm') {
      const mb = await createMailTmAccount(`${username}@${domain}`, randomHex(12));
      await logGenSafe(c.env.DB, c.env, { address: mb.address, provider: 'mailtm', source: 'admin', ...geo });
      return c.json({ mailbox: mb });
    }
    if (provider === 'guerrilla') {
      const mb = await createGuerrillaAccount(username, domain);
      await logGenSafe(c.env.DB, c.env, { address: mb.address, provider: 'guerrilla', source: 'admin', ...geo });
      return c.json({ mailbox: mb });
    }

    const address = `${username}@${domain}`;
    await registerMailbox(c.env.DB, c.env, address, { provider: 'local', source: 'admin' });
    await logGenSafe(c.env.DB, c.env, { address, provider: 'local', source: 'admin', ...geo });
    return c.json({
      mailbox: {
        provider: 'local',
        address,
        token: randomHex(16),
        createdAt: new Date().toISOString(),
      },
    });
  } catch (err) {
    return c.json({ error: err.message || 'Failed to generate mailbox.' }, 400);
  }
});

app.get('/api/admin/mailbox/:address/messages', async (c) => {
  const address = decodeURIComponent(c.req.param('address'));
  const messages = await listMessagesForAddress(c.env.DB, c.env, address);
  return c.json({ messages });
});

app.get('/api/admin/mailbox/:address/messages/:id', async (c) => {
  const address = decodeURIComponent(c.req.param('address'));
  const msg = await getMessageById(c.env.DB, c.env, address, c.req.param('id'), { blockImages: false });
  if (!msg) return c.json({ error: 'Message not found.' }, 404);
  return c.json({ message: msg });
});

app.delete('/api/admin/mailbox/:address/messages/:id', async (c) => {
  const address = decodeURIComponent(c.req.param('address'));
  await deleteMessageById(c.env.DB, c.env, address, c.req.param('id'));
  return c.json({ deleted: true });
});

app.delete('/api/admin/mailbox/:address', async (c) => {
  const address = decodeURIComponent(c.req.param('address'));
  await purgeMailbox(c.env.DB, c.env, address);
  return c.json({ deleted: true });
});

app.post('/api/admin/mailbox/:address/simulate', async (c) => {
  const address = decodeURIComponent(c.req.param('address'));
  const settings = await getSettings(c.env.DB, c.env);
  const domain = address.split('@')[1] || '';
  if (isMainDomainCheck(domain, settings.mainDomain, getReqHost(c))) {
    return c.json({ error: 'Main UI domain cannot receive temp mail.' }, 403);
  }
  const created = await createSimulatedEmail(c.env.DB, c.env, address);
  return c.json({ message: created });
});

// i18n: localized landing pages (/hi, /es, ...), hreflang, language sitemap
registerLanguagePages(app);

// SEO: robots.txt & sitemap.xml
app.get('/robots.txt', (c) => {
  const host = getReqHost(c);
  if (host.startsWith('setup.')) {
    return c.text('User-agent: *\nDisallow: /\n', 200, {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=3600',
    });
  }
  const origin = new URL(c.req.url).origin;
  const txt = [
    'User-agent: *',
    'Allow: /',
    'Allow: /api/blogs',
    'Disallow: /api/',
    'Disallow: /admin',
    '',
    `Sitemap: ${origin}/sitemap.xml`,
    '',
  ].join('\n');
  return c.text(txt, 200, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'public, max-age=3600',
  });
});

app.get('/sitemap.xml', async (c) => {
  const host = getReqHost(c);
  if (host.startsWith('setup.')) {
    return c.text('Not found.', 404);
  }
  const origin = new URL(c.req.url).origin;
  const lastmod = new Date().toISOString().split('T')[0];
  let blogUrls = [];
  try {
    const published = await listPublishedBlogs(c.env.DB, c.env);
    blogUrls = published.map((p) => ({
      loc: `/blog/${p.slug}`,
      lastmod: (p.updatedAt || p.publishedAt || lastmod).split('T')[0],
      changefreq: 'monthly',
      priority: '0.8',
    }));
  } catch {}
  const latestBlogMod = blogUrls.map((b) => b.lastmod).filter(Boolean).sort().pop() || STATIC_PAGES_LASTMOD;
  const homeLastmod = latestBlogMod > STATIC_PAGES_LASTMOD ? latestBlogMod : STATIC_PAGES_LASTMOD;
  const urls = [
    { loc: '/', lastmod: homeLastmod, changefreq: 'daily', priority: '1.0' },
    { loc: '/blog', lastmod: latestBlogMod, changefreq: 'weekly', priority: '0.9' },
    ...blogUrls,
    { loc: '/about', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.6' },
    { loc: '/security', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.7' },
    { loc: '/api-docs', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.5' },
    { loc: '/privacy', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.6' },
    { loc: '/terms', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.6' },
    { loc: '/cookies', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.5' },
    { loc: '/abuse', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.5' },
    { loc: '/contact', lastmod: STATIC_PAGES_LASTMOD, changefreq: 'monthly', priority: '0.6' },
  ];
  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url><loc>${origin}${u.loc}</loc><lastmod>${u.lastmod || lastmod}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`
    ),
    '</urlset>',
  ].join('\n');
  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=1800',
    },
  });
});

async function handleBlogSsr(c, next) {
  const host = getReqHost(c);
  if (host.startsWith('setup.') || !c.env.ASSETS) {
    return next();
  }
  try {
    const reqUrl = new URL(c.req.url);
    const spaUrl = new URL('/index.html', reqUrl.origin);
    const assetRes = await c.env.ASSETS.fetch(new Request(spaUrl.toString(), { method: 'GET' }));
    if (!assetRes.ok) return next();
    const baseHtml = await assetRes.text();

    const rawSlug = String(c.req.param('slug') || '').trim();
    const [posts, articlePost] = await Promise.all([
      listPublishedBlogs(c.env.DB, c.env),
      rawSlug ? getPublishedBlogBySlug(c.env.DB, c.env, rawSlug) : Promise.resolve(null),
    ]);

    const html = buildBlogSsrHtml({
      baseHtml,
      origin: reqUrl.origin,
      pathname: reqUrl.pathname,
      search: reqUrl.search,
      posts,
      articlePost,
    });
    return c.html(html, 200, {
      'Cache-Control': 'public, max-age=0, must-revalidate',
    });
  } catch (err) {
    console.warn('[BlogSSR] Fallback to static SPA:', err?.message || err);
    return next();
  }
}

// SEO: crawlable favicon for Google Search results (data: URI icons are ignored)
app.get('/favicon.ico', (c) => c.redirect('/favicon.svg', 301));

// SEO: unknown blog slugs must return a real 404 (noindex) instead of 200
app.get('/blog/:slug', async (c, next) => {
  const host = getReqHost(c);
  if (isSeoExemptHost(host) || !c.env.ASSETS) return next();
  try {
    const post = await getPublishedBlogBySlug(c.env.DB, c.env, c.req.param('slug'));
    if (post) return next();
    const reqUrl = new URL(c.req.url);
    const assetRes = await c.env.ASSETS.fetch(new Request(new URL('/index.html', reqUrl.origin).toString(), { method: 'GET' }));
    if (!assetRes.ok) return next();
    const baseHtml = await assetRes.text();
    const posts = await listPublishedBlogs(c.env.DB, c.env);
    const html = buildNotFoundHtml({ baseHtml, posts });
    return c.html(html, 404, { 'Cache-Control': 'public, max-age=0, must-revalidate' });
  } catch (err) {
    console.warn('[SEO] blog 404 check failed:', err?.message || err);
    return next();
  }
});

// SEO: server-rendered HTML for home & info pages (unique title, description, canonical, content)
async function handleStaticSeoPage(c, next) {
  const host = getReqHost(c);
  if (isSeoExemptHost(host) || !c.env.ASSETS) return next();
  try {
    const reqUrl = new URL(c.req.url);
    const assetRes = await c.env.ASSETS.fetch(new Request(new URL('/index.html', reqUrl.origin).toString(), { method: 'GET' }));
    if (!assetRes.ok) return next();
    const baseHtml = await assetRes.text();
    let posts = [];
    if (reqUrl.pathname === '/') {
      try {
        posts = await listPublishedBlogs(c.env.DB, c.env);
      } catch {}
    }
    const html = buildStaticPageHtml({
      baseHtml,
      origin: reqUrl.origin,
      host,
      pathname: reqUrl.pathname,
      posts,
    });
    if (!html) return next();
    return c.html(html, 200, { 'Cache-Control': 'public, max-age=0, must-revalidate' });
  } catch (err) {
    console.warn('[SEO] static SSR fallback:', err?.message || err);
    return next();
  }
}
for (const seoPath of Object.keys(STATIC_SEO_PAGES)) {
  app.get(seoPath, handleStaticSeoPage);
}

app.get('/blog', handleBlogSsr);
app.get('/blog/', handleBlogSsr);
app.get('/blog/:slug', handleBlogSsr);
app.get('/blog/:slug/', handleBlogSsr);

// SEO: real 404 for unknown non-asset URLs (prevents soft-404 duplicates of the home page)
app.get('*', async (c, next) => {
  const host = getReqHost(c);
  const path = c.req.path;
  if (isSeoExemptHost(host) || !c.env.ASSETS || path.startsWith('/api/')) return next();
  if (isStaticSeoPath(path) || path === '/blog' || path.startsWith('/blog/')) return next();
  try {
    const assetRes = await c.env.ASSETS.fetch(c.req.raw);
    const type = (assetRes.headers.get('content-type') || '').toLowerCase();
    const isSpaFallback = assetRes.status === 404 || (type.includes('text/html') && !path.endsWith('.html'));
    if (!isSpaFallback) return assetRes;
    const reqUrl = new URL(c.req.url);
    const indexRes = await c.env.ASSETS.fetch(new Request(new URL('/index.html', reqUrl.origin).toString(), { method: 'GET' }));
    if (!indexRes.ok) return next();
    const baseHtml = await indexRes.text();
    let posts = [];
    try {
      posts = await listPublishedBlogs(c.env.DB, c.env);
    } catch {}
    return c.html(buildNotFoundHtml({ baseHtml, posts }), 404, {
      'Cache-Control': 'public, max-age=0, must-revalidate',
    });
  } catch (err) {
    console.warn('[SEO] 404 handler fallback:', err?.message || err);
    return next();
  }
});

// Fallback for non-API requests -> serve static SPA assets
app.all('*', async (c) => {
  if (c.req.path.startsWith('/api/')) {
    return c.json({ error: 'API endpoint not found.' }, 404);
  }
  if (c.env.ASSETS) {
    const assetRes = await c.env.ASSETS.fetch(c.req.raw);
    if (assetRes.status !== 404) return assetRes;
    const spaUrl = new URL(c.req.url);
    spaUrl.pathname = '/index.html';
    return c.env.ASSETS.fetch(new Request(spaUrl.toString(), c.req.raw));
  }
  return c.text('Verify TempMail Worker is running.', 200);
});

export default {
  async fetch(request, env, ctx) {
    return app.fetch(request, env, ctx);
  },

  // Cloudflare Email Routing Inbound Handler
  async email(message, env, ctx) {
    try {
      const rawTo = String(message.to || '').trim();
      const angleMatch = rawTo.match(/<([^>]+)>/);
      const recipient = (angleMatch ? angleMatch[1] : rawTo).toLowerCase().trim();
      const domain = recipient.split('@')[1] || '';

      console.log('[EmailWorker] Inbound for:', recipient, 'from:', message.from);

      const settings = await getSettings(env.DB, env);
      if (!domain || isMainDomainCheck(domain, settings.mainDomain)) {
        console.warn('[EmailWorker] Rejected main domain:', domain);
        message.setReject('Main website domain does not accept temporary email.');
        return;
      }

      const activeDomains = await getActiveCustomDomains(env.DB, env);
      if (!activeDomains.some((d) => d.domain === domain)) {
        console.warn('[EmailWorker] Rejected unconfigured domain:', domain);
        message.setReject(`Domain ${domain} is not configured as an active temp mail domain.`);
        return;
      }

      if (await isMailboxExpired(env.DB, env, recipient)) {
        console.warn('[EmailWorker] Rejected expired mailbox:', recipient);
        message.setReject('Temporary email address has expired.');
        return;
      }

      const rawBuf = await new Response(message.raw).arrayBuffer();
      const rawText = new TextDecoder().decode(rawBuf).slice(0, 150000);
      const parsed = await PostalMime.parse(rawBuf);

      const MAX_ATT_BYTES = 512 * 1024;
      const attachments = (parsed.attachments || []).slice(0, 5).map((att) => {
        const size = att.content ? att.content.byteLength : 0;
        return {
          filename: att.filename || 'attachment',
          contentType: att.mimeType || 'application/octet-stream',
          size,
          contentBase64: att.content && size <= MAX_ATT_BYTES ? uint8ToBase64(att.content) : '',
        };
      });

      await addMessage(env.DB, env, recipient, {
        provider: 'local',
        source: 'cf-email-routing',
        from: {
          name: parsed.from?.name || '',
          address: parsed.from?.address || message.from || 'unknown@sender',
        },
        subject: parsed.subject || '(No Subject)',
        text: (parsed.text || '').slice(0, 150000),
        html: (parsed.html || '').slice(0, 350000),
        rawSource: rawText,
        attachments,
      });

      console.log('[EmailWorker] Saved message in D1 for:', recipient);
    } catch (err) {
      console.error('[EmailWorker] Failed:', err?.stack || err?.message || err);
      message.setReject('Temporary error processing incoming message.');
    }
  },

  // Hourly cleanup of expired D1 records
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pruneExpired(env.DB, env, { force: true }));
  },
};

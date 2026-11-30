import { extractVerificationArtifacts, sanitizeEmailHtml } from '../otpExtractor.js';

const BASE_URL = 'https://api.guerrillamail.com/ajax.php';

export const GUERRILLA_DOMAINS = [
  'guerrillamailblock.com',
  'sharklasers.com',
  'guerrillamail.com',
  'grr.la',
  'spam4.me',
];

export function getGuerrillaDomains() {
  return GUERRILLA_DOMAINS.map((domain) => ({
    domain,
    provider: 'guerrilla',
    label: 'Global Backup Pool',
  }));
}

async function guerrillaFetch(params) {
  const qs = new URLSearchParams({ lang: 'en', ...params }).toString();
  const res = await fetch(`${BASE_URL}?${qs}`, {
    headers: { Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`GuerrillaMail HTTP ${res.status}`);
  return await res.json();
}

export async function createGuerrillaAccount(prefix, preferredDomain = 'guerrillamailblock.com') {
  const initData = await guerrillaFetch({ f: 'get_email_address' });
  let sidToken = initData.sid_token;
  let emailAddr = initData.email_addr;

  if (prefix) {
    const cleanPrefix = prefix.replace(/[^a-zA-Z0-9._-]/g, '').slice(0, 32);
    if (cleanPrefix) {
      const updated = await guerrillaFetch({
        f: 'set_email_user',
        email_user: cleanPrefix,
        sid_token: sidToken,
      });
      if (updated?.sid_token) sidToken = updated.sid_token;
      if (updated?.email_addr) emailAddr = updated.email_addr;
    }
  }

  const localPart = (emailAddr || '').split('@')[0];
  const domain = GUERRILLA_DOMAINS.includes(preferredDomain)
    ? preferredDomain
    : 'guerrillamailblock.com';

  return {
    provider: 'guerrilla',
    address: `${localPart}@${domain}`,
    token: sidToken,
    createdAt: new Date().toISOString(),
  };
}

export async function listGuerrillaMessages(sidToken) {
  const data = await guerrillaFetch({
    f: 'get_email_list',
    offset: '0',
    sid_token: sidToken,
  });
  const list = Array.isArray(data?.list) ? data.list : [];
  return list.map((m) => {
    const subject = m.mail_subject || '(No Subject)';
    const intro = (m.mail_excerpt || '').replace(/\s+/g, ' ').trim();
    const artifacts = extractVerificationArtifacts({ subject, text: intro, html: '' });
    return {
      id: String(m.mail_id),
      provider: 'guerrilla',
      from: { name: '', address: m.mail_from || 'unknown@sender' },
      subject,
      intro,
      seen: String(m.mail_read) === '1',
      hasAttachments: false,
      createdAt: m.mail_timestamp
        ? new Date(Number(m.mail_timestamp) * 1000).toISOString()
        : new Date().toISOString(),
      otps: artifacts.otps,
      verificationLinks: artifacts.verificationLinks,
      isLocal: false,
    };
  });
}

export async function getGuerrillaMessage(sidToken, id, { blockImages = false } = {}) {
  const m = await guerrillaFetch({
    f: 'fetch_email',
    email_id: String(id),
    sid_token: sidToken,
  });

  const rawHtml = m.mail_body || '';
  const plainText = rawHtml
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const subject = m.mail_subject || '(No Subject)';
  const artifacts = extractVerificationArtifacts({ subject, text: plainText, html: rawHtml });

  return {
    id: String(m.mail_id || id),
    provider: 'guerrilla',
    from: { name: '', address: m.mail_from || 'unknown@sender' },
    to: m.mail_recipient ? [{ name: '', address: m.mail_recipient }] : [],
    subject,
    intro: (m.mail_excerpt || plainText).slice(0, 140),
    text: plainText,
    html: rawHtml,
    sanitizedHtml: sanitizeEmailHtml(rawHtml, { blockImages }),
    seen: true,
    hasAttachments: false,
    attachments: [],
    createdAt: m.mail_timestamp
      ? new Date(Number(m.mail_timestamp) * 1000).toISOString()
      : new Date().toISOString(),
    otps: artifacts.otps,
    verificationLinks: artifacts.verificationLinks,
    isLocal: false,
  };
}

export async function deleteGuerrillaMessage(sidToken, id) {
  await guerrillaFetch({
    f: 'del_email',
    'email_ids[]': String(id),
    sid_token: sidToken,
  });
  return true;
}

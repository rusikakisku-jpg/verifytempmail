import { extractVerificationArtifacts, sanitizeEmailHtml } from '../otpExtractor.js';

const BASE_URL = 'https://api.mail.tm';

async function fetchJson(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: 'application/json',
      ...(options.headers || {}),
    },
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  if (!res.ok) {
    const msg =
      (data && (data['hydra:description'] || data.detail || data.message)) ||
      `Mail.tm error (${res.status})`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }
  return data;
}

export async function getMailTmDomains() {
  const data = await fetchJson(`${BASE_URL}/domains?page=1`);
  const members = Array.isArray(data)
    ? data
    : Array.isArray(data?.['hydra:member'])
    ? data['hydra:member']
    : [];
  return members
    .filter((d) => d.isActive && !d.isPrivate)
    .map((d) => ({
      domain: d.domain,
      provider: 'mailtm',
      label: 'Primary Fast Cloud',
    }));
}

export async function createMailTmAccount(address, password) {
  const account = await fetchJson(`${BASE_URL}/accounts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password }),
  });

  const canonicalAddress = account.address || address;
  let tokenData;
  try {
    tokenData = await fetchJson(`${BASE_URL}/token`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: canonicalAddress, password }),
    });
  } catch (err) {
    if (err.status === 401) {
      await new Promise((r) => setTimeout(r, 300));
      tokenData = await fetchJson(`${BASE_URL}/token`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: canonicalAddress, password }),
      });
    } else {
      throw err;
    }
  }

  return {
    provider: 'mailtm',
    address: canonicalAddress,
    accountId: account.id,
    token: tokenData.token,
    password,
    createdAt: account.createdAt || new Date().toISOString(),
  };
}

export async function refreshMailTmToken(address, password) {
  const tokenData = await fetchJson(`${BASE_URL}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ address, password }),
  });
  return tokenData.token;
}

export async function listMailTmMessages(token) {
  const data = await fetchJson(`${BASE_URL}/messages?page=1`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const list = Array.isArray(data)
    ? data
    : Array.isArray(data?.['hydra:member'])
    ? data['hydra:member']
    : [];
  return list.map((m) => {
    const artifacts = extractVerificationArtifacts({
      subject: m.subject || '',
      text: m.intro || '',
      html: '',
    });
    return {
      id: m.id,
      provider: 'mailtm',
      from: m.from || { name: '', address: 'unknown@sender' },
      subject: m.subject || '(No Subject)',
      intro: m.intro || '',
      seen: Boolean(m.seen),
      hasAttachments: Boolean(m.hasAttachments),
      createdAt: m.createdAt || new Date().toISOString(),
      otps: artifacts.otps,
      verificationLinks: artifacts.verificationLinks,
      isLocal: false,
    };
  });
}

export async function getMailTmMessage(token, id, { blockImages = false } = {}) {
  const m = await fetchJson(`${BASE_URL}/messages/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });

  if (!m.seen) {
    fetch(`${BASE_URL}/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/merge-patch+json',
      },
      body: JSON.stringify({ seen: true }),
    }).catch(() => {});
  }

  const rawHtml = Array.isArray(m.html) ? m.html.join('\n') : m.html || '';
  const text = m.text || '';
  const subject = m.subject || '(No Subject)';
  const artifacts = extractVerificationArtifacts({ subject, text, html: rawHtml });

  return {
    id: m.id,
    provider: 'mailtm',
    from: m.from || { name: '', address: 'unknown@sender' },
    to: Array.isArray(m.to) ? m.to : [],
    subject,
    intro: m.intro || '',
    text,
    html: rawHtml,
    sanitizedHtml: sanitizeEmailHtml(rawHtml, { blockImages }),
    seen: true,
    hasAttachments: Boolean(m.hasAttachments),
    attachments: Array.isArray(m.attachments)
      ? m.attachments.map((att) => ({
          id: att.id,
          filename: att.filename || 'attachment',
          contentType: att.contentType || 'application/octet-stream',
          size: att.size || 0,
          downloadUrl: att.downloadUrl || `/messages/${m.id}/attachment/${att.id}`,
        }))
      : [],
    sourceId: m.id,
    createdAt: m.createdAt || new Date().toISOString(),
    otps: artifacts.otps,
    verificationLinks: artifacts.verificationLinks,
    isLocal: false,
  };
}

export async function deleteMailTmMessage(token, id) {
  const res = await fetch(`${BASE_URL}/messages/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok && res.status !== 404) {
    throw new Error(`Failed to delete message (${res.status})`);
  }
  return true;
}

export async function fetchMailTmSource(token, id) {
  const data = await fetchJson(`${BASE_URL}/sources/${encodeURIComponent(id)}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return data?.data || '';
}

export async function fetchMailTmAttachment(token, downloadPath) {
  const targetUrl = downloadPath.startsWith('http') ? downloadPath : `${BASE_URL}${downloadPath}`;
  const res = await fetch(targetUrl, {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!res.ok) {
    throw new Error(`Attachment download failed (${res.status})`);
  }
  return res;
}

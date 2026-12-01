async function apiRequest(url, options = {}) {
  const res = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || `Request failed (${res.status})`);
    err.status = res.status;
    throw err;
  }
  return data;
}

export function fetchDomains() {
  return apiRequest('/api/domains');
}

export function fetchBlogs() {
  return apiRequest('/api/blogs', { cache: 'no-store' });
}

export function fetchBlogBySlug(slug) {
  return apiRequest(`/api/blogs/${encodeURIComponent(slug)}`, { cache: 'no-store' });
}

export function createMailbox({ username = '', domain = '', provider = '' } = {}) {
  return apiRequest('/api/mailbox/create', {
    method: 'POST',
    body: JSON.stringify({ username, domain, provider }),
  });
}

export function fetchMessages(mailbox) {
  return apiRequest('/api/mailbox/messages', {
    method: 'POST',
    body: JSON.stringify({
      provider: mailbox.provider,
      address: mailbox.address,
      token: mailbox.token,
      password: mailbox.password,
    }),
  });
}

export function fetchMessageDetail(mailbox, messageId, blockImages = false) {
  return apiRequest('/api/mailbox/message', {
    method: 'POST',
    body: JSON.stringify({
      provider: mailbox.provider,
      address: mailbox.address,
      token: mailbox.token,
      password: mailbox.password,
      messageId,
      blockImages,
    }),
  });
}

export function deleteMessage(mailbox, messageId) {
  return apiRequest('/api/mailbox/delete-message', {
    method: 'POST',
    body: JSON.stringify({
      provider: mailbox.provider,
      address: mailbox.address,
      token: mailbox.token,
      messageId,
    }),
  });
}

export function simulateVerificationEmail(address) {
  return apiRequest('/api/mailbox/simulate', {
    method: 'POST',
    body: JSON.stringify({ address }),
  });
}

export function fetchMessageSource(mailbox, messageId) {
  return apiRequest('/api/mailbox/source', {
    method: 'POST',
    body: JSON.stringify({
      provider: mailbox.provider,
      address: mailbox.address,
      token: mailbox.token,
      messageId,
    }),
  });
}

export async function downloadAttachment(mailbox, attachment) {
  const res = await fetch('/api/mailbox/attachment', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      provider: mailbox.provider,
      token: mailbox.token,
      downloadUrl: attachment.downloadUrl,
      filename: attachment.filename,
    }),
  });
  if (!res.ok) {
    throw new Error('Failed to download attachment.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = attachment.filename || 'attachment';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

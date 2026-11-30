export function extractVerificationArtifacts({ subject = '', text = '', html = '' }) {
  const plainFromHtml = html
    ? html
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/\s+/g, ' ')
    : '';

  const combined = `${subject}\n${text}\n${plainFromHtml}`.trim();
  const otpCandidates = new Set();

  const contextPatterns = [
    /(?:otp|one[- ]time(?: password| passcode)?|verification code|security code|confirm(?:ation)? code|auth(?:entication)? code|login code|pin code|passcode|verify(?:ing)?(?: with)? code|code is|use code|enter code)[:\s\-–—is]*([0-9]{4,8})\b/gi,
    /\b([0-9]{4,8})\s+(?:is your|is the)\s+(?:otp|verification|security|confirmation|login|one[- ]time|auth)/gi,
    /\b([0-9]{3}-[0-9]{3})\b/g,
  ];

  for (const regex of contextPatterns) {
    let match;
    while ((match = regex.exec(combined)) !== null) {
      const code = match[1].replace(/-/g, '');
      if (isLikelyOtp(code)) otpCandidates.add(code);
    }
  }

  if (otpCandidates.size === 0) {
    const subjectMatch = subject.match(/\b([0-9]{4,8})\b/);
    if (subjectMatch && isLikelyOtp(subjectMatch[1])) {
      otpCandidates.add(subjectMatch[1]);
    }
  }

  if (otpCandidates.size === 0) {
    const lineMatches = combined.match(/(?:^|\n)\s*([0-9]{5,8})\s*(?:\n|$)/g);
    if (lineMatches) {
      for (const m of lineMatches) {
        const clean = m.trim();
        if (isLikelyOtp(clean)) otpCandidates.add(clean);
      }
    }
  }

  const links = new Set();
  const urlRegex = /https?:\/\/[^\s"'<>)\]]+/gi;
  const sourceForUrls = `${html}\n${text}`;
  let urlMatch;
  while ((urlMatch = urlRegex.exec(sourceForUrls)) !== null) {
    const rawUrl = urlMatch[0].replace(/[.,;!?]+$/, '');
    const lower = rawUrl.toLowerCase();
    if (
      /(verify|confirm|activate|validate|magic|auth|token=|code=|otp=|email-confirm|signup|reset)/i.test(lower) &&
      !/\.(png|jpg|jpeg|gif|svg|css|js|woff2?)(\?|$)/i.test(lower)
    ) {
      links.add(rawUrl);
    }
  }

  return {
    otps: Array.from(otpCandidates).slice(0, 3),
    verificationLinks: Array.from(links).slice(0, 3),
  };
}

function isLikelyOtp(code) {
  if (!code || code.length < 4 || code.length > 8) return false;
  const num = Number(code);
  if (code.length === 4 && num >= 1990 && num <= 2035) return false;
  return /^\d{4,8}$/.test(code);
}

/**
 * Pure Web-standard HTML sanitizer for Cloudflare Workers V8 isolates.
 * Client UI additionally applies DOMPurify inside a sandboxed iframe.
 */
export function sanitizeEmailHtml(rawHtml = '', { blockImages = false } = {}) {
  if (!rawHtml) return '';

  let clean = rawHtml
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<iframe[\s\S]*?<\/iframe>/gi, '')
    .replace(/<object[\s\S]*?<\/object>/gi, '')
    .replace(/<embed[\s\S]*?>/gi, '')
    .replace(/<form[\s\S]*?<\/form>/gi, '')
    .replace(/<meta[\s\S]*?>/gi, '')
    .replace(/<link[\s\S]*?>/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/\s(href|src)\s*=\s*(?:"\s*(?:javascript|vbscript):[^"]*"|'\s*(?:javascript|vbscript):[^']*')/gi, ' $1="#"');

  clean = clean.replace(/<a\b([^>]*)>/gi, (full, attrs) => {
    const stripped = attrs.replace(/\s(?:target|rel)\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '');
    return `<a${stripped} target="_blank" rel="noopener noreferrer nofollow">`;
  });

  if (blockImages) {
    clean = clean.replace(/<img\b([^>]*)>/gi, (full, attrs) => {
      const srcMatch = attrs.match(/\ssrc\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const src = srcMatch ? srcMatch[1] || srcMatch[2] || '' : '';
      if (src.startsWith('data:')) return full;
      const altMatch = attrs.match(/\salt\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const alt = altMatch ? altMatch[1] || altMatch[2] : '';
      return `<span style="display:inline-block;padding:4px 8px;border:1px dashed #94a3b8;border-radius:6px;font-size:11px;color:#64748b;background:#f8fafc;">${
        alt ? `[Blocked Image: ${alt}]` : '[External Image Blocked]'
      }</span>`;
    });
  }

  return clean;
}

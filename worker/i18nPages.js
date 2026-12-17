// Multi-language landing pages (additive module).
//
// Serves /hi, /es, /pt, /id, /ru, /vi, /fr, /de, /tr, /ar as fully
// server-rendered pages with a working temp-mail inbox (vanilla JS widget that
// talks to the existing /api/mailbox/* endpoints), localized SEO text, FAQ
// structured data and hreflang alternates. Also:
//   - injects hreflang alternates + a small language switcher into the English
//     home page HTML (outside the React root, so the SPA is untouched)
//   - serves /sitemap-languages.xml and appends it to robots.txt
// Nothing in the existing routes or React app is modified.

import { LANGUAGES, LANGUAGE_CODES } from './i18n/translations.js';
import { isSeoExemptHost, SITE_NAME } from './seoPages.js';
import { getSettings } from './d1Store.js';

// Last content change of the language pages (used by sitemap-languages.xml).
export const I18N_LASTMOD = '2026-12-17';

const GA_ID = 'G-50SMZGN75N';

function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonForScript(data) {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function withTtl(text, ttl) {
  return String(text || '').replace(/\{ttl\}/g, String(ttl));
}

export function isLanguagePath(pathname = '') {
  const code = String(pathname).replace(/^\//, '');
  return Object.prototype.hasOwnProperty.call(LANGUAGES, code);
}

// <link rel="alternate" hreflang> set shared by English home and all language pages.
export function buildHreflangTags(origin) {
  const tags = [
    `<link rel="alternate" hreflang="en" href="${origin}/" />`,
    ...LANGUAGE_CODES.map((code) => `<link rel="alternate" hreflang="${code}" href="${origin}/${code}" />`),
    `<link rel="alternate" hreflang="x-default" href="${origin}/" />`,
  ];
  return tags.map((t) => `    ${t}`).join('\n');
}

const SWITCHER_CSS = `
#vtm-lang{position:fixed;left:14px;bottom:14px;z-index:60;font:500 13px/1.3 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
#vtm-lang summary{list-style:none;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:7px 12px;border-radius:999px;background:#fff;color:#334155;border:1px solid #e2e8f0;box-shadow:0 4px 14px rgba(15,23,42,.12)}
#vtm-lang summary::-webkit-details-marker{display:none}
#vtm-lang ul{position:absolute;bottom:42px;left:0;margin:0;padding:6px;list-style:none;min-width:190px;max-height:60vh;overflow:auto;background:#fff;border:1px solid #e2e8f0;border-radius:12px;box-shadow:0 12px 30px rgba(15,23,42,.18)}
#vtm-lang li a{display:block;padding:7px 10px;border-radius:8px;color:#334155;text-decoration:none}
#vtm-lang li a:hover,#vtm-lang li a[aria-current]{background:#eef2ff;color:#4338ca}
@media (max-width:640px){#vtm-lang:not([data-inline]) .vtm-lang-name{display:none}#vtm-lang:not([data-inline]) summary{padding:8px 10px;opacity:.92}}
html.dark #vtm-lang summary,html.dark #vtm-lang ul{background:#0f172a;color:#e2e8f0;border-color:#334155}
html.dark #vtm-lang li a{color:#e2e8f0}
html.dark #vtm-lang li a:hover,html.dark #vtm-lang li a[aria-current]{background:#1e1b4b;color:#c7d2fe}
@media (prefers-color-scheme:dark){.vtm-auto-dark #vtm-lang summary,.vtm-auto-dark #vtm-lang ul{background:#0f172a;color:#e2e8f0;border-color:#334155}.vtm-auto-dark #vtm-lang li a{color:#e2e8f0}}
`;

// Language switcher (plain HTML <details>, crawlable links, no JS needed).
export function buildLanguageSwitcher(currentCode = 'en', { fixed = true } = {}) {
  const items = [
    { code: 'en', href: '/', name: 'English' },
    ...LANGUAGE_CODES.map((code) => ({ code, href: `/${code}`, name: LANGUAGES[code].name })),
  ];
  const current = items.find((i) => i.code === currentCode) || items[0];
  const list = items
    .map(
      (i) =>
        `<li><a href="${i.href}" hreflang="${i.code}" lang="${i.code}"${
          i.code === currentCode ? ' aria-current="page"' : ''
        }>${escapeHtml(i.name)}</a></li>`
    )
    .join('');
  return `<details id="vtm-lang" dir="ltr"${fixed ? '' : ' data-inline="1"'}><summary aria-label="Language"><span aria-hidden="true">🌐</span><span class="vtm-lang-name"> ${escapeHtml(
    current.name
  )}</span></summary><ul>${list}</ul></details>`;
}

// ------------------------------------------------------------------
// Inbox widget (vanilla JS, runs on the language pages only)
// ------------------------------------------------------------------
const WIDGET_JS = `
(function () {
  var cfgEl = document.getElementById('vtm-i18n-config');
  if (!cfgEl) return;
  var cfg = JSON.parse(cfgEl.textContent);
  var t = cfg.ui;
  var ACTIVE_KEY = 'vtm_active_mailbox_v1';
  var VAULT_KEY = 'vtm_mailbox_vault_v1';
  var POLL_MS = 6000;
  var $ = function (id) { return document.getElementById(id); };
  var addrEl = $('vtm-addr'), listEl = $('vtm-list'), detailEl = $('vtm-detail'), noticeEl = $('vtm-notice');
  var mailbox = null, timer = null, openId = null, busy = false, known = {};

  function isCrawler() {
    var ua = (navigator.userAgent || '').toLowerCase();
    return /bot|crawl|spider|slurp|mediapartners|adsbot|inspectiontool|lighthouse|pagespeed|uptime|pingdom|preview|facebookexternalhit|whatsapp|telegrambot|slackbot|discordbot|twitterbot|linkedinbot|applebot|petalbot|bytespider|ahrefs|semrush|mj12|yandex|baidu|duckduck/.test(ua) || navigator.webdriver === true && /headless/.test(ua);
  }
  function api(path, body) {
    return fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body || {}) })
      .then(function (r) { return r.json().catch(function () { return {}; }).then(function (d) { if (!r.ok) { var e = new Error(d.error || ('HTTP ' + r.status)); e.status = r.status; throw e; } return d; }); });
  }
  function el(tag, cls, text) { var n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; }
  function notice(msg, kind) {
    noticeEl.textContent = msg || '';
    noticeEl.className = 'vtm-notice' + (msg ? ' show ' + (kind || '') : '');
  }
  function copy(text, btn) {
    var done = function () { if (!btn) return; var old = btn.textContent; btn.textContent = t.copied; setTimeout(function () { btn.textContent = old; }, 1500); };
    if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(text).then(done, function () { fallback(); }); } else { fallback(); }
    function fallback() { var ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta); }
  }
  function save(mb) {
    try {
      sessionStorage.setItem(ACTIVE_KEY, JSON.stringify(mb));
      var vault = JSON.parse(sessionStorage.getItem(VAULT_KEY) || '[]').filter(function (v) { return v && v.address !== mb.address; });
      vault.unshift(mb);
      sessionStorage.setItem(VAULT_KEY, JSON.stringify(vault.slice(0, 10)));
    } catch (e) {}
  }
  function setMailbox(mb) {
    mailbox = mb; known = {}; openId = null;
    addrEl.textContent = mb.address;
    addrEl.classList.remove('loading');
    $('vtm-copy').disabled = false;
    $('vtm-qr-img').removeAttribute('src');
    $('vtm-qr').hidden = true;
    showList([]);
    sync();
  }
  function create(isExpired) {
    addrEl.textContent = t.creating; addrEl.classList.add('loading');
    $('vtm-copy').disabled = true;
    return api('/api/mailbox/create', {}).then(function (res) {
      save(res.mailbox);
      setMailbox(res.mailbox);
      notice(isExpired ? t.expired : '', 'info');
    }).catch(function () { addrEl.textContent = '—'; addrEl.classList.remove('loading'); notice(t.error, 'error'); });
  }
  function fmtTime(iso) {
    try { return new Date(iso).toLocaleTimeString(cfg.lang, { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; }
  }
  function otpChip(code) {
    var b = el('button', 'vtm-otp', code);
    b.type = 'button'; b.title = t.copyCode;
    b.addEventListener('click', function (ev) { ev.stopPropagation(); copy(code, b); });
    return b;
  }
  function showList(messages) {
    detailEl.hidden = true; listEl.hidden = false;
    listEl.textContent = '';
    if (!messages.length) {
      var empty = el('div', 'vtm-empty');
      empty.appendChild(el('div', 'vtm-pulse'));
      empty.appendChild(el('p', '', t.waiting));
      listEl.appendChild(empty);
      return;
    }
    messages.forEach(function (m) {
      var row = el('button', 'vtm-row' + (m.seen ? '' : ' unread'));
      row.type = 'button';
      var top = el('div', 'vtm-row-top');
      top.appendChild(el('span', 'vtm-from', (m.from && (m.from.name || m.from.address)) || ''));
      top.appendChild(el('span', 'vtm-time', fmtTime(m.createdAt)));
      row.appendChild(top);
      row.appendChild(el('div', 'vtm-subj', m.subject || t.noSubject));
      if (m.intro) row.appendChild(el('div', 'vtm-intro', m.intro));
      if (m.otps && m.otps.length) {
        var otps = el('div', 'vtm-otps');
        otps.appendChild(el('span', 'vtm-otp-label', t.code + ':'));
        m.otps.forEach(function (c) { otps.appendChild(otpChip(c)); });
        row.appendChild(otps);
      }
      row.addEventListener('click', function () { openMessage(m.id); });
      listEl.appendChild(row);
    });
  }
  function frameDoc(html, text) {
    var body = html || ('<pre style="white-space:pre-wrap;font:inherit;margin:0">' + String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') + '</pre>');
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><base target="_blank"><style>body{margin:0;padding:16px;font:14px/1.6 system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1e293b;word-wrap:break-word}img{max-width:100%;height:auto}a{color:#4f46e5}</style></head><body>' + body + '</body></html>';
  }
  function openMessage(id) {
    if (!mailbox) return;
    openId = id;
    listEl.hidden = true; detailEl.hidden = false;
    detailEl.textContent = '';
    detailEl.appendChild(el('p', 'vtm-muted', t.loading));
    api('/api/mailbox/message', { provider: mailbox.provider, address: mailbox.address, token: mailbox.token, password: mailbox.password, messageId: id, blockImages: true })
      .then(function (res) {
        if (openId !== id) return;
        var m = res.message || {};
        detailEl.textContent = '';
        var bar = el('div', 'vtm-detail-bar');
        var back = el('button', 'vtm-btn ghost', t.back); back.type = 'button';
        back.addEventListener('click', function () { openId = null; sync(); });
        var del = el('button', 'vtm-btn ghost danger', t.delete); del.type = 'button';
        del.addEventListener('click', function () {
          api('/api/mailbox/delete-message', { provider: mailbox.provider, address: mailbox.address, token: mailbox.token, messageId: id })
            .catch(function () {}).then(function () { openId = null; sync(); });
        });
        bar.appendChild(back); bar.appendChild(del);
        detailEl.appendChild(bar);
        detailEl.appendChild(el('h3', 'vtm-d-subj', m.subject || t.noSubject));
        var meta = el('p', 'vtm-muted', t.from + ': ' + ((m.from && (m.from.name ? m.from.name + ' <' + m.from.address + '>' : m.from.address)) || '') + ' · ' + fmtTime(m.createdAt));
        detailEl.appendChild(meta);
        if ((m.otps && m.otps.length) || (m.verificationLinks && m.verificationLinks.length)) {
          var box = el('div', 'vtm-otps big');
          (m.otps || []).forEach(function (c) { box.appendChild(el('span', 'vtm-otp-label', t.code + ':')); box.appendChild(otpChip(c)); });
          (m.verificationLinks || []).forEach(function (u) {
            if (!/^https?:\\/\\//i.test(u)) return;
            var a = el('a', 'vtm-btn small', t.verifyLink); a.href = u; a.target = '_blank'; a.rel = 'noopener noreferrer nofollow';
            box.appendChild(a);
          });
          detailEl.appendChild(box);
        }
        var frame = document.createElement('iframe');
        frame.className = 'vtm-frame';
        frame.setAttribute('sandbox', 'allow-popups allow-popups-to-escape-sandbox');
        frame.setAttribute('referrerpolicy', 'no-referrer');
        frame.title = m.subject || 'email';
        frame.srcdoc = frameDoc(m.sanitizedHtml, m.text);
        detailEl.appendChild(frame);
      })
      .catch(function () { if (openId === id) { openId = null; sync(); } });
  }
  function sync(manual) {
    if (!mailbox || busy) return;
    if (openId && !manual) return;
    busy = true;
    var btn = $('vtm-refresh'); if (manual) btn.classList.add('spin');
    api('/api/mailbox/messages', { provider: mailbox.provider, address: mailbox.address, token: mailbox.token, password: mailbox.password })
      .then(function (res) {
        if (res.expired) {
          try { sessionStorage.removeItem(ACTIVE_KEY); } catch (e) {}
          mailbox = null;
          return create(true);
        }
        if (res.refreshedToken) { mailbox.token = res.refreshedToken; save(mailbox); }
        var msgs = res.messages || [];
        msgs.forEach(function (m) { known[m.id] = true; });
        if (!openId) showList(msgs);
        $('vtm-count').textContent = msgs.length ? '(' + msgs.length + ')' : '';
      })
      .catch(function () {})
      .then(function () { busy = false; setTimeout(function () { btn.classList.remove('spin'); }, 400); });
  }

  $('vtm-copy').addEventListener('click', function () { if (mailbox) copy(mailbox.address, $('vtm-copy')); });
  $('vtm-new').addEventListener('click', function () { notice(''); create(false); });
  $('vtm-refresh').addEventListener('click', function () { openId = null; sync(true); });
  $('vtm-qr-btn').addEventListener('click', function () {
    if (!mailbox) return;
    var box = $('vtm-qr');
    if (box.hidden) { $('vtm-qr-img').src = '/api/qr?text=' + encodeURIComponent(mailbox.address); }
    box.hidden = !box.hidden;
  });

  if (isCrawler()) { addrEl.textContent = '—'; addrEl.classList.remove('loading'); showList([]); return; }

  var saved = null;
  try { saved = JSON.parse(sessionStorage.getItem(ACTIVE_KEY) || 'null'); } catch (e) {}
  if (saved && saved.address && saved.provider) { setMailbox(saved); } else { create(false); }
  timer = setInterval(function () { if (document.visibilityState === 'visible') sync(false); }, POLL_MS);
})();
`;

const PAGE_CSS = `
*{box-sizing:border-box}
:root{--bg:#f8fafc;--card:#fff;--text:#0f172a;--muted:#64748b;--line:#e2e8f0;--brand:#4f46e5;--brand2:#06b6d4;--soft:#eef2ff}
@media (prefers-color-scheme:dark){:root{--bg:#020617;--card:#0f172a;--text:#e2e8f0;--muted:#94a3b8;--line:#1e293b;--soft:#1e1b4b}}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--text);font:16px/1.6 "Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,"Noto Sans","Noto Sans Devanagari","Noto Sans Arabic",sans-serif}
a{color:var(--brand)}
.wrap{max-width:1040px;margin:0 auto;padding:0 18px}
header.top{border-bottom:1px solid var(--line);background:var(--card)}
header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;height:62px}
.brand{display:flex;align-items:center;gap:10px;font-weight:800;color:var(--text);text-decoration:none;font-size:17px}
.brand img{width:30px;height:30px;border-radius:9px}
.hero{padding:42px 0 26px;text-align:center}
.hero h1{font-size:clamp(26px,4.4vw,40px);line-height:1.2;margin:0 0 12px;letter-spacing:-.02em}
.hero p.lead{max-width:720px;margin:0 auto;color:var(--muted);font-size:17px}
.card{background:var(--card);border:1px solid var(--line);border-radius:18px;box-shadow:0 10px 30px rgba(15,23,42,.06)}
.box{margin:26px auto 0;max-width:760px;padding:22px;text-align:start}
.label{font-size:13px;font-weight:600;color:var(--muted);text-transform:uppercase;letter-spacing:.06em;margin-bottom:8px}
.addr-row{display:flex;gap:10px;align-items:stretch;flex-wrap:wrap}
#vtm-addr{flex:1 1 260px;min-height:52px;display:flex;align-items:center;padding:0 16px;border-radius:12px;background:var(--soft);font:600 clamp(15px,2.4vw,19px)/1.3 "JetBrains Mono",ui-monospace,Menlo,Consolas,monospace;word-break:break-all;direction:ltr;unicode-bidi:isolate}
#vtm-addr.loading{color:var(--muted);font-family:inherit;font-weight:500}
.vtm-btn{appearance:none;border:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px;padding:0 18px;min-height:44px;border-radius:12px;background:linear-gradient(135deg,var(--brand),#6366f1);color:#fff;font:600 15px/1 inherit;font-family:inherit;text-decoration:none}
.vtm-btn:disabled{opacity:.55;cursor:default}
.vtm-btn.ghost{background:transparent;color:var(--text);border:1px solid var(--line)}
.vtm-btn.ghost.danger{color:#dc2626}
.vtm-btn.small{min-height:34px;padding:0 12px;font-size:13px;border-radius:9px}
.actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}
#vtm-refresh.spin span{display:inline-block;animation:vtmspin .8s linear infinite}
@keyframes vtmspin{to{transform:rotate(360deg)}}
#vtm-qr{margin-top:12px;text-align:center}
#vtm-qr img{width:180px;height:180px;background:#fff;border-radius:12px;padding:6px}
#vtm-qr p{margin:6px 0 0;color:var(--muted);font-size:13px}
.vtm-notice{display:none;margin-top:12px;padding:10px 12px;border-radius:10px;font-size:14px}
.vtm-notice.show{display:block}
.vtm-notice.info{background:var(--soft);color:var(--text)}
.vtm-notice.error{background:#fee2e2;color:#991b1b}
.inbox{margin:16px auto 0;max-width:760px;text-align:start;overflow:hidden}
.inbox-head{display:flex;justify-content:space-between;align-items:center;padding:14px 18px;border-bottom:1px solid var(--line);font-weight:700}
.inbox-head small{color:var(--muted);font-weight:500}
.vtm-empty{padding:38px 18px;text-align:center;color:var(--muted)}
.vtm-pulse{width:14px;height:14px;margin:0 auto 12px;border-radius:50%;background:var(--brand);animation:vtmpulse 1.6s ease-in-out infinite}
@keyframes vtmpulse{0%,100%{transform:scale(.7);opacity:.45}50%{transform:scale(1.15);opacity:1}}
.vtm-row{display:block;width:100%;text-align:start;background:none;border:0;border-bottom:1px solid var(--line);padding:14px 18px;cursor:pointer;color:var(--text);font:inherit}
.vtm-row:hover{background:var(--soft)}
.vtm-row.unread .vtm-subj{font-weight:700}
.vtm-row-top{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:var(--muted)}
.vtm-from{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vtm-subj{margin-top:2px}
.vtm-intro{font-size:13px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.vtm-otps{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:8px}
.vtm-otps.big{margin:12px 0}
.vtm-otp-label{font-size:12px;color:var(--muted);font-weight:600}
.vtm-otp{cursor:pointer;border:1px dashed var(--brand);background:var(--soft);color:var(--brand);border-radius:8px;padding:3px 10px;font:700 15px/1.4 "JetBrains Mono",ui-monospace,monospace;letter-spacing:.08em;direction:ltr}
#vtm-detail{padding:14px 18px 18px}
.vtm-detail-bar{display:flex;justify-content:space-between;gap:8px;margin-bottom:8px}
.vtm-d-subj{margin:6px 0 2px;font-size:18px}
.vtm-muted{color:var(--muted);font-size:13px;margin:0;word-break:break-word}
.vtm-frame{width:100%;height:480px;border:1px solid var(--line);border-radius:12px;background:#fff;margin-top:10px}
section.content{padding:30px 0 8px}
section.content h2{font-size:clamp(21px,3vw,27px);margin:0 0 16px;letter-spacing:-.01em}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px}
.grid .card{padding:18px}
.grid h3{margin:0 0 6px;font-size:17px}
.grid p{margin:0;color:var(--muted);font-size:15px}
ol.steps{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:14px;counter-reset:s}
ol.steps li{counter-increment:s;padding:18px}
ol.steps li::before{content:counter(s);display:inline-flex;width:30px;height:30px;border-radius:50%;align-items:center;justify-content:center;background:var(--brand);color:#fff;font-weight:700;margin-bottom:8px}
ol.steps h3{margin:0 0 4px;font-size:17px}
ol.steps p{margin:0;color:var(--muted);font-size:15px}
.about{padding:22px;color:var(--muted)}
.faq details{padding:14px 18px;border-bottom:1px solid var(--line)}
.faq details:last-child{border-bottom:0}
.faq summary{cursor:pointer;font-weight:700;list-style:none}
.faq summary::-webkit-details-marker{display:none}
.faq summary::after{content:"+";float:inline-end;color:var(--brand);font-weight:700}
.faq details[open] summary::after{content:"−"}
.faq details p{margin:8px 0 0;color:var(--muted)}
footer{margin-top:36px;padding:24px 0 80px;border-top:1px solid var(--line);color:var(--muted);font-size:14px}
footer .langs{display:flex;flex-wrap:wrap;gap:6px 14px;margin:8px 0 14px}
footer .langs a{text-decoration:none}
footer .legal a{color:var(--muted)}
#vtm-lang[data-inline]{position:relative;left:auto;bottom:auto}
#vtm-lang[data-inline] ul{bottom:auto;top:40px;left:auto;right:0}
[dir=rtl] #vtm-lang[data-inline] ul{right:auto;left:0}
`;

function renderLanguagePage(lang, { origin, ttl }) {
  const L = LANGUAGES[lang];
  const canonical = `${origin}/${lang}`;
  const config = {
    lang: L.code,
    ui: L.ui,
  };
  const faqs = L.faqs.map((f) => ({ q: f.q, a: withTtl(f.a, ttl) }));
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: `${SITE_NAME} — ${L.h1}`,
      url: canonical,
      inLanguage: L.code,
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      description: L.description,
    },
    {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      inLanguage: L.code,
      mainEntity: faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
    },
  ];
  const otherLangLinks = [
    `<a href="/" hreflang="en" lang="en">English</a>`,
    ...LANGUAGE_CODES.filter((c) => c !== lang).map(
      (c) => `<a href="/${c}" hreflang="${c}" lang="${c}">${escapeHtml(LANGUAGES[c].name)}</a>`
    ),
  ].join('');

  return `<!DOCTYPE html>
<html lang="${L.code}" dir="${L.dir}">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(L.title)}</title>
    <meta name="description" content="${escapeHtml(L.description)}" />
    <meta name="robots" content="index, follow, max-image-preview:large" />
    <link rel="canonical" href="${canonical}" />
${buildHreflangTags(origin)}
    <meta property="og:title" content="${escapeHtml(L.title)}" />
    <meta property="og:description" content="${escapeHtml(L.description)}" />
    <meta property="og:type" content="website" />
    <meta property="og:url" content="${canonical}" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="${L.ogLocale}" />
    <meta name="twitter:card" content="summary" />
    <meta name="twitter:title" content="${escapeHtml(L.title)}" />
    <meta name="twitter:description" content="${escapeHtml(L.description)}" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/favicon.svg" />
    <meta name="theme-color" content="#4f46e5" />
${jsonLd.map((d) => `    <script type="application/ld+json">${safeJsonForScript(d)}</script>`).join('\n')}
    <style>${PAGE_CSS}${SWITCHER_CSS}</style>
    <script async src="https://www.googletagmanager.com/gtag/js?id=${GA_ID}"></script>
    <script>window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config','${GA_ID}');</script>
  </head>
  <body class="vtm-auto-dark">
    <header class="top">
      <div class="wrap">
        <a class="brand" href="/${lang}"><img src="/favicon.svg" alt="" width="30" height="30" />${SITE_NAME}</a>
        ${buildLanguageSwitcher(lang, { fixed: false })}
      </div>
    </header>
    <main>
      <div class="wrap">
        <section class="hero">
          <h1>${escapeHtml(L.h1)}</h1>
          <p class="lead">${escapeHtml(L.lead)}</p>
          <div class="card box">
            <div class="label">${escapeHtml(L.ui.yourAddress)}</div>
            <div class="addr-row">
              <div id="vtm-addr" class="loading" aria-live="polite">${escapeHtml(L.ui.creating)}</div>
              <button id="vtm-copy" class="vtm-btn" type="button" disabled>${escapeHtml(L.ui.copy)}</button>
            </div>
            <div class="actions">
              <button id="vtm-new" class="vtm-btn ghost small" type="button">＋ ${escapeHtml(L.ui.newAddress)}</button>
              <button id="vtm-refresh" class="vtm-btn ghost small" type="button"><span aria-hidden="true">↻</span> ${escapeHtml(L.ui.refresh)}</button>
              <button id="vtm-qr-btn" class="vtm-btn ghost small" type="button">▦ ${escapeHtml(L.ui.qr)}</button>
            </div>
            <div id="vtm-qr" hidden><img id="vtm-qr-img" alt="QR" width="180" height="180" /><p>${escapeHtml(L.ui.scanQr)}</p></div>
            <div id="vtm-notice" class="vtm-notice" role="status"></div>
          </div>
          <div class="card inbox">
            <div class="inbox-head"><span>${escapeHtml(L.ui.inbox)} <small id="vtm-count"></small></span></div>
            <div id="vtm-list"><div class="vtm-empty"><div class="vtm-pulse"></div><p>${escapeHtml(L.ui.waiting)}</p></div></div>
            <div id="vtm-detail" hidden></div>
          </div>
        </section>

        <section class="content">
          <h2>${escapeHtml(L.featuresTitle)}</h2>
          <div class="grid">
            ${L.features
              .map((f) => `<div class="card"><h3>${escapeHtml(f.title)}</h3><p>${escapeHtml(f.desc)}</p></div>`)
              .join('\n            ')}
          </div>
        </section>

        <section class="content">
          <h2>${escapeHtml(L.howTitle)}</h2>
          <ol class="steps">
            ${L.steps
              .map((s) => `<li class="card"><h3>${escapeHtml(s.title)}</h3><p>${escapeHtml(s.desc)}</p></li>`)
              .join('\n            ')}
          </ol>
        </section>

        <section class="content">
          <h2>${escapeHtml(L.aboutTitle)}</h2>
          <div class="card about"><p style="margin:0">${escapeHtml(withTtl(L.about, ttl))}</p></div>
        </section>

        <section class="content">
          <h2>${escapeHtml(L.faqTitle)}</h2>
          <div class="card faq">
            ${faqs
              .map((f, i) => `<details${i === 0 ? ' open' : ''}><summary>${escapeHtml(f.q)}</summary><p>${escapeHtml(f.a)}</p></details>`)
              .join('\n            ')}
          </div>
        </section>
      </div>
    </main>
    <footer>
      <div class="wrap">
        <div><strong>${escapeHtml(L.otherLanguages)}:</strong></div>
        <nav class="langs" aria-label="${escapeHtml(L.otherLanguages)}">${otherLangLinks}</nav>
        <div class="legal">${escapeHtml(L.legal)}: <a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="/cookies">Cookies</a> · <a href="/abuse">Abuse</a> · <a href="/contact">Contact</a> · <a href="/blog">Blog</a></div>
        <p>© ${new Date().getUTCFullYear()} ${SITE_NAME}</p>
      </div>
    </footer>
    <script type="application/json" id="vtm-i18n-config">${safeJsonForScript(config)}</script>
    <script>${WIDGET_JS}</script>
  </body>
</html>`;
}

function buildLanguageSitemap(origin) {
  const alternates = [
    `<xhtml:link rel="alternate" hreflang="en" href="${origin}/"/>`,
    ...LANGUAGE_CODES.map((c) => `<xhtml:link rel="alternate" hreflang="${c}" href="${origin}/${c}"/>`),
    `<xhtml:link rel="alternate" hreflang="x-default" href="${origin}/"/>`,
  ].join('');
  const urls = [`${origin}/`, ...LANGUAGE_CODES.map((c) => `${origin}/${c}`)];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
    ...urls.map(
      (loc) =>
        `  <url><loc>${loc}</loc><lastmod>${I18N_LASTMOD}</lastmod><changefreq>weekly</changefreq><priority>0.9</priority>${alternates}</url>`
    ),
    '</urlset>',
  ].join('\n');
}

async function rewriteHtml(c, fn) {
  const res = c.res;
  if (!res || res.status !== 200) return;
  const type = (res.headers.get('content-type') || '').toLowerCase();
  if (!type.includes('text/html')) return;
  const html = await res.text();
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  c.res = undefined;
  c.res = new Response(fn(html), { status: res.status, headers });
}

// Registers all language routes/middleware. Must be called before the
// existing SEO page routes and the catch-all 404 handler.
export function registerLanguagePages(app) {
  // Inject hreflang + language switcher into the English home page HTML.
  app.use('*', async (c, next) => {
    await next();
    if (c.req.method !== 'GET' || c.req.path !== '/') return;
    const url = new URL(c.req.url);
    if (isSeoExemptHost(url.hostname)) return;
    try {
      await rewriteHtml(c, (html) => {
        let out = html;
        if (!out.includes('hreflang="x-default"')) {
          out = out.replace('</head>', `${buildHreflangTags(url.origin)}\n    <style>${SWITCHER_CSS}</style>\n  </head>`);
        }
        if (!out.includes('id="vtm-lang"')) {
          out = out.replace('</body>', `  ${buildLanguageSwitcher('en')}\n  </body>`);
        }
        return out;
      });
    } catch (err) {
      console.warn('[i18n] home injection skipped:', err?.message || err);
    }
  });

  // Advertise the language sitemap in robots.txt.
  app.use('/robots.txt', async (c, next) => {
    await next();
    const url = new URL(c.req.url);
    if (isSeoExemptHost(url.hostname) || !c.res || c.res.status !== 200) return;
    try {
      const txt = await c.res.text();
      const headers = new Headers(c.res.headers);
      headers.delete('content-length');
      const line = `Sitemap: ${url.origin}/sitemap-languages.xml`;
      const body = txt.includes(line) ? txt : `${txt.replace(/\s*$/, '\n')}${line}\n`;
      c.res = undefined;
      c.res = new Response(body, { status: 200, headers });
    } catch (err) {
      console.warn('[i18n] robots append skipped:', err?.message || err);
    }
  });

  app.get('/sitemap-languages.xml', (c, next) => {
    const url = new URL(c.req.url);
    if (isSeoExemptHost(url.hostname)) return next();
    return new Response(buildLanguageSitemap(url.origin), {
      headers: {
        'Content-Type': 'application/xml; charset=utf-8',
        'Cache-Control': 'public, max-age=1800',
      },
    });
  });

  for (const code of LANGUAGE_CODES) {
    app.get(`/${code}`, async (c, next) => {
      const url = new URL(c.req.url);
      if (isSeoExemptHost(url.hostname)) return next();
      let ttl = 60;
      try {
        const settings = await getSettings(c.env.DB, c.env);
        if (Number.isFinite(settings.ttlMinutes) && settings.ttlMinutes > 0) ttl = settings.ttlMinutes;
      } catch {}
      const html = renderLanguagePage(code, { origin: url.origin, ttl });
      return c.html(html, 200, { 'Cache-Control': 'public, max-age=300' });
    });
  }
}

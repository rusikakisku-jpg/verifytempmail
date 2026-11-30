# Verify TempMail — Cloudflare Workers Edition

100% serverless disposable email & instant OTP extraction platform built for **Cloudflare Workers + Static Assets + D1 + Email Routing**, deployable directly from GitHub.

## Features
- **Main Domain UI-Only Guard:** Main site domain serves ONLY the UI. Temp mail creation/receiving/sending on the main domain is strictly blocked.
- **Admin Panel (`/admin`):** Add/remove/toggle temp mail domains, set Main UI Domain, toggle public pools (`Mail.tm`, `GuerrillaMail`), verify DNS MX/A records, generate & inspect temp mail addresses live, and change admin password.
- **Cloudflare Email Routing Worker (`email()` handler):** Parses real incoming emails via `postal-mime`, extracts OTP codes & verification links, stores messages & attachments in **Cloudflare D1**, and auto-prunes expired emails hourly via Cron Triggers.

---

## Step-by-Step GitHub → Cloudflare Workers Deployment

### 1. Create D1 Database in Cloudflare
In Cloudflare Dashboard → **Workers & Pages** → **D1 SQL Database** → **Create** (name: `verify-tempmail-db`), or via CLI:
```bash
npx wrangler d1 create verify-tempmail-db
```
Copy the `database_id` into `wrangler.jsonc`:
```jsonc
"d1_databases": [
  {
    "binding": "DB",
    "database_name": "verify-tempmail-db",
    "database_id": "YOUR_D1_DATABASE_ID"
  }
]
```
Initialize the schema (also auto-runs on first request, or run manually):
```bash
npx wrangler d1 execute verify-tempmail-db --remote --file=./schema.sql
```

### 2. Connect GitHub Repo to Cloudflare Workers
1. Push this folder (`/root/verify-tempmail-cf`) to your GitHub repository.
2. In Cloudflare Dashboard → **Workers & Pages** → **Create** → **Import a repository**.
3. Set:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
4. Add environment variables / secrets in Worker Settings → **Variables and Secrets**:
   - `ADMIN_PASSWORD` (Secret) — Your strong admin password for `/admin`
   - `MAIN_DOMAIN` (Text) — Your main UI domain (e.g. `verifytempmail.com`)

### 3. Attach Your Main UI Domain
In Cloudflare Worker → **Settings** → **Domains & Routes** → **Add Custom Domain** → add `verifytempmail.com` (this domain will show ONLY the UI).

### 4. Attach Other Domain(s) for Receiving Temp Mail
1. Add your other domain (e.g. `fastotp.xyz`) in Cloudflare DNS.
2. Go to **fastotp.xyz** → **Email** → **Email Routing** → **Enable Email Routing** (Cloudflare adds MX records automatically).
3. Go to **Routing rules** → **Catch-all address** → **Edit** → Action: **Send to a Worker** → select **`verify-tempmail`** → Enable **Catch-all**.
4. Open `https://verifytempmail.com/admin`, log in with your `ADMIN_PASSWORD`, and add `fastotp.xyz` under **Temp Mail Domains**. It immediately appears on the main site!

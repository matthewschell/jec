# Client Site Editor Setup Guide (Self-Hosted Sveltia CMS)

This repository uses a zero-SaaS, Git-backed setup:
- **Editor UI:** `/admin/` (Sveltia CMS, branded for Johnston Electrical & Contracting)
- **Editable Data:** `content/*.json`
- **Build Script:** `build.mjs` (compiles `content/*.json` into `index.html` while keeping `<head>`, SEO meta tags, JSON-LD, CSS, and layout locked)
- **GitHub OAuth Proxy:** `functions/api/auth.js` and `functions/api/callback.js` (Cloudflare Pages Functions)

---

## One-Time Setup Checklist (Developer)

### 1. Create a GitHub OAuth App
1. Go to **GitHub → Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Fill in:
   - **Application name:** `JEC Site Editor`
   - **Homepage URL:** `https://johnstonelectricalcontracting.com`
   - **Authorization callback URL:** `https://johnstonelectricalcontracting.com/api/callback`
3. Click **Register application**, then click **Generate a new client secret**.
4. Copy the **Client ID** and **Client Secret**.

### 2. Add Environment Variables in Cloudflare Pages
1. Open **Cloudflare Dashboard → Workers & Pages → your JEC project → Settings → Variables and Secrets**.
2. Add both variables (for **Production**, and Preview if you test on preview URLs):
   - `GITHUB_CLIENT_ID` = your GitHub OAuth Client ID
   - `GITHUB_CLIENT_SECRET` = your GitHub OAuth Client Secret (mark as **Secret**)

### 3. Set the Build Command in Cloudflare Pages
1. Open **Settings → Builds & deployments → Build configurations**.
2. Set:
   - **Build command:** `node build.mjs`
   - **Build output directory:** `/` *(keep unchanged)*
3. Trigger a deployment (or push to `main`).

### 4. Invite the Client as a GitHub Collaborator
1. Have the client create a free GitHub account (e.g. `johnstonelectrical`).
2. In your GitHub repo (`matthewschell/JEC`), go to **Settings → Collaborators → Add people** and grant them **Write** access (and optionally enable branch protection or keep direct pushes to `main` enabled so saves auto-publish in ~30 seconds).
3. Send them the editor link: `https://johnstonelectricalcontracting.com/admin/`

---

## Client Quick-Start Note

1. Visit `https://johnstonelectricalcontracting.com/admin/` and click **Sign in with GitHub**.
2. Choose a section on the left:
   - **Top Announcement Bar** — toggle on/off for seasonal bookings, holiday hours, or urgent notices.
   - **Recent Projects Gallery** — upload photos (automatically converted to fast WebP), write a short SEO description, title, and caption.
   - **Client Reviews** — add or update customer testimonials.
   - **Awards & Banner** — add new award years/wins (totals update automatically).
   - **Community Impact** — update the local initiative highlight box.
   - **Frequently Asked Questions** — add or update Q&As.
   - **Services Lists** — update bullet points in Electrical, General Contracting, and Construction.
3. Click **Save** (top right). The live website automatically updates within about 30–60 seconds.

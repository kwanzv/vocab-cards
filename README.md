# Vocab Cards

Grade **6–7 English** vocabulary cards for Vietnamese learners.

Look up an English word and get:

- A **simple definition** (short, easy English)
- A **Vietnamese translation**
- **Part of speech** + pronunciation tip
- **2–3 gap-fill example sentences** that use the new word in context and blank a *different* word for students to type

Powered by **xAI Grok** via the Vercel AI SDK.

## Stack

- Next.js (App Router) + TypeScript + Tailwind CSS
- `ai` + `@ai-sdk/xai` + Zod structured output

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure API key**

   Copy `.env.example` to `.env.local` and set your key:

   ```bash
   copy .env.example .env.local
   ```

   ```env
   XAI_API_KEY=your_api_key_here
   ```

   Create a key at [console.x.ai](https://console.x.ai). The key stays **server-side** only (`/api/lookup`).

3. **Run the dev server**

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Classroom use

1. Type an English word (e.g. `brave`, `protect`).
2. Read the definition and Vietnamese meaning together.
3. Students complete each gap-fill, then press **Check**.
4. Teachers can **Copy full card** (Markdown) for worksheets or lesson notes.

AI output can be wrong — spot-check Vietnamese and examples before high-stakes use.

## Scripts

| Command         | Description            |
|-----------------|------------------------|
| `npm run dev`   | Development server     |
| `npm run build` | Production build       |
| `npm run start` | Run production server  |
| `npm run lint`  | ESLint                 |

## Deploy to Netlify

This app uses a Next.js server API route (`/api/lookup`). The xAI key is **server-only** and is **not** included in the Git deploy (`.env.local` is gitignored).

1. Push the repo to GitHub (do **not** commit `.env.local` or any real API key).
2. Import the project in [Netlify](https://app.netlify.com).
3. Build settings are already in [`netlify.toml`](netlify.toml) (`npm run build`, Node 22).
4. **Required:** set the secret in Netlify (this is what fixes `XAI_API_KEY is missing` on the live site):
   - Open the site → **Site configuration** → **Environment variables**
   - **Add a variable**
   - Key: `XAI_API_KEY`
   - Value: your key from [console.x.ai](https://console.x.ai)
   - Scopes: at least **Production** (and **Deploy Previews** if you use them)
5. **Trigger a new deploy** after saving the variable (Deploys → **Trigger deploy** → **Deploy site**). Existing deploys do not pick up new env vars until you redeploy.
6. Test lookup on the live URL. If the key is wrong you will get an auth error instead of “missing key”.

If deploy fails with **secrets scanning** on `.next/cache` / Turbopack `.sst` files, that is a known Next/Turbopack build-cache false positive (server env can appear in cache, not as a public browser asset). This repo:

- omits `XAI_API_KEY` and cache paths via `SECRETS_SCAN_OMIT_KEYS` / `SECRETS_SCAN_OMIT_PATHS` in [`netlify.toml`](netlify.toml)
- deletes `.next/cache` after `npm run build`

Do **not** commit real keys; keep using Netlify env vars marked as secret.

### Local Netlify check (optional)

```bash
npx netlify dev
```

Uses your local `.env.local` / Netlify env link. Do not put secrets in `netlify.toml`.

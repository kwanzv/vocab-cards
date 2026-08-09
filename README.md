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

This app uses a Next.js server API route (`/api/lookup`).

1. Push the repo to GitHub (do **not** commit `.env.local`).
2. Import the project in [Netlify](https://app.netlify.com).
3. Build settings are already in [`netlify.toml`](netlify.toml).
4. Set `XAI_API_KEY` under **Site configuration → Environment variables** (Production).
5. Deploy.

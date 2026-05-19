# Concert Cost Tracker

Track concert spending, fun ratings, and value per dollar. Built with Next.js, Tailwind CSS, daisyUI, Supabase, and Recharts.

## Start the app (Windows — easiest)

1. In File Explorer, open this project folder
2. **Double-click `start-app.cmd`**
3. Wait until the black window shows **Ready**
4. Open **http://localhost:3000** in your browser
5. Leave that window open while you use the app

If PowerShell says "running scripts is disabled", use `start-app.cmd` or Command Prompt — do not use plain `npm` in PowerShell unless you fix execution policy.

## Setup

1. Copy `.env.local.example` to `.env.local` (you may already have `.env.local`)
2. In [Supabase](https://supabase.com), open the **Concert Cost** project → **Connect** or **Settings → API Keys**
3. Copy **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
4. Copy the **publishable** key (or legacy **anon public** key) → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Never use the service role or secret key in this app

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). After changing `.env.local`, stop the dev server (Ctrl+C) and run `npm run dev` again.

## Test flow

1. Sign up or log in
2. **Add Concert** — save a show
3. **My Concerts** — see your entries
4. **Dashboard** — stats and charts
5. Log out

## Deploy to Vercel (share a public link)

Vercel hosts your Next.js app on the internet for free. You need **GitHub** (to store your code) and **Vercel** (to host it). Your database stays on **Supabase** — that does not change.

### What you need before you start

- A [GitHub](https://github.com) account
- A [Vercel](https://vercel.com) account (you can sign up with GitHub)
- Your Supabase keys (same ones in `.env.local`):
  - `NEXT_PUBLIC_SUPABASE_URL`
  - `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Step 1 — Put your code on GitHub

If the project is not on GitHub yet:

1. Go to [github.com/new](https://github.com/new) and create a repository named `Concert-Costs` (leave it empty — no README).
2. On your PC, open the project folder: `Documents\GitHub\Concert-Costs`
3. **Easy option:** install [GitHub Desktop](https://desktop.github.com), add this folder as a repository, commit, and **Publish** to GitHub.
4. **Or** if you use Git in a terminal:
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/Concert-Costs.git
   git push -u origin main
   ```

Do **not** commit `.env.local` — it is ignored by git and contains your secrets.

### Step 2 — Import the project in Vercel

1. Log in at [vercel.com](https://vercel.com)
2. Click **Add New…** → **Project**
3. **Import** your `Concert-Costs` GitHub repository
4. Vercel should detect **Next.js** automatically. Leave the default settings:
   - **Build Command:** `npm run build`
   - **Output:** (default)
5. Before you deploy, open **Environment Variables** and add:

   | Name | Value |
   |------|--------|
   | `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase project URL (e.g. `https://urpljfebarjcnvgyawsm.supabase.co`) |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your Supabase **publishable** or **anon** key (not the service role key) |

   Copy these from `.env.local` on your computer or from Supabase → **Project Settings** → **API Keys**.

6. Click **Deploy** and wait a few minutes.

When it finishes, Vercel gives you a URL like **`https://concert-costs-xxxxx.vercel.app`**. That is your live app.

### Step 3 — Tell Supabase about your Vercel URL (required for login)

If you skip this, sign-up / login on the live site may fail.

1. Open [Supabase](https://supabase.com) → your **Concert Cost** project
2. Go to **Authentication** → **URL Configuration**
3. Set **Site URL** to your Vercel URL, for example:
   `https://concert-costs-xxxxx.vercel.app`
4. Under **Redirect URLs**, add these lines (keep localhost if you still develop locally):

   ```
   https://concert-costs-xxxxx.vercel.app/auth/callback
   https://*.vercel.app/auth/callback
   http://localhost:3000/auth/callback
   ```

   Replace `concert-costs-xxxxx` with your real Vercel subdomain. The `*.vercel.app` line helps when Vercel gives you preview URLs.

5. Click **Save**

### Step 4 — Test the live site

1. Open your Vercel URL in a browser (try a private/incognito window)
2. Sign up or log in
3. Add a concert and check the dashboard

### Updating the app later

Whenever you change code and push to GitHub, Vercel **redeploys automatically**. You do not need to run `npm run dev` on your laptop for other people to use the site.

### Common problems

| Problem | Fix |
|--------|-----|
| Build fails on Vercel | Open the failed deployment → **Build Logs** and fix any error shown (often a missing env variable). |
| Login works locally but not on Vercel | Double-check **Step 3** redirect URLs and that both env vars are set on Vercel. |
| “Invalid API key” | You used the wrong Supabase key, or forgot to add env vars before deploying. Redeploy after adding them. |
| Page works once then breaks | Redeploy from the Vercel dashboard (**Deployments** → **⋯** → **Redeploy**). |

### Optional: custom domain

In Vercel → your project → **Settings** → **Domains**, you can connect a name you own (e.g. `concertcosts.com`). Supabase redirect URLs must include that domain too.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

### Database: Supabase

This app uses **Supabase** (PostgreSQL) for the database. Supabase is used for local development and for deployments (e.g. Vercel).

#### What Supabase info you need

| Where to use it | Supabase source | What to provide |
|-----------------|-----------------|-----------------|
| **DATABASE_URL** | **Project Settings → Database** | **Connection string (URI)**. Use the **“Transaction”** (pooler) connection string (port **6543**). Replace `[YOUR-PASSWORD]` with your database password. Example shape: `postgresql://postgres.[PROJECT-REF]:[YOUR-PASSWORD]@aws-0-[REGION].pooler.supabase.com:6543/postgres?sslmode=require` |
| *(not from Supabase)* | — | **NEXTAUTH_URL**: your app URL (e.g. `https://your-app.vercel.app` or `http://localhost:3000`) |
| *(not from Supabase)* | — | **NEXTAUTH_SECRET**: a long random string (e.g. run `openssl rand -base64 32` and paste the result) |

**In Supabase dashboard:**

1. Open your project → **Project Settings** (gear) → **Database**.
2. Under **Connection string**, choose **URI**.
3. Copy the **Transaction** (pooler) URI (port 6543). Replace the placeholder password with your actual database password and use that as `DATABASE_URL`.

#### One-time DB setup (after creating the Supabase project)

With `DATABASE_URL` in `.env` pointing at your Supabase DB:

```bash
npx prisma db push
npm run db:seed   # optional: seed users
```

#### Deploying on Vercel

1. In Vercel: **Project → Settings → Environment Variables**, add:
   - **DATABASE_URL** — the Supabase connection string (Transaction/pooler URI with real password), as above.
   - **NEXTAUTH_URL** — your Vercel app URL (e.g. `https://freelancer-tracker-six.vercel.app`).
   - **NEXTAUTH_SECRET** — a long random string (not from Supabase).
2. Run `npx prisma db push` and `npm run db:seed` once (locally with the same `DATABASE_URL`) if you haven’t already.
3. Redeploy the project on Vercel.

### CI/CD

- **GitHub Actions** (`.github/workflows/ci.yml`) runs on every push and pull request to `main`/`master`: installs dependencies, runs lint, and runs build. This keeps the default branch deployable.
- **Vercel**: Connect this repo in the [Vercel dashboard](https://vercel.com/new). Vercel will deploy on push to the connected branch. Set environment variables in **Project → Settings → Environment Variables** (e.g. `DATABASE_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`).

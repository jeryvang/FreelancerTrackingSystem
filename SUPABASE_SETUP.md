# Supabase tables & super admin – step-by-step

Do these steps **in order**. Do not run the seed until the tables exist.

---

## Step 1: Check your `.env`

1. Open the file **`.env`** in your project root.
2. Confirm you have a line like:
   ```env
   DATABASE_URL="postgresql://postgres.xxxxx:YOUR_PASSWORD@aws-1-us-east-1.pooler.supabase.com:6543/postgres?sslmode=require&pgbouncer=true"
   ```
3. It must be the **pooler** URL (port **6543**), with your real database password (no `[YOUR-PASSWORD]`), and it **must end with** `?sslmode=require&pgbouncer=true` (required for Prisma with Supabase pooler and for Vercel).
4. Save the file if you changed anything.

---

## Step 2: Create the tables in Supabase

1. Open a terminal in the project folder (same folder as `package.json`).
2. Run:
   ```bash
   npx prisma db push
   ```
3. Wait for it to finish. You should see either:
   - **"Your database is now in sync with your schema."** or
   - **"The following migration(s) have been applied: ..."**
4. If you see **"Can't reach database server"** (P1001):
   - Use the pooler URL (port 6543) in `.env`.
   - Ensure your Supabase project is not paused (Dashboard → Restore if needed).
   - Check the database password in Supabase (Project Settings → Database → Reset database password) and update `.env`.

---

## Step 3: Confirm tables in Supabase

1. Go to [Supabase Dashboard](https://supabase.com/dashboard) → your project.
2. In the left sidebar click **Table Editor** (or **Database** → **Tables**).
3. You should see two tables: **User** and **Report**.
4. If you still see "No tables created yet", go back to Step 2 and fix any `prisma db push` errors.

---

## Step 4: Run the seed (create super admin)

1. In the same project folder, run:
   ```bash
   npm run db:seed
   ```
2. You should see: **"Super admin created: username = administrator"**.
3. If you see **"Super admin already exists, skip seed."**, the admin user is already there.

---

## Step 5: Log in as super admin

1. Open your app (e.g. `http://localhost:3000` or your Vercel URL).
2. Go to the **Login** page.
3. Use:
   - **Username:** `administrator`
   - **Password:** `12345678`
4. You should be signed in as admin.

---

## Storage bucket for report screenshots (Vercel)

On Vercel, report screenshots are uploaded to **Supabase Storage**. You need a bucket and **RLS policies** so uploads are allowed.

### 1. Create the bucket (if you haven’t)

1. Supabase Dashboard → **Storage** → **New bucket**.
2. Name: **`report-screenshots`** (exactly).
3. Turn **Public bucket** on (so image links work).
4. Save.

### 2. Add policies (fixes “new row violates row-level security policy”)

The bucket uses Row Level Security. Add two policies so the app can upload and users can view images.

**Option A – SQL Editor (recommended)**  
Supabase → **SQL Editor** → New query → paste and run:

```sql
-- Allow anyone to upload into report-screenshots (anon key used by the app)
CREATE POLICY "Allow uploads to report-screenshots"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'report-screenshots');

-- Allow public read so image links work
CREATE POLICY "Allow public read report-screenshots"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'report-screenshots');
```

**Option B – Dashboard**  
1. Storage → open bucket **report-screenshots** → **Policies** tab.  
2. **New policy** → “For full customization”.  
3. **Policy name:** e.g. `Allow uploads`. **Allowed operation:** INSERT. **Target roles:** public. **WITH CHECK expression:** `bucket_id = 'report-screenshots'` → Save.  
4. Add a second policy: **Policy name:** e.g. `Allow public read`. **Allowed operation:** SELECT. **Target roles:** public. **USING expression:** `bucket_id = 'report-screenshots'` → Save.

After this, “Save report” with a screenshot should work.

---

## Vercel: "prepared statement already exists" / "prepared statement does not exist"

If you see these errors on Vercel, **DATABASE_URL** in Vercel must use the **pooler** URL and end with **`&pgbouncer=true`**:

1. Vercel → your project → **Settings** → **Environment Variables**.
2. Edit **DATABASE_URL** (or add it) so the value is exactly like your local one: pooler host, port 6543, your DB password, and **`?sslmode=require&pgbouncer=true`** at the end.
3. Save, then **Redeploy** (Deployments → … → Redeploy). New env vars apply only on the next build.

---

## Summary

| Step | Command / action |
|------|-------------------|
| 1 | Check `.env` has correct `DATABASE_URL` (pooler, port 6543, real password). |
| 2 | Run `npx prisma db push` to create tables. |
| 3 | In Supabase, confirm **User** and **Report** tables exist. |
| 4 | Run `npm run db:seed` to create the super admin. |
| 5 | Log in with `administrator` / `12345678`. |

You must complete **Step 2** successfully before running **Step 4**. The seed error you saw happens when Step 2 was skipped or failed.

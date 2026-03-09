-- Run this in Supabase Dashboard → SQL Editor (New query).
-- Fixes "new row violates row-level security policy" when saving a report with a screenshot.
-- Requires bucket "report-screenshots" to exist (create it in Storage first if needed).

-- Allow uploads to the report-screenshots bucket (app uses anon key)
CREATE POLICY "Allow uploads to report-screenshots"
ON storage.objects FOR INSERT
TO public
WITH CHECK (bucket_id = 'report-screenshots');

-- Allow public read so image links work
CREATE POLICY "Allow public read report-screenshots"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'report-screenshots');

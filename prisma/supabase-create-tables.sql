-- Run this in Supabase Dashboard → SQL Editor (New query) when prisma db push fails with the pooler.
-- Creates User and Report tables to match prisma/schema.prisma.

CREATE TABLE IF NOT EXISTS "User" (
  "id" TEXT NOT NULL,
  "username" TEXT NOT NULL,
  "passwordHash" TEXT NOT NULL,
  "role" TEXT NOT NULL,
  "name" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX IF NOT EXISTS "User_username_key" ON "User"("username");

CREATE TABLE IF NOT EXISTS "Report" (
  "id" TEXT NOT NULL,
  "userId" TEXT NOT NULL,
  "date" TIMESTAMP(3) NOT NULL,
  "messageCount" INTEGER NOT NULL,
  "imagePath" TEXT,
  "notes" TEXT,
  "jobUrl" TEXT,
  "jobBudget" TEXT,
  "jobDescription" TEXT,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "Report_pkey" PRIMARY KEY ("id")
);

ALTER TABLE "Report" DROP CONSTRAINT IF EXISTS "Report_userId_fkey";
ALTER TABLE "Report" ADD CONSTRAINT "Report_userId_fkey"
  FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- If Report table already existed without job columns, run this once in SQL Editor:
-- ALTER TABLE "Report" ADD COLUMN IF NOT EXISTS "jobUrl" TEXT;
-- ALTER TABLE "Report" ADD COLUMN IF NOT EXISTS "jobBudget" TEXT;
-- ALTER TABLE "Report" ADD COLUMN IF NOT EXISTS "jobDescription" TEXT;
-- (PostgreSQL 9.5+ supports ADD COLUMN IF NOT EXISTS.)

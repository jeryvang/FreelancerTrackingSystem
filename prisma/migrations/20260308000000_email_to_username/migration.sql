-- SQLite 3.35+ supports RENAME COLUMN; preserves existing data
ALTER TABLE "User" RENAME COLUMN "email" TO "username";

-- Update unique index name to match new column (Prisma expects User_username_key)
DROP INDEX IF EXISTS "User_email_key";
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

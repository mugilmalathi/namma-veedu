ALTER TABLE "dishes" ADD COLUMN "slot" "MealSlot";

CREATE TABLE "tracker_entries" (
    "id" UUID NOT NULL,
    "userId" UUID NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'GYM',
    "date" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "tracker_entries_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "tracker_entries_userId_type_date_key" ON "tracker_entries"("userId", "type", "date");
CREATE INDEX "tracker_entries_userId_type_date_idx" ON "tracker_entries"("userId", "type", "date");
ALTER TABLE "tracker_entries" ADD CONSTRAINT "tracker_entries_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Fix empty-string contact values that collide with the unique indexes
-- (Supabase JWTs carry phone="" for email users; the second such user
-- previously failed profile creation with a unique-constraint 500).
UPDATE "users" SET "phone" = NULL WHERE "phone" = '';
UPDATE "users" SET "email" = NULL WHERE "email" = '';

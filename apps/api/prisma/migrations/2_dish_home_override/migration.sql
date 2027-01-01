-- Home override copies of system dishes: when an Admin edits a system dish,
-- the edit lands on a home-owned copy whose baseSlug points at the system
-- dish's slug, so other homes keep seeing the original.
ALTER TABLE "dishes" ADD COLUMN "baseSlug" TEXT;

CREATE INDEX "dishes_homeId_baseSlug_idx" ON "dishes"("homeId", "baseSlug");

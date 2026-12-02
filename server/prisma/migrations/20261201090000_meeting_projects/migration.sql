ALTER TABLE "Meeting" ADD COLUMN "projectIds" TEXT[] NOT NULL DEFAULT ARRAY[]::TEXT[];
UPDATE "Meeting" SET "projectIds" = ARRAY["projectId"];

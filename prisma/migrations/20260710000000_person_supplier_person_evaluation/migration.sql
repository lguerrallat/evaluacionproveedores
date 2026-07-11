-- Wipe evaluation data — we re-seed everything fresh
DELETE FROM "EvaluationResponse";
DELETE FROM "Evaluation";

-- Drop the old Evaluation table (supplierId → personId, new unique constraint)
DROP TABLE IF EXISTS "Evaluation";

-- Drop old unique index if it survived
DROP INDEX IF EXISTS "Evaluation_projectId_supplierId_periodId_evaluatorId_key";

-- Add supplierId to Person (null = internal evaluator, set = consultant from that supplier)
ALTER TABLE "Person" ADD COLUMN "supplierId" TEXT;

-- Create Evaluation with personId instead of supplierId
CREATE TABLE "Evaluation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "projectId" TEXT NOT NULL,
    "personId" TEXT NOT NULL,
    "periodId" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "evaluatorId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "score" REAL,
    "comments" TEXT,
    "submittedAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Evaluation_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evaluation_personId_fkey" FOREIGN KEY ("personId") REFERENCES "Person" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evaluation_periodId_fkey" FOREIGN KEY ("periodId") REFERENCES "EvaluationPeriod" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evaluation_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "EvaluationTemplate" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Evaluation_evaluatorId_fkey" FOREIGN KEY ("evaluatorId") REFERENCES "Person" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

CREATE UNIQUE INDEX "Evaluation_projectId_personId_periodId_evaluatorId_key"
    ON "Evaluation"("projectId", "personId", "periodId", "evaluatorId");

-- CreateTable
CREATE TABLE "pr_reviewer_schedules" (
    "id" TEXT NOT NULL,
    "weekStart" DATE NOT NULL,
    "weekday" INTEGER NOT NULL,
    "developerId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pr_reviewer_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "pr_reviewer_schedules_weekStart_idx" ON "pr_reviewer_schedules"("weekStart");

-- CreateIndex
CREATE UNIQUE INDEX "pr_reviewer_schedules_weekStart_weekday_key" ON "pr_reviewer_schedules"("weekStart", "weekday");

-- AddForeignKey
ALTER TABLE "pr_reviewer_schedules" ADD CONSTRAINT "pr_reviewer_schedules_developerId_fkey" FOREIGN KEY ("developerId") REFERENCES "developers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

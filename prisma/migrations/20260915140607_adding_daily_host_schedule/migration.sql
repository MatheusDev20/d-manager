-- CreateTable
CREATE TABLE "daily_host_schedules" (
    "id" TEXT NOT NULL,
    "month" DATE NOT NULL,
    "developerId" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "daily_host_schedules_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "daily_host_schedules_month_key" ON "daily_host_schedules"("month");

-- AddForeignKey
ALTER TABLE "daily_host_schedules" ADD CONSTRAINT "daily_host_schedules_developerId_fkey" FOREIGN KEY ("developerId") REFERENCES "developers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

CREATE TABLE "ExternalPerson" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "area" TEXT NOT NULL DEFAULT '',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ExternalPerson_pkey" PRIMARY KEY ("id")
);
CREATE TABLE "TaskExternalAssignee" (
    "taskId" TEXT NOT NULL,
    "externalPersonId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "TaskExternalAssignee_pkey" PRIMARY KEY ("taskId","externalPersonId")
);
CREATE INDEX "ExternalPerson_projectId_idx" ON "ExternalPerson"("projectId");
CREATE INDEX "TaskExternalAssignee_externalPersonId_idx" ON "TaskExternalAssignee"("externalPersonId");
ALTER TABLE "ExternalPerson" ADD CONSTRAINT "ExternalPerson_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "Project"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TaskExternalAssignee" ADD CONSTRAINT "TaskExternalAssignee_taskId_fkey" FOREIGN KEY ("taskId") REFERENCES "Task"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "TaskExternalAssignee" ADD CONSTRAINT "TaskExternalAssignee_externalPersonId_fkey" FOREIGN KEY ("externalPersonId") REFERENCES "ExternalPerson"("id") ON DELETE CASCADE ON UPDATE CASCADE;

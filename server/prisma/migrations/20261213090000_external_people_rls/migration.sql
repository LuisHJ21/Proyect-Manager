-- Las tablas de personas externas se crearon sin RLS; toda tabla pública debe tenerlo.
ALTER TABLE "ExternalPerson" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "TaskExternalAssignee" ENABLE ROW LEVEL SECURITY;

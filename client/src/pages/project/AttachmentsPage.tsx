import { useAuth } from '../../auth/AuthProvider';
import { AttachmentList } from '../../components/attachments/AttachmentList';
import { Card } from '../../components/ui';
import { useProject } from './ProjectLayout';

export function AttachmentsPage() {
  const { project, isPm, readOnly } = useProject();
  const { user } = useAuth();
  return (
    <Card title="Anexos del proyecto">
      <p className="mb-3 text-sm text-ink-nav">Todos los miembros del proyecto pueden ver y descargar estos archivos.</p>
      <AttachmentList scope={{ projectId: project.id }} canUpload={isPm && !readOnly} isPm={isPm} currentUserId={user?.id} readOnly={readOnly} />
    </Card>
  );
}

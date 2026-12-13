import { COMMUNICATION_FREQUENCY, ENGAGEMENT_LEVEL, LABELS, LEVEL } from '@pm/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { api } from '../../api/client';
import type { CommunicationItem, Member, Stakeholder } from '../../api/types';
import { membersKey } from '../../components/project/MembersPanel';
import { RaciMatrix, raciKey } from '../../components/raci/RaciMatrix';
import { RegisterTable, registerKey, type Option } from '../../components/RegisterTable';
import { Badge } from '../../components/ui';
import { EngagementMatrix } from '../../components/stakeholders/EngagementMatrix';
import { PowerInterestGrid } from '../../components/stakeholders/PowerInterestGrid';
import { useProject } from './ProjectLayout';

const options = <T extends string>(values: readonly T[], labels: Record<T, string>): Option[] =>
  values.map((value) => ({ value, label: labels[value] }));

export function StakeholdersPage() {
  const { project, readOnly } = useProject();
  const queryClient = useQueryClient();
  // La misma consulta que usa la tabla: las vistas se refrescan con ella.
  const stakeholders = useQuery({
    queryKey: registerKey(project.id, 'stakeholders'),
    queryFn: () => api<Stakeholder[]>(`/api/projects/${project.id}/stakeholders`),
  });
  return (
    <div className="space-y-6">
      <RegisterTable<Stakeholder>
        projectId={project.id}
        path="stakeholders"
        title="Registro de interesados"
        singular="interesado"
        canEdit={!readOnly}
        emptyText="Aún no hay interesados registrados."
        itemLabel={(item) => item.name}
        defaults={{ name: '', organization: '', position: '', contact: '', influence: 'MEDIUM', interest: 'MEDIUM', strategy: '', currentEngagement: null, desiredEngagement: null, expectations: '' }}
        columns={[
          { header: 'Nombre', cell: (item) => <span className="font-medium text-ink">{item.name}</span> },
          { header: 'Organización y cargo', cell: (item) => [item.organization, item.position].filter(Boolean).join(' · ') },
          { header: 'Contacto', cell: (item) => item.contact },
          { header: 'Influencia', cell: (item) => <Badge>{LABELS.level[item.influence]}</Badge> },
          { header: 'Interés', cell: (item) => <Badge>{LABELS.level[item.interest]}</Badge> },
          { header: 'Estrategia', cell: (item) => item.strategy },
        ]}
        fields={[
          { name: 'name', label: 'Nombre', type: 'text' },
          { name: 'organization', label: 'Organización', type: 'text' },
          { name: 'position', label: 'Cargo', type: 'text' },
          { name: 'contact', label: 'Contacto', type: 'text' },
          { name: 'influence', label: 'Influencia', type: 'select', options: options(LEVEL, LABELS.level) },
          { name: 'interest', label: 'Interés', type: 'select', options: options(LEVEL, LABELS.level) },
          { name: 'strategy', label: 'Estrategia de gestión', type: 'textarea' },
          { name: 'currentEngagement', label: 'Involucramiento actual', type: 'select', options: options(ENGAGEMENT_LEVEL, LABELS.engagement), nullable: true, emptyLabel: 'Sin evaluar' },
          { name: 'desiredEngagement', label: 'Involucramiento deseado', type: 'select', options: options(ENGAGEMENT_LEVEL, LABELS.engagement), nullable: true, emptyLabel: 'Sin evaluar' },
          { name: 'expectations', label: 'Expectativas', type: 'textarea' },
        ]}
        onChanged={() => void queryClient.invalidateQueries({ queryKey: raciKey(project.id) })}
      />
      {stakeholders.data && stakeholders.data.length > 0 && (
        <div className="grid gap-6 xl:grid-cols-2">
          <PowerInterestGrid stakeholders={stakeholders.data} />
          <EngagementMatrix stakeholders={stakeholders.data} />
        </div>
      )}
      <CommunicationPlan projectId={project.id} readOnly={readOnly} />
      <RaciMatrix projectId={project.id} readOnly={readOnly} />
    </div>
  );
}

/** Plan de comunicaciones: qué se comunica, a quién, cada cuánto, por qué canal y quién lo hace. */
function CommunicationPlan({ projectId, readOnly }: { projectId: string; readOnly: boolean }) {
  const members = useQuery({ queryKey: membersKey(projectId), queryFn: () => api<Member[]>(`/api/projects/${projectId}/members`) });
  return (
    <RegisterTable<CommunicationItem>
      projectId={projectId}
      path="communications"
      title="Plan de comunicaciones"
      singular="comunicación"
      canEdit={!readOnly}
      emptyText="Aún no hay comunicaciones planificadas."
      itemLabel={(item) => item.topic}
      defaults={{ topic: '', audience: '', frequency: 'AS_NEEDED', channel: '', ownerId: null, notes: '' }}
      columns={[
        { header: 'Qué', cell: (item) => <span className="font-medium text-ink">{item.topic}</span> },
        { header: 'A quién', cell: (item) => item.audience },
        { header: 'Frecuencia', cell: (item) => LABELS.communicationFrequency[item.frequency] },
        { header: 'Canal', cell: (item) => item.channel },
        { header: 'Responsable', cell: (item) => item.owner?.name ?? '—' },
      ]}
      fields={[
        { name: 'topic', label: 'Qué se comunica', type: 'text' },
        { name: 'audience', label: 'A quién', type: 'text' },
        { name: 'frequency', label: 'Frecuencia', type: 'select', options: options(COMMUNICATION_FREQUENCY, LABELS.communicationFrequency) },
        { name: 'channel', label: 'Canal', type: 'text' },
        {
          name: 'ownerId',
          label: 'Responsable',
          type: 'select',
          nullable: true,
          // Un observador no puede ser responsable.
          options: (values) =>
            members.data?.filter((m) => m.role !== 'OBSERVER' || m.userId === values.ownerId).map((m) => ({ value: m.userId, label: m.name })) ?? [],
        },
        { name: 'notes', label: 'Notas', type: 'textarea' },
      ]}
    />
  );
}

/** Incidentes de un riesgo y el botón para pasarlo a incidente. */

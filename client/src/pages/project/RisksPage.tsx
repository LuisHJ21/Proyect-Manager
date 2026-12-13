import { formatMoney, LABELS, RISK_RESPONSE, RISK_STATUS, RISK_TYPE, toPlainText, type RiskType } from '@pm/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api, EDIT_CONFLICT_NOTICE, errorMessage, isEditConflict } from '../../api/client';
import type { Member, Risk } from '../../api/types';
import { incidentsKey } from '../../components/incidents/IncidentForm';
import { membersKey } from '../../components/project/MembersPanel';
import { DetailList, RegisterTable, registerKey, type Option, type Values } from '../../components/RegisterTable';
import { RichTextClamp, RichTextView } from '../../components/richText/RichTextView';
import { useToast } from '../../components/Toast';
import { Badge, Button } from '../../components/ui';
import { useAccess } from '../../auth/useAccess';
import { RiskMatrix } from '../../components/risks/RiskMatrix';
import { shortDate } from '../../lib/display';
import { csvFilename, csvMoney, csvText } from '../../lib/csv';
import { useProject } from './ProjectLayout';

const options = <T extends string>(values: readonly T[], labels: Record<T, string>): Option[] =>
  values.map((value) => ({ value, label: labels[value] }));

const HIGH_RISK_SCORE = 15;
const SCALE: Option[] = [1, 2, 3, 4, 5].map((value) => ({ value, label: String(value) }));
const responseOptions = (type: RiskType): Option[] =>
  RISK_RESPONSE[type].map((value) => ({ value, label: LABELS.riskResponse[value] }));

function RiskIncidents({ projectId, risk, readOnly }: { projectId: string; risk: Risk; readOnly: boolean }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const create = useMutation({
    mutationFn: () => api<{ number: number }>(`/api/projects/${projectId}/risks/${risk.id}/incident`, { method: 'POST' }),
    onSuccess: (incident) => {
      toast.success(`Se creó INC-${incident.number}`);
      void queryClient.invalidateQueries({ queryKey: registerKey(projectId, 'risks') });
      void queryClient.invalidateQueries({ queryKey: incidentsKey(projectId) });
    },
    onError: (error) => toast.error(errorMessage(error)),
  });
  return (
    <div className="space-y-2">
      {risk.incidents && risk.incidents.length > 0 ? (
        <ul className="space-y-1">
          {risk.incidents.map((i) => (
            <li key={i.id}>
              <Link className="text-link hover:underline" to={`/proyectos/${projectId}/incidentes`}>
                {`INC-${i.number} · ${i.title} · ${LABELS.incidentStatus[i.status]}`}
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-ink-soft">Sin incidentes.</p>
      )}
      {!readOnly && (
        <Button variant="secondary" disabled={create.isPending} onClick={() => create.mutate()}>
          Pasar a incidente
        </Button>
      )}
    </div>
  );
}

/** El responsable de un riesgo (nivel `own`) solo cambia su estado. */
function RiskStatusSelect({ projectId, risk }: { projectId: string; risk: Risk }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const change = useMutation({
    mutationFn: (status: string) => api(`/api/projects/${projectId}/risks/${risk.id}`, { method: 'PATCH', body: { status, version: risk.version } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: registerKey(projectId, 'risks') }),
    onError: (error) => {
      toast.error(isEditConflict(error) ? EDIT_CONFLICT_NOTICE : errorMessage(error));
      if (isEditConflict(error)) void queryClient.invalidateQueries({ queryKey: registerKey(projectId, 'risks') });
    },
  });
  return (
    <select
      aria-label="Estado del riesgo"
      className="min-h-10 rounded-lg border border-line bg-surface px-3 text-sm text-ink"
      value={risk.status}
      disabled={change.isPending}
      onChange={(e) => change.mutate(e.target.value)}
    >
      {RISK_STATUS.map((status) => (
        <option key={status} value={status}>
          {LABELS.riskStatus[status]}
        </option>
      ))}
    </select>
  );
}

export function RisksPage() {
  const { project, readOnly } = useProject();
  const { canWrite, level } = useAccess();
  const canChangeOwnStatus = !readOnly && level('risks') === 'own';
  const members = useQuery({ queryKey: membersKey(project.id), queryFn: () => api<Member[]>(`/api/projects/${project.id}/members`) });
  const memberName = (id: string | null) => members.data?.find((m) => m.userId === id)?.name ?? '—';

  const normalize = (values: Values): Values => {
    const valid = responseOptions(values.type).map((o) => o.value);
    return valid.includes(values.response) ? values : { ...values, response: valid[0] };
  };
  // La misma consulta que la tabla: la matriz se refresca con ella.
  const risks = useQuery({ queryKey: registerKey(project.id, 'risks'), queryFn: () => api<Risk[]>(`/api/projects/${project.id}/risks`) });
  const isPm = canWrite('risks');
  const residualText = (p: number | null | undefined, i: number | null | undefined) => (p && i ? `${p} × ${i} (${p * i})` : 'Sin evaluar');

  return (
    <div className="space-y-6">
    <RegisterTable<Risk>
      csv={{
        filename: () => csvFilename(project.name, 'riesgos'),
        columns: [
          { header: 'Riesgo', value: (r) => csvText(r.description) },
          { header: 'Tipo', value: (r) => LABELS.riskType[r.type] },
          { header: 'Probabilidad', value: (r) => r.probability },
          { header: 'Impacto', value: (r) => r.impact },
          { header: 'Puntaje', value: (r) => r.score },
          { header: 'Puntaje residual', value: (r) => r.residualScore ?? '' },
          { header: 'Respuesta', value: (r) => LABELS.riskResponse[r.response as keyof typeof LABELS.riskResponse] },
          { header: 'Responsable', value: (r) => memberName(r.ownerId) },
          { header: 'Estado', value: (r) => LABELS.riskStatus[r.status] },
          { header: 'Disparador', value: (r) => r.trigger ?? '' },
          { header: 'Próxima revisión', value: (r) => r.nextReviewDate ?? '' },
          { header: 'Costo de contingencia', value: (r) => csvMoney(r.contingencyCostCents), onlyIfPresent: 'contingencyCostCents' },
        ],
      }}
      projectId={project.id}
      path="risks"
      title="Registro de riesgos"
      singular="riesgo"
      canEdit={!readOnly && canWrite('risks')}
      emptyText="Aún no hay riesgos registrados."
      itemLabel={(item) => toPlainText(item.description)}
      normalize={normalize}
      detail={{
        title: () => 'Detalle del riesgo',
        render: (item) => (
          <DetailList
            rows={[
              { label: 'Descripción', value: <RichTextView html={item.description} /> },
              { label: 'Plan de respuesta', value: <RichTextView html={item.responsePlan} empty="Sin plan de respuesta." /> },
              { label: 'Tipo', value: LABELS.riskType[item.type] },
              { label: 'Puntaje', value: `${item.score} (${item.probability} × ${item.impact})` },
              { label: 'Respuesta', value: LABELS.riskResponse[item.response as keyof typeof LABELS.riskResponse] },
              { label: 'Responsable', value: memberName(item.ownerId) },
              { label: 'Disparador', value: item.trigger || '—' },
              {
                label: 'Próxima revisión',
                value: item.nextReviewDate ? (
                  <span className="flex items-center gap-2">
                    {shortDate(item.nextReviewDate)}
                    {item.reviewOverdue && <Badge tone="danger">Revisión vencida</Badge>}
                  </span>
                ) : (
                  '—'
                ),
              },
              { label: 'Residual', value: residualText(item.residualProbability, item.residualImpact) },
              ...(isPm ? [{ label: 'Costo de contingencia', value: item.contingencyCostCents == null ? '—' : formatMoney(item.contingencyCostCents, project.currency ?? 'USD') }] : []),
              {
                label: 'Historial de evaluaciones',
                value: item.assessments?.length ? (
                  <ul className="space-y-0.5">
                    {item.assessments.map((a) => (
                      <li key={a.assessedAt}>
                        {`${shortDate(a.assessedAt.slice(0, 10))} · ${a.assessedBy.name} · ${a.probability} × ${a.impact}${a.residualProbability && a.residualImpact ? ` · residual ${a.residualProbability} × ${a.residualImpact}` : ''}`}
                      </li>
                    ))}
                  </ul>
                ) : (
                  '—'
                ),
              },
              { label: 'Estado', value: canChangeOwnStatus ? <RiskStatusSelect projectId={project.id} risk={item} /> : LABELS.riskStatus[item.status] },
              // El vínculo con incidentes es del PM.
              ...(canWrite('risks') ? [{ label: 'Incidentes', value: <RiskIncidents projectId={project.id} risk={item} readOnly={readOnly} /> }] : []),
            ]}
          />
        ),
      }}
      defaults={{ description: '', type: 'THREAT', probability: 3, impact: 3, response: 'MITIGATE', responsePlan: '', ownerId: null, status: 'OPEN', trigger: '', nextReviewDate: null, residualProbability: null, residualImpact: null, contingencyCostCents: null }}
      columns={[
        { header: 'Riesgo', cell: (item) => <span className="font-medium text-ink"><RichTextClamp html={item.description} /></span> },
        { header: 'Tipo', cell: (item) => LABELS.riskType[item.type] },
        { header: 'Prob. × Impacto', cell: (item) => `${item.probability} × ${item.impact}` },
        {
          header: 'Puntaje',
          cell: (item) =>
            item.score >= (project.highRiskScore ?? HIGH_RISK_SCORE) && item.status !== 'CLOSED' ? <Badge tone="danger">{item.score} · Alto</Badge> : <span>{item.score}</span>,
        },
        { header: 'Respuesta', cell: (item) => LABELS.riskResponse[item.response as keyof typeof LABELS.riskResponse] },
        { header: 'Responsable', cell: (item) => memberName(item.ownerId) },
        { header: 'Estado', cell: (item) => LABELS.riskStatus[item.status] },
      ]}
      fields={[
        { name: 'description', label: 'Descripción', type: 'richtext' },
        { name: 'type', label: 'Tipo', type: 'select', options: options(RISK_TYPE, LABELS.riskType) },
        { name: 'probability', label: 'Probabilidad (1 a 5)', type: 'select', numeric: true, options: SCALE },
        { name: 'impact', label: 'Impacto (1 a 5)', type: 'select', numeric: true, options: SCALE },
        { name: 'response', label: 'Respuesta', type: 'select', options: (values) => responseOptions(values.type) },
        { name: 'responsePlan', label: 'Plan de respuesta', type: 'richtext' },
        { name: 'trigger', label: 'Disparador', type: 'textarea' },
        { name: 'nextReviewDate', label: 'Próxima revisión', type: 'date' },
        { name: 'residualProbability', label: 'Probabilidad residual', type: 'select', numeric: true, nullable: true, emptyLabel: 'Sin evaluar', options: SCALE },
        { name: 'residualImpact', label: 'Impacto residual', type: 'select', numeric: true, nullable: true, emptyLabel: 'Sin evaluar', options: SCALE },
        ...(isPm ? [{ name: 'contingencyCostCents', label: 'Costo de contingencia', type: 'money' as const, nullable: true }] : []),
        {
          name: 'ownerId',
          label: 'Responsable',
          type: 'select',
          nullable: true,
          // Un observador no puede ser responsable.
          options: (values) =>
            members.data?.filter((m) => m.role !== 'OBSERVER' || m.userId === values.ownerId).map((m) => ({ value: m.userId, label: m.name })) ?? [],
        },
        { name: 'status', label: 'Estado', type: 'select', options: options(RISK_STATUS, LABELS.riskStatus) },
      ]}
    />
    {risks.data && risks.data.length > 0 && <RiskMatrix risks={risks.data} highRiskScore={project.highRiskScore} />}
    </div>
  );
}

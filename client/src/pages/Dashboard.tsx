import { diffDays, localToday } from '@pm/shared';
import { useQuery } from '@tanstack/react-query';
import { CircleAlert, Clock, FileText, Flag, GitPullRequestArrow, PackageCheck, RefreshCw, Siren } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, errorMessage, isBlockingError } from '../api/client';
import type { Dashboard } from '../api/types';
import { ErrorState } from '../components/ErrorState';
import { Avatar, AvatarStack, Badge, Button, EmptyState, HealthBadge, PageHeader, ProgressBar, Skeleton } from '../components/ui';
import { projectColor, shortDate } from '../lib/display';
import { formatIndex } from '../lib/evmDisplay';
import { longDate } from '../lib/greeting';
import { formatHours } from '../components/tasks/TimeEntries';

type NoteTone = 'soft' | 'risk' | 'warn' | 'ok';
const NOTE_CLASS: Record<NoteTone, string> = { soft: 'text-ink-soft', risk: 'text-risk-fg', warn: 'text-warn-fg', ok: 'text-ok-fg' };

const plural = (count: number, one: string, many: string) => `${count} ${count === 1 ? one : many}`;

const MORE_LABEL: Record<Dashboard['attention'][number]['kind'], [string, string]> = {
  task: ['tarea vencida', 'tareas vencidas'],
  incident: ['incidente urgente', 'incidentes urgentes'],
  deliverable: ['entregable vencido', 'entregables vencidos'],
  change: ['cambio sin aplicar', 'cambios sin aplicar'],
  report: ['informe pendiente', 'informes pendientes'],
  risk: ['riesgo alto', 'riesgos altos'],
};

/** «Además: 5 tareas vencidas y 1 riesgo alto.» */
function moreText(more: NonNullable<Dashboard['attentionMore']>): string {
  const parts = more.map(({ kind, count }) => plural(count, ...MORE_LABEL[kind]));
  const list = parts.length > 1 ? `${parts.slice(0, -1).join(', ')} y ${parts.at(-1)}` : parts[0];
  return `Además: ${list}.`;
}

/** Tipo de alerta en texto para lectores de pantalla: el icono y el color no bastan. */
const KIND_LABEL: Record<Dashboard['attention'][number]['kind'], string> = {
  task: 'Tarea vencida',
  incident: 'Incidente',
  deliverable: 'Entregable',
  change: 'Cambio',
  report: 'Informe',
  risk: 'Riesgo',
};

const SECTION_LINK = 'text-sm font-semibold text-link hover:underline';

function Kpi({ id, label, value, note, tone, to }: { id: string; label: string; value: number; note: string; tone: NoteTone; to?: string }) {
  const className = 'flex min-w-0 flex-col gap-1.5 rounded-xl border border-line bg-surface p-4 shadow-sm sm:gap-2 sm:p-5';
  const body = (
    <>
      <span className="text-ink-soft">{label}</span>
      <span className="font-display text-2xl font-semibold text-ink sm:text-3xl">{value}</span>
      <span className={`text-sm ${NOTE_CLASS[tone]}`}>{note}</span>
    </>
  );
  return to ? (
    <Link to={to} data-testid={`kpi-${id}`} className={`${className} transition-colors duration-150 hover:bg-raised`}>
      {body}
    </Link>
  ) : (
    <div data-testid={`kpi-${id}`} className={className}>
      {body}
    </div>
  );
}

function Section({ title, action, children }: { title: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="min-w-0 rounded-xl border border-line bg-surface shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
        <h2 className="text-lg font-semibold text-ink">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

/** «CPI 0,85»: en rojo si queda bajo el umbral del proyecto, la misma regla que lo pone en atención. */
function IndexValue({ label, value = null, min = 0.9 }: { label: string; value?: number | null; min?: number }) {
  const low = value !== null && value < min;
  return <span className={low ? 'font-semibold text-risk-fg' : undefined}>{`${label} ${formatIndex(value)}`}</span>;
}

const SCOPES = [
  { id: 'all', label: 'Todos' },
  { id: 'mine', label: 'Mis proyectos' },
] as const;

function AttentionList({ items, more = [], today }: { items: Dashboard['attention']; more?: Dashboard['attentionMore']; today: string }) {
  if (items.length === 0) return <p className="px-5 py-4 text-sm text-ink-soft">Nada requiere atención</p>;
  return (
    <>
      <ul className="divide-y divide-line">
        {items.map((item) => {
          const isTask = item.kind === 'task';
          const days = isTask ? diffDays(item.dueDate!, today) : 0;
          if (item.kind === 'deliverable') {
            return (
              <li key={`deliverable-${item.id}`}>
                <Link to={`/proyectos/${item.projectId}/entregables`} className="flex gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-raised">
                  <PackageCheck size={16} className="mt-0.5 shrink-0 text-risk-fg" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="sr-only">{KIND_LABEL[item.kind]}: </span>
                    <span className="line-clamp-2 font-medium text-ink [overflow-wrap:anywhere]">
                      ENT-{item.number} · {item.title} está vencido
                    </span>
                    <span className="block text-xs text-ink-soft">
                      Comprometido para el {shortDate(item.dueDate)} · {item.projectName}
                    </span>
                  </span>
                </Link>
              </li>
            );
          }
          if (item.kind === 'report') {
            return (
              <li key={`report-${item.id}`}>
                <Link to={`/proyectos/${item.projectId}/informes`} className="flex gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-raised">
                  <FileText size={16} className="mt-0.5 shrink-0 text-warn-fg" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="sr-only">{KIND_LABEL[item.kind]}: </span>
                    <span className="line-clamp-2 font-medium text-ink [overflow-wrap:anywhere]">{item.title}</span>
                    <span className="block text-xs text-ink-soft">{item.projectName}</span>
                  </span>
                </Link>
              </li>
            );
          }
          if (item.kind === 'change') {
            return (
              <li key={`change-${item.id}`}>
                <Link to={`/proyectos/${item.projectId}/cambios`} className="flex gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-raised">
                  <GitPullRequestArrow size={16} className="mt-0.5 shrink-0 text-warn-fg" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="sr-only">{KIND_LABEL[item.kind]}: </span>
                    <span className="line-clamp-2 font-medium text-ink [overflow-wrap:anywhere]">
                      CR-{item.number} · {item.title}
                    </span>
                    <span className="block text-xs text-ink-soft">Aprobado sin aplicar · {item.projectName}</span>
                  </span>
                </Link>
              </li>
            );
          }
          if (item.kind === 'incident') {
            return (
              <li key={`incident-${item.id}`}>
                <Link to={`/proyectos/${item.projectId}/incidentes`} className="flex gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-raised">
                  <Siren size={16} className="mt-0.5 shrink-0 text-risk-fg" aria-hidden="true" />
                  <span className="min-w-0">
                    <span className="sr-only">{KIND_LABEL[item.kind]}: </span>
                    <span className="line-clamp-2 font-medium text-ink [overflow-wrap:anywhere]">
                      INC-{item.number} · {item.title}
                    </span>
                    <span className="block text-xs text-ink-soft">
                      {item.overdue ? 'Vencido' : 'Prioridad alta'} · {item.projectName}
                    </span>
                  </span>
                </Link>
              </li>
            );
          }
          return (
            <li key={`${item.kind}-${item.id}`}>
              <Link
                to={isTask ? `/proyectos/${item.projectId}/tareas/${item.id}` : `/proyectos/${item.projectId}/riesgos`}
                className="flex gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-raised"
              >
                {isTask ? (
                  <Clock size={16} className="mt-0.5 shrink-0 text-risk-fg" aria-hidden="true" />
                ) : (
                  <CircleAlert size={16} className="mt-0.5 shrink-0 text-warn-fg" aria-hidden="true" />
                )}
                <span className="min-w-0">
                    <span className="sr-only">{KIND_LABEL[item.kind]}: </span>
                  <span className="line-clamp-2 font-medium text-ink [overflow-wrap:anywhere]">{item.title}</span>
                  <span className="block text-xs text-ink-soft">
                    {isTask ? `Venció hace ${plural(days, 'día', 'días')}` : `Riesgo alto, puntaje ${item.score}`} · {item.projectName}
                    {isTask && item.unassigned && <span className="font-semibold text-warn-fg"> · sin responsable</span>}
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {more.length > 0 && <p className="border-t border-line px-5 py-3 text-xs text-ink-soft">{moreText(more)}</p>}
    </>
  );
}

export function DashboardPage() {
  // «Mis proyectos» vive en la dirección (?vista=mios): un enlace o recargar lo conservan.
  const [params, setParams] = useSearchParams();
  const mine = params.get('vista') === 'mios';
  const showAll = () => setParams({}, { replace: true });
  const dashboard = useQuery({
    queryKey: ['dashboard', mine ? 'mine' : 'all'],
    queryFn: () => api<Dashboard>(mine ? '/api/dashboard?scope=mine' : '/api/dashboard'),
  });
  const now = new Date();
  const today = localToday(now);

  // Misma clave que el menú lateral: no añade otra petición.
  const allProjects = useQuery({ queryKey: ['projects'], queryFn: () => api<{ id: string }[]>('/api/projects') });
  const updatedAt = dashboard.dataUpdatedAt ? new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit' }).format(dashboard.dataUpdatedAt) : null;

  const header = (
    <PageHeader
      title="Panel"
      description={longDate(now)}
      actions={
        <div className="flex flex-wrap items-center gap-3">
          <div role="group" aria-label="Proyectos del panel" className="inline-flex rounded-lg border border-control bg-surface p-0.5">
            {SCOPES.map((option) => {
              const pressed = (option.id === 'mine') === mine;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={pressed}
                  onClick={() => (option.id === 'mine' ? setParams({ vista: 'mios' }, { replace: true }) : showAll())}
                  className={`min-h-9 cursor-pointer rounded-md px-3 text-sm font-semibold transition-colors duration-150 ${pressed ? 'bg-primary text-white' : 'text-ink-nav hover:bg-raised'}`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          {updatedAt && (
            <>
              <span className="text-sm text-ink-soft">Actualizado a las {updatedAt}</span>
              <Button variant="secondary" onClick={() => void dashboard.refetch()} disabled={dashboard.isFetching}>
                <RefreshCw size={16} aria-hidden="true" className={dashboard.isFetching ? 'motion-safe:animate-spin' : ''} />
                Actualizar
              </Button>
            </>
          )}
        </div>
      }
    />
  );

  if (dashboard.isPending) {
    return (
      <>
        {header}
        <div role="status" aria-label="Cargando" className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          {[1, 2, 3, 4].map((key) => (
            <Skeleton key={key} className="h-32" />
          ))}
          <Skeleton className="col-span-2 h-72 xl:col-span-4" />
        </div>
      </>
    );
  }
  if (isBlockingError(dashboard)) {
    return (
      <>
        {header}
        <ErrorState message={errorMessage(dashboard.error)} onRetry={() => dashboard.refetch()} />
      </>
    );
  }

  const { totals, projects, attention, attentionMore, unassigned, workload, upcomingMilestones } = dashboard.data!;

  // Con proyectos en pausa el panel se muestra: van al final de la tabla de salud.
  if (projects.length === 0) {
    return (
      <>
        {header}
        {mine ? (
          <EmptyState>
            <span className="flex flex-col items-center gap-3">
              No eres miembro de ningún proyecto activo.
              <Button variant="secondary" onClick={showAll}>
                Ver todos
              </Button>
            </span>
          </EmptyState>
        ) : allProjects.data?.length ? (
          <EmptyState>
            Ningún proyecto está en curso. Los cerrados y en pausa siguen en{' '}
            <Link to="/proyectos" className="font-semibold text-link hover:underline">
              Proyectos
            </Link>
            .
          </EmptyState>
        ) : (
          <EmptyState>Aún no hay proyectos activos. Crea tu primer proyecto con el botón «Nuevo proyecto».</EmptyState>
        )}
      </>
    );
  }

  return (
    <>
      {header}
      <div className="flex flex-col gap-6">
        <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
          <Kpi
            id="activeProjects"
            label="Proyectos activos"
            value={totals.activeProjects}
            note={`${totals.atRiskProjects} en riesgo · ${totals.attentionProjects ?? 0} en atención${totals.pausedProjects ? ` · ${totals.pausedProjects} en pausa` : ''}`}
            tone={totals.atRiskProjects > 0 ? 'risk' : totals.attentionProjects ? 'warn' : 'ok'}
            to="/proyectos"
          />
          <Kpi
            id="overdueTasks"
            label="Tareas vencidas"
            value={totals.overdueTasks}
            note={totals.overdueTasks > 0 ? `en ${plural(totals.overdueProjects, 'proyecto', 'proyectos')}` : 'todo al día'}
            tone={totals.overdueTasks > 0 ? 'risk' : 'ok'}
            to="/carga-equipo"
          />
          <Kpi id="highRisks" label="Riesgos altos" value={totals.highRisks} note={totals.highRisks > 0 ? 'sin cerrar' : 'ninguno abierto'} tone={totals.highRisks > 0 ? 'risk' : 'ok'} />
          <Kpi
            id="overBudgetProjects"
            label="Proyectos sobre presupuesto"
            value={totals.overBudgetProjects}
            note={
              totals.overBudgetProjects > 0
                ? projects.filter((p) => p.overBudget).map((p) => p.name).join(', ') || plural(totals.overBudgetProjects, 'proyecto', 'proyectos')
                : 'todos dentro del plan'
            }
            tone={totals.overBudgetProjects > 0 ? 'risk' : 'ok'}
          />
        </div>

        <div className="@container">
          <div className="grid items-start gap-6 @4xl:grid-cols-[minmax(0,1fr)_20rem]">
            <div className="flex min-w-0 flex-col gap-6 @4xl:order-last">
              <Section title="Requiere atención">
                <AttentionList items={attention} more={attentionMore} today={today} />
              </Section>
              <Section title="Próximos hitos">
                {upcomingMilestones.length === 0 ? (
                  <p className="px-5 py-4 text-sm text-ink-soft">Sin hitos en los próximos 14 días</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {upcomingMilestones.map((milestone) => (
                      <li key={milestone.id}>
                        <Link to={`/proyectos/${milestone.projectId}/hitos`} className="flex gap-2.5 px-5 py-3 transition-colors duration-150 hover:bg-raised">
                          <Flag size={16} className="mt-0.5 shrink-0 text-link" aria-hidden="true" />
                          <span className="min-w-0">
                            <span className="line-clamp-2 font-medium text-ink [overflow-wrap:anywhere]">{milestone.name}</span>
                            <span className="block text-xs text-ink-soft">
                              {shortDate(milestone.dueDate)} · {milestone.projectName}
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )}
              </Section>
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <Section title="Salud de los proyectos" action={<Link to="/proyectos" className={SECTION_LINK}>Ver todos</Link>}>
                {/* En un contenedor estrecho cada fila pasa a ser una tarjeta de dos columnas: nombre y salud arriba, avance y fin abajo. */}
                <div className="@container">
                  <table className="w-full border-collapse text-left">
                    <thead className="hidden @xl:table-header-group">
                      <tr className="text-xs font-semibold tracking-wide text-ink-soft uppercase">
                        <th className="px-5 py-3 font-semibold">Proyecto</th>
                        <th className="px-3 py-3 font-semibold">Equipo</th>
                        <th className="px-3 py-3 font-semibold">Avance</th>
                        <th className="px-3 py-3 font-semibold">Salud</th>
                        <th className="px-3 py-3 font-semibold">CPI · SPI</th>
                        <th className="px-5 py-3 font-semibold">Fin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {projects.map((project) => (
                        <tr
                          key={project.id}
                          className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2 border-t border-line px-5 py-3 first:border-t-0 @xl:table-row @xl:p-0 @xl:first:border-t"
                        >
                          <td className="min-w-0 @xl:px-5 @xl:py-3">
                            <Link to={`/proyectos/${project.id}/resumen`} className="flex items-center gap-2.5 font-semibold text-ink hover:underline">
                              <span className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: projectColor(project.id) }} aria-hidden="true" />
                              {project.name}
                            </Link>
                          </td>
                          <td className="hidden @xl:table-cell @xl:px-3 @xl:py-3">
                            <AvatarStack people={project.team} />
                          </td>
                          <td className="col-start-1 row-start-2 @xl:px-3 @xl:py-3">
                            <div className="flex items-center gap-2.5">
                              <div className="w-28">
                                <ProgressBar value={project.progress} label={`Avance de ${project.name}`} color={projectColor(project.id)} />
                              </div>
                              <span className="text-sm text-ink-nav">{project.progress} %</span>
                            </div>
                          </td>
                          <td className="col-start-2 row-start-1 justify-self-end @xl:px-3 @xl:py-3">
                            {project.paused ? <Badge>En pausa</Badge> : project.health && <HealthBadge health={project.health} />}
                          </td>
                          <td className="col-span-2 row-start-3 text-sm whitespace-nowrap text-ink-nav @xl:px-3 @xl:py-3">
                            <IndexValue label="CPI" value={project.cpi} min={project.indexMin} />
                            {' · '}
                            <IndexValue label="SPI" value={project.spi} min={project.indexMin} />
                          </td>
                          <td className="col-start-2 row-start-2 justify-self-end text-sm whitespace-nowrap text-ink-nav @xl:px-5 @xl:py-3 @xl:text-base">
                            {project.endDate && <span className="@xl:hidden">Fin </span>}
                            {shortDate(project.endDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <p className="border-t border-line px-5 py-3 text-xs text-ink-soft">
                  En riesgo: fecha de fin vencida, gasto sobre el presupuesto o varias tareas vencidas. Atención: alguna tarea vencida, un riesgo alto, gasto
                  cerca del presupuesto o CPI/SPI bajos (en rojo los índices bajo el umbral). Cada proyecto fija sus umbrales. Los proyectos en pausa van al
                  final, sin semáforo.
                </p>
              </Section>

              <Section title="Carga del equipo" action={<Link to="/carga-equipo" className={SECTION_LINK}>Ver tareas y filtros</Link>}>
                {workload.length === 0 && !unassigned?.openTasks ? (
                  <p className="px-5 py-4 text-sm text-ink-soft">Ningún colaborador tiene tareas abiertas</p>
                ) : (
                  <ul className="divide-y divide-line">
                    {workload.map((person) => (
                      <li key={person.userId} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 px-5 py-3 text-sm">
                        <span className="flex min-w-0 items-center gap-2 text-ink">
                          <Avatar name={person.name} />
                          <span className="truncate">{person.name}</span>
                        </span>
                        <span className="text-ink-nav">
                          {plural(person.openTasks, 'abierta', 'abiertas')}
                          {person.overdueTasks > 0 && <span className="font-semibold text-risk-fg"> · {plural(person.overdueTasks, 'vencida', 'vencidas')}</span>}
                        </span>
                        {person.weeks && person.weeks.length > 0 && (
                          <ul aria-label={`Carga semanal de ${person.name}`} className="col-span-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                            {/* Solo la semana actual y las sobrecargadas; el detalle completo está en Carga de equipo. */}
                            {person.weeks.filter((week, i) => i === 0 || week.overloaded).map((week) => (
                              <li key={week.start} className={`rounded-md px-2 py-1 text-xs ${week.overloaded ? 'bg-risk-bg text-risk-fg' : 'bg-raised text-ink-nav'}`}>
                                <span className="block text-ink-soft">Semana del {shortDate(week.start)}</span>
                                <span className="font-medium">
                                  {week.capacityHours > 0
                                    ? `${formatHours(week.assignedHours)} / ${formatHours(week.capacityHours)}`
                                    : `${formatHours(week.assignedHours)} · sin capacidad registrada`}
                                </span>
                                {week.overloaded && <span className="block font-semibold">Sobrecargada</span>}
                                {week.byProject?.map((p) => (
                                  <span key={p.projectId} className="block truncate text-ink-soft">{`${p.name} ${formatHours(p.hours)}`}</span>
                                ))}
                              </li>
                            ))}
                          </ul>
                        )}
                      </li>
                    ))}
                    {unassigned && unassigned.openTasks > 0 && (
                      <li data-testid="workload-unassigned" className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 px-5 py-3 text-sm">
                        <span className="font-semibold text-warn-fg">Sin responsable</span>
                        <span className="text-ink-nav">
                          {plural(unassigned.openTasks, 'abierta', 'abiertas')}
                          {unassigned.overdueTasks > 0 && <span className="font-semibold text-risk-fg"> · {plural(unassigned.overdueTasks, 'vencida', 'vencidas')}</span>}
                        </span>
                      </li>
                    )}
                  </ul>
                )}
                <p className="border-t border-line px-5 py-3 text-xs text-ink-soft">
                  Cada semana compara las horas asignadas con la capacidad que tiene registrada en sus proyectos; en rojo, las que la superan.
                </p>
              </Section>
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

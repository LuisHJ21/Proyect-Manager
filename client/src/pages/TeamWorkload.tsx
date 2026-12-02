import { LABELS, localToday } from '@pm/shared';
import { useQuery } from '@tanstack/react-query';
import { CalendarClock, CheckCircle2, ListTodo, UsersRound } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, errorMessage, isBlockingError } from '../api/client';
import type { TeamWorkload } from '../api/types';
import { ErrorState } from '../components/ErrorState';
import { Avatar, Badge, EmptyState, inputClass, PageHeader, Skeleton } from '../components/ui';
import { shortDate } from '../lib/display';

const tone = { TODO: 'neutral', IN_PROGRESS: 'info', BLOCKED: 'danger', DONE: 'success' } as const;

export function TeamWorkloadPage() {
  const [userId, setUserId] = useState('ALL');
  const [projectId, setProjectId] = useState('ALL');
  const [status, setStatus] = useState<'OPEN' | 'ALL'>('OPEN');
  const query = useQuery({ queryKey: ['team-workload'], queryFn: () => api<TeamWorkload>('/api/team-workload') });
  const data = query.data;
  const today = localToday(new Date());
  const users = (data?.users ?? []).filter((user) => (userId === 'ALL' || user.id === userId) && (projectId === 'ALL' || user.projectIds.includes(projectId)));
  const tasks = (data?.tasks ?? []).filter((task) => (projectId === 'ALL' || task.projectId === projectId) && (status === 'ALL' || task.status !== 'DONE'));
  const assigned = tasks.flatMap((task) => task.assigneeIds.filter((id) => users.some((user) => user.id === id)).map((id) => ({ userId: id, task })));
  const overdue = assigned.filter(({ task }) => task.status !== 'DONE' && task.dueDate && task.dueDate < today).length;
  const projectNames = new Map(data?.projects.map((project) => [project.id, project.name]) ?? []);

  return <div className="space-y-5">
    <PageHeader title="Carga de equipo" description="Consulta las tareas asignadas a cada persona en los proyectos activos." />
    {query.isPending ? <Skeleton className="h-64" /> : isBlockingError(query) ? <ErrorState message={errorMessage(query.error)} onRetry={() => query.refetch()} /> : <>
      <div className="grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-3">
        <label className="text-sm font-medium text-ink-nav">Persona<select aria-label="Filtrar por persona" className={`${inputClass} mt-1`} value={userId} onChange={(event) => setUserId(event.target.value)}><option value="ALL">Todas las personas</option>{data!.users.map((user) => <option key={user.id} value={user.id}>{user.name}{user.kind === 'EXTERNAL' ? ` · externo${user.area ? ` · ${user.area}` : ''}` : ''}</option>)}</select></label>
        <label className="text-sm font-medium text-ink-nav">Proyecto<select aria-label="Filtrar por proyecto" className={`${inputClass} mt-1`} value={projectId} onChange={(event) => setProjectId(event.target.value)}><option value="ALL">Todos los proyectos</option>{data!.projects.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
        <label className="text-sm font-medium text-ink-nav">Tareas<select aria-label="Filtrar por estado" className={`${inputClass} mt-1`} value={status} onChange={(event) => setStatus(event.target.value as 'OPEN' | 'ALL')}><option value="OPEN">Pendientes y en curso</option><option value="ALL">Todas, incluidas las completadas</option></select></label>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4"><UsersRound size={20} className="text-link" aria-hidden="true" /><div><p className="text-xs text-ink-soft">Personas</p><p className="text-xl font-semibold text-ink">{users.length}</p></div></div>
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4"><ListTodo size={20} className="text-link" aria-hidden="true" /><div><p className="text-xs text-ink-soft">Asignaciones</p><p className="text-xl font-semibold text-ink">{assigned.length}</p></div></div>
        <div className="flex items-center gap-3 rounded-xl border border-line bg-surface p-4"><CalendarClock size={20} className="text-risk-fg" aria-hidden="true" /><div><p className="text-xs text-ink-soft">Vencidas</p><p className="text-xl font-semibold text-ink">{overdue}</p></div></div>
      </div>
      {users.length === 0 ? <EmptyState>No hay personas para estos filtros.</EmptyState> : <div className="grid gap-4 xl:grid-cols-2">
        {users.map((user) => {
          const own = tasks.filter((task) => task.assigneeIds.includes(user.id));
          const ownOverdue = own.filter((task) => task.status !== 'DONE' && task.dueDate && task.dueDate < today).length;
          const hours = own.reduce((sum, task) => sum + (task.estimatedHours ?? 0) / Math.max(task.assigneeIds.length, 1), 0);
          return <section key={user.id} aria-label={`Tareas de ${user.name}`} className="min-w-0 overflow-hidden rounded-xl border border-line bg-surface shadow-sm">
            <div className="flex flex-wrap items-center gap-3 border-b border-line bg-raised px-4 py-3"><Avatar name={user.name} /><div className="min-w-0 flex-1"><h2 className="truncate font-semibold text-ink">{user.name}</h2><p className="text-xs text-ink-soft">{user.kind === 'EXTERNAL' ? `Externo${user.area ? ` · ${user.area}` : ''} · ` : ''}{own.length} {own.length === 1 ? 'tarea' : 'tareas'} · {hours.toLocaleString('es-PE', { maximumFractionDigits: 1 })} h estimadas</p></div>{ownOverdue > 0 && <Badge tone="danger">{ownOverdue} vencidas</Badge>}</div>
            {own.length === 0 ? <p className="px-4 py-6 text-sm text-ink-soft">Sin tareas con estos filtros.</p> : <ul className="divide-y divide-line">{own.map((task) => <li key={task.id} className="flex min-w-0 items-start gap-3 px-4 py-3"><CheckCircle2 size={17} className={task.status === 'DONE' ? 'mt-0.5 shrink-0 text-ok-fg' : 'mt-0.5 shrink-0 text-ink-soft'} aria-hidden="true" /><div className="min-w-0 flex-1"><Link className="block break-words font-medium text-link hover:underline" to={`/proyectos/${task.projectId}/tareas/${task.id}`}>{task.title}</Link><p className="mt-0.5 truncate text-xs text-ink-soft">{projectNames.get(task.projectId)} · {task.dueDate ? `Vence ${shortDate(task.dueDate)}` : 'Sin fecha límite'}{task.estimatedHours != null ? ` · ${task.estimatedHours} h` : ''}</p></div><Badge tone={tone[task.status]}>{LABELS.taskStatus[task.status]}</Badge></li>)}</ul>}
          </section>;
        })}
      </div>}
    </>}
  </div>;
}

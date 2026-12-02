import { ACTIVE_PROJECT_STATUS } from '@pm/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { CalendarDays, Plus, Search, Users2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api, errorMessage, isBlockingError } from '../api/client';
import type { MeetingSummary, Project } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { ErrorState } from '../components/ErrorState';
import { MeetingForm } from '../components/meetings/MeetingForm';
import { meetingsKey } from './project/Meetings';
import { Badge, Button, EmptyState, inputClass, PageHeader, Skeleton } from '../components/ui';
import { shortDate } from '../lib/display';

export function MeetingsHubPage() {
  const { isPm } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  const [search, setSearch] = useState('');
  const [projectId, setProjectId] = useState('ALL');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const list = useQuery({ queryKey: ['meetings'], queryFn: () => api<MeetingSummary[]>('/api/meetings') });
  const projects = useQuery({ queryKey: ['projects'], queryFn: () => api<Project[]>('/api/projects'), enabled: isPm });
  const available = (projects.data ?? []).filter((project) => (ACTIVE_PROJECT_STATUS as readonly string[]).includes(project.status)).map(({ id, name }) => ({ id, name }));
  const choices = [...new Map((list.data ?? []).flatMap((meeting) => meeting.projects ?? []).map((project) => [project.id, project])).values()].sort((a, b) => a.name.localeCompare(b.name));
  const filtered = (list.data ?? []).filter((meeting) =>
    (!search.trim() || meeting.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase())) &&
    (projectId === 'ALL' || meeting.projectIds?.includes(projectId) || meeting.projectId === projectId) &&
    (!from || meeting.date >= from) && (!to || meeting.date <= to),
  );

  return <div className="space-y-5">
    <PageHeader title="Reuniones" description="Consulta las actas y los proyectos tratados en cada reunión." actions={isPm && <Button disabled={projects.isPending || available.length === 0} onClick={() => setCreating(true)}><Plus size={16} aria-hidden="true" /> Nueva reunión</Button>} />
    {list.isPending ? <Skeleton className="h-64" /> : isBlockingError(list) ? <ErrorState message={errorMessage(list.error)} onRetry={() => list.refetch()} /> : <>
      <div className="grid gap-3 rounded-xl border border-line bg-surface p-4 sm:grid-cols-2 xl:grid-cols-4">
        <label className="text-sm font-medium text-ink-nav">Buscar<div className="relative mt-1"><Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-soft" /><input type="search" className={`${inputClass} pl-9`} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Título de reunión" /></div></label>
        <label className="text-sm font-medium text-ink-nav">Proyecto<select className={`${inputClass} mt-1`} value={projectId} onChange={(event) => setProjectId(event.target.value)}><option value="ALL">Todos los proyectos</option>{choices.map((project) => <option key={project.id} value={project.id}>{project.name}</option>)}</select></label>
        <label className="text-sm font-medium text-ink-nav">Desde<input type="date" className={`${inputClass} mt-1`} value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="text-sm font-medium text-ink-nav">Hasta<input type="date" className={`${inputClass} mt-1`} value={to} onChange={(event) => setTo(event.target.value)} /></label>
      </div>
      <p className="text-sm text-ink-soft">{filtered.length} {filtered.length === 1 ? 'reunión' : 'reuniones'}</p>
      {filtered.length === 0 ? <EmptyState>{list.data?.length ? 'No hay reuniones con estos filtros.' : 'Aún no hay reuniones registradas.'}</EmptyState> : <ul className="grid gap-3 lg:grid-cols-2">{filtered.map((meeting) => <li key={meeting.id} className="min-w-0 rounded-xl border border-line bg-surface p-4 shadow-sm"><div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-active text-link"><Users2 size={20} aria-hidden="true" /></span><div className="min-w-0 flex-1"><Link to={`/proyectos/${meeting.projectId}/reuniones/${meeting.id}`} className="block break-words font-semibold text-link hover:underline">{meeting.title}</Link><p className="mt-1 flex items-center gap-1 text-xs text-ink-soft"><CalendarDays size={14} aria-hidden="true" /> {shortDate(meeting.date)} · {meeting.attendeeCount} asistentes · {meeting.agreementCount} acuerdos</p></div></div><div className="mt-3 flex flex-wrap gap-1.5">{(meeting.projects ?? []).map((project) => <Badge key={project.id} tone="info">{project.name}</Badge>)}</div></li>)}</ul>}
    </>}
    {creating && available.length > 0 && <MeetingForm projectId={projectId !== 'ALL' && available.some((project) => project.id === projectId) ? projectId : available[0]!.id} availableProjects={available} onClose={() => setCreating(false)} onSaved={(meeting) => { setCreating(false); void queryClient.invalidateQueries({ queryKey: ['meetings'] }); void queryClient.invalidateQueries({ queryKey: meetingsKey(meeting.projectId) }); navigate(`/proyectos/${meeting.projectId}/reuniones/${meeting.id}`); }} />}
  </div>;
}

import { describe, expect, it } from 'vitest';
import { buildDashboard, type DashboardInput } from '../../src/domain/dashboard';

const TODAY = '2026-11-07';
const project = (id: string, over: Partial<DashboardInput['projects'][number]> = {}): DashboardInput['projects'][number] => ({
  id,
  name: `Proyecto ${id}`,
  status: 'EXECUTING',
  endDate: null,
  plannedBudgetCents: 0,
  team: [],
  ...over,
});
const task = (id: string, projectId: string, over: Partial<DashboardInput['tasks'][number]> = {}): DashboardInput['tasks'][number] => ({
  id,
  title: `Tarea ${id}`,
  projectId,
  status: 'TODO',
  progress: 0,
  plannedCostCents: 0,
  startDate: null,
  dueDate: null,
  assignees: [],
  ...over,
});
const risk = (id: string, projectId: string, probability: number, impact: number, status = 'OPEN') => ({
  id,
  description: `Riesgo ${id}`,
  projectId,
  probability,
  impact,
  status,
});
const empty: DashboardInput = { projects: [], tasks: [], risks: [], expenses: [], milestones: [] };

describe('buildDashboard', () => {
  it('solo cuenta proyectos activos', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a'), project('b', { status: 'CLOSED' }), project('c', { status: 'PAUSED' })],
        tasks: [task('1', 'b', { dueDate: '2026-11-01' }), task('2', 'a', { dueDate: '2026-11-01' })],
        risks: [risk('r', 'b', 5, 5)],
        milestones: [{ id: 'm', name: 'H', dueDate: TODAY, status: 'PENDING', projectId: 'b' }],
      },
      TODAY,
    );
    expect(result.totals.activeProjects).toBe(1);
    expect(result.totals.pausedProjects).toBe(1);
    expect(result.totals.overdueTasks).toBe(1);
    expect(result.totals.highRisks).toBe(0);
    expect(result.projects.map((p) => p.id).sort()).toEqual(['a', 'c']);
    expect(result.upcomingMilestones).toEqual([]);
  });

  it('ordena por salud y luego por fin, con fechas vacías al final', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [
          project('alDiaSinFecha'),
          project('alDia', { endDate: '2027-01-01' }),
          project('atencion', { endDate: '2027-02-01' }),
          project('riesgo', { endDate: '2026-11-01' }),
        ],
        risks: [risk('r', 'atencion', 5, 5)],
      },
      TODAY,
    );
    expect(result.projects.map((p) => p.id)).toEqual(['riesgo', 'atencion', 'alDia', 'alDiaSinFecha']);
  });

  it('attention: máximo 8, primero vencidas de la más antigua, luego riesgos de mayor puntaje', () => {
    const tasks = [task('nueva', 'a', { dueDate: '2026-11-06' }), task('vieja', 'a', { dueDate: '2026-10-01' })];
    const risks = [risk('r15', 'a', 3, 5), risk('r25', 'a', 5, 5), risk('r10', 'a', 2, 5)];
    const result = buildDashboard({ ...empty, projects: [project('a')], tasks, risks }, TODAY);
    expect(result.attention.map((a) => a.id)).toEqual(['vieja', 'nueva', 'r25', 'r15']);
    expect(result.attention[2]).toMatchObject({ kind: 'risk', title: 'Riesgo r25', score: 25, projectName: 'Proyecto a' });
    expect(result.attention[0]).toMatchObject({ kind: 'task', title: 'Tarea vieja', dueDate: '2026-10-01' });

    const many = Array.from({ length: 12 }, (_, i) => task(String(i), 'a', { dueDate: '2026-11-01' }));
    expect(buildDashboard({ ...empty, projects: [project('a')], tasks: many }, TODAY).attention).toHaveLength(8);
  });

  it('workload: personas activas con abiertas, PM incluidos, de mayor a menor', () => {
    const ana = { id: 'ana', name: 'Ana', role: 'COLLABORATOR', active: true };
    const beto = { id: 'beto', name: 'Beto', role: 'COLLABORATOR', active: true };
    const off = { id: 'off', name: 'Off', role: 'COLLABORATOR', active: false };
    const jefa = { id: 'pm', name: 'Jefa', role: 'PM', active: true };
    const tasks = [
      task('1', 'a', { assignees: [ana, off, jefa] }),
      task('2', 'a', { assignees: [beto], dueDate: '2026-11-01' }),
      task('3', 'a', { assignees: [beto] }),
      task('4', 'a', { assignees: [ana], status: 'DONE' }),
    ];
    const result = buildDashboard({ ...empty, projects: [project('a')], tasks }, TODAY);
    expect(result.workload).toEqual([
      expect.objectContaining({ userId: 'beto', name: 'Beto', openTasks: 2, overdueTasks: 1 }),
      expect.objectContaining({ userId: 'ana', name: 'Ana', openTasks: 1, overdueTasks: 0 }),
      expect.objectContaining({ userId: 'pm', name: 'Jefa', openTasks: 1, overdueTasks: 0 }),
    ]);
  });

  it('hitos: hoy y hoy+14 sí; hoy+15, vencidos y alcanzados no', () => {
    const milestone = (id: string, dueDate: string, status = 'PENDING') => ({ id, name: id, dueDate, status, projectId: 'a' });
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a')],
        milestones: [
          milestone('limite', '2026-11-21'),
          milestone('hoy', TODAY),
          milestone('tarde', '2026-11-22'),
          milestone('pasado', '2026-11-06'),
          milestone('listo', '2026-11-10', 'REACHED'),
        ],
      },
      TODAY,
    );
    expect(result.upcomingMilestones.map((m) => m.id)).toEqual(['hoy', 'limite']);
    expect(result.upcomingMilestones[0]!.projectName).toBe('Proyecto a');
  });

  it('totales: overdueProjects cuenta proyectos distintos; sobre presupuesto y en riesgo', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a', { plannedBudgetCents: 100 }), project('b'), project('c', { plannedBudgetCents: 100 })],
        tasks: [task('1', 'a', { dueDate: '2026-11-01' }), task('2', 'a', { dueDate: '2026-11-01' }), task('3', 'b', { dueDate: '2026-11-01' })],
        expenses: [
          { projectId: 'c', amountCents: 150 },
          { projectId: 'a', amountCents: 10 },
        ],
      },
      TODAY,
    );
    expect(result.totals).toEqual({ activeProjects: 3, pausedProjects: 0, atRiskProjects: 1, attentionProjects: 2, overdueTasks: 3, overdueProjects: 2, highRisks: 0, overBudgetProjects: 1 });
    expect(result.projects.filter((p) => p.overBudget).map((p) => p.id)).toEqual(['c']);
  });

  it('attention: con muchas tareas vencidas, cada tipo conserva su lugar y se informa lo que no cabe', () => {
    const tasks = Array.from({ length: 10 }, (_, i) => task(`t${i}`, 'a', { dueDate: `2026-10-${String(10 + i)}` }));
    const risks = [risk('r1', 'a', 5, 5), risk('r2', 'a', 4, 5)];
    const changes = [{ id: 'cr', number: 1, title: 'Cambio', projectId: 'a' }];
    const result = buildDashboard({ ...empty, projects: [project('a')], tasks, risks, changes }, TODAY);
    expect(result.attention).toHaveLength(8);
    expect(result.attention.map((a) => a.kind)).toEqual(['task', 'task', 'task', 'task', 'task', 'change', 'risk', 'risk']);
    expect(result.attention[0]).toMatchObject({ id: 't0' });
    expect(result.attentionMore).toEqual([{ kind: 'task', count: 5 }]);
  });

  it('attention: sin recorte no hay nada pendiente de mostrar', () => {
    const result = buildDashboard({ ...empty, projects: [project('a')], tasks: [task('1', 'a', { dueDate: '2026-11-01' })] }, TODAY);
    expect(result.attentionMore).toEqual([]);
  });

  it('tareas sin responsable: se cuentan aparte y se marcan en Requiere atención', () => {
    const ana = { id: 'ana', name: 'Ana', role: 'COLLABORATOR', active: true };
    const off = { id: 'off', name: 'Off', role: 'COLLABORATOR', active: false };
    const tasks = [
      task('sola', 'a', { dueDate: '2026-11-01' }),
      task('inactiva', 'a', { assignees: [off] }),
      task('hecha', 'a', { status: 'DONE' }),
      task('con', 'a', { assignees: [ana], dueDate: '2026-11-01' }),
    ];
    const result = buildDashboard({ ...empty, projects: [project('a')], tasks }, TODAY);
    expect(result.unassigned).toEqual({ openTasks: 2, overdueTasks: 1 });
    expect(result.attention.find((a) => a.id === 'sola')).toMatchObject({ unassigned: true });
    expect(result.attention.find((a) => a.id === 'con')).toMatchObject({ unassigned: false });
  });
});

describe('incidentes en Requiere atención', () => {
  const incident = (id: string, projectId: string, over: Partial<NonNullable<DashboardInput['incidents']>[number]> = {}) => ({
    id,
    number: Number(id),
    title: `Incidente ${id}`,
    projectId,
    priority: 'MEDIUM',
    status: 'OPEN',
    dueDate: null,
    ...over,
  });

  it('muestra los de prioridad alta abiertos y los vencidos, no los resueltos ni los de proyectos cerrados', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a'), project('b', { status: 'CLOSED' })],
        incidents: [
          incident('1', 'a', { priority: 'HIGH' }),
          incident('2', 'a', { dueDate: '2026-11-01' }),
          incident('3', 'a', { priority: 'HIGH', status: 'RESOLVED' }),
          incident('4', 'b', { priority: 'HIGH' }),
          incident('5', 'a'),
        ],
      },
      TODAY,
    );
    const incidents = result.attention.filter((a) => a.kind === 'incident');
    expect(incidents.map((a) => [a.number, a.overdue])).toEqual([
      [2, true],
      [1, false],
    ]);
    expect(incidents[0]).toMatchObject({ projectName: 'Proyecto a', title: 'Incidente 2', priority: 'MEDIUM' });
  });

  it('las tareas vencidas van antes que los incidentes y los riesgos al final', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a')],
        tasks: [task('t', 'a', { dueDate: '2026-11-01' })],
        risks: [risk('r', 'a', 5, 5)],
        incidents: [incident('1', 'a', { priority: 'HIGH' })],
      },
      TODAY,
    );
    expect(result.attention.map((a) => a.kind)).toEqual(['task', 'incident', 'risk']);
  });
});

describe('entregables en Requiere atención', () => {
  const deliverable = (id: string, projectId: string, over: Partial<NonNullable<DashboardInput['deliverables']>[number]> = {}) => ({
    id,
    number: Number(id),
    name: `Entregable ${id}`,
    projectId,
    status: 'PENDING',
    dueDate: '2026-11-01',
    ...over,
  });

  it('muestra los vencidos no aceptados de proyectos activos', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a'), project('b', { status: 'CLOSED' })],
        deliverables: [
          deliverable('1', 'a'),
          deliverable('2', 'a', { status: 'ACCEPTED' }),
          deliverable('3', 'a', { dueDate: null }),
          deliverable('4', 'b'),
          deliverable('5', 'a', { status: 'IN_REVIEW', dueDate: '2026-10-01' }),
        ],
      },
      TODAY,
    );
    const items = result.attention.filter((a) => a.kind === 'deliverable');
    expect(items.map((a) => a.number)).toEqual([5, 1]);
    expect(items[1]).toMatchObject({ title: 'Entregable 1', projectName: 'Proyecto a', dueDate: '2026-11-01' });
  });

  it('van después de los incidentes y antes de los riesgos', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [project('a')],
        tasks: [task('t', 'a', { dueDate: '2026-11-01' })],
        risks: [risk('r', 'a', 5, 5)],
        incidents: [{ id: 'i', number: 1, title: 'I', projectId: 'a', priority: 'HIGH', status: 'OPEN', dueDate: null }],
        deliverables: [deliverable('1', 'a')],
      },
      TODAY,
    );
    expect(result.attention.map((a) => a.kind)).toEqual(['task', 'incident', 'deliverable', 'risk']);
  });
});

describe('carga semanal por proyecto (etapa 8)', () => {
  const today = '2026-11-16';
  const ana = { id: 'ana', name: 'Ana', role: 'COLLABORATOR', active: true };
  const hours = (id: string, projectId: string, estimatedHours: number) =>
    task(id, projectId, { startDate: '2026-11-16', dueDate: '2026-11-20', estimatedHours, assignees: [ana] });
  const input = (bStatus: string): DashboardInput => ({
    ...empty,
    projects: [project('A', { name: 'Portal' }), project('B', { name: 'Obra', status: bStatus })],
    tasks: [hours('t1', 'A', 10), hours('t2', 'B', 6)],
    capacities: [
      { userId: 'ana', projectId: 'A', hours: 20 },
      { userId: 'ana', projectId: 'B', hours: 15 },
    ],
  });

  it('desglosa las horas de cada semana por proyecto', () => {
    const [entry] = buildDashboard(input('EXECUTING'), today).workload;
    expect(entry!.weeks![0]).toEqual({
      start: '2026-11-16',
      assignedHours: 16,
      capacityHours: 35,
      overloaded: false,
      byProject: [
        { projectId: 'A', name: 'Portal', hours: 10 },
        { projectId: 'B', name: 'Obra', hours: 6 },
      ],
    });
    expect(entry!.weeks![1]!.byProject).toEqual([]);
  });

  it('un proyecto en pausa no suma horas ni capacidad', () => {
    const [entry] = buildDashboard(input('PAUSED'), today).workload;
    expect(entry!.weeks![0]).toEqual({ start: '2026-11-16', assignedHours: 10, capacityHours: 20, overloaded: false, byProject: [{ projectId: 'A', name: 'Portal', hours: 10 }] });
    expect(entry!.openTasks).toBe(1);
  });

  it('sin capacidad registrada la semana no se marca como sobrecargada', () => {
    const [entry] = buildDashboard({ ...input('EXECUTING'), capacities: [] }, today).workload;
    expect(entry!.weeks![0]).toMatchObject({ assignedHours: 16, capacityHours: 0, overloaded: false });
  });
});

describe('buildDashboard: proyectos en pausa (F24)', () => {
  const input: DashboardInput = {
    ...empty,
    projects: [
      // Pausado, vencido y sobre presupuesto: aun así no cuenta como en riesgo ni sobre presupuesto.
      project('pausado', { status: 'PAUSED', endDate: '2026-10-01', plannedBudgetCents: 100 }),
      project('enRiesgo', { endDate: '2026-10-01' }),
      project('alDia'),
    ],
    expenses: [{ projectId: 'pausado', amountCents: 500 }],
  };

  it('van al final, sin semáforo ni marca de presupuesto', () => {
    const result = buildDashboard(input, TODAY);
    expect(result.projects.map((p) => p.id)).toEqual(['enRiesgo', 'alDia', 'pausado']);
    const paused = result.projects.at(-1)!;
    expect(paused).toMatchObject({ paused: true, health: null, overBudget: false });
    expect(result.projects[0]).toMatchObject({ paused: false, health: 'AT_RISK' });
  });

  it('no suman a los totales de salud ni de presupuesto y se cuentan aparte', () => {
    const { totals } = buildDashboard(input, TODAY);
    expect(totals).toMatchObject({ activeProjects: 2, pausedProjects: 1, atRiskProjects: 1, attentionProjects: 0, overBudgetProjects: 0 });
  });
});

describe('buildDashboard: CPI y SPI por proyecto', () => {
  it('cada fila trae sus índices y el umbral del proyecto como fracción', () => {
    const result = buildDashboard(
      {
        ...empty,
        projects: [
          project('a', { evm: { cpi: 0.85, spi: 1.02 }, thresholds: { overdueTasks: 3, budgetPercent: 90, indexMin: 80, highRiskScore: 15 } }),
          project('b'),
        ],
      },
      TODAY,
    );
    const byId = Object.fromEntries(result.projects.map((p) => [p.id, p]));
    expect(byId.a).toMatchObject({ cpi: 0.85, spi: 1.02, indexMin: 0.8 });
    expect(byId.b).toMatchObject({ cpi: null, spi: null, indexMin: 0.9 });
  });
});

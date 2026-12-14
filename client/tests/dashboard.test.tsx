import { focusManager } from '@tanstack/react-query';
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { greeting } from '../src/lib/greeting';
import { apiError, mockApi, pmUser, renderApp, signedInAs } from './helpers';

const dashboard = {
  totals: { activeProjects: 4, atRiskProjects: 1, attentionProjects: 2, overdueTasks: 3, overdueProjects: 2, highRisks: 2, overBudgetProjects: 0 },
  projects: [{ id: 'p1', name: 'Nueva sucursal', progress: 23, endDate: '2026-11-30', health: 'AT_RISK', team: [{ id: 'c', name: 'Carlos Vega' }] }],
  attention: [
    { kind: 'task', id: 't1', title: 'Permisos de obra', projectId: 'p1', projectName: 'Nueva sucursal', dueDate: '2026-11-03' },
    { kind: 'risk', id: 'r1', title: 'Retraso del proveedor', projectId: 'p1', projectName: 'Nueva sucursal', score: 20 },
  ],
  workload: [{ userId: 'c', name: 'Carlos Vega', openTasks: 4, overdueTasks: 1 }],
  upcomingMilestones: [{ id: 'm1', name: 'Diseño aprobado', dueDate: '2026-11-18', projectId: 'p1', projectName: 'Nueva sucursal' }],
};
const empty = {
  totals: { activeProjects: 0, atRiskProjects: 0, overdueTasks: 0, overdueProjects: 0, highRisks: 0, overBudgetProjects: 0 },
  projects: [],
  attention: [],
  workload: [],
  upcomingMilestones: [],
};
const routes = (data: unknown) => ({ ...signedInAs(pmUser), 'GET /api/projects': [], 'GET /api/dashboard': data });

afterEach(() => focusManager.setFocused(undefined));

describe('greeting', () => {
  it('cambia según la hora, con el primer nombre', () => {
    expect(greeting(new Date(2026, 10, 7, 11, 59), 'Paula Ramos')).toBe('Buenos días, Paula');
    expect(greeting(new Date(2026, 10, 7, 12, 0), 'Paula Ramos')).toBe('Buenas tardes, Paula');
    expect(greeting(new Date(2026, 10, 7, 18, 59), 'Paula Ramos')).toBe('Buenas tardes, Paula');
    expect(greeting(new Date(2026, 10, 7, 19, 0), 'Paula Ramos')).toBe('Buenas noches, Paula');
  });
});

describe('panel general', () => {
  it('es el inicio del PM y muestra indicadores, salud, carga, atención e hitos', async () => {
    mockApi(routes(dashboard));
    renderApp('/');
    expect(await screen.findByRole('heading', { level: 1, name: 'Panel' })).toBeInTheDocument();
    expect(screen.getByText(/^Buen.*, Paula · /)).toBeInTheDocument();
    const attentionHeading = await screen.findByRole('heading', { name: 'Requiere atención' });
    const healthHeading = screen.getByRole('heading', { name: 'Salud de los proyectos' });
    // En pantallas estrechas lo accionable va primero: también en el orden del documento.
    expect(attentionHeading.compareDocumentPosition(healthHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const main = within(screen.getByRole('main'));
    expect(await main.findByTestId('kpi-activeProjects')).toHaveTextContent('4');
    expect(main.getByTestId('kpi-activeProjects')).toHaveTextContent('1 en riesgo · 2 en atención');
    expect(main.getByTestId('kpi-overdueTasks')).toHaveTextContent('en 2 proyectos');
    expect(main.getByTestId('kpi-highRisks')).toHaveTextContent('2');
    expect(main.getByTestId('kpi-overBudgetProjects')).toHaveTextContent('todos dentro del plan');
    expect(main.getByRole('link', { name: 'Nueva sucursal' })).toHaveAttribute('href', '/proyectos/p1/resumen');
    expect(main.getByText('En riesgo')).toBeInTheDocument();
    expect(main.getByText('23 %')).toBeInTheDocument();
    expect(main.getByText(/4 abiertas/)).toBeInTheDocument();
    expect(main.getByText(/1 vencida/)).toBeInTheDocument();
    expect(main.getByText('Diseño aprobado')).toBeInTheDocument();
  });

  it('una tarea de atención enlaza a su detalle y un riesgo a la pestaña de riesgos', async () => {
    mockApi(routes(dashboard));
    renderApp('/panel');
    expect(await screen.findByRole('link', { name: /Permisos de obra/ })).toHaveAttribute('href', '/proyectos/p1/tareas/t1');
    expect(screen.getByRole('link', { name: /Retraso del proveedor/ })).toHaveAttribute('href', '/proyectos/p1/riesgos');
    expect(screen.getByText(/Riesgo alto, puntaje 20/)).toBeInTheDocument();
  });

  it('sin proyectos activos invita a crear uno', async () => {
    mockApi(routes(empty));
    renderApp('/panel');
    expect(await screen.findByText(/Crea tu primer proyecto/)).toBeInTheDocument();
  });

  it('secciones vacías muestran su mensaje', async () => {
    mockApi(routes({ ...empty, totals: { ...empty.totals, activeProjects: 1 }, projects: dashboard.projects }));
    renderApp('/panel');
    expect(await screen.findByText('Nada requiere atención')).toBeInTheDocument();
    expect(screen.getByText('Sin hitos en los próximos 14 días')).toBeInTheDocument();
    expect(screen.getByText('Ningún colaborador tiene tareas abiertas')).toBeInTheDocument();
  });

  it('requiere atención avisa de lo que no cupo, por tipo', async () => {
    mockApi(routes({ ...dashboard, attentionMore: [{ kind: 'task', count: 5 }, { kind: 'risk', count: 1 }] }));
    renderApp('/panel');
    expect(await screen.findByText('Además: 5 tareas vencidas y 1 riesgo alto.')).toBeInTheDocument();
  });

  it('las tareas sin responsable se señalan en atención y en la carga', async () => {
    mockApi(
      routes({
        ...dashboard,
        attention: [{ ...dashboard.attention[0], unassigned: true }],
        workload: [],
        unassigned: { openTasks: 2, overdueTasks: 1 },
      }),
    );
    renderApp('/panel');
    expect(await screen.findByRole('link', { name: /Permisos de obra.*sin responsable/ })).toBeInTheDocument();
    expect(screen.getByTestId('workload-unassigned')).toHaveTextContent('Sin responsable2 abiertas · 1 vencida');
    expect(screen.queryByText('Ningún colaborador tiene tareas abiertas')).not.toBeInTheDocument();
  });

  it('el fallo inicial muestra reintento', async () => {
    mockApi(routes(apiError(500, 'internal_error', { message: 'Falló' })));
    renderApp('/panel');
    expect(await screen.findByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });

  it('al refrescar con error conserva los datos', async () => {
    const api = mockApi(routes(dashboard));
    renderApp('/panel');
    await screen.findByText('Diseño aprobado');
    api.routes['GET /api/dashboard'] = apiError(500, 'internal_error');
    await act(async () => {
      focusManager.setFocused(false);
      focusManager.setFocused(true);
      await new Promise((resolve) => setTimeout(resolve, 50));
    });
    expect(screen.getByText('Diseño aprobado')).toBeInTheDocument();
  });
});

describe('incidentes en el panel', () => {
  it('requiere atención muestra incidentes', async () => {
    mockApi(
      routes({
        ...dashboard,
        attention: [{ kind: 'incident', id: 'i2', number: 2, title: 'Caída', projectId: 'p1', projectName: 'Portal', priority: 'MEDIUM', dueDate: '2026-11-01', overdue: true }],
      }),
    );
    renderApp('/');
    const link = await screen.findByRole('link', { name: /INC-2 · Caída/ });
    expect(link).toHaveAttribute('href', '/proyectos/p1/incidentes');
    expect(link).toHaveTextContent('Vencido');
  });
});

describe('entregables en el panel', () => {
  it('requiere atención muestra entregables vencidos', async () => {
    mockApi(
      routes({
        ...dashboard,
        attention: [{ kind: 'deliverable', id: 'd3', number: 3, title: 'Portal', projectId: 'p1', projectName: 'Portal', dueDate: '2026-11-01' }],
      }),
    );
    renderApp('/');
    const link = await screen.findByRole('link', { name: /ENT-3 · Portal está vencido/ });
    expect(link).toHaveAttribute('href', '/proyectos/p1/entregables');
  });
});

describe('cambios por aplicar en el panel', () => {
  it('requiere atención muestra los cambios aprobados sin aplicar', async () => {
    mockApi(routes({ ...dashboard, attention: [{ kind: 'change', id: 'cr1', number: 1, title: 'Agregar blog', projectId: 'p1', projectName: 'Portal' }] }));
    renderApp('/');
    const link = await screen.findByRole('link', { name: /CR-1 · Agregar blog/ });
    expect(link).toHaveAttribute('href', '/proyectos/p1/cambios');
    expect(link).toHaveTextContent('Aprobado sin aplicar · Portal');
  });
});

describe('pulido del panel', () => {
  it('los indicadores con destino enlazan a él y los hitos al cronograma de hitos', async () => {
    mockApi(routes(dashboard));
    renderApp('/');
    const main = within(await screen.findByRole('main'));
    expect(await main.findByRole('link', { name: /Proyectos activos/ })).toHaveAttribute('href', '/proyectos');
    expect(main.getByRole('link', { name: /Tareas vencidas/ })).toHaveAttribute('href', '/carga-equipo');
    expect(main.getByRole('link', { name: /Diseño aprobado/ })).toHaveAttribute('href', '/proyectos/p1/hitos');
  });

  it('cada alerta dice su tipo en texto, no solo con color e icono', async () => {
    mockApi(routes(dashboard));
    renderApp('/');
    expect(await screen.findByRole('link', { name: /^Tarea vencida: Permisos de obra/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /^Riesgo: Retraso del proveedor/ })).toBeInTheDocument();
  });
});

describe('detalles del panel (P3)', () => {
  it('dice a qué hora se actualizó y permite actualizar', async () => {
    const api = mockApi(routes(dashboard));
    renderApp('/');
    expect(await screen.findByText(/^Actualizado a las \d{2}:\d{2}$/)).toBeInTheDocument();
    const calls = () => api.calls.filter((c) => c.key === 'GET /api/dashboard').length;
    const before = calls();
    await userEvent.click(screen.getByRole('button', { name: 'Actualizar' }));
    await waitFor(() => expect(calls()).toBe(before + 1));
  });

  it('sin activos pero con otros proyectos no invita a crear el primero', async () => {
    mockApi({ ...routes(empty), 'GET /api/projects': [{ id: 'x', name: 'Viejo', status: 'CLOSED' }] });
    renderApp('/');
    expect(await screen.findByText(/Ningún proyecto está en curso/)).toBeInTheDocument();
    expect(screen.queryByText(/Crea tu primer proyecto/)).not.toBeInTheDocument();
  });

  it('el avatar junto al nombre no se lee dos veces', async () => {
    mockApi(routes(dashboard));
    renderApp('/');
    await screen.findByText(/4 abiertas/);
    expect(screen.getAllByText('CV').every((el) => el.getAttribute('aria-hidden') === 'true')).toBe(true);
  });
});

describe('criterios del panel', () => {
  it('nombra los proyectos sobre presupuesto', async () => {
    mockApi(
      routes({
        ...dashboard,
        totals: { ...dashboard.totals, overBudgetProjects: 1 },
        projects: [...dashboard.projects, { id: 'p2', name: 'Obra norte', progress: 50, endDate: null, health: 'AT_RISK', team: [], overBudget: true }],
      }),
    );
    renderApp('/');
    const kpi = await screen.findByTestId('kpi-overBudgetProjects');
    expect(kpi).toHaveTextContent('Proyectos sobre presupuesto');
    expect(kpi).toHaveTextContent('Obra norte');
  });

  it('explica las reglas de salud y de sobrecarga', async () => {
    mockApi(routes(dashboard));
    renderApp('/');
    expect(await screen.findByText(/^En riesgo:/)).toBeInTheDocument();
    expect(screen.getByText(/capacidad que tiene registrada/)).toBeInTheDocument();
  });

  it('la carga no se dibuja relativa al colaborador más ocupado', async () => {
    mockApi(routes(dashboard));
    renderApp('/');
    await screen.findByText(/4 abiertas/);
    expect(screen.queryByRole('progressbar', { name: 'Carga de Carlos Vega' })).not.toBeInTheDocument();
  });

  it('sin capacidad registrada no dice «Sobrecargada»', async () => {
    const week = { start: '2026-11-16', assignedHours: 16, capacityHours: 0, overloaded: false, byProject: [] };
    mockApi(routes({ ...dashboard, workload: [{ userId: 'c', name: 'Carlos Vega', openTasks: 2, overdueTasks: 0, weeks: [week] }] }));
    renderApp('/');
    const load = await screen.findByRole('list', { name: 'Carga semanal de Carlos Vega' });
    expect(load).toHaveTextContent('16 h · sin capacidad registrada');
    expect(load).not.toHaveTextContent('Sobrecargada');
  });
});

describe('carga semanal por proyecto', () => {
  it('muestra la semana actual y las sobrecargadas, no las demás', async () => {
    const week = (start: string, overloaded: boolean) => ({ start, assignedHours: overloaded ? 50 : 16, capacityHours: 40, overloaded, byProject: [] });
    mockApi(
      routes({
        ...dashboard,
        workload: [{ userId: 'c', name: 'Carlos Vega', openTasks: 2, overdueTasks: 0, weeks: [week('2026-11-16', false), week('2026-11-23', false), week('2026-11-30', true)] }],
      }),
    );
    renderApp('/');
    const load = await screen.findByRole('list', { name: 'Carga semanal de Carlos Vega' });
    const items = within(load).getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[1]).toHaveTextContent('Sobrecargada');
  });

  it('cada semana muestra las horas de cada proyecto', async () => {
    const week = (start: string, byProject: object[], overloaded = false) => ({ start, assignedHours: 16, capacityHours: 40, overloaded, byProject });
    mockApi(
      routes({
        ...dashboard,
        workload: [
          {
            userId: 'c',
            name: 'Carlos Vega',
            openTasks: 2,
            overdueTasks: 0,
            weeks: [week('2026-11-16', [{ projectId: 'p1', name: 'Portal', hours: 10 }, { projectId: 'p2', name: 'Obra', hours: 6 }]), week('2026-11-23', [], true)],
          },
        ],
      }),
    );
    renderApp('/');
    const load = await screen.findByRole('list', { name: 'Carga semanal de Carlos Vega' });
    const [first, second] = within(load).getAllByRole('listitem');
    expect(first).toHaveTextContent('Portal 10 h');
    expect(first).toHaveTextContent('Obra 6 h');
    expect(second).not.toHaveTextContent('Portal');
  });
});

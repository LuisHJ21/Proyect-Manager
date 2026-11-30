import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { collaborator, mockApi, pmUser, renderApp, signedInAs } from './helpers';

const data = {
  projects: [{ id: 'p1', name: 'Portal' }, { id: 'p2', name: 'Sucursal' }],
  users: [{ id: 'a', name: 'Ana', projectIds: ['p1', 'p2'] }, { id: 'b', name: 'Beto', projectIds: ['p2'] }],
  tasks: [
    { id: 't1', title: 'Diseñar interfaz', projectId: 'p1', status: 'IN_PROGRESS', priority: 'MEDIUM', startDate: null, dueDate: null, estimatedHours: 12, assigneeIds: ['a'] },
    { id: 't2', title: 'Construir local', projectId: 'p2', status: 'TODO', priority: 'HIGH', startDate: null, dueDate: null, estimatedHours: 20, assigneeIds: ['a', 'b'] },
    { id: 't3', title: 'Entrega anterior', projectId: 'p2', status: 'DONE', priority: 'LOW', startDate: null, dueDate: null, estimatedHours: 4, assigneeIds: ['b'] },
  ],
};

describe('carga de equipo', () => {
  it('muestra tareas por persona y combina usuario con proyecto', async () => {
    mockApi({ ...signedInAs(pmUser), 'GET /api/projects': [], 'GET /api/me/tasks': [], 'GET /api/team-workload': data });
    renderApp('/carga-equipo');
    expect(await screen.findByRole('heading', { name: 'Carga de equipo' })).toBeInTheDocument();
    const ana = within(await screen.findByRole('region', { name: 'Tareas de Ana' }));
    expect(ana.getByRole('link', { name: 'Diseñar interfaz' })).toHaveAttribute('href', '/proyectos/p1/tareas/t1');
    expect(ana.getByRole('link', { name: 'Construir local' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Entrega anterior' })).not.toBeInTheDocument();
    const user = userEvent.setup();
    await user.selectOptions(screen.getByLabelText('Filtrar por usuario'), 'a');
    await user.selectOptions(screen.getByLabelText('Filtrar por proyecto'), 'p2');
    expect(screen.queryByRole('region', { name: 'Tareas de Beto' })).not.toBeInTheDocument();
    expect(ana.queryByRole('link', { name: 'Diseñar interfaz' })).not.toBeInTheDocument();
    expect(ana.getByRole('link', { name: 'Construir local' })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Filtrar por usuario'), 'b');
    await user.selectOptions(screen.getByLabelText('Filtrar por estado'), 'ALL');
    expect(screen.getByRole('link', { name: 'Entrega anterior' })).toBeInTheDocument();
  });

  it('no permite al colaborador entrar a la sección', async () => {
    mockApi({ ...signedInAs(collaborator), 'GET /api/projects': [], 'GET /api/me/tasks': [] });
    renderApp('/carga-equipo');
    expect(await screen.findByRole('link', { name: 'Proyectos' })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Carga de equipo' })).not.toBeInTheDocument();
  });
});

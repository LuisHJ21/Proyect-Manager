import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestApp, type TestCtx } from './helpers/testApp';

describe('GET /api/team-workload', () => {
  let ctx: TestCtx;
  beforeEach(async () => { ctx = await createTestApp(); });
  afterEach(() => ctx.close());

  it('solo el PM puede consultar las asignaciones de proyectos activos', async () => {
    const pm = await ctx.makeUser({ role: 'PM' });
    const ana = await ctx.makeUser({ role: 'COLLABORATOR', name: 'Ana' });
    const project = await ctx.makeProject({ name: 'Portal', members: [ana] });
    const task = await ctx.makeTask(project.id, { title: 'Diseño', assignees: [ana] });
    expect((await ctx.as(ana).get('/api/team-workload')).statusCode).toBe(403);
    expect((await ctx.anon.get('/api/team-workload')).statusCode).toBe(401);
    const body = (await ctx.as(pm).get('/api/team-workload')).json();
    expect(body.projects).toEqual(expect.arrayContaining([expect.objectContaining({ id: project.id })]));
    expect(body.users).toEqual(expect.arrayContaining([expect.objectContaining({ id: ana.id, projectIds: [project.id] })]));
    expect(body.tasks).toEqual(expect.arrayContaining([expect.objectContaining({ id: task.id, assigneeIds: [ana.id] })]));
  });
});

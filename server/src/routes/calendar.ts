import { ACTIVE_PROJECT_STATUS, calendarRangeSchema } from '@pm/shared';
import { readBody, readQuery, type App, type Ctx } from '../http';
import { requireUser } from '../auth/guards';
import { leafWhere } from '../domain/wbs';

export function calendarRoutes(app: App) {

  app.get('/api/calendar', async (c) => {
    const { prisma } = c.var.deps;
    const user = requireUser(c);
    const { from, to } = calendarRangeSchema.parse(readQuery(c));
    const isPm = user.role === 'PM';

    const activeProject = { status: { in: [...ACTIVE_PROJECT_STATUS] } };
    const memberOf = { ...activeProject, members: { some: { userId: user.id } } };
    // El colaborador ve sus tareas; el observador, todas las de sus proyectos.
    const taskScope = isPm
      ? { project: activeProject }
      : user.role === 'OBSERVER'
        ? { project: memberOf }
        : { project: activeProject, assignees: { some: { userId: user.id } } };
    const projectName = { project: { select: { name: true } } };

    const [tasks, milestones, meetings, undated] = await Promise.all([
      prisma.task.findMany({
        where: { ...taskScope, ...leafWhere, dueDate: { gte: from, lte: to } },
        include: { ...projectName, assignees: { include: { user: { select: { id: true, name: true } } } } },
        orderBy: { dueDate: 'asc' },
      }),
      prisma.milestone.findMany({
        where: {
          dueDate: { gte: from, lte: to },
          project: isPm ? activeProject : memberOf,
        },
        include: projectName,
        orderBy: { dueDate: 'asc' },
      }),
      user.role === 'OBSERVER' ? Promise.resolve([]) : prisma.meeting.findMany({
        where: {
          date: { gte: from, lte: to },
          project: isPm ? activeProject : memberOf,
          ...(isPm ? {} : { attendees: { some: { userId: user.id } } }),
        },
        select: { id: true, title: true, date: true, projectId: true, projectIds: true, project: { select: { name: true } }, attendees: { where: { userId: { not: null } }, select: { userId: true } } },
        orderBy: { date: 'asc' },
      }),
      prisma.task.findMany({
        where: { ...taskScope, ...leafWhere, dueDate: null, status: { not: 'DONE' } },
        include: projectName,
        orderBy: { createdAt: 'asc' },
      }),
    ]);

    return c.json({
      tasks: tasks.map((t) => ({
        id: t.id,
        title: t.title,
        dueDate: t.dueDate,
        status: t.status,
        projectId: t.projectId,
        projectName: t.project.name,
        assignees: t.assignees.map((a) => a.user),
      })),
      milestones: milestones.map((m) => ({
        id: m.id,
        name: m.name,
        dueDate: m.dueDate,
        status: m.status,
        projectId: m.projectId,
        projectName: m.project.name,
      })),
      meetings: meetings.map((m) => ({
        id: m.id,
        title: m.title,
        date: m.date,
        projectId: m.projectId,
        projectIds: m.projectIds.length ? m.projectIds : [m.projectId],
        projectName: m.project.name,
        attendeeIds: m.attendees.flatMap((a) => a.userId ? [a.userId] : []),
      })),
      undated: undated.map((t) => ({ id: t.id, title: t.title, status: t.status, projectId: t.projectId, projectName: t.project.name })),
    });
  });
}

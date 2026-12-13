import { lazy, type ComponentType } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { HomeRedirect, RequireAuth, RequirePm, RequireTaskRunner } from './auth/RequireAuth';
import { AppLayout } from './components/AppLayout';
import { ChangePasswordPage, LoginPage, SetupPage } from './pages/AuthPages';
import { ProjectLayout, ProjectSection } from './pages/project/ProjectLayout';

/** Cada página se descarga al visitarla; los layouts muestran un esqueleto mientras tanto. */
const page = <M, K extends keyof M>(load: () => Promise<M>, name: K) => lazy(() => load().then((m) => ({ default: m[name] as ComponentType<any> })));

const CalendarPage = page(() => import('./pages/Calendar'), 'CalendarPage');
const DashboardPage = page(() => import('./pages/Dashboard'), 'DashboardPage');
const MyTasksPage = page(() => import('./pages/MyTasks'), 'MyTasksPage');
const UsersPage = page(() => import('./pages/Users'), 'UsersPage');
const TeamWorkloadPage = page(() => import('./pages/TeamWorkload'), 'TeamWorkloadPage');
const MeetingsHubPage = page(() => import('./pages/MeetingsHub'), 'MeetingsHubPage');
const LessonsLibraryPage = page(() => import('./pages/Lessons'), 'LessonsLibraryPage');
const ProjectListPage = page(() => import('./pages/project/ProjectList'), 'ProjectListPage');
const CharterPage = page(() => import('./pages/project/Charter'), 'CharterPage');
const ChangeRequestsPage = page(() => import('./pages/project/ChangeRequests'), 'ChangeRequestsPage');
const DeliverablesPage = page(() => import('./pages/project/Deliverables'), 'DeliverablesPage');
const ClosurePage = page(() => import('./pages/project/Closure'), 'ClosurePage');
const StatusReportsPage = page(() => import('./pages/project/StatusReports'), 'StatusReportsPage');
const StatusReportPage = page(() => import('./pages/project/StatusReports'), 'StatusReportPage');
const MeetingsPage = page(() => import('./pages/project/Meetings'), 'MeetingsPage');
const MeetingPage = page(() => import('./pages/project/Meetings'), 'MeetingPage');
const RequirementsPage = page(() => import('./pages/project/Requirements'), 'RequirementsPage');
const LessonsPage = page(() => import('./pages/project/Lessons'), 'LessonsPage');
const ActivityPage = page(() => import('./pages/project/Activity'), 'ActivityPage');
const IncidentsPage = page(() => import('./pages/project/Incidents'), 'IncidentsPage');
const PerformancePage = page(() => import('./pages/project/Performance'), 'PerformancePage');
const AttachmentsPage = page(() => import('./pages/project/AttachmentsPage'), 'AttachmentsPage');
const BudgetPage = page(() => import('./pages/project/BudgetPage'), 'BudgetPage');
const RisksPage = page(() => import('./pages/project/RisksPage'), 'RisksPage');
const StakeholdersPage = page(() => import('./pages/project/StakeholdersPage'), 'StakeholdersPage');
const SummaryPage = page(() => import('./pages/project/Summary'), 'SummaryPage');
const TaskDetailPage = page(() => import('./pages/project/TaskDetail'), 'TaskDetailPage');
const MilestonesPage = page(() => import('./components/project/PlanningPanels'), 'MilestonesPage');
const TasksPage = page(() => import('./pages/project/Tasks'), 'TasksPage');

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/configuracion-inicial" element={<SetupPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/cambiar-contrasena" element={<ChangePasswordPage />} />
        <Route element={<AppLayout />}>
          <Route index element={<HomeRedirect />} />
          <Route path="/proyectos" element={<ProjectListPage />} />
          <Route path="/lecciones" element={<LessonsLibraryPage />} />
          <Route path="/reuniones" element={<MeetingsHubPage />} />
          <Route path="/proyectos/:id" element={<ProjectLayout />}>
            <Route index element={<Navigate to="resumen" replace />} />
            <Route path="resumen" element={<SummaryPage />} />
            <Route path="acta" element={<CharterPage />} />
            <Route path="tareas" element={<TasksPage />} />
            <Route path="edt" element={<TasksPage forcedView="edt" />} />
            <Route path="cronograma" element={<TasksPage forcedView="cronograma" />} />
            <Route path="hitos" element={<MilestonesPage />} />
            <Route path="tareas/:taskId" element={<TaskDetailPage />} />
            <Route path="anexos" element={<AttachmentsPage />} />
            <Route path="lecciones" element={<LessonsPage />} />
            <Route element={<ProjectSection section="incidents" />}>
              <Route path="incidentes" element={<IncidentsPage />} />
            </Route>
            <Route element={<ProjectSection section="stakeholders" />}>
              <Route path="interesados" element={<StakeholdersPage />} />
            </Route>
            <Route element={<ProjectSection section="risks" />}>
              <Route path="riesgos" element={<RisksPage />} />
            </Route>
            <Route element={<ProjectSection section="budget" />}>
              <Route path="presupuesto" element={<BudgetPage />} />
            </Route>
            <Route element={<ProjectSection section="performance" />}>
              <Route path="desempeno" element={<PerformancePage />} />
            </Route>
            <Route element={<ProjectSection section="changes" />}>
              <Route path="cambios" element={<ChangeRequestsPage />} />
            </Route>
            <Route element={<ProjectSection section="deliverables" />}>
              <Route path="entregables" element={<DeliverablesPage />} />
            </Route>
            <Route element={<ProjectSection section="activity" />}>
              <Route path="actividad" element={<ActivityPage />} />
            </Route>
            <Route element={<ProjectSection section="closure" />}>
              <Route path="cierre" element={<ClosurePage />} />
            </Route>
            <Route element={<ProjectSection section="reports" />}>
              <Route path="informes" element={<StatusReportsPage />} />
              <Route path="informes/:reportId" element={<StatusReportPage />} />
            </Route>
            <Route element={<ProjectSection section="requirements" />}>
              <Route path="requisitos" element={<RequirementsPage />} />
            </Route>
            <Route element={<ProjectSection section="meetings" />}>
              <Route path="reuniones" element={<MeetingsPage />} />
              <Route path="reuniones/:meetingId" element={<MeetingPage />} />
            </Route>
          </Route>
          <Route path="/calendario" element={<CalendarPage />} />
          <Route element={<RequireTaskRunner />}>
            <Route path="/mis-tareas" element={<MyTasksPage />} />
          </Route>
          <Route element={<RequirePm />}>
            <Route path="/panel" element={<DashboardPage />} />
            <Route path="/usuarios" element={<UsersPage />} />
            <Route path="/carga-equipo" element={<TeamWorkloadPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

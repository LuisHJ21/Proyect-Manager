import { useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, LogOut, Plus } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { NavLink, Outlet, useMatch, useNavigate } from "react-router-dom";
import { api } from "../api/client";
import type { Project } from "../api/types";
import { useAuth } from "../auth/AuthProvider";
import { useIsMobile } from "../lib/useIsMobile";
import { NotificationBell } from "./NotificationBell";
import { Avatar, Button, Skeleton } from "./ui";
import { ACTIVE, Brand, COLLABORATOR_LINKS, CompactSidebar, MobileNav, OBSERVER_LINKS, PM_LINKS, Sidebar, useOpenTaskCount } from "./AppNav";

const ProjectForm = lazy(() => import("./project/ProjectForm").then((m) => ({ default: m.ProjectForm })));

export function AppLayout() {
  const { user, isPm, logout } = useAuth();
  const isMobile = useIsMobile();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [creating, setCreating] = useState(false);
  // Dentro de un proyecto el menú general se compacta y la franja de «Nuevo proyecto» se oculta.
  const inProject = useMatch("/proyectos/:id/*") !== null;

  const projects = useQuery({
    queryKey: ["projects"],
    queryFn: () => api<Project[]>("/api/projects"),
  });
  const openTasks = useOpenTaskCount();
  const links = isPm
    ? PM_LINKS
    : user?.role === "OBSERVER"
      ? OBSERVER_LINKS
      : COLLABORATOR_LINKS;
  const activeProjects =
    projects.data?.filter((p) => ACTIVE.has(p.status)) ?? [];
  // El observador no puede recibir avisos: no se le asigna nada ni comenta.
  const showBell = user?.role !== "OBSERVER";

  return (
    <div className="flex min-h-screen bg-page">
      {!isMobile &&
        (inProject ? (
          <CompactSidebar
            links={links}
            openTasks={openTasks}
            showBell={showBell}
          />
        ) : (
          <Sidebar
            links={links}
            openTasks={openTasks}
            projects={activeProjects}
            showBell={showBell}
          />
        ))}
      <div className="flex min-w-0 flex-1 flex-col">
        {isMobile && (
          <header className="flex min-w-0 items-center justify-between gap-2 border-b border-line bg-sidebar px-3 py-3 sm:px-4">
            <Brand />
            <div className="flex shrink-0 items-center gap-1">
              {isPm && !inProject && (
                <button
                  type="button"
                  aria-label="Nuevo proyecto"
                  onClick={() => setCreating(true)}
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg bg-primary text-white hover:bg-primary-hover"
                >
                  <Plus size={18} aria-hidden="true" />
                </button>
              )}
              {showBell && <NotificationBell />}
              {user && <Avatar name={user.name} />}
              <NavLink
                to="/cambiar-contrasena"
                aria-label="Cambiar mi contraseña"
                className="flex h-10 w-10 items-center justify-center rounded-lg text-ink-nav hover:bg-raised"
              >
                <KeyRound size={18} aria-hidden="true" />
              </NavLink>
              <button
                type="button"
                aria-label="Cerrar sesión"
                onClick={() => void logout()}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg text-ink-nav hover:bg-raised"
              >
                <LogOut size={18} aria-hidden="true" />
              </button>
            </div>
          </header>
        )}
        {isPm && !inProject && !isMobile && (
          <div className="flex justify-end border-b border-line px-4 py-3 md:px-8">
            <Button onClick={() => setCreating(true)}>
              <Plus size={16} aria-hidden="true" />
              Nuevo proyecto
            </Button>
          </div>
        )}
        <main
          className={`min-w-0 flex-1 p-4 md:p-8 ${isMobile ? "pb-24" : ""}`}
        >
          <Suspense fallback={<Skeleton className="h-64" />}>
            <Outlet />
          </Suspense>
        </main>
      </div>
      {isMobile && <MobileNav links={links} openTasks={openTasks} />}
      {creating && (
        <Suspense fallback={null}>
          <ProjectForm
            onClose={() => setCreating(false)}
            onSaved={(project) => {
              setCreating(false);
              void queryClient.invalidateQueries({ queryKey: ["projects"] });
              void queryClient.invalidateQueries({ queryKey: ["dashboard"] });
              navigate(`/proyectos/${project.id}/resumen`);
            }}
          />
        </Suspense>
      )}
    </div>
  );
}

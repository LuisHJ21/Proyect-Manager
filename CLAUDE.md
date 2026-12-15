# Gestor de proyectos PMBOK 7

Aplicación web para que un Project Manager gestione sus proyectos según PMBOK 7. Interfaz y documentación en español.

## Estado actual del trabajo

La migración a Netlify y Supabase está terminada y fusionada en `main`. La aplicación corre en Netlify (interfaz estática y una Netlify Function), con API en Hono, PostgreSQL y Storage de Supabase, e inicio de sesión propio.

La hoja de ruta es `docs/guia-implementacion-pmbok.md` (correcciones C1…C13 y funciones F1…F18). Está completa: F14 (adquisiciones) se descartó y F17 se sustituyó por la pausa por prioridad. El respaldo propio es `npm run backup` (base y anexos; el README explica cómo restaurarlo). Cada bloque tiene su especificación en `docs/superpowers/specs/` y su plan en `docs/superpowers/plans/`.

## Estructura

- `client/`: React 19, Vite, Tailwind 4, React Router 7, TanStack Query. Pruebas con Vitest y Testing Library.
- `server/`: API, Prisma. Reglas de negocio puras en `server/src/domain/`, rutas en `server/src/routes/`, pruebas en `server/tests/`.
- `shared/`: esquemas Zod, enumeraciones, etiquetas (`LABELS`), fechas y dinero. Lo usan cliente y servidor.
- `e2e/`: flujo completo con Playwright (usa Microsoft Edge).
- `docs/superpowers/specs` y `docs/superpowers/plans`: una especificación y un plan por cada bloque de trabajo.

## Comandos

```bash
npm install            # instala los tres paquetes
npm run start          # API e interfaz en http://localhost:3080 (requiere npm run build antes)
npm test               # shared, server y client
npm test -w server     # solo un paquete
npx vitest run tests/auth.test.ts   # un archivo (desde server/ o client/)
npm run build          # compila cliente y servidor
npm run test:e2e       # requiere npm run build antes
npm run backup         # respaldo de la base y los anexos (Docker)
```

Las pruebas del servidor necesitan PostgreSQL: `docker compose up -d` y la variable `TEST_DATABASE_URL` (ver `.env.example`). La integración continua (`.github/workflows/ci.yml`) corre `npm test` y `npm run build` en cada pull request y en cada push a `main`.

## Reglas del proyecto

- Pruebas primero: escribe la prueba, mírala fallar, implementa, mírala pasar. No des una tarea por terminada sin ejecutar las pruebas que el plan indica.
- Todos los permisos se validan en el servidor. La API nunca envía a un colaborador costos, presupuesto, riesgos ni interesados; hay pruebas que lo comprueban y deben seguir pasando.
- Errores de la API: `{ error: { code, message, fields?, details? } }`, con `AppError` de `server/src/errors.ts` y mensajes en español.
- Validación con los esquemas de `shared/src/schemas.ts`; no dupliques reglas en el cliente o en las rutas.
- Dinero en centavos enteros (`BigInt` en la base, `number` en la API). Fechas de planificación como texto `YYYY-MM-DD`.
- Los textos con formato se limpian en el servidor con `sanitizeRichText`.
- Un proyecto cerrado es de solo lectura: toda ruta de escritura nueva debe quedar cubierta por `closedGuard` y su prueba de cobertura.
- Nunca edites una migración de Prisma ya aplicada; crea una nueva.
- No guardes estado en memoria entre peticiones: la API corre en funciones sin servidor.
- Secretos solo en `.env` (ignorado por git) y en las variables de Netlify. La clave de servicio de Supabase no debe aparecer en `client/`.
- Commits pequeños, uno por tarea, con prefijos `feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:` y mensaje en español.
- Trabaja en una rama por bloque, no en `main`. Un push a `main` puede desplegar en producción y aplicar migraciones en Supabase: súbelo solo cuando el responsable lo pida.
- Toda tabla nueva necesita RLS activado en su migración (lo comprueba `server/tests/rls.test.ts`). Toda ruta nueva debe quedar clasificada en `server/tests/accessMatrix.test.ts` y en la bitácora (`server/src/activity/table.ts` o `NOT_LOGGED`).

## Cómo continuar

Para un bloque nuevo de la hoja de ruta: escribe la especificación, luego el plan, y ejecútalo tarea por tarea marcando cada casilla. Si una decisión no está en la especificación ni en el plan, pregunta antes de inventarla. Crear cuentas, cargar variables y desplegar lo hace el responsable; guíalo paso a paso.

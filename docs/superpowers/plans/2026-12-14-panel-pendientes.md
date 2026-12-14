# Plan: panel pendientes (F24, F20, F16, CPI/SPI)

Especificación: `docs/superpowers/specs/2026-12-14-panel-pendientes-design.md`. Rama: `panel-pendientes`.

- [x] **1. Dominio (F24 y CPI/SPI).** Pruebas en `server/tests/domain/dashboard.test.ts`; luego `buildDashboard`: `paused`, salud y presupuesto nulos en pausados, orden, `pausedProjects`, `cpi`, `spi`, `indexMin`. Commit `feat:`.
- [x] **2. Ruta (F20).** Prueba de `GET /api/dashboard?scope=mine`; luego el filtro por miembro en `server/src/routes/dashboard.ts`. Commit `feat:`.
- [x] **3. Cliente.** Pruebas en `client/tests/dashboard.test.tsx`; luego tipos, insignia y nota de pausa, columna de índices, conmutador con `?vista=mios`, estado vacío propio y encabezado sin saludo (borrar `greeting`). Commit `feat:`.
- [ ] **4. Verificación.** `npm test`, `npm run build`, `npm run test:e2e` y revisión en el navegador a 360 px y 1440 px.

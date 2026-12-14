# Plan: respaldo propio

Especificación: `docs/superpowers/specs/2026-12-14-respaldo-propio-design.md`. Rama: `respaldo-propio`.

- [x] **1. Funciones puras con pruebas.** `server/src/backup/backup.ts`: `backupFolderName(fecha)`, `dockerReachableUrl(url)` y `listBucketFiles(bucket)`. Pruebas en `server/tests/backup.test.ts`: verlas fallar, implementar, verlas pasar. Commit `feat:`.
- [x] **2. Comando.** `server/scripts/backup.ts` (volcado con Docker, descarga de anexos, resumen), scripts `backup` en `server/package.json` y en la raíz, `respaldos/` en `.gitignore`. Probarlo a mano contra la base local. Commit `feat:`.
- [x] **3. Documentación.** README: sección de respaldos con el comando y los pasos de restauración. CLAUDE.md: quitar el respaldo de lo pendiente. Commit `docs:`.
- [x] **4. Verificación.** `npm test -w server`, `npm run build`.

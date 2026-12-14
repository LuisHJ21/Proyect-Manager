# Panel: proyectos en pausa, «Mis proyectos», CPI/SPI y sin saludo

Cierra los hallazgos F24, F20 (solo el filtro), F16 y la parte de valor ganado del punto 6 de la crítica del panel (`client/.impeccable/critique/`). Decisiones tomadas con el responsable el 2026-12-14.

## F24: proyectos en pausa

- En la tabla «Salud de los proyectos» los proyectos en pausa van **al final**, con la insignia neutra «En pausa» en lugar del semáforo de salud.
- No cuentan como «en riesgo», «en atención» ni «sobre presupuesto», ni en los indicadores ni en la nota del indicador de presupuesto.
- «Proyectos activos» cuenta solo los que no están en pausa; su nota añade «· N en pausa» cuando hay alguno.
- El panel muestra su estado vacío solo si no hay ningún proyecto activo ni en pausa. Si todos están en pausa, el panel se ve con la tabla.
- No cambia nada más: sus alertas y tareas vencidas siguen apareciendo como hoy, y ya no suman horas a la carga semanal (etapa 8).

API: cada fila de `projects` añade `paused: boolean`; en las pausadas `health` es `null` y `overBudget` es `false`. `totals` añade `pausedProjects`.

## F20: «Mis proyectos»

- Un conmutador «Todos / Mis proyectos» en el encabezado del panel. «Mis proyectos» son los proyectos activos de los que el usuario es miembro.
- Se guarda en la dirección (`/panel?vista=mios`), así un enlace o recargar la página lo conservan. Sin parámetro, «Todos».
- Filtra el panel entero (indicadores, alertas, salud, carga e hitos), porque el servidor arma el panel solo con esos proyectos: `GET /api/dashboard?scope=mine`. Cualquier otro valor de `scope` se trata como «todos».
- Con «Mis proyectos» y ningún proyecto propio, el estado vacío dice «No eres miembro de ningún proyecto activo» con un enlace a «Ver todos».
- Posponer alertas queda fuera.

## Punto 6: CPI y SPI en la tabla de salud

- Cada fila muestra `CPI 0,95 · SPI 1,02` (con `—` si no hay datos para calcularlos), en una columna «CPI · SPI» en pantalla ancha y en una tercera línea en la tarjeta estrecha.
- Un índice por debajo del umbral del proyecto (`healthIndexMin`, en centésimas) va en rojo y en negrita; el resto, en el color normal.
- API: cada fila añade `cpi`, `spi` (`number | null`) e `indexMin` (umbral como fracción, 0,9 por defecto). En las pausadas también se muestran.
- La nota de criterios bajo la tabla explica el rojo de los índices y que los pausados van al final sin semáforo.
- La vista de cartera queda fuera, para otra especificación.

## F16: sin saludo

El encabezado del panel pasa a «Panel» con la fecha larga como descripción. Se borra `greeting()` y su prueba; `longDate()` se queda.

## Pruebas

- Servidor, `server/tests/domain/dashboard.test.ts`: los pausados van al final con `paused`, `health: null` y `overBudget: false`; los totales los excluyen; `pausedProjects`; `cpi`, `spi` e `indexMin` por fila.
- Servidor, prueba de ruta: `scope=mine` solo trae proyectos donde el usuario es miembro.
- Cliente, `client/tests/dashboard.test.tsx`: insignia «En pausa» y nota del indicador; índices en rojo bajo el umbral; el conmutador cambia la dirección y la petición; estado vacío de «Mis proyectos»; el encabezado no tiene saludo.

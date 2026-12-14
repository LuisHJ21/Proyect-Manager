# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Herramienta interna de una sola organización. No se vende ni se ofrece a terceros.

- **Project Manager:** hoy hay uno, pero el rol admite varios. Planifica, controla y rinde cuentas de todos los proyectos, y además ejecuta tareas propias de coordinación. Su trabajo diario: revisar el panel general, mantener el cronograma, registrar riesgos, cambios e incidentes, y preparar informes de estado.
- **Colaborador:** miembro del equipo. Ve solo sus tareas y los proyectos de los que es miembro, y actualiza su estado, avance, pasos y horas. También reporta incidentes y propone cambios.
- **Observador:** acceso puntual de solo lectura para alguien externo al equipo, como gerencia o un interesado. Lee resumen, acta, hitos, tareas, entregables, lecciones e informes de estado, sin montos.

No hay un dispositivo dominante: cada persona usa computadora o celular según lo que tenga a mano. Ambos formatos importan por igual para los tres perfiles.

## Product Purpose

Gestionar los proyectos de la organización según PMBOK 7, cubriendo sus ocho dominios de desempeño en una sola aplicación web.

Sustituye a MS Project u otra herramienta formal que no encajaba con PMBOK 7 ni con la forma de trabajar del equipo. El éxito es que el PM planifique, controle y cierre los proyectos aquí, sin herramientas paralelas, y que el equipo mantenga sus tareas al día.

## Positioning

Está hecha para cómo trabaja esta organización y no para un caso genérico:

- Un PM que también ejecuta trabajo.
- Gerencia que cambia las prioridades a menudo: existe la pausa por prioridad con reprogramación, en lugar de fases con puerta o iteraciones ágiles.
- Un equipo que no trabaja por sprints.
- Proyectos que empiezan de cero, sin plantillas.

Los datos sensibles (costos, presupuesto, riesgos, interesados) solo llegan al PM. Esa regla se valida en el servidor, no solo se oculta en la interfaz.

## Operating Context

- **Flujo del PM:**
  1. Crea el proyecto y redacta y aprueba el acta (queda una versión congelada).
  2. Arma la EDT y el cronograma con dependencias.
  3. Fija la línea base.
  4. Durante la ejecución mide valor ganado y salud, y gestiona riesgos, incidentes, cambios y decisiones.
  5. Emite informes de estado periódicos y cierra el proyecto con su informe y sus lecciones aprendidas.
- **Flujo del colaborador:** entra por «Mis tareas» y el calendario, actualiza el avance y registra horas.
- **Interrupciones típicas:** gerencia prioriza otro proyecto, así que el PM pausa uno y luego lo reanuda corriendo el cronograma.
- **Entorno:** zona horaria America/Lima, montos en la moneda de cada proyecto y textos con formato básico (negrita, cursiva, títulos, listas).

## Capabilities and Constraints

- Aplicación web desplegada en Netlify, con la base de datos y los anexos en Supabase y un inicio de sesión propio.
- **Funciones existentes:**
  - Panel general, calendario y «Mis tareas».
  - Acta con versiones y objetivos.
  - EDT de hasta 4 niveles.
  - Dependencias FS/SS/FF/SF con desfase y ruta crítica.
  - Horas y capacidad.
  - Presupuesto por categoría con reservas.
  - Valor ganado: CPI, SPI, EAC, VAC, TCPI y curva S.
  - Riesgos con matriz 5×5 y supuestos.
  - Incidentes, cambios y decisiones.
  - Interesados, con involucramiento y matriz RACI.
  - Plan de comunicaciones y actas de reunión.
  - Requisitos y trazabilidad.
  - Calidad.
  - Entregables con aceptación.
  - Informes de estado, cierre y lecciones aprendidas.
  - Notificaciones, bitácora de actividad y exportación CSV.
- **Fuera de alcance por decisión:**
  - Adquisiciones.
  - Plantillas.
  - Fases con puerta.
  - Iteraciones ágiles.
  - Correo electrónico (los avisos son dentro de la aplicación).
- **Terminología:** se usan los términos de PMBOK en español: acta de constitución, EDT, línea base, valor ganado, interesados, entregables, lecciones aprendidas, control de cambios. Los perfiles se llaman «Project Manager», «Colaborador» y «Observador».
- **Un proyecto cerrado es de solo lectura.**

## Brand Commitments

- Nombre: la interfaz muestra la marca «JL. | PMCORE»; el título de la pestaña del navegador es «Gestor de proyectos».
- Toda la interfaz y la documentación están en español, con mensajes claros y sin jerga técnica fuera de los términos de PMBOK.

## Evidence on Hand

- Hoja de ruta y decisiones de producto: `docs/guia-implementacion-pmbok.md`.
- Especificaciones de cada bloque: `docs/superpowers/specs/`.
- No hay testimonios, métricas de uso ni capturas publicadas. No inventarlos.

## Product Principles

1. **Una sola fuente de verdad.** Si el PM necesita otra herramienta en paralelo, la aplicación falló.
2. **Cada perfil ve lo que le toca.** Ocultar en la interfaz no basta: lo que un perfil no debe ver no sale del servidor.
3. **PMBOK 7 aplicado, no recitado.** Cada función existe porque el equipo la usa; lo que no encaja con su forma de trabajar se descarta o se sustituye.
4. **Los números deben ser fiables.** Indicadores, salud y valor ganado se calculan con reglas probadas, y los informes emitidos quedan congelados.
5. **Funciona igual en computadora y en celular.**

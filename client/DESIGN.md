---
name: PMCORE
description: Gestor de proyectos PMBOK 7, oscuro, sobrio y trazable.
colors:
  night-page: "#0c1425"
  night-sidebar: "#101a30"
  slate-surface: "#17233b"
  slate-raised: "#202f4d"
  steel-line: "#334360"
  steel-control: "#53627c"
  chalk-ink: "#f4f4f5"
  chalk-nav: "#d4d4d8"
  chalk-soft: "#a1a1aa"
  ledger-indigo: "#625ee1"
  ledger-indigo-hover: "#7874f0"
  pale-indigo-link: "#c5c7ff"
  active-indigo: "#343d73"
  survey-mint: "#75ddc9"
  risk-bg: "#451a03"
  risk-fg: "#fdba8c"
  warn-bg: "#422006"
  warn-fg: "#fde68a"
  ok-bg: "#064e3b"
  ok-fg: "#a7f3d0"
  info-bg: "#263765"
  info-fg: "#c5c7ff"
  danger: "#b91c1c"
  danger-hover: "#991b1b"
  series-pv: "#3987e5"
  series-ev: "#199e70"
  series-ac: "#d95926"
typography:
  display:
    fontFamily: "Space Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "-0.025em"
  headline:
    fontFamily: "Space Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: 1.55
  figure:
    fontFamily: "Space Grotesk Variable, Inter Variable, system-ui, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: 1.33
    fontFeature: "tnum"
  body:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.43
    fontFeature: "tnum"
  label:
    fontFamily: "Inter Variable, system-ui, sans-serif"
    fontSize: "12px"
    fontWeight: 600
    lineHeight: 1.33
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.ledger-indigo}"
    textColor: "{colors.chalk-ink}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.ledger-indigo-hover}"
  button-secondary:
    backgroundColor: "{colors.slate-surface}"
    textColor: "{colors.chalk-ink}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "40px"
  button-secondary-hover:
    backgroundColor: "{colors.slate-raised}"
  button-danger:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.chalk-ink}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "40px"
  button-danger-hover:
    backgroundColor: "{colors.danger-hover}"
  button-ghost:
    textColor: "{colors.chalk-nav}"
    rounded: "{rounded.lg}"
    padding: "0 14px"
    height: "40px"
  button-ghost-hover:
    backgroundColor: "{colors.slate-raised}"
  input:
    backgroundColor: "{colors.slate-surface}"
    textColor: "{colors.chalk-ink}"
    rounded: "{rounded.lg}"
    padding: "8px 12px"
  card:
    backgroundColor: "{colors.slate-surface}"
    rounded: "{rounded.xl}"
    padding: "20px"
  badge-neutral:
    backgroundColor: "{colors.slate-raised}"
    textColor: "{colors.chalk-nav}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  badge-danger:
    backgroundColor: "{colors.risk-bg}"
    textColor: "{colors.risk-fg}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  nav-link:
    textColor: "{colors.chalk-nav}"
    rounded: "{rounded.lg}"
    padding: "0 12px"
    height: "40px"
  nav-link-active:
    backgroundColor: "{colors.active-indigo}"
    textColor: "{colors.pale-indigo-link}"
  dialog:
    backgroundColor: "{colors.slate-surface}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

# Design System: PMCORE

## Overview

**Creative North Star: "La bitácora de obra"**

PMCORE es el cuaderno de trabajo del proyecto: un registro serio y ordenado donde cada tarea, riesgo, cambio y decisión queda anotado y se puede rastrear. La interfaz funciona como un buen cuaderno de obra, con páginas oscuras y tranquilas, letra legible y anotaciones en color solo donde algo exige atención. No decora ni vende; deja que los datos del proyecto lleven el peso.

El fondo azul marino profundo baja la fatiga en jornadas largas. Los tonos de superficie apilan las capas: página, barra lateral, tarjeta y elemento elevado. El índigo marca la acción y la selección; el verde menta del punto de la marca es la única nota personal. Los colores de estado (riesgo, atención, en curso, información) son anotaciones al margen: fondos oscuros con texto claro del mismo matiz, nunca rellenos saturados.

Este sistema rechaza tres cosas. La primera, el aspecto de MS Project: grillas grises densas y menús de escritorio antiguo. La segunda, el SaaS genérico: degradados, tarjetas brillantes, ilustraciones de personajes y tono de marketing dentro de la aplicación. La tercera, el color decorativo que compite con los estados. La aplicación es solo oscura: no se improvisan pantallas claras.

**Key Characteristics:**
- Tema oscuro único (`color-scheme: dark`) con profundidad por capas de tono.
- Un solo color de acción (índigo) y un solo acento de marca (menta).
- Estados como anotaciones: fondo oscuro con texto claro del mismo matiz.
- Cifras tabulares en toda la aplicación, porque es un registro de números.
- Densidad de herramienta de trabajo: texto base de 14 px y controles de 40 px.

## Colors

La paleta es una noche azul marino con tinta de tiza, un índigo de trabajo y anotaciones de estado en tonos apagados.

### Primary
- **Ledger Indigo** (#625ee1): botón primario, la acción principal de cada vista. Al pasar el cursor sube a **Ledger Indigo Hover** (#7874f0).
- **Pale Indigo Link** (#c5c7ff): enlaces, anillo de foco, borde de campo enfocado, barra de avance y texto del enlace activo en la navegación.
- **Active Indigo** (#343d73): fondo del destino activo en la navegación.

### Secondary
- **Survey Mint** (#75ddc9): solo el punto de la marca «JL.». No se usa en la interfaz de trabajo.

### Neutral
- **Night Page** (#0c1425): fondo de la página.
- **Night Sidebar** (#101a30): barra lateral, barra móvil inferior y cabecera móvil.
- **Slate Surface** (#17233b): tarjetas, campos, ventanas, menús y botón secundario.
- **Slate Raised** (#202f4d): estado hover de botones secundarios, fantasma y de navegación, insignia neutra y avisos.
- **Steel Line** (#334360): bordes de tarjeta, separadores y riel de la barra de avance.
- **Steel Control** (#53627c): bordes de campos y botones secundarios, y borde discontinuo de los estados vacíos.
- **Chalk Ink** (#f4f4f5): texto principal.
- **Chalk Nav** (#d4d4d8): texto de navegación y de botones fantasma.
- **Chalk Soft** (#a1a1aa): texto secundario, descripciones, marcadores de posición y encabezados de tabla.

### Estado
- **Riesgo / En riesgo** (fondo #451a03, texto #fdba8c): salud «En riesgo», insignias de peligro y bordes de campos inválidos (`aria-invalid`).
- **Atención** (fondo #422006, texto #fde68a): salud «Atención» y barra de avance en advertencia.
- **En curso / Correcto** (fondo #064e3b, texto #a7f3d0): salud «En curso» y estados cumplidos.
- **Información** (fondo #263765, texto #c5c7ff): insignias informativas.
- **Danger** (#b91c1c, hover #991b1b): solo para acciones destructivas (botón de eliminar y aviso de error).

### Datos
- **Series de la curva S**: PV #3987e5, EV #199e70, AC #d95926. Es una paleta categórica validada sobre Slate Surface, con ΔE 9,4 para daltonismo y contraste de al menos 3:1.
- **Colores de proyecto y avatar**: se asignan por hash en `lib/display.ts` y es el único lugar con colores hexadecimales fuera del tema, lo que vigila `theme.test.ts`.

### Named Rules
**The Margin Note Rule.** Un estado se escribe como una anotación al margen: fondo oscuro con texto claro del mismo matiz. Nunca un relleno saturado con texto blanco, que queda reservado a Danger en acciones destructivas.

**The One Ink Rule.** El índigo es el único color de acción. Si dos botones de una vista son índigo, uno de ellos debe ser secundario.

## Typography

**Fuente de títulos:** Space Grotesk Variable (con Inter Variable y system-ui de respaldo). Es geométrica y algo técnica, como la rotulación de un plano, y se aplica a `h1`, `h2`, la marca y las cifras grandes de los indicadores.
**Fuente de cuerpo:** Inter Variable (con system-ui de respaldo). Es neutra y muy legible a tamaño pequeño. Todo el cuerpo usa cifras tabulares (`font-variant-numeric: tabular-nums`) para que las columnas de montos y fechas se alineen.

### Hierarchy
- **Display** (600, 30 px, 1.2, tracking −0.025em): el título de página (`PageHeader`). Uno por vista.
- **Headline** (600, 18 px, 1.55): título de tarjeta y de ventana.
- **Figure** (600, 24 a 30 px, Space Grotesk): las cifras de los indicadores del panel y de Desempeño.
- **Body** (400, 14 px, 1.43): el texto base de toda la aplicación; los botones usan 14 px en 600.
- **Label** (600, 12 px): insignias, metadatos y encabezados de tabla, estos en mayúsculas y en Chalk Soft.

### Named Rules
**The Ledger Figures Rule.** Toda cifra (monto, fecha, porcentaje o índice) se muestra con cifras tabulares. Una columna de números que baila es un error.

## Layout

- **Estructura:** a partir de 768 px, barra lateral fija de 240 px (`w-60`) y contenido. Dentro de un proyecto, la barra se compacta a 64 px (`w-16`) con iconos de 44 px. Por debajo de 768 px (`useIsMobile`), hay una cabecera superior y una barra de navegación fija abajo, y el contenido reserva 96 px abajo para no quedar tapado.
- **Margen del contenido:** 16 px en móvil y 32 px desde 768 px.
- **Ritmo:** 20 px de relleno en las tarjetas, 12 px entre elementos de una cabecera, 16 px bajo el título de tarjeta y 24 px bajo el título de página.
- **Ancho:** el contenido se estira con el espacio disponible. Las tablas anchas se desplazan en horizontal dentro de su tarjeta y nunca desbordan la página. Las tablas que cambian de columnas según su ancho usan consultas de contenedor (`@container`), no el ancho de la ventana, porque la barra lateral reduce el espacio real.
- **Puntos de corte:** los de Tailwind (`sm` 640 px, `md` 768 px) más 768 px como frontera móvil y escritorio. Bajo 380 px se oculta el nombre de la marca.

## Elevation & Depth

La profundidad nace del tono: Night Page, luego Night Sidebar, luego Slate Surface y por último Slate Raised. Sobre eso, una elevación ligera: las tarjetas llevan una sombra mínima y lo que flota sobre el contenido lleva una sombra marcada.

### Shadow Vocabulary
- **Reposo** (`0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)`, `shadow-sm`): tarjetas.
- **Flotante** (`0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`, `shadow-lg`): menú de cuenta, panel de avisos, aviso emergente, tooltip de la curva S, tarjeta Kanban mientras se arrastra y tarjeta de inicio de sesión.
- **Modal** (`0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)`, `shadow-xl`): ventanas de diálogo y menús contextuales, sobre un velo negro al 60 %.

### Named Rules
**The Float Only Rule.** Una sombra marcada significa que el elemento está encima del contenido y se puede cerrar. Nada que esté en el flujo de la página lleva más que la sombra de reposo.

## Shapes

Las esquinas son suavemente redondeadas y crecen con el tamaño del objeto:
- **6 px** en elementos pequeños, como avisos, tooltips y filas.
- **8 px** en botones, campos, enlaces de navegación, ventanas y estados vacíos.
- **12 px** en tarjetas, paneles flotantes y esqueletos de carga.
- **16 px** en la tarjeta de inicio de sesión.
- **Pastilla completa** en insignias, barras de avance y avatares.

Los bordes son de 1 px: Steel Line en contenedores y Steel Control en controles. Los estados vacíos usan borde discontinuo. Los avatares agrupados se separan con un aro de 2 px del color de la superficie.

## Components

### Buttons
Funcionales y compactos, como herramientas sobre la mesa. Miden al menos 40 px de alto, con 14 px de relleno lateral, esquinas de 8 px y texto de 14 px en 600. El icono va a la izquierda, separado 8 px del texto. El color cambia en 150 ms.
- **Primario:** fondo Ledger Indigo con texto blanco; hover en Ledger Indigo Hover.
- **Secundario:** fondo Slate Surface, borde Steel Control y texto Chalk Ink; hover en Slate Raised.
- **Peligro:** fondo Danger con texto blanco; hover en Danger Hover.
- **Fantasma:** sin fondo, con texto Chalk Nav; hover en Slate Raised.
- **Desactivado:** opacidad del 50 % y cursor de prohibido.
- **Foco:** contorno de 2 px en Pale Indigo Link, separado 2 px.

### Inputs
Fondo Slate Surface, borde Steel Control, esquinas de 8 px y relleno de 8 × 12 px, con texto de 14 px y marcador de posición en Chalk Soft. Al enfocar, el borde y el contorno de 2 px pasan a Pale Indigo Link. Si el campo es inválido, el borde pasa a Risk FG.

### Cards
Es el contenedor de toda sección: fondo Slate Surface, borde Steel Line, esquinas de 12 px, 20 px de relleno y sombra de reposo. La cabecera opcional lleva el título (Headline) y las acciones a la derecha, y se reparte en varias líneas si no cabe.

### Badges
Pastillas de 12 px en 600 que nunca parten el texto. Hay cinco tonos (neutro, información, correcto, atención y peligro) según The Margin Note Rule. La insignia de salud añade un icono de 12 px: círculo de alerta, triángulo o círculo con visto.

### Navigation
- **Barra lateral:** enlaces de 40 px con icono y texto, y esquinas de 8 px. El enlace activo tiene fondo Active Indigo, texto Pale Indigo Link y peso 600. Un contador indica las tareas abiertas.
- **Barra compacta:** dentro de un proyecto, botones de solo icono de 44 px.
- **Móvil:** barra inferior fija en Night Sidebar con borde superior, y un menú «Más» que se despliega hacia arriba.

### Dialogs
Fondo Slate Surface, esquinas de 8 px, 16 px de relleno en móvil y 24 px desde 640 px, y sombra modal sobre un velo negro al 60 %. Miden 448 px de ancho, o 672 px en la versión ancha. El título va en Headline y las acciones abajo a la derecha.

### Progress Bar
Riel de 6 px en Steel Line con relleno Pale Indigo Link, que pasa a Warn FG en advertencia. Puede tomar el color del proyecto.

### Signature: la marca
«JL» en 24 px bold con tracking muy cerrado, seguido de un punto en Survey Mint, una barra vertical y «PMCORE» en Space Grotesk 18 px bold.

## Do's and Don'ts

### Do:
- **Do** usar solo los tokens del tema (`bg-surface`, `text-ink-soft`, `border-line`…). Los hexadecimales viven en `index.css` y en `lib/display.ts`.
- **Do** escribir los estados con la pareja fondo oscuro y texto claro del mismo matiz (`bg-risk-bg text-risk-fg`).
- **Do** mantener los controles táctiles en al menos 40 px de alto, o 44 px en la navegación compacta.
- **Do** reservar la sombra marcada (`shadow-lg`, `shadow-xl`) para lo que flota y se puede cerrar.
- **Do** usar consultas de contenedor cuando un bloque cambia de columnas según su ancho.
- **Do** respetar `prefers-reduced-motion`; las transiciones de color duran 150 ms.

### Don't:
- **Don't** imitar a MS Project: grillas grises densas, menús de escritorio o barras de herramientas con muchos iconos.
- **Don't** usar degradados, tarjetas brillantes, ilustraciones de personajes ni tono de marketing.
- **Don't** añadir color decorativo que compita con los estados de riesgo, atención y en curso.
- **Don't** crear pantallas claras ni mezclar temas: la aplicación es solo oscura.
- **Don't** usar Survey Mint fuera de la marca ni un segundo color de acción junto al índigo.
- **Don't** mostrar cifras sin `tabular-nums`.

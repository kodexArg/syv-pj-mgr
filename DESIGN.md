---
name: syv-pj-mgr
description: Gestor de personajes de Subordinación y Valor en Diseño Verde, donde la gente se elige mirando una formación.
colors:
  ink-1000: "#0c0b09"
  ink-900: "#141210"
  ink-850: "#1a1714"
  ink-600: "#3a352f"
  ink-500: "#6b6358"
  cream-100: "#f3eee4"
  cream-200: "#e4dac8"
  warm-200: "#cdbfa8"
  subtle: "#8c8273"
  green-300: "#b4be8e"
  green-400: "#97a267"
  green-500: "#7b8a4e"
  green-600: "#5e6b3a"
  green-deep: "#4a5530"
  green-neon: "#34e867"
  celeste-300: "#bcd6e8"
  celeste-500: "#8fb8d6"
  moss-900: "#1a201a"
  moss-700: "#373d35"
  moss-500: "#4e564a"
  amber-300: "#efc074"
  amber-500: "#e0a23c"
  teal-300: "#7cc4c8"
  teal-500: "#4fa6ab"
  bad: "#d9694e"
  galon: "#d4a838"
typography:
  display:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 800
    lineHeight: 1.08
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 800
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.43
    letterSpacing: "0.01em"
  prose:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "0.9375rem"
    fontWeight: 400
    lineHeight: 1.6
  label:
    fontFamily: "Nunito, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    lineHeight: 1.2
  mono:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: 1.33
    fontFeature: "\"tnum\" 1"
  rotulo:
    fontFamily: "DM Mono, ui-monospace, monospace"
    fontSize: "0.6875rem"
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: "0.12em"
  wordmark:
    fontFamily: "Saira Stencil One, DM Mono, monospace"
    fontWeight: 400
rounded:
  xs: "2px"
  sm: "4px"
  md: "6px"
  lg: "12px"
spacing:
  "1": "4px"
  "1.5": "6px"
  "2": "8px"
  "3": "12px"
  "4": "16px"
  "5": "20px"
  "6": "24px"
components:
  button-primary:
    backgroundColor: "{colors.green-500}"
    textColor: "{colors.ink-1000}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.green-400}"
  button-primary-active:
    backgroundColor: "{colors.green-600}"
  button-secondary:
    textColor: "{colors.green-300}"
    rounded: "{rounded.sm}"
    padding: "0 16px"
    height: "40px"
  chip:
    textColor: "{colors.warm-200}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 10px"
    height: "32px"
  soldier-tile:
    textColor: "{colors.warm-200}"
    rounded: "{rounded.md}"
    padding: "10px 4px 6px"
    width: "88px"
  squad-post:
    textColor: "{colors.warm-200}"
    rounded: "{rounded.md}"
    padding: "8px 4px 6px"
    height: "144px"
  step:
    textColor: "{colors.subtle}"
    typography: "{typography.label}"
    rounded: "{rounded.sm}"
    padding: "0 12px"
    height: "48px"
  person-sheet:
    backgroundColor: "{colors.ink-1000}"
    textColor: "{colors.cream-100}"
    rounded: "{rounded.lg}"
    padding: "20px"
    width: "432px"
  squad-card:
    backgroundColor: "{colors.ink-1000}"
    rounded: "{rounded.lg}"
    padding: "16px"
  army-board:
    backgroundColor: "{colors.ink-900}"
    rounded: "{rounded.lg}"
    padding: "20px"
  patent-badge:
    textColor: "{colors.green-300}"
    typography: "{typography.mono}"
    rounded: "{rounded.xs}"
    padding: "0 8px"
    height: "24px"
---

# Design System: syv-pj-mgr

## Overview

**Creative North Star: "La Formación"**

La gente se ve parada y vestida, como el juego la dibuja: elegir es mirar una formación, no leer una tabla. El mgr hereda el Diseño Verde de `syv-design-system` (noche mate, verde olivo militar de 1978, celeste y blanco institucional) y le suma un solo material propio: el muñeco plano y sin rostro, vestido con las paletas exactas de _Cadena de Mando_. Todo lo demás (íconos de puesto, galones, muestras de tono, patentes en mono) existe para que ese muñeco se lea rápido y se ubique en un puesto sin cambiar de página.

La interfaz es un banco de trabajo de escritorio para sesiones largas: densa, oscura y callada, con el color reservado para lo que significa algo (el ejército, el estado del puesto, el tono real de una prenda). La profundidad no viene de sombras sino de un halo radial descentrado, una hairline de 1.5px y radios chicos. Se rechaza la lista de texto con columnas, el neón como color de interfaz y cualquier rostro o ilustración que el juego no dibuje.

**Key Characteristics:**
- Muñeco antes que fila: cada persona se muestra de pie sobre una línea de suelo.
- Ícono antes que palabra: insignias en el idioma de Cuerpo, Mente y Alma (grilla 24, trazo 1.7, relleno al 16%) para puestos, grados y prendas.
- Color con significado: celeste Confederación, rojo tierra Ejército Rojo, ámbar para lo que no cumple, dorado de galón para el grado.
- Todo en minúscula; cifras, patentes y contadores en DM Mono tabular.
- Plano y mate: hairline de 1.5px, halo radial, cero sombras de elevación.

## Colors

Paleta cerrada de noche cálida: tintas casi negras, crema para el texto, verde olivo como única voz de acción, y dos colores de bando que nunca se usan para otra cosa.

### Primary
- **Verde olivo** (#7b8a4e, `--color-accent`): acción primaria, puesto apto, chip y paso activos (borde lleno y fondo al 12-16%).
- **Olivo claro** (#97a267, `--color-accent-hover`): hover del botón primario y anillo de foco global.
- **Olivo prensado** (#5e6b3a, `--color-accent-press`): estado presionado.
- **Olivo suave** (#b4be8e, `--color-accent-soft`): texto de acento sobre oscuro, sobrenombre, patente, paso listo, anillo de foco de los componentes propios.

### Secondary
- **Celeste Confederación** (#8fb8d6, `--color-confederacion`): punto de bando, halo `luz-celeste` de fichas y tarjetas confederadas; también `--color-info` y `--color-alma`.
- **Rojo tierra** (#d9694e, `--color-rojo`): punto de bando y halo `luz-rojo` del Ejército Rojo; también `--color-danger`. Nunca rojo puro.

### Tertiary
- **Ámbar** (#e0a23c, `--color-warning`): insignia de grado sobre el muñeco, puesto que no cumple (borde al 60%), tono sin traducción al juego (contorno punteado), atributo cuerpo.
- **Petróleo** (#4fa6ab, `--color-mente`): solo el atributo mente.
- **Galón** (#d4a838): el dorado de galones y emblemas dentro del muñeco; pertenece a la paleta del juego, no a la interfaz.

### Neutral
- **Lienzo** (#0c0b09, `--color-canvas`): fondo de página y de las piezas apoyadas (ficha, tarjeta de escuadra, puesto lleno).
- **Superficie** (#141210, `--color-surface`) y **Realzada** (#1a1714, `--color-raised`): paneles de ejército, filas activas, diálogos.
- **Banda musgo** (#1a201a, `--color-band`): pie del degradé del escenario del muñeco.
- **Crema** (#f3eee4, `--color-ink`): texto principal. **Pergamino** (#e4dac8, `cream-200`): solo la historia en prosa.
- **Arena** (#cdbfa8, `--color-muted`): texto secundario. **Arena apagada** (`color-mix(in oklab, warm-200 70%, ink-1000)`, ≈#8c8273, `--color-subtle`): metadatos, contadores, rótulos.
- **Hairline** (#3a352f, `--color-line`) y **Hairline musgo** (#4e564a, `--color-line-strong`): bordes, línea de suelo, hover de borde, bordes punteados de lo vacío.

### Paletas del juego
Piel, pelo y telas llegan de la API (`GET /meta/uniforme/paletas`, en `src/lib/paletas.svelte.ts`); `COLORES_DE_PIEZA` de `src/lib/apariencia.ts` completa las piezas fijas. Son datos del juego, no tokens de interfaz: se dibujan tal cual en el muñeco y en las muestras de tono, y nunca se usan para pintar controles. Un valor que no está en la paleta (`enJuego: false`) se muestra vacío con contorno ámbar punteado; si la API no entrega las paletas, `ApiAlert` lo dice en rojo. Los nombres visibles de rangos, facciones y ejércitos salen de `/meta/rangos`, `/meta/facciones` y `/ejercitos` (`src/lib/nombres.svelte.ts`), nunca de un slug; `cadena-de-mando.ts` solo guarda qué facciones juegan y su tono de bando.

### Named Rules
**The Un Solo Neón Rule.** El verde neón (#34e867, `--color-glow`) existe solo como halo radial de fondo; nunca es relleno, texto ni borde.

**The Bando Rule.** Celeste y rojo tierra identifican ejército y nada más: punto de 8px, halo de la tarjeta, chip de filtro. Ningún otro estado los toma prestados.

**The Lo Que Dibuja el Juego Rule.** Un color que viste al muñeco sale de las paletas del juego, nunca de los tokens de interfaz, y viceversa.

## Typography

**Display / Body Font:** Nunito (variable 200-1000, con fallback `system-ui`), redonda y cálida, en peso 800 para títulos y 700 para controles.
**Label / Mono Font:** DM Mono (400 y 500, fallback `ui-monospace`) para cifras tabulares, patentes, contadores y rótulos.
**Wordmark:** Saira Stencil One solo en el logo.

### Hierarchy
- **Display** (800, 1.75rem móvil / 2.25rem desde md, 1.08, -0.02em): título de página en `PageIntro`.
- **Headline** (800, 1.75rem, 1.05, -0.02em): nombre del personaje en la ficha; nombre de ejército a 1.5rem en `ArmyBoard`.
- **Title** (800, 0.9375-1.125rem, -0.01em): nombre de escuadra, encabezado de fila de formación.
- **Body** (400, 0.875rem, +0.01em): texto de interfaz, mensajes de estado vacío.
- **Prose** (400, 0.9375rem, 1.6, máx 68ch, color pergamino): solo la historia del personaje.
- **Label** (700-800, 0.75-0.8125rem): chips, filas de la ficha, nombre bajo el muñeco, pasos.
- **Mono** (400, 0.625-0.75rem, tabular): patente, contador `ocupados/total`, edad, fatiga y moral.
- **Rótulo** (DM Mono 400, 0.6875rem, 0.12em, mayúscula, color arena apagada, utility `rotulo`): nombre de grupo dentro de la barra de filtros.

### Named Rules
**The Minúscula Rule.** Títulos (`h1-h3`), botones, chips y pasos van en minúscula; los nombres propios de personas y escuadras se muestran con `normal-case`.

**The Cifra en Mono Rule.** Todo número que se compara (conteos, patentes, órdenes de puesto) va en DM Mono con `tabular-nums`.

## Layout

Contenedor centrado de 72rem (`max-w-6xl`) con 24px de margen lateral; el área de trabajo lleva 32-40px de aire vertical. Cada página abre con un encabezado compacto (`PageIntro compacto`: título de 28px y una línea de contexto). En Personas, desde `xl` la grilla es formación fluida a la izquierda y ficha fija de 27rem (432px) a la derecha; por debajo, la ficha es una hoja inferior modal (70dvh, fondo oscuro detrás, agarradera) que entra deslizándose. Ejércitos usa dos columnas desde `lg`. La escuadra en borrador reparte sus puestos en una grilla de columnas iguales calculadas por cantidad de puestos; el asistente de escuadras pone sus pasos en una grilla de columnas iguales.

Ritmo de espacio en base 4px: 6-8px dentro de piezas chicas (chips, muñecos), 12-16px entre filas y dentro de tarjetas, 20-24px de padding de panel y entre bloques mayores. La densidad es alta a propósito: el muñeco de la formación mide 44px de ancho por 88px de alto en una baldosa de 88px.

## Elevation & Depth

Sistema plano. No hay sombras de elevación: la profundidad sale de tres capas tonales (lienzo, superficie, realzada), del halo radial de fondo y de la hairline de 1.5px (`--default-border-width`).

**Shadow Vocabulary:**
- **Halo de página** (`radial-gradient(60% 40% at 78% 12%, glow 17%, glow 5% 38%, transparent 70%)` en `body::before`, más intenso desde 1024px): la única luz del mundo.
- **Halos de bando** (`luz-celeste`, `luz-rojo`: radial 58% 46% desde arriba a la izquierda, 16-18%): tiñen fichas, tarjetas y paneles según el ejército.
- **Línea de suelo** (`inset 0 -1.5px 0 var(--color-line-strong)`): el muñeco se para sobre ella.
- **Anillo de muestra** (`0 0 0 1.5px`, musgo en hover y olivo suave elegido) e **inset de muestra** (`inset 0 0 0 1.5px` crema al 32%): bordes dibujados con `box-shadow` para no mover el layout.

### Named Rules
**The Plano Mate Rule.** Ningún elemento flota con `box-shadow` difuso; si algo necesita separarse, cambia de capa tonal o gana hairline.

## Shapes

Radios chicos y austeros: 2px para patentes, estados y rasgos; 4px para botones, chips, pasos y filas; 6px para baldosas de muñeco, puestos y escenario; 12px para fichas, tarjetas y paneles. Los círculos completos quedan para puntos de bando, muestras de piel y pelo, y el número del paso. Las muestras de tela son cuadradas (2px).

Lo vacío se dibuja con borde punteado en hairline musgo (puesto libre, estado sin coincidencias, silueta de puesto en miniatura); lo lleno pasa a borde sólido. Los íconos son SVG de línea en el idioma de los medidores de Cuerpo, Mente y Alma: grilla de 24, trazo 1.7 con extremos redondeados y la masa de cada forma rellena al 16% del mismo color. Los grados se dibujan dentro de una hombrera (galones, chevrones o soles), así nunca se confunden con un ícono de interfaz.

## Components

### Muñeco (`Soldier`)
Figura plana sin rostro en un lienzo de 100×160, parada en pose A: brazos abiertos a unos 20°, piernas apenas separadas, manos visibles. Cada pieza lleva un trazo de tinta de 0.9 y toda la silueta un contorno musgo (filtro de dilatación) para que la ropa oscura no se pierda sobre la noche; una elipse musgo la asienta en el suelo. Detalle de uniforme legible a 30px: cuello, botones y bolsillos de la camisa, cinturón con hebilla, portacargadores del chaleco táctico, galones sobre el hombro siguiendo el ángulo del brazo. Se viste solo con las paletas del juego; sus zonas (pelo, cabeza, torso, chaleco, pantalón, calzado, hombros, espalda, brazo) son clicables cuando la ficha lo permite y la zona activa se resalta. `silueta` la pinta plana en musgo para el splash.

### Baldosa de soldado (`SoldierTile`)
88px de ancho, radio 6px, borde transparente de 1.5px. Insignia de grado ámbar de 14px arriba a la derecha; punto olivo arriba a la izquierda si ya está en una escuadra. Hover: fondo musgo al 30% y el muñeco sube 2px. Elegida: borde olivo y fondo olivo al 16%. Atenuada: opacidad 35%. Foco: anillo de 2px olivo suave.

### Formación (`Formation`)
Una fila por ejército con encabezado (punto de bando, nombre, contador mono) y baldosas en flujo. Sin coincidencias: caja punteada de radio 12px que dice qué filtro quitar.

### Ficha (`PersonSheet`)
Ficha técnica, no tabla. Encabezado separado por hairline: insignia de grado, puesto, ejército y patente; nombre en headline. Lámina de 272px con una regla de marcas a la izquierda y el muñeco a 96px; a su lado, la especificación de fenotipo. Debajo, el uniforme. Cada fila de especificación es rótulo, guía punteada, valor en negrita alineado a la derecha y muestra o ícono al final; las filas con zona filtran la formación por esa prenda. Luego atributos (medidores y la fila de fatiga, moral y fuerza en mono) y el oficio con los nombres de catálogo que da la API. Los valores concuerdan con el sustantivo del rótulo: «ascendencia caucásica», «piel trigueña», «pelo castaño».

### Escuadra en borrador (`SquadDock`)
Puestos de 128px de alto, con el muñeco a 30px, con insignia del puesto y orden en mono. Vacío: borde punteado musgo. Lleno: sólido hairline sobre lienzo. Apto: borde olivo y fondo al 12%. No cumple: borde ámbar al 60% con el motivo en texto ámbar. Activo: `--sel-border` y `--sel-bg`. Quitar es un botón de 24px con área ampliada, Delete o Backspace sobre el puesto, y siempre se puede deshacer.

### Chips de filtro (`FilterBar`)
Un grupo por fila: rótulo en mono a la izquierda (5.5rem) y chips de 32px a la derecha. Chip: radio 4px, hairline, ícono o texto en minúscula y contador en mono; el activo suma su nombre al ícono. Activo: `--sel-border` y `--sel-bg`. Fijo (impuesto por el puesto): borde punteado y cursor bloqueado. Lo fijo por la escuadra no se repite como grupo. La última fila junta «más filtros», «limpiar · N», los conmutadores extra y el conteo «N de M».

### Muestra de tono (`ToneSwatch`)
Círculo (piel, pelo) o cuadrado (tela) en 14, 20 o 24px con inset crema al 32%. Sin personas: opacidad 25% y deshabilitada. Fuera del juego: contorno ámbar punteado.

### Botones (`ToolButton`, `clasesDeBoton`)
Radio 4px, peso 800, minúscula, alturas 32, 40 y 48px. Primario: olivo con texto tinta; hover olivo claro; presionado olivo prensado y baja 1px. Secundario: hairline con texto olivo suave, hover borde olivo. Fantasma: sin borde, arena. Peligro: rojo tierra al 60%. Deshabilitado: opacidad 40%. Ocupado: spinner de 14px.

### Pasos (`StepNav`)
48px de alto, radio 4px, número en mono dentro de un círculo de 28px que pasa a tilde al completarse; un conector de 24px entre pasos, olivo hasta el actual. Actual: `--sel-border` y `--sel-bg`. Listo: texto olivo suave. Arriba, la ruta «todas / nombre»; abajo a la derecha, el estado de guardado.

### Control segmentado (`Segmented`)
Una elección entre pocas opciones (7, 11 o 16 puestos). Grupo con hairline de 36 o 44px, opciones en mono separadas por hairline; la activa con `--sel-bg` y un inset de `--sel-border`. Flechas para moverse (roving tabindex); deshabilitado al 40%.

### Tarjeta de escuadra y tablero de ejércitos (`SquadCard`, `ArmyBoard`)
Tarjeta de radio 12px con nombre, contador mono y estado (borrador en hairline, canonizada en olivo al 50%), y los puestos en miniatura: muñecos de 18px o silueta punteada con insignia. El tablero es un panel de superficie con halo de bando que separa lo vigente de los borradores; sin vigente, el estado vacío llena la tarjeta y ofrece la escuadra nueva de ese ejército.

### Patente (`PatentBadge`)
24px de alto, radio 2px, mono con tracking 0.08em, borde olivo al 50% y fondo al 10%, punto olivo delante.

## Do's and Don'ts

### Do:
- **Do** mostrar a cada persona como muñeco de pie sobre la línea de suelo (`inset 0 -1.5px 0` musgo), nunca como fila de tabla.
- **Do** vestir al muñeco y a las muestras solo con las paletas de la API y `COLORES_DE_PIEZA`.
- **Do** usar una insignia de `src/lib/insignias.ts` (grilla 24, trazo 1.7) antes que una palabra para puestos, grados y prendas.
- **Do** marcar el bando con celeste (#8fb8d6) o rojo tierra (#d9694e) en punto de 8px y halo `luz-celeste` / `luz-rojo`.
- **Do** señalar lo que no cumple con ámbar (#e0a23c) y decir el motivo.
- **Do** dibujar lo vacío con borde punteado musgo (#4e564a) y lo lleno con borde sólido.
- **Do** dejar el foco al anillo global (2px olivo, 2px de separación); ningún componente define el suyo salvo para meterlo adentro cuando el borde lo recortaría.
- **Do** usar `--sel-border` y `--sel-bg` para todo lo seleccionado (chips, segmentos, pasos, puesto activo); solo la elección de ejército usa el tono del bando.
- **Do** hablar con un solo vocabulario: «borrador» o «canonizada», «sortear», «personas»; rótulos en minúscula también en el código.
- **Do** reservar el movimiento para dos momentos: el splash que forma la tropa (la formación entra de a uno una vez por sesión) y la hoja móvil.

### Don't:
- **Don't** usar el verde neón (#34e867) como relleno, texto o borde.
- **Don't** agregar sombras de elevación difusas; la profundidad es capa tonal, halo y hairline de 1.5px.
- **Don't** usar radios mayores a 12px en paneles ni mayores a 6px en controles.
- **Don't** dibujarle rostro al muñeco ni mostrar ilustraciones que el juego no dibuje.
- **Don't** usar celeste o rojo tierra para estados que no sean de bando.
- **Don't** escribir colores o radios sueltos en componentes; salen de los tokens de `src/styles/global.css`.

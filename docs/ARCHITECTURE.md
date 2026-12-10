# Architecture

Cómo se organiza el código y qué prácticas son obligatorias. No describe páginas, menús ni contenidos: eso se expresa en el código.

## Filosofía

- Se siguen a rajatabla las convenciones de [Astro](https://docs.astro.build) y de [Cloudflare](https://developers.cloudflare.com/workers/). Ante una duda, gana la convención oficial.
- Código limpio y sin comentarios: los nombres explican la intención.

## Lenguaje por defecto

- Todo se escribe en Astro (`.astro`).
- Svelte se usa solo cuando un componente necesita interactividad en el cliente que Astro no resuelve.
- React está disponible únicamente para integrar componentes del ecosistema React que ya existan. No se escribe React nuevo por elección.

## Componetización

Obligatoria y sin excepciones.

- Todo bloque de interfaz es un componente reutilizable en `src/components/`.
- Cada componente declara sus parámetros con `interface Props` tipada y no depende de contenido fijo.
- Un componente hace una sola cosa; si crece, se divide.
- Todo componente nuevo se muestra en el catálogo de `/briefcase` en el mismo cambio que lo agrega.

## Layouts

- Toda página usa un layout de `src/layouts/`.
- Las páginas de `src/pages/` solo componen: un layout más componentes, sin marcado propio.
- Los layouts son siempre Astro y concentran `<html>`, `<head>` y los estilos globales.

## Estructura

- `src/pages/`: rutas.
- `src/layouts/`: layouts.
- `src/components/`: componentes.
- `src/lib/`: lógica TypeScript compartida, sin marcado.
- `src/styles/`: estilos globales; Tailwind entra por `global.css`.
- `public/`: archivos servidos tal cual.

## Estilos

- Tailwind como sistema de estilos, en las clases del propio componente.
- CSS propio solo dentro del componente que lo usa (`<style>` con alcance local).
- Colores y radios salen solo de los tokens de `src/styles/global.css`.

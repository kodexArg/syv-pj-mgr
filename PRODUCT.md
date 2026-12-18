# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Gabriel (diseño del juego), desde escritorio, en sesiones de trabajo largas. Busca gente entre todos los personajes generados, arma escuadras visualmente y las deja listas para que _Cadena de Mando_ las consuma.

## Product Purpose

Gestor de personajes de _Subordinación y Valor_. Tres tareas, en este orden de frecuencia:

- **Personas:** el listado de todos los personajes generados y canonizados, con filtros por todo lo posible y la ficha completa en vivo al seleccionar, sin cambiar de página.
- **Escuadras:** la unidad intermedia, de 1 a 16 puestos (hay escuadras de 7, de 11, de 16). Asistente en cuatro pasos: 1) nombre y restricciones para pertenecer (por ejemplo, solo chaquetas violetas); 2) los puestos y los filtros de cada puesto; 3) cargar cada puesto con personas que cumplan; 4) guardar y canonizar.
- **Ejércitos:** por ahora Rojo y Confederación (azul); cada uno agrupa varias escuadras.

Éxito: armar una escuadra visualmente, rápido, y que _Cadena de Mando_ la pueda usar sin traducción.

## Positioning

La apariencia es la del juego: el muñeco y el sorteo estocástico siguen exactamente el pipeline de vestuario de _Cadena de Mando_ (mismas prendas, exclusiones, colores y galones). Lo que se ve en el mgr es lo que el juego dibuja.

## Operating Context

- Front Astro en Cloudflare Workers, detrás de Cloudflare Access (solo el correo de Gabriel). Consume `syv-pj-api` por Service Binding.
- `syv-pj` es la única fuente de verdad de cómo puede ser un personaje; las reglas de vestuario y apariencia viven en `cadena-de-mando` (`cliente/recursos/aspecto/uniforme/reglas.gd`, `mundo/constantes-*.gd`) y en `syv-pj/resources/reglas/cadena_de_mando.md`.
- Las entidades escuadra y ejército, el listado filtrable y el generador estocástico con reglas de prendas los provee la API (en construcción en paralelo).

## Capabilities and Constraints

- Vocabulario en castellano rioplatense; nunca «roster»: se dice **personas** o **disponibles**.
- Puestos con ícono propio, no números sueltos. Grados con insignias del Ejército Argentino simplificadas (galones de cabo, cabo primero, sargento).
- Cada personaje lleva arriba su foto generada; sin foto, el muñeco vestido sin rostro.
- La ficha muestra el tono exacto de piel y de pelo, y en un muñeco el color y tipo de cada prenda (casco, gorra, boina, camisa, remera, chaleco, pantalón largo o corto, calzado, insignias, rosario, alzacuello).
- La apariencia se ajusta con un click sobre el muñeco; el sorteo respeta las exclusiones del juego.
- Abierto: foto generada (hay workflow de ComfyUI en la API, sin imágenes todavía).

## Brand Commitments

Diseño Verde de `syv-design-system` (verde olivo militar, celeste y blanco institucional, Nunito, DM Mono, Saira Stencil One solo en el wordmark). Se mantiene el espíritu y el repo es parte de la agenda. Gabriel pide técnicas reales de diseño gráfico de alto nivel: más íconos e indicadores visuales, menos texto.

## Evidence on Hand

- Paletas exactas del juego: piel 0..5 `f1d3b8 e0b48f c68a62 9a6342 6b4129 43281a`; pelo 0..5 `1c1612 3b2a1e 6b4a2f a7774a d9b77c 8a8a8a`; telas 0..8 `5a5f3a 26262a a89674 7a5c3e a07a45 6b7060 6e7075 1f2a44 edede6`; galones `d4a838`.
- Puestos 1..7 (Sargento, Cabo Primero, Cabo, Estafeta, Apuntador, Capellán, Criptógrafo) y 8..16 Soldado, en los dos ejércitos.
- Sin fotos reales todavía.

## Product Principles

- Ícono antes que palabra; la palabra solo cuando el ícono no alcanza.
- Lo que se ve es lo que el juego dibuja.
- Nunca se pierde contexto: seleccionar muestra, no navega.
- Canonizar es persistente y siempre se confirma.

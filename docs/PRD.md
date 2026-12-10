# PRD

Misión permanente del proyecto. Dice qué se busca y para quién; las definiciones concretas viven en el código y en los documentos de referencia.

## Tipo de sitio web

Aplicación web: gestor de personajes con islas interactivas sobre páginas estáticas.

## Propósito

Generar y ajustar personajes del universo _Subordinación y Valor_ según las necesidades de cada juego, consumiendo la API `syv-pj-api`.

## Público objetivo

El equipo de diseño del juego, desde escritorio, para simular escuadras completas y depurar reglas estéticas.

## Objetivo final

Un creador de personaje y un creador de ejército opinionados para _Cadena de Mando_, que completen las 32 casillas de sus dos escuadras con personajes coherentes con su puesto.

## Alcance

- Entra: _Cadena de Mando_ con la Confederación (`fuerzas_armadas`) y el Ejército Rojo (`ejercito_rojo`), 16 puestos por escuadra.
- Queda fuera: otras facciones, otros juegos y cualquier regla del personaje que no venga de `syv-pj`.

## Idiomas y regiones

Castellano rioplatense.

## Contenido

Todo personaje sale de la API `syv-pj-api`, que lee los catálogos de `syv-pj`. `syv-pj` es la única fuente de verdad sobre cómo puede ser y verse un personaje.

## Restricciones

- Publicado solo detrás de Cloudflare Access.
- Componentización obligatoria (ver [ARCHITECTURE.md](./ARCHITECTURE.md)).

## Referencias

- [INFRASTRUCTURE.md](./INFRASTRUCTURE.md): dónde y cómo corre.
- [ARCHITECTURE.md](./ARCHITECTURE.md): cómo se organiza el código.
- [REQUIREMENTS.md](./REQUIREMENTS.md): stack y versiones.

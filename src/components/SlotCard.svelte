<script lang="ts">
  import type { Personaje } from '../lib/api';
  import type { Casilla } from '../lib/escuadra';
  import { etiquetaDe } from '../lib/etiquetas';
  import { crearAspecto } from '../lib/personaje/aspectos';

  interface Props {
    casilla: Casilla;
    personaje?: Personaje;
    cargando?: boolean;
    error?: string;
    editarHref: string;
    onrerolear?: () => void;
  }

  let { casilla, personaje, cargando = false, error, editarHref, onrerolear }: Props = $props();

  const aspectoFenotipo = crearAspecto('fenotipo');
  const fenotipo = $derived(personaje ? aspectoFenotipo.leer(personaje) : []);
</script>

<li
  class="flex min-h-40 flex-col gap-3 rounded-lg border border-line bg-surface p-4 transition-colors duration-150 hover:border-line-strong"
  aria-busy={cargando}
>
  <header class="flex items-baseline justify-between gap-2">
    <span class="font-mono text-xs text-subtle tabular-nums">#{String(casilla.numero).padStart(2, '0')}</span>
    <span class="truncate font-mono text-xs tracking-wide text-accent uppercase">{casilla.puesto.nombre}</span>
  </header>

  {#if cargando}
    <div class="flex flex-1 flex-col gap-2" aria-label="Generando">
      <div class="h-5 w-3/4 animate-pulse rounded-sm bg-raised"></div>
      <div class="h-4 w-1/2 animate-pulse rounded-sm bg-raised"></div>
    </div>
  {:else if personaje}
    <div class="flex flex-1 flex-col gap-1">
      <p class="font-medium text-ink">
        {personaje.identidad.nombre}
        {#if personaje.identidad.sobrenombre}<span class="text-muted"> «{personaje.identidad.sobrenombre}»</span>{/if}
      </p>
      <p class="text-sm text-muted">
        {etiquetaDe(personaje.filiacion.rango)}{personaje.identidad.especialidad ? ` · ${personaje.identidad.especialidad}` : ''}
      </p>
      <p class="font-mono text-xs text-subtle tabular-nums">
        C{personaje.atributos.cuerpo} M{personaje.atributos.mente} A{personaje.atributos.alma} · {etiquetaDe(personaje.identidad.genero)}, {personaje.identidad.edad}
      </p>
      {#if fenotipo.length}
        <p class="text-xs text-subtle">{fenotipo.join(' · ')}</p>
      {/if}
    </div>
  {:else}
    <p class="flex-1 text-sm text-subtle">{error ?? 'Vacante'}</p>
  {/if}

  <footer class="flex gap-2">
    <button
      type="button"
      class="h-8 flex-1 rounded-md border border-line-strong text-sm text-ink transition-colors duration-150 hover:bg-raised disabled:opacity-50"
      disabled={cargando}
      onclick={onrerolear}
    >
      {personaje ? 'Re-sortear' : 'Sortear'}
    </button>
    {#if personaje}
      <a
        class="inline-flex h-8 flex-1 items-center justify-center rounded-md text-sm text-muted transition-colors duration-150 hover:bg-raised hover:text-ink"
        href={editarHref}
      >
        Editar
      </a>
    {/if}
  </footer>
</li>

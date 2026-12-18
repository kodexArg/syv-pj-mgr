<script lang="ts">
  import type { Personaje } from '../lib/api';
  import type { Casilla } from '../lib/escuadra';
  import { etiquetaDe } from '../lib/etiquetas';
  import { crearAspecto } from '../lib/personaje/aspectos';
  import PatentBadge from './PatentBadge.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    casilla: Casilla;
    personaje?: Personaje;
    cargando?: boolean;
    error?: string;
    editarHref: string;
    fichaHref?: string;
    onrerolear?: () => void;
  }

  let { casilla, personaje, cargando = false, error, editarHref, fichaHref, onrerolear }: Props = $props();

  const aspectoFenotipo = crearAspecto('fenotipo');
  const fenotipo = $derived(personaje ? aspectoFenotipo.leer(personaje) : []);
  const patente = $derived(personaje?.identidad.slug ?? null);
</script>

<li
  class="casilla flex min-h-44 flex-col gap-3 rounded-lg border border-line bg-canvas p-4 transition-colors duration-200 ease-settle hover:border-line-strong"
  class:casilla--vacante={!personaje && !cargando}
  aria-busy={cargando}
>
  <header class="flex items-baseline gap-2.5">
    <span class="font-mono text-xs text-subtle tabular-nums">#{String(casilla.numero).padStart(2, '0')}</span>
    <span class="kicker min-w-0 truncate">{casilla.puesto.nombre}</span>
    {#if patente && !cargando}<span class="ml-auto"><PatentBadge {patente} href={fichaHref} /></span>{/if}
  </header>

  {#if cargando}
    <div class="flex flex-1 flex-col gap-2 pt-1" aria-label="Generando">
      <div class="h-5 w-3/4 animate-pulse rounded-xs bg-moss-700/60"></div>
      <div class="h-4 w-1/2 animate-pulse rounded-xs bg-moss-700/40"></div>
      <div class="h-3 w-2/3 animate-pulse rounded-xs bg-moss-700/30"></div>
    </div>
  {:else if personaje}
    <div class="flex flex-1 flex-col gap-1">
      <p class="text-[1.0625rem] leading-tight font-extrabold tracking-[-0.01em] text-ink">
        {personaje.identidad.nombre}
        {#if personaje.identidad.sobrenombre}<span class="font-bold text-accent-soft"> «{personaje.identidad.sobrenombre}»</span>{/if}
      </p>
      <p class="text-sm text-muted">
        {etiquetaDe(personaje.filiacion.rango)}{personaje.identidad.especialidad ? ` · ${personaje.identidad.especialidad}` : ''}
      </p>
      <p class="mt-1 flex flex-wrap items-baseline gap-x-2 font-mono text-xs text-subtle tabular-nums">
        <span><span class="text-cuerpo">C</span>{personaje.atributos.cuerpo}</span>
        <span><span class="text-mente">M</span>{personaje.atributos.mente}</span>
        <span><span class="text-alma">A</span>{personaje.atributos.alma}</span>
        <span class="text-line-strong">·</span>
        <span>{etiquetaDe(personaje.identidad.genero)}, {personaje.identidad.edad}</span>
      </p>
      {#if fenotipo.length}
        <p class="text-xs leading-relaxed text-subtle">{fenotipo.join(' · ')}</p>
      {/if}
    </div>
  {:else}
    <p class="flex flex-1 items-center text-sm" class:text-danger={error} class:text-subtle={!error}>
      {#if !error}<span aria-hidden="true" class="mr-2 inline-block h-px w-5 bg-line-strong"></span>{/if}{error ?? 'Vacante'}
    </p>
  {/if}

  <footer class="flex gap-2">
    <ToolButton variant={personaje ? 'secondary' : 'primary'} size="sm" class="flex-1" disabled={cargando} onclick={onrerolear}>
      {personaje ? 'Re-sortear' : 'Sortear'}
    </ToolButton>
    {#if personaje}
      <ToolButton variant="ghost" size="sm" class="flex-1" href={editarHref}>Editar</ToolButton>
    {/if}
  </footer>
</li>

<style>
  .casilla--vacante {
    border-style: dashed;
    background: transparent;
  }
</style>

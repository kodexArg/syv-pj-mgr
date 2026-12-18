<script lang="ts">
  import type { Escuadra, Personaje } from '../lib/api';
  import { aparienciaDe } from '../lib/apariencia';
  import { canonizada, ocupados } from '../lib/escuadras';
  import { insigniaDePuesto } from '../lib/insignias';
  import Insignia from './Insignia.svelte';
  import Soldier from './Soldier.svelte';

  interface Props {
    escuadra: Escuadra;
    personajes: Map<string, Personaje>;
    href?: string;
  }

  let { escuadra, personajes, href }: Props = $props();

  const cerrada = $derived(canonizada(escuadra));
</script>

<svelte:element
  this={href ? 'a' : 'article'}
  {href}
  class="tarjeta flex flex-col gap-3 rounded-lg border border-line bg-canvas p-4 transition-colors duration-150 ease-settle"
  class:luz-celeste={escuadra.ejercito === 'confederacion'}
  class:luz-rojo={escuadra.ejercito === 'rojo'}
>
  <header class="flex items-start justify-between gap-3">
    <div class="flex min-w-0 flex-col gap-1">
      <h3 class="truncate text-lg leading-tight font-extrabold text-ink normal-case">{escuadra.nombre}</h3>
      <p class="flex items-center gap-2 font-mono text-xs text-subtle tabular-nums">
        <span class="size-2 rounded-full" class:bg-confederacion={escuadra.ejercito === 'confederacion'} class:bg-rojo={escuadra.ejercito === 'rojo'}></span>
        {ocupados(escuadra)}/{escuadra.puestos.length}
      </p>
    </div>
    <span class="estado inline-flex h-6 shrink-0 items-center gap-1.5 rounded-xs border px-2 font-mono text-xs font-bold tracking-[0.08em]" class:estado--canon={cerrada}>
      <span aria-hidden="true" class="size-1.5 rounded-full bg-current"></span>{cerrada ? 'canonizada' : 'borrador'}
    </span>
  </header>
  <ol class="grid grid-cols-8 items-end gap-1 justify-items-center" aria-label="Puestos">
    {#each escuadra.puestos as puesto (puesto.orden)}
      {@const quien = puesto.personaje ? personajes.get(puesto.personaje) : undefined}
      <li class="flex h-14 w-7 flex-col items-center justify-end gap-0.5" title={`${puesto.orden} · ${puesto.nombre}${quien ? ` · ${quien.identidad.nombre}` : ''}`}>
        {#if quien}
          <Soldier apariencia={aparienciaDe(quien)} size={20} label={quien.identidad.nombre} />
        {:else}
          <span class="text-line-strong"><Insignia nombre={insigniaDePuesto(puesto.nombre, puesto.rango)} size={14} /></span>
          <span class="h-5 w-3 rounded-xs border border-dashed border-line-strong"></span>
        {/if}
      </li>
    {/each}
  </ol>
</svelte:element>

<style>
  a.tarjeta:hover {
    border-color: var(--color-line-strong);
  }

  a.tarjeta:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .estado {
    border-color: var(--color-line);
    color: var(--color-subtle);
  }

  .estado--canon {
    border-color: color-mix(in srgb, var(--color-accent) 50%, transparent);
    color: var(--color-accent-soft);
  }
</style>

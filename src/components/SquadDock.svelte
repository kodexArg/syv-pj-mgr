<script lang="ts">
  import type { Escuadra, Personaje } from '../lib/api';
  import { aparienciaDe } from '../lib/apariencia';
  import { canonizada, motivoParaPuesto, ocupados } from '../lib/escuadras';
  import { insigniaDePuesto } from '../lib/insignias';
  import Insignia from './Insignia.svelte';
  import Soldier from './Soldier.svelte';

  interface Props {
    escuadra: Escuadra;
    personajes: Map<string, Personaje>;
    seleccionado?: Personaje;
    puestoActivo?: number;
    ocupado?: number;
    onpuesto?: (orden: number) => void;
    onquitar?: (orden: number) => void;
    conteo?: boolean;
  }

  let { escuadra, personajes, seleccionado, puestoActivo, ocupado, onpuesto, onquitar, conteo = true }: Props = $props();

  const cerrada = $derived(canonizada(escuadra));
  const columnas = $derived(escuadra.puestos.length <= 8 ? escuadra.puestos.length : 8);
</script>

<ol class="puestos grid gap-2" style:--columnas={columnas} aria-label={`Puestos de ${escuadra.nombre}`}>
  {#each escuadra.puestos as puesto (puesto.orden)}
    {@const quien = puesto.personaje ? personajes.get(puesto.personaje) : undefined}
    {@const motivo = seleccionado && !quien ? motivoParaPuesto(escuadra, puesto, seleccionado) : null}
    {@const apto = Boolean(seleccionado && !quien && !motivo)}
    <li class="relative">
      <button
        type="button"
        class="puesto flex h-32 w-full cursor-pointer flex-col items-center justify-between rounded-md border-[1.5px] px-1 pt-2 pb-1.5 text-muted transition-[border-color,background-color] duration-150 ease-settle"
        class:puesto--lleno={quien}
        class:puesto--apto={apto}
        class:puesto--no={motivo}
        aria-label={`${puesto.orden} · ${puesto.nombre}${quien ? ` · ${quien.identidad.nombre}` : motivo ? ` · ${motivo}` : apto ? ' · asignar aquí' : ' · vacante'}`}
        class:puesto--activo={puestoActivo === puesto.orden}
        aria-busy={ocupado === puesto.orden}
        disabled={cerrada}
        aria-disabled={ocupado !== undefined || undefined}
        title={motivo ?? `${puesto.nombre}${quien ? ` · ${quien.identidad.nombre}` : ' · vacante'}`}
        onclick={() => ocupado === undefined && onpuesto?.(puesto.orden)}
        onkeydown={(e) => { if (quien && !cerrada && onquitar && (e.key === 'Delete' || e.key === 'Backspace')) { e.preventDefault(); onquitar(puesto.orden); } }}
      >
        <span class="flex w-full items-center justify-between px-1">
          <span class="text-amber-500"><Insignia nombre={insigniaDePuesto(puesto.nombre, puesto.rango)} size={16} label={puesto.nombre} /></span>
          <span class="font-mono text-[0.6875rem] text-subtle tabular-nums">{puesto.orden}</span>
        </span>
        {#if quien}
          <Soldier apariencia={aparienciaDe(quien)} size={30} label={quien.identidad.nombre} />
          <span class="w-full truncate text-center text-[0.6875rem] leading-tight font-extrabold text-ink">{quien.identidad.nombre.split(' ')[0]}</span>
        {:else}
          <span class="grid size-6 place-items-center rounded-full" class:text-warning={motivo} class:text-accent-soft={apto} class:text-line-strong={!motivo && !apto}>
            {#if motivo}
              <svg aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="8" /><path d="M7 17L17 7" /></svg>
            {:else if apto}
              <svg aria-hidden="true" viewBox="0 0 24 24" class="size-5" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14" /></svg>
            {:else}
              <span class="h-7 w-3.5 rounded-xs border border-dashed border-current"></span>
            {/if}
          </span>
          <span class="sr-only">{motivo ?? (apto ? 'asignar aquí' : 'vacante')}</span>
          <span class="line-clamp-2 w-full text-center text-[0.6875rem] leading-tight hyphens-auto text-subtle lowercase [overflow-wrap:anywhere]">{puesto.nombre}</span>
        {/if}
      </button>
      {#if quien && !cerrada && onquitar}
        <button
          type="button"
          class="quitar absolute -top-2 -right-2 grid size-6 cursor-pointer place-items-center rounded-full border border-line bg-raised text-muted hover:text-danger"
          tabindex="-1"
          aria-label={`Quitar a ${quien.identidad.nombre} del puesto ${puesto.orden}`}
          onclick={() => onquitar(puesto.orden)}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" class="size-3" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        </button>
      {/if}
    </li>
  {/each}
</ol>
{#if conteo}<p class="mt-2 font-mono text-xs text-subtle tabular-nums">{ocupados(escuadra)}/{escuadra.puestos.length}{cerrada ? ' · canonizada' : ''}</p>{/if}

<style>
  .quitar::before {
    content: '';
    position: absolute;
    inset: -6px;
  }

  .puestos {
    grid-template-columns: repeat(min(var(--columnas), 4), minmax(0, 1fr));
  }

  @media (min-width: 40rem) {
    .puestos {
      grid-template-columns: repeat(var(--columnas), minmax(0, 1fr));
    }
  }

  .puesto {
    border-style: dashed;
    border-color: var(--color-line-strong);
  }

  .puesto--lleno {
    border-style: solid;
    border-color: var(--color-line);
    background: var(--color-canvas);
  }

  .puesto--apto {
    border-style: solid;
    border-color: var(--color-accent);
    background: color-mix(in srgb, var(--color-accent) 12%, transparent);
  }

  .puesto--no {
    border-color: color-mix(in srgb, var(--color-warning) 60%, transparent);
  }

  .puesto--activo {
    border-style: solid;
    border-color: var(--sel-border);
    background: var(--sel-bg);
  }

  .puesto:disabled {
    cursor: default;
  }

  .puesto[aria-busy='true'] {
    opacity: 0.6;
  }

</style>

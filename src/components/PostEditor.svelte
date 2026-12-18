<script lang="ts">
  import type { Personaje, PuestoDeEscuadra, Rango } from '../lib/api';
  import { vacio, type Filtro } from '../lib/filtro';
  import { insigniaDePuesto } from '../lib/insignias';
  import FilterBar from './FilterBar.svelte';
  import Insignia from './Insignia.svelte';

  interface Props {
    puesto: Omit<PuestoDeEscuadra, 'personaje'> & { personaje?: string | null };
    rangos: Rango[];
    personajes: Personaje[];
    fijo: Filtro;
    cumplen: number;
    bloqueado?: boolean;
    onchange: (puesto: Props['puesto']) => void;
  }

  let { puesto, rangos, personajes, fijo, cumplen, bloqueado = false, onchange }: Props = $props();

  let abierto = $state(false);
</script>

<li class="flex flex-col gap-3 px-3 py-2">
  <div class="grid grid-cols-[2rem_minmax(0,1fr)] items-center gap-3 md:grid-cols-[2rem_minmax(0,22rem)_minmax(0,12rem)_auto_1fr]">
    <span class="flex flex-col items-center gap-0.5 text-amber-500 max-md:row-span-3">
      <Insignia nombre={insigniaDePuesto(puesto.nombre, puesto.rango)} size={20} />
      <span class="font-mono text-[0.6875rem] text-subtle tabular-nums">{puesto.orden}</span>
    </span>
    <input
      class="h-9 min-w-0 rounded-sm border-[1.5px] border-transparent bg-transparent px-2.5 text-sm font-bold text-ink hover:border-b-line focus:border-b-accent focus:bg-canvas focus:outline-none"
      value={puesto.nombre}
      aria-label={`Nombre del puesto ${puesto.orden}`}
      disabled={bloqueado}
      onchange={(e) => onchange({ ...puesto, nombre: e.currentTarget.value })}
    />
    <select
      class="h-9 min-w-0 rounded-sm border-[1.5px] border-line bg-surface px-2 text-sm text-ink"
      aria-label={`Grado del puesto ${puesto.orden}`}
      value={puesto.rango ?? ''}
      disabled={bloqueado}
      onchange={(e) => onchange({ ...puesto, rango: e.currentTarget.value || null })}
    >
      <option value="">cualquier grado</option>
      {#each rangos as r (r.slug)}<option value={r.slug}>{r.nombre}</option>{/each}
    </select>
    <button
      type="button"
      class="flex h-9 min-w-48 cursor-pointer items-center justify-between gap-2 justify-self-start rounded-sm border-[1.5px] px-2.5 text-sm font-bold lowercase"
      class:border-accent={!vacio(puesto.restricciones ?? {})}
      class:border-line={vacio(puesto.restricciones ?? {})}
      aria-expanded={abierto}
      onclick={() => (abierto = !abierto)}
    >
      {vacio(puesto.restricciones ?? {}) ? 'sin requisitos' : 'con requisitos'}
      <span class="font-mono text-xs font-normal tabular-nums" class:text-warning={cumplen === 0} class:text-subtle={cumplen > 0}>{cumplen} {cumplen === 1 ? 'cumple' : 'cumplen'}</span>
    </button>
  </div>
  {#if abierto}
    <FilterBar suelto {personajes} filtro={puesto.restricciones ?? {}} {fijo} onfiltro={(restricciones) => onchange({ ...puesto, restricciones })} />
  {/if}
</li>

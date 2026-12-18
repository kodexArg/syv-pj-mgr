<script lang="ts">
  import type { EstadoAspecto } from '../lib/personaje/estado';

  interface Props {
    etiqueta: string;
    valores: string[];
    estado?: EstadoAspecto;
    onalternar?: () => void;
  }

  let { etiqueta, valores, estado = 'libre', onalternar }: Props = $props();

  const leyendas: Record<EstadoAspecto, string> = {
    libre: 'Se sortea',
    bloqueado: 'Bloqueado',
    rol: 'Fijado por el puesto',
  };
</script>

<div class="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-1.5 border-b border-line py-3 last:border-b-0 sm:grid-cols-[9rem_1fr_auto]">
  <span class="rotulo pt-1.5 max-sm:col-span-2 max-sm:row-start-1">{etiqueta}</span>
  <div class="flex min-w-0 flex-wrap gap-1.5 max-sm:row-start-2">
    {#each valores as valor (valor)}
      <span class="rounded-sm border border-line bg-surface px-2 py-0.5 text-[0.9375rem] text-ink">{valor}</span>
    {:else}
      <span class="py-0.5 text-[0.9375rem] text-subtle">—</span>
    {/each}
  </div>
  {#if onalternar}
    <button
      type="button"
      class="candado inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-sm border px-2 font-mono text-[0.6875rem] tracking-[0.1em] uppercase transition-colors duration-150 ease-settle disabled:cursor-not-allowed max-sm:row-start-2"
      class:candado--libre={estado === 'libre'}
      class:candado--fijo={estado === 'bloqueado'}
      class:candado--puesto={estado === 'rol'}
      disabled={estado === 'rol'}
      aria-pressed={estado !== 'libre'}
      title={leyendas[estado]}
      onclick={onalternar}
    >
      <svg aria-hidden="true" class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <rect x="5" y="11" width="14" height="10" rx="1.5" />
        {#if estado === 'libre'}
          <path d="M8 11V7.5a4 4 0 0 1 7.6-1.7" />
        {:else}
          <path d="M8 11V7.5a4 4 0 0 1 8 0V11" />
        {/if}
      </svg>
      {estado === 'libre' ? 'Libre' : estado === 'bloqueado' ? 'Fijo' : 'Puesto'}
    </button>
  {/if}
</div>

<style>
  .candado--libre {
    border-color: var(--color-line);
    color: var(--color-subtle);
  }

  .candado--libre:hover {
    border-color: var(--color-accent);
    color: var(--color-accent-soft);
  }

  .candado--fijo {
    border-color: var(--color-accent);
    background: color-mix(in srgb, var(--color-accent) 18%, transparent);
    color: var(--color-accent-soft);
  }

  .candado--fijo:hover {
    background: color-mix(in srgb, var(--color-accent) 26%, transparent);
  }

  .candado--puesto {
    border-color: color-mix(in srgb, var(--color-celeste-500) 45%, transparent);
    color: var(--color-celeste-300);
  }
</style>

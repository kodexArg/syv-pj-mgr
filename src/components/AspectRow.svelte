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
    libre: 'Libre: se vuelve a sortear. Tocá para fijarlo.',
    bloqueado: 'Fijo: se conserva en el próximo sorteo. Tocá para soltarlo.',
    rol: 'Fijado por el puesto',
  };
</script>

<div class="fila grid grid-cols-[7.5rem_minmax(0,1fr)_2rem] items-start gap-x-3 py-2.5" class:fila--fija={estado !== 'libre'}>
  <span class="pt-px text-[0.8125rem] text-muted lowercase">{etiqueta}</span>
  <p class="min-w-0 text-[0.9375rem] leading-snug font-bold text-ink">
    {#each valores as valor, i (valor)}{#if i}<span class="px-1.5 font-normal text-line-strong" aria-hidden="true">·</span>{/if}<span>{valor}</span>{:else}<span class="font-normal text-subtle">—</span>{/each}
  </p>
  {#if onalternar}
    <button
      type="button"
      class="candado grid size-7 cursor-pointer place-items-center rounded-sm border transition-colors duration-150 ease-settle disabled:cursor-default"
      class:candado--libre={estado === 'libre'}
      class:candado--fijo={estado === 'bloqueado'}
      class:candado--puesto={estado === 'rol'}
      disabled={estado === 'rol'}
      aria-pressed={estado !== 'libre'}
      aria-label={`${etiqueta}: ${leyendas[estado]}`}
      title={leyendas[estado]}
      onclick={onalternar}
    >
      <svg aria-hidden="true" class="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">
        {#if estado === 'rol'}
          <path d="M12 21v-6M8 4h8l-1 6 3 3H6l3-3z" />
        {:else}
          <rect x="5" y="11" width="14" height="10" rx="2" fill={estado === 'bloqueado' ? 'currentColor' : 'none'} fill-opacity="0.2" />
          {#if estado === 'libre'}<path d="M8 11V7.5a4 4 0 0 1 7.6-1.7" />{:else}<path d="M8 11V7.5a4 4 0 0 1 8 0V11" />{/if}
        {/if}
      </svg>
    </button>
  {/if}
</div>

<style>
  .fila + :global(.fila) {
    border-top: 1px dotted var(--color-line);
  }

  .candado--libre {
    border-color: transparent;
    color: var(--color-subtle);
  }

  .fila:hover .candado--libre,
  .candado--libre:focus-visible {
    border-color: var(--color-line);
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

  .candado--puesto {
    border-color: color-mix(in srgb, var(--color-celeste-500) 45%, transparent);
    color: var(--color-celeste-300);
  }

  .candado:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 1px;
  }
</style>

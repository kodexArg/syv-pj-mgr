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

<div class="grid grid-cols-[8rem_1fr_auto] items-start gap-3 border-b border-line py-2.5 last:border-b-0">
  <span class="pt-0.5 font-mono text-xs tracking-wide text-subtle uppercase">{etiqueta}</span>
  <div class="flex flex-wrap gap-1.5">
    {#each valores as valor (valor)}
      <span class="rounded-sm bg-raised px-2 py-0.5 text-sm text-ink">{valor}</span>
    {:else}
      <span class="text-sm text-subtle">—</span>
    {/each}
  </div>
  {#if onalternar}
    <button
      type="button"
      class="rounded-sm border px-2 py-0.5 font-mono text-[0.7rem] tracking-wide uppercase transition-colors duration-150 disabled:cursor-not-allowed"
      class:border-accent={estado === 'bloqueado'}
      class:text-accent={estado === 'bloqueado'}
      class:border-line={estado !== 'bloqueado'}
      class:text-subtle={estado !== 'bloqueado'}
      disabled={estado === 'rol'}
      aria-pressed={estado !== 'libre'}
      title={leyendas[estado]}
      onclick={onalternar}
    >
      {estado === 'libre' ? 'Libre' : estado === 'bloqueado' ? 'Fijo' : 'Puesto'}
    </button>
  {/if}
</div>

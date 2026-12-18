<script lang="ts">
  import type { Canonizado } from '../lib/canon';
  import type { Casilla } from '../lib/escuadra';
  import PatentBadge from './PatentBadge.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    casilla: Casilla;
    canonizado?: Canonizado;
    fichaHref?: string;
    llenarHref: string;
  }

  let { casilla, canonizado, fichaHref, llenarHref }: Props = $props();
</script>

<li
  class="flex min-h-36 flex-col gap-3 rounded-lg border border-line p-4"
  class:bg-canvas={canonizado}
  class:border-dashed={!canonizado}
>
  <header class="flex items-baseline gap-2.5">
    <span class="font-mono text-xs text-subtle tabular-nums">#{String(casilla.numero).padStart(2, '0')}</span>
    <span class="kicker min-w-0 truncate">{casilla.puesto.nombre}</span>
  </header>
  <div class="flex flex-1 items-center">
    {#if canonizado}
      <PatentBadge patente={canonizado.slug} href={fichaHref} />
    {:else}
      <p class="text-sm text-subtle"><span aria-hidden="true" class="mr-2 inline-block h-px w-5 align-middle bg-line-strong"></span>Sin canonizar</p>
    {/if}
  </div>
  <footer class="flex gap-2">
    {#if canonizado}
      <ToolButton variant="secondary" size="sm" class="flex-1" href={fichaHref}>Ver ficha</ToolButton>
    {:else}
      <ToolButton variant="primary" size="sm" class="flex-1" href={llenarHref}>Llenar</ToolButton>
    {/if}
  </footer>
</li>

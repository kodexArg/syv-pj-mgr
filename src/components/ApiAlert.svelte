<script lang="ts">
  import { errorDeArranque } from '../lib/almacen.svelte';
  import { errorDeNombres } from '../lib/nombres.svelte';
  import { errorDePaletas } from '../lib/paletas.svelte';

  interface Props {
    mensajes?: string[];
    class?: string;
  }

  let { mensajes, class: clase = '' }: Props = $props();

  const textos = $derived(mensajes ?? [errorDeArranque(), errorDeNombres(), errorDePaletas()].filter((m): m is string => Boolean(m)));
</script>

{#each textos as texto (texto)}
  <p role="alert" class={`${clase} rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger`}>{texto}</p>
{/each}

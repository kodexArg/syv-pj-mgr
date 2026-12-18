<script lang="ts">
  import { errorDePaletas } from '../lib/paletas.svelte';

  interface Props {
    mensaje?: string;
    class?: string;
  }

  let { mensaje, class: clase = '' }: Props = $props();

  const texto = $derived(mensaje ?? errorDePaletas());
</script>

{#if texto}
  <p role="alert" class={`${clase} rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger`}>{texto}</p>
{/if}

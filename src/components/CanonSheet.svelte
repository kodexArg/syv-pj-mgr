<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ErrorApi, type Personaje } from '../lib/api';
  import CharacterSheet from './CharacterSheet.svelte';
  import PatentBadge from './PatentBadge.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    volverHref: string;
  }

  let { volverHref }: Props = $props();

  let patente = $state<string | null>(null);
  let personaje = $state<Personaje | undefined>();
  let error = $state<string | undefined>();

  onMount(async () => {
    patente = new URL(location.href).searchParams.get('patente');
    if (!patente) {
      error = 'Falta la patente del personaje.';
      return;
    }
    try {
      personaje = await api.personaje(patente);
    } catch (causa) {
      error = causa instanceof ErrorApi && causa.estado === 404 ? `No hay un personaje canonizado con la patente ${patente}.` : causa instanceof Error ? causa.message : 'No se pudo leer la ficha';
    }
  });
</script>

<div class="flex min-w-0 flex-col gap-4">
  <div class="flex flex-wrap items-center justify-between gap-3">
    {#if patente}<PatentBadge {patente} />{/if}
    <ToolButton variant="ghost" size="sm" href={volverHref}>Volver al plantel</ToolButton>
  </div>
  {#if error}
    <p role="alert" class="rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
  {:else if personaje}
    <CharacterSheet {personaje} />
    {#if personaje.historia}
      <section class="rounded-lg border border-line bg-canvas p-4 md:px-6">
        <h2 class="rotulo">Historia</h2>
        <p class="mt-4 max-w-[68ch] text-[1.0625rem] leading-[1.62] text-cream-200">{personaje.historia}</p>
      </section>
    {/if}
  {:else}
    <div class="flex h-96 flex-col gap-4 rounded-lg border border-line bg-canvas p-6" aria-label="Leyendo la ficha">
      <div class="h-3 w-40 animate-pulse rounded-xs bg-moss-700/50"></div>
      <div class="h-8 w-2/3 animate-pulse rounded-xs bg-moss-700/60"></div>
    </div>
  {/if}
</div>

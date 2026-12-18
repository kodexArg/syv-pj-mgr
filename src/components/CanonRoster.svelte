<script lang="ts">
  import { onMount } from 'svelte';
  import { api, type Escuadra } from '../lib/api';
  import { leerCanonizados, type Canonizado } from '../lib/canon';
  import { EJERCITOS, esDeCadenaDeMando, PUESTOS_POR_ESCUADRA } from '../lib/cadena-de-mando';
  import { casillasDe, type Casilla } from '../lib/escuadra';
  import ArmyChoice from './ArmyChoice.svelte';
  import CanonSlotCard from './CanonSlotCard.svelte';

  interface Props {
    fichaHref: string;
    editorHref: string;
  }

  let { fichaHref, editorHref }: Props = $props();

  let escuadras = $state<Escuadra[]>([]);
  let canonizados = $state(new Map<string, Canonizado>());
  let activa = $state(EJERCITOS[0].faccion);
  let leyendo = $state(true);
  let error = $state<string | undefined>();

  const casillasPorFaccion = $derived(
    Object.fromEntries(escuadras.map((escuadra) => [escuadra.faccion, casillasDe(escuadra)])) as Record<string, Casilla[]>,
  );
  const casillasActivas = $derived(casillasPorFaccion[activa] ?? []);
  const canonizadasDe = (casillas: Casilla[]) => casillas.filter((c) => canonizados.has(c.id)).length;

  onMount(async () => {
    const ancla = location.hash.slice(1);
    if (EJERCITOS.some((e) => e.faccion === ancla)) activa = ancla;
    const [todas, leidos] = await Promise.allSettled([api.escuadras(), leerCanonizados()]);
    if (todas.status === 'fulfilled') escuadras = todas.value.filter((escuadra) => esDeCadenaDeMando(escuadra.faccion));
    if (leidos.status === 'fulfilled') canonizados = leidos.value;
    const fallo = [todas, leidos].find((resultado) => resultado.status === 'rejected');
    if (fallo) error = fallo.reason instanceof Error ? fallo.reason.message : 'No se pudo leer el plantel canonizado';
    leyendo = false;
  });
</script>

<div class="flex flex-col gap-6">
  <div role="tablist" aria-label="Ejércitos" class="grid grid-cols-1 gap-2 min-[28rem]:grid-cols-2 sm:flex">
    {#each EJERCITOS as ejercito (ejercito.faccion)}
      {@const casillas = casillasPorFaccion[ejercito.faccion] ?? []}
      <ArmyChoice
        {ejercito}
        role="tab"
        selected={activa === ejercito.faccion}
        ocupadas={canonizadasDe(casillas)}
        total={casillas.length || PUESTOS_POR_ESCUADRA}
        onclick={() => {
          activa = ejercito.faccion;
          history.replaceState(null, '', `#${ejercito.faccion}`);
        }}
      />
    {/each}
  </div>

  {#if error}
    <p role="alert" class="rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
  {/if}

  <ol class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tabpanel" aria-busy={leyendo}>
    {#each casillasActivas as casilla (casilla.id)}
      {@const canonizado = canonizados.get(casilla.id)}
      <CanonSlotCard
        {casilla}
        {canonizado}
        fichaHref={canonizado ? `${fichaHref}?patente=${canonizado.slug}` : undefined}
        llenarHref={`${editorHref}?casilla=${casilla.id}`}
      />
    {:else}
      {#if leyendo}
        {#each Array.from({ length: PUESTOS_POR_ESCUADRA }, (_, i) => i) as indice (indice)}
          <li aria-hidden="true" class="flex min-h-36 flex-col gap-3 rounded-lg border border-line p-4">
            <div class="h-3 w-24 animate-pulse rounded-xs bg-moss-700/50"></div>
            <div class="h-6 w-28 animate-pulse rounded-xs bg-moss-700/40"></div>
            <div class="mt-auto h-8 animate-pulse rounded-sm bg-moss-700/25"></div>
          </li>
        {/each}
      {/if}
    {/each}
  </ol>
</div>

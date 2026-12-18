<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { api, type Escuadra, type Personaje } from '../lib/api';
  import { guardarPlantel, leerPlantel } from '../lib/almacen';
  import { EJERCITOS, esDeCadenaDeMando, PUESTOS_POR_ESCUADRA } from '../lib/cadena-de-mando';
  import { casillasDe, rolDeCasilla, type Casilla } from '../lib/escuadra';
  import { enTandas } from '../lib/en-tandas';
  import { generarPersonaje } from '../lib/personaje/creador';
  import ArmyChoice from './ArmyChoice.svelte';
  import SlotCard from './SlotCard.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    editorHref: string;
  }

  let { editorHref }: Props = $props();

  let escuadras = $state<Escuadra[]>([]);
  let activa = $state(EJERCITOS[0].faccion);
  let error = $state<string | undefined>();
  let leyendo = $state(true);
  const plantel = new SvelteMap<string, Personaje>();
  const cargando = new SvelteMap<string, boolean>();
  const errores = new SvelteMap<string, string>();

  const casillasPorFaccion = $derived(
    Object.fromEntries(escuadras.map((escuadra) => [escuadra.faccion, casillasDe(escuadra)])) as Record<string, Casilla[]>,
  );
  const casillasActivas = $derived(casillasPorFaccion[activa] ?? []);
  const todas = $derived(Object.values(casillasPorFaccion).flat());
  const ocupadas = (casillas: Casilla[]) => casillas.filter((c) => plantel.has(c.id)).length;
  const ocupadoTodo = $derived(ocupadas(todas));
  const ocupando = $derived([...cargando.values()].some(Boolean));

  function persistir() {
    guardarPlantel(Object.fromEntries(plantel));
  }

  async function sortear(casilla: Casilla) {
    cargando.set(casilla.id, true);
    errores.delete(casilla.id);
    try {
      plantel.set(casilla.id, await generarPersonaje(rolDeCasilla(casilla)));
      persistir();
    } catch (causa) {
      errores.set(casilla.id, causa instanceof Error ? causa.message : 'Falló el sorteo');
    } finally {
      cargando.set(casilla.id, false);
    }
  }

  async function sortearVarias(casillas: Casilla[]) {
    await enTandas(casillas.map((casilla) => () => sortear(casilla)));
  }

  function vaciar(casillas: Casilla[]) {
    for (const casilla of casillas) plantel.delete(casilla.id);
    persistir();
  }

  onMount(async () => {
    for (const [id, personaje] of Object.entries(leerPlantel())) plantel.set(id, personaje);
    const ancla = location.hash.slice(1);
    if (EJERCITOS.some((e) => e.faccion === ancla)) activa = ancla;
    try {
      escuadras = (await api.escuadras()).filter((escuadra) => esDeCadenaDeMando(escuadra.faccion));
    } catch (causa) {
      error = causa instanceof Error ? causa.message : 'No se pudo leer la API';
    } finally {
      leyendo = false;
    }
  });
</script>

<div class="flex flex-col gap-6">
  <div class="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
    <div role="tablist" aria-label="Ejércitos" class="grid grid-cols-1 gap-2 min-[28rem]:grid-cols-2 sm:flex">
      {#each EJERCITOS as ejercito (ejercito.faccion)}
        {@const casillas = casillasPorFaccion[ejercito.faccion] ?? []}
        <ArmyChoice
          {ejercito}
          role="tab"
          selected={activa === ejercito.faccion}
          ocupadas={ocupadas(casillas)}
          total={casillas.length || PUESTOS_POR_ESCUADRA}
          onclick={() => {
            activa = ejercito.faccion;
            history.replaceState(null, '', `#${ejercito.faccion}`);
          }}
        />
      {/each}
    </div>

    <div class="flex flex-wrap gap-2">
      <ToolButton
        variant="secondary"
        class="max-sm:flex-1"
        disabled={ocupando}
        onclick={() => sortearVarias(casillasActivas.filter((c) => !plantel.has(c.id)))}
      >
        Completar vacantes
      </ToolButton>
      <ToolButton variant="secondary" class="max-sm:flex-1" disabled={ocupando} onclick={() => sortearVarias(casillasActivas)}>
        Re-sortear escuadra
      </ToolButton>
      <ToolButton
        variant="primary"
        busy={ocupando}
        disabled={ocupando}
        class="max-sm:order-first max-sm:w-full"
        onclick={() => sortearVarias(todas)}
      >
        Sortear los {todas.length || PUESTOS_POR_ESCUADRA * EJERCITOS.length}
      </ToolButton>
      <ToolButton
        variant="ghost"
        class="hover:text-danger! max-sm:w-full"
        disabled={ocupando || ocupadoTodo === 0}
        onclick={() => vaciar(casillasActivas)}
      >
        Vaciar
      </ToolButton>
    </div>
  </div>

  {#if error}
    <p role="alert" class="rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
  {/if}

  <ol class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4" role="tabpanel">
    {#each casillasActivas as casilla (casilla.id)}
      <SlotCard
        {casilla}
        personaje={plantel.get(casilla.id)}
        cargando={cargando.get(casilla.id) ?? false}
        error={errores.get(casilla.id)}
        editarHref={`${editorHref}?casilla=${casilla.id}`}
        onrerolear={() => sortear(casilla)}
      />
    {:else}
      {#if leyendo}
        {#each Array.from({ length: PUESTOS_POR_ESCUADRA }, (_, i) => i) as indice (indice)}
          <li aria-hidden="true" class="flex min-h-44 flex-col gap-3 rounded-lg border border-line p-4">
            <div class="h-3 w-24 animate-pulse rounded-xs bg-moss-700/50"></div>
            <div class="h-5 w-3/4 animate-pulse rounded-xs bg-moss-700/40"></div>
            <div class="mt-auto h-8 animate-pulse rounded-sm bg-moss-700/25"></div>
          </li>
        {/each}
      {/if}
    {/each}
  </ol>
</div>

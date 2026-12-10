<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { api, type Escuadra, type Personaje } from '../lib/api';
  import { guardarPlantel, leerPlantel } from '../lib/almacen';
  import { EJERCITOS, esDeCadenaDeMando, PUESTOS_POR_ESCUADRA } from '../lib/cadena-de-mando';
  import { casillasDe, rolDeCasilla, type Casilla } from '../lib/escuadra';
  import { enTandas } from '../lib/en-tandas';
  import { generarPersonaje } from '../lib/personaje/creador';
  import SlotCard from './SlotCard.svelte';

  interface Props {
    editorHref: string;
  }

  let { editorHref }: Props = $props();

  let escuadras = $state<Escuadra[]>([]);
  let activa = $state(EJERCITOS[0].faccion);
  let error = $state<string | undefined>();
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
    }
  });
</script>

<div class="flex flex-col gap-6">
  <div class="flex flex-wrap items-center justify-between gap-4">
    <div role="tablist" aria-label="Ejércitos" class="flex gap-2">
      {#each EJERCITOS as ejercito (ejercito.faccion)}
        {@const casillas = casillasPorFaccion[ejercito.faccion] ?? []}
        <button
          type="button"
          role="tab"
          aria-selected={activa === ejercito.faccion}
          class="flex h-10 items-center gap-2 rounded-md border px-4 text-sm font-medium transition-colors duration-150"
          class:border-confederacion={activa === ejercito.faccion && ejercito.tono === 'confederacion'}
          class:border-rojo={activa === ejercito.faccion && ejercito.tono === 'rojo'}
          class:text-ink={activa === ejercito.faccion}
          class:border-line={activa !== ejercito.faccion}
          class:text-muted={activa !== ejercito.faccion}
          onclick={() => {
            activa = ejercito.faccion;
            history.replaceState(null, '', `#${ejercito.faccion}`);
          }}
        >
          <span
            aria-hidden="true"
            class="size-2 rounded-full"
            class:bg-confederacion={ejercito.tono === 'confederacion'}
            class:bg-rojo={ejercito.tono === 'rojo'}
          ></span>
          {ejercito.nombre}
          <span class="font-mono text-xs text-subtle tabular-nums">{ocupadas(casillas)}/{casillas.length || PUESTOS_POR_ESCUADRA}</span>
        </button>
      {/each}
    </div>

    <div class="flex flex-wrap gap-2">
      <button
        type="button"
        class="h-10 rounded-md border border-line-strong px-4 text-sm text-ink hover:bg-raised disabled:opacity-50"
        disabled={ocupando}
        onclick={() => sortearVarias(casillasActivas.filter((c) => !plantel.has(c.id)))}
      >
        Completar vacantes
      </button>
      <button
        type="button"
        class="h-10 rounded-md border border-line-strong px-4 text-sm text-ink hover:bg-raised disabled:opacity-50"
        disabled={ocupando}
        onclick={() => sortearVarias(casillasActivas)}
      >
        Re-sortear escuadra
      </button>
      <button
        type="button"
        class="h-10 rounded-md bg-ink px-4 text-sm font-semibold text-canvas hover:bg-ink/90 disabled:opacity-50"
        disabled={ocupando}
        onclick={() => sortearVarias(todas)}
      >
        Sortear los {todas.length || PUESTOS_POR_ESCUADRA * EJERCITOS.length}
      </button>
      <button
        type="button"
        class="h-10 rounded-md px-3 text-sm text-subtle hover:text-danger disabled:opacity-50"
        disabled={ocupando || ocupadoTodo === 0}
        onclick={() => vaciar(casillasActivas)}
      >
        Vaciar
      </button>
    </div>
  </div>

  {#if error}
    <p role="alert" class="rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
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
    {/each}
  </ol>
</div>

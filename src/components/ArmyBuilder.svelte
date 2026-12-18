<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteMap } from 'svelte/reactivity';
  import { api, type Escuadra, type Personaje } from '../lib/api';
  import { guardarPlantel, leerPlantel } from '../lib/almacen';
  import { EJERCITOS, esDeCadenaDeMando, PUESTOS_POR_ESCUADRA } from '../lib/cadena-de-mando';
  import { canonizar, PlantelSinHojas, sortearHojas } from '../lib/canon';
  import { casillasDe, rolDeCasilla, type Casilla } from '../lib/escuadra';
  import { enTandas } from '../lib/en-tandas';
  import { generarPersonaje } from '../lib/personaje/creador';
  import ArmyChoice from './ArmyChoice.svelte';
  import ConfirmButton from './ConfirmButton.svelte';
  import SlotCard from './SlotCard.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    editorHref: string;
    fichaHref: string;
    plantelHref: string;
  }

  let { editorHref, fichaHref, plantelHref }: Props = $props();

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
  const porCanonizar = $derived(todas.filter((c) => plantel.has(c.id) && !plantel.get(c.id)!.identidad.slug));
  let canonizando = $state(false);
  let resultado = $state<string | undefined>();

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

  async function sortearDelPlantel(casillas: Casilla[], faccion?: string) {
    for (const casilla of casillas) {
      cargando.set(casilla.id, true);
      errores.delete(casilla.id);
    }
    try {
      const hojas = await sortearHojas(faccion);
      for (const casilla of casillas) {
        const hoja = hojas.get(casilla.id);
        if (hoja) plantel.set(casilla.id, hoja);
        else errores.set(casilla.id, 'El plantel no trajo este puesto');
      }
      persistir();
    } catch (causa) {
      for (const casilla of casillas) cargando.set(casilla.id, false);
      if (causa instanceof PlantelSinHojas) {
        await enTandas(casillas.map((casilla) => () => sortear(casilla)));
        return;
      }
      const mensaje = causa instanceof Error ? causa.message : 'Falló el sorteo';
      for (const casilla of casillas) errores.set(casilla.id, mensaje);
    } finally {
      for (const casilla of casillas) cargando.set(casilla.id, false);
    }
  }

  async function canonizarEjercito() {
    canonizando = true;
    resultado = undefined;
    const casillas = porCanonizar;
    const hechos = await enTandas(
      casillas.map((casilla) => async () => {
        errores.delete(casilla.id);
        try {
          plantel.set(casilla.id, await canonizar(plantel.get(casilla.id)!, casilla));
        } catch (causa) {
          errores.set(casilla.id, causa instanceof Error ? causa.message : 'No se pudo canonizar');
          throw causa;
        }
      }),
    );
    persistir();
    const fallidos = hechos.filter((hecho) => hecho.status === 'rejected').length;
    resultado = fallidos
      ? `Se canonizaron ${casillas.length - fallidos} de ${casillas.length}; ${fallidos} fallaron.`
      : `Se canonizaron ${casillas.length} personajes.`;
    canonizando = false;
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
        onclick={() => sortearDelPlantel(casillasActivas.filter((c) => !plantel.has(c.id)), activa)}
      >
        Completar vacantes
      </ToolButton>
      <ToolButton variant="secondary" class="max-sm:flex-1" disabled={ocupando} onclick={() => sortearDelPlantel(casillasActivas, activa)}>
        Re-sortear escuadra
      </ToolButton>
      <ToolButton
        variant="primary"
        busy={ocupando}
        disabled={ocupando}
        class="max-sm:order-first max-sm:w-full"
        onclick={() => sortearDelPlantel(todas)}
      >
        Sortear los {todas.length || PUESTOS_POR_ESCUADRA * EJERCITOS.length}
      </ToolButton>
      <ConfirmButton
        label="Canonizar ejército"
        title="¿Canonizar el ejército?"
        confirmLabel={`Canonizar ${porCanonizar.length}`}
        class="border-accent! max-sm:w-full"
        disabled={ocupando || canonizando || porCanonizar.length === 0}
        onconfirm={canonizarEjercito}
      >
        <p>
          Se guardan en la API los {porCanonizar.length} personajes de las dos escuadras que todavía no tienen patente, cada uno en su
          puesto. Es persistente: el juego los va a repartir como cartas.
        </p>
        {#if porCanonizar.length < todas.length}
          <p>Los puestos vacíos y los ya canonizados no se tocan.</p>
        {/if}
      </ConfirmButton>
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

  {#if resultado}
    <p role="status" class="flex flex-wrap items-center justify-between gap-2 rounded-md border border-accent/50 bg-accent/10 px-4 py-3 text-sm text-ink">
      {resultado}
      <a class="font-bold text-accent-soft underline underline-offset-2" href={plantelHref}>Ver el plantel canonizado</a>
    </p>
  {/if}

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
        fichaHref={plantel.get(casilla.id)?.identidad.slug ? `${fichaHref}?patente=${plantel.get(casilla.id)!.identidad.slug}` : undefined}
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

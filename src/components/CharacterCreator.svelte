<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { api, type Escuadra, type Personaje, type Rango } from '../lib/api';
  import { leerPlantel, guardarPlantel } from '../lib/almacen';
  import { EJERCITOS, ejercitoDe } from '../lib/cadena-de-mando';
  import { canonizar } from '../lib/canon';
  import { casillasDe, rolDeCasilla, type Casilla } from '../lib/escuadra';
  import { CLAVES_DE_ASPECTO } from '../lib/personaje/aspectos';
  import { generarPersonaje } from '../lib/personaje/creador';
  import type { EstadoAspecto } from '../lib/personaje/estado';
  import { aspectosFijadosPorRol, type Rol } from '../lib/personaje/rol';
  import ArmyChoice from './ArmyChoice.svelte';
  import CharacterSheet from './CharacterSheet.svelte';
  import ConfirmButton from './ConfirmButton.svelte';
  import PatentBadge from './PatentBadge.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    volverHref: string;
    fichaHref: string;
  }

  let { volverHref, fichaHref }: Props = $props();

  let rangos = $state<Rango[]>([]);
  let escuadras = $state<Escuadra[]>([]);
  let casilla = $state<Casilla | undefined>();
  let faccion = $state(EJERCITOS[Math.floor(Math.random() * EJERCITOS.length)].faccion);
  let rango = $state('');
  let personaje = $state<Personaje | undefined>();
  let cargando = $state(false);
  let error = $state<string | undefined>();
  const bloqueados = new SvelteSet<string>();
  let canonizando = $state(false);
  const patente = $derived(personaje?.identidad.slug ?? null);

  const subfaccionDelEjercito = $derived(escuadras.find((e) => e.faccion === faccion)?.subfaccion);
  const rol = $derived<Rol>(
    casilla ? rolDeCasilla(casilla) : { faccion, subfaccion: subfaccionDelEjercito, rango: rango || undefined },
  );
  const fijadosPorRol = $derived(aspectosFijadosPorRol(rol));
  const rangosDelEjercito = $derived(rangos.filter((r) => r.faccion === faccion));

  function estadoDe(clave: string): EstadoAspecto {
    if (fijadosPorRol.includes(clave)) return 'rol';
    return bloqueados.has(clave) ? 'bloqueado' : 'libre';
  }

  function alternar(clave: string) {
    if (bloqueados.has(clave)) bloqueados.delete(clave);
    else bloqueados.add(clave);
  }

  function bloquearTodo(bloquear: boolean) {
    for (const clave of CLAVES_DE_ASPECTO) {
      if (bloquear) bloqueados.add(clave);
      else bloqueados.delete(clave);
    }
  }

  async function aleatorizar() {
    cargando = true;
    error = undefined;
    try {
      personaje = await generarPersonaje(rol, personaje, bloqueados);
    } catch (causa) {
      error = causa instanceof Error ? causa.message : 'No se pudo generar el personaje';
    } finally {
      cargando = false;
    }
  }

  function cambiarEjercito(nueva: string) {
    if (nueva === faccion) return;
    faccion = nueva;
    rango = '';
    bloqueados.clear();
    personaje = undefined;
    aleatorizar();
  }

  function guardarEnEscuadra() {
    if (!casilla || !personaje) return;
    guardarPlantel({ ...leerPlantel(), [casilla.id]: personaje });
    location.assign(`${volverHref}#${casilla.faccion}`);
  }

  async function canonizarPuesto() {
    if (!casilla || !personaje) return;
    canonizando = true;
    error = undefined;
    try {
      personaje = await canonizar(personaje, casilla);
      guardarPlantel({ ...leerPlantel(), [casilla.id]: personaje });
    } catch (causa) {
      error = causa instanceof Error ? causa.message : 'No se pudo canonizar';
    } finally {
      canonizando = false;
    }
  }

  onMount(async () => {
    const id = new URL(location.href).searchParams.get('casilla');
    try {
      [rangos, escuadras] = await Promise.all([api.rangos(), api.escuadras()]);
      if (id) {
        casilla = escuadras.flatMap(casillasDe).find((c) => c.id === id);
        if (casilla) {
          faccion = casilla.faccion;
          personaje = leerPlantel()[casilla.id];
        }
      }
    } catch (causa) {
      error = causa instanceof Error ? causa.message : 'No se pudo leer la API';
    }
    if (!personaje) await aleatorizar();
  });
</script>

<div class="grid items-start gap-6 lg:grid-cols-[19.5rem_minmax(0,1fr)] lg:gap-8">
  <aside class="flex flex-col gap-6 lg:sticky lg:top-24">
    {#if casilla}
      <div class="flex flex-col gap-1.5 rounded-lg border border-line bg-canvas p-4" class:luz-celeste={ejercitoDe(casilla.faccion)?.tono === 'confederacion'} class:luz-rojo={ejercitoDe(casilla.faccion)?.tono === 'rojo'}>
        <span class="rotulo">Editando puesto #{casilla.numero}</span>
        <span class="text-xl leading-tight font-extrabold tracking-[-0.01em] text-ink lowercase">{casilla.puesto.nombre}</span>
        <span class="text-sm text-muted">{ejercitoDe(casilla.faccion)?.nombre} · rol y ejército bloqueados</span>
        {#if patente}<span class="mt-1"><PatentBadge {patente} href={`${fichaHref}?patente=${patente}`} /></span>{/if}
      </div>
    {:else}
      <fieldset class="flex flex-col gap-2.5">
        <legend class="rotulo mb-2.5">Ejército</legend>
        <div class="grid grid-cols-2 gap-2">
          {#each EJERCITOS as ejercito (ejercito.faccion)}
            <ArmyChoice {ejercito} selected={faccion === ejercito.faccion} onclick={() => cambiarEjercito(ejercito.faccion)} />
          {/each}
        </div>
      </fieldset>

      <label class="flex flex-col gap-2.5">
        <span class="rotulo">Rango</span>
        <span class="relative">
          <select
            class="h-11 w-full cursor-pointer appearance-none rounded-md border border-transparent border-b-line bg-surface pr-10 pl-3 font-mono text-sm text-ink transition-colors duration-150 hover:bg-raised focus:border-b-accent focus:bg-accent/5 focus:outline-none"
            bind:value={rango}
          >
            <option value="">Al azar</option>
            {#each rangosDelEjercito as opcion (opcion.slug)}
              <option value={opcion.slug}>{opcion.nombre}</option>
            {/each}
          </select>
          <svg aria-hidden="true" class="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
      </label>
    {/if}

    <div class="flex flex-col gap-2">
      <ToolButton size="lg" busy={cargando} disabled={cargando} onclick={aleatorizar}>
        {cargando ? 'Sorteando…' : 'Aleatorizar lo libre'}
      </ToolButton>
      <div class="grid grid-cols-2 gap-2">
        <ToolButton variant="secondary" onclick={() => bloquearTodo(true)}>Fijar todo</ToolButton>
        <ToolButton variant="secondary" onclick={() => bloquearTodo(false)}>Liberar todo</ToolButton>
      </div>
      {#if casilla}
        <ToolButton variant="secondary" class="mt-2 border-accent!" disabled={!personaje || cargando} onclick={guardarEnEscuadra}>
          Guardar en la escuadra
        </ToolButton>
        <ConfirmButton
          label={patente ? 'Canonizado' : 'Canonizar'}
          title="¿Canonizar este personaje?"
          confirmLabel="Canonizar"
          disabled={!personaje || cargando || canonizando || !!patente}
          onconfirm={canonizarPuesto}
        >
          <p>
            {personaje?.identidad.nombre} queda guardado en la API como {casilla.puesto.nombre.toLowerCase()} del puesto #{casilla.numero}
            de {ejercitoDe(casilla.faccion)?.nombre}, con una patente propia. Es persistente: el juego lo va a repartir como carta.
          </p>
        </ConfirmButton>
        <ToolButton variant="ghost" href={`${volverHref}#${casilla.faccion}`}>Volver sin guardar</ToolButton>
      {/if}
    </div>

    <p class="border-t border-line pt-4 text-sm leading-relaxed text-subtle">
      Todo nace al azar. Fijá un aspecto para conservarlo en el próximo sorteo; lo que queda libre se vuelve a sortear.
    </p>
  </aside>

  <section aria-live="polite" class="flex min-w-0 flex-col gap-4">
    {#if error}
      <p role="alert" class="rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
    {/if}
    {#if personaje}
      <div class:opacity-60={cargando} class="transition-opacity duration-200 ease-settle">
        <CharacterSheet {personaje} puesto={casilla?.puesto.nombre} {estadoDe} onalternar={alternar} />
      </div>
      {#if personaje.historia}
        <details class="group rounded-lg border border-line bg-canvas p-4 md:px-6">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
            <span class="rotulo">Historia (borrador)</span>
            <svg aria-hidden="true" class="size-4 text-muted transition-transform duration-200 ease-settle group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
          </summary>
          <p class="mt-4 max-w-[68ch] text-[1.0625rem] leading-[1.62] text-cream-200">{personaje.historia}</p>
        </details>
      {/if}
    {:else if !error}
      <div class="flex h-96 flex-col gap-4 rounded-lg border border-line bg-canvas p-6" aria-label="Generando">
        <div class="h-3 w-40 animate-pulse rounded-xs bg-moss-700/50"></div>
        <div class="h-8 w-2/3 animate-pulse rounded-xs bg-moss-700/60"></div>
        <div class="grid grid-cols-3 gap-2">
          <div class="h-16 animate-pulse rounded-md bg-moss-700/30"></div>
          <div class="h-16 animate-pulse rounded-md bg-moss-700/30"></div>
          <div class="h-16 animate-pulse rounded-md bg-moss-700/30"></div>
        </div>
      </div>
    {/if}
  </section>
</div>

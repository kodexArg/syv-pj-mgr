<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteSet } from 'svelte/reactivity';
  import { api, type Escuadra, type Personaje, type Rango } from '../lib/api';
  import { leerPlantel, guardarPlantel } from '../lib/almacen';
  import { EJERCITOS, ejercitoDe } from '../lib/cadena-de-mando';
  import { casillasDe, rolDeCasilla, type Casilla } from '../lib/escuadra';
  import { CLAVES_DE_ASPECTO } from '../lib/personaje/aspectos';
  import { generarPersonaje } from '../lib/personaje/creador';
  import type { EstadoAspecto } from '../lib/personaje/estado';
  import { aspectosFijadosPorRol, type Rol } from '../lib/personaje/rol';
  import CharacterSheet from './CharacterSheet.svelte';

  interface Props {
    volverHref: string;
  }

  let { volverHref }: Props = $props();

  let rangos = $state<Rango[]>([]);
  let escuadras = $state<Escuadra[]>([]);
  let casilla = $state<Casilla | undefined>();
  let faccion = $state(EJERCITOS[Math.floor(Math.random() * EJERCITOS.length)].faccion);
  let rango = $state('');
  let personaje = $state<Personaje | undefined>();
  let cargando = $state(false);
  let error = $state<string | undefined>();
  const bloqueados = new SvelteSet<string>();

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

<div class="grid gap-6 lg:grid-cols-[18rem_1fr]">
  <aside class="flex flex-col gap-5">
    {#if casilla}
      <div class="flex flex-col gap-1 rounded-lg border border-line bg-surface p-4">
        <span class="font-mono text-xs tracking-widest text-subtle uppercase">Editando puesto #{casilla.numero}</span>
        <span class="text-lg font-semibold text-ink">{casilla.puesto.nombre}</span>
        <span class="text-sm text-muted">{ejercitoDe(casilla.faccion)?.nombre} · rol y ejército bloqueados</span>
      </div>
    {:else}
      <fieldset class="flex flex-col gap-2">
        <legend class="mb-2 font-mono text-xs tracking-widest text-subtle uppercase">Ejército</legend>
        <div class="grid grid-cols-2 gap-2">
          {#each EJERCITOS as ejercito (ejercito.faccion)}
            <button
              type="button"
              class="h-10 rounded-md border text-sm font-medium transition-colors duration-150"
              class:border-confederacion={faccion === ejercito.faccion && ejercito.tono === 'confederacion'}
              class:border-rojo={faccion === ejercito.faccion && ejercito.tono === 'rojo'}
              class:text-ink={faccion === ejercito.faccion}
              class:border-line={faccion !== ejercito.faccion}
              class:text-muted={faccion !== ejercito.faccion}
              aria-pressed={faccion === ejercito.faccion}
              onclick={() => cambiarEjercito(ejercito.faccion)}
            >
              {ejercito.nombre}
            </button>
          {/each}
        </div>
      </fieldset>

      <label class="flex flex-col gap-2">
        <span class="font-mono text-xs tracking-widest text-subtle uppercase">Rango</span>
        <select
          class="h-10 rounded-md border border-line bg-surface px-3 text-sm text-ink"
          bind:value={rango}
        >
          <option value="">Al azar</option>
          {#each rangosDelEjercito as opcion (opcion.slug)}
            <option value={opcion.slug}>{opcion.nombre}</option>
          {/each}
        </select>
      </label>
    {/if}

    <div class="flex flex-col gap-2">
      <button
        type="button"
        class="h-11 rounded-md bg-ink text-sm font-semibold text-canvas transition-colors duration-150 hover:bg-ink/90 disabled:opacity-50"
        disabled={cargando}
        onclick={aleatorizar}
      >
        {cargando ? 'Sorteando…' : 'Aleatorizar lo libre'}
      </button>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="h-9 rounded-md border border-line text-sm text-muted hover:bg-raised" onclick={() => bloquearTodo(true)}>Fijar todo</button>
        <button type="button" class="h-9 rounded-md border border-line text-sm text-muted hover:bg-raised" onclick={() => bloquearTodo(false)}>Liberar todo</button>
      </div>
      {#if casilla}
        <button
          type="button"
          class="h-10 rounded-md border border-accent text-sm font-medium text-accent transition-colors duration-150 hover:bg-accent/10 disabled:opacity-50"
          disabled={!personaje || cargando}
          onclick={guardarEnEscuadra}
        >
          Guardar en la escuadra
        </button>
        <a class="text-center text-sm text-subtle hover:text-ink" href={`${volverHref}#${casilla.faccion}`}>Volver sin guardar</a>
      {/if}
    </div>

    <p class="text-xs leading-relaxed text-subtle">
      Todo nace al azar. Fijá un aspecto para conservarlo en el próximo sorteo; lo que queda libre se vuelve a sortear.
    </p>
  </aside>

  <section aria-live="polite" class="flex flex-col gap-4">
    {#if error}
      <p role="alert" class="rounded-md border border-danger/40 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
    {/if}
    {#if personaje}
      <div class:opacity-60={cargando} class="transition-opacity duration-150">
        <CharacterSheet {personaje} puesto={casilla?.puesto.nombre} {estadoDe} onalternar={alternar} />
      </div>
      {#if personaje.historia}
        <details class="rounded-lg border border-line bg-surface p-4 text-sm text-muted">
          <summary class="cursor-pointer font-mono text-xs tracking-widest text-subtle uppercase">Historia (borrador)</summary>
          <p class="mt-3 leading-relaxed">{personaje.historia}</p>
        </details>
      {/if}
    {:else if !error}
      <div class="h-96 animate-pulse rounded-lg border border-line bg-surface"></div>
    {/if}
  </section>
</div>

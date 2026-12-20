<script lang="ts">
  import { onMount } from 'svelte';
  import { SvelteMap, SvelteSet } from 'svelte/reactivity';
  import { api, type EscuadraTipo, type Personaje, type Rango } from '../lib/api';
  import { FACCIONES_DE_JUEGO } from '../lib/cadena-de-mando';
  import { aparienciaDe, conUniforme, pasoDisponible, puestoDeJuego, type Zona } from '../lib/apariencia';
  import { EJERCITO_DE_FACCION } from '../lib/escuadras';
  import { rangoDe } from '../lib/insignias';
  import OutfitPicker from './OutfitPicker.svelte';
  import { CLAVES_DE_ASPECTO } from '../lib/personaje/aspectos';
  import { generarPersonaje } from '../lib/personaje/creador';
  import type { EstadoAspecto } from '../lib/personaje/estado';
  import { aspectosFijadosPorRol, type Rol } from '../lib/personaje/rol';
  import ArmyChoice from './ArmyChoice.svelte';
  import CharacterSheet from './CharacterSheet.svelte';
  import ConfirmButton from './ConfirmButton.svelte';
  import PatentBadge from './PatentBadge.svelte';
  import Soldier from './Soldier.svelte';
  import ToolButton from './ToolButton.svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { ejercitos } from '../lib/nombres.svelte';
  import { arranque, cargarArranque, sumarPersonajes } from '../lib/almacen.svelte';

  interface Props {
    personasHref: string;
  }

  let { personasHref }: Props = $props();

  const rangos = $derived<Rango[]>(arranque()?.rangos ?? []);
  const escuadras = $derived<EscuadraTipo[]>(arranque()?.tipos ?? []);
  const ZONAS_VESTIBLES: [Zona, string][] = [
    ['cabeza', 'cabeza'],
    ['pelo', 'pelo'],
    ['torso', 'torso'],
    ['chaleco', 'chaleco'],
    ['pantalon', 'pantalón'],
    ['calzado', 'calzado'],
  ];
  let faccion = $state(FACCIONES_DE_JUEGO[Math.floor(Math.random() * FACCIONES_DE_JUEGO.length)].faccion);
  let rango = $state('');
  let personaje = $state<Personaje | undefined>();
  let cargando = $state(false);
  let error = $state<string | undefined>();
  const bloqueados = new SvelteSet<string>();
  const fijos = new SvelteMap<string, string>();
  let zona = $state<Zona | undefined>();
  let vistiendo = $state(false);
  let errorDeVestido = $state<string | undefined>();
  let semillaDeVestido = $state(nuevaSemillaDeVestido());

  function nuevaSemillaDeVestido(): number {
    return crypto.getRandomValues(new Uint32Array(1))[0] >>> 1;
  }

  async function vestir(base: Personaje, semilla = semillaDeVestido): Promise<Personaje> {
    const ejercito = EJERCITO_DE_FACCION[base.filiacion.faccion];
    if (!ejercito) return base;
    const { tags } = await api.aspecto({
      ejercito,
      puesto: puestoDeJuego(rangoDe(base.tags)),
      sexo: base.identidad.genero.toLowerCase() === 'femenino' ? 'Chica' : 'Chico',
      semilla,
      fijos: [...fijos.entries()].filter(([paso]) => pasoDisponible(paso, base.identidad.genero)),
    });
    return { ...base, tags: conUniforme(base.tags, tags) };
  }

  async function fijarPrenda(paso: string, valor: string) {
    if (!personaje) return;
    const anterior = fijos.get(paso);
    fijos.set(paso, valor);
    vistiendo = true;
    errorDeVestido = undefined;
    try {
      personaje = await vestir(personaje);
    } catch (causa) {
      if (anterior === undefined) fijos.delete(paso);
      else fijos.set(paso, anterior);
      errorDeVestido = causa instanceof Error ? causa.message : 'No combina con lo fijado';
    } finally {
      vistiendo = false;
    }
  }

  async function revestir() {
    if (!personaje) return;
    semillaDeVestido = nuevaSemillaDeVestido();
    vistiendo = true;
    errorDeVestido = undefined;
    try {
      personaje = await vestir(personaje);
    } catch (causa) {
      errorDeVestido = causa instanceof Error ? causa.message : 'No se pudo sortear el uniforme';
    } finally {
      vistiendo = false;
    }
  }
  let canonizando = $state(false);
  const patente = $derived(personaje?.identidad.slug ?? null);

  const subfaccionDelEjercito = $derived(escuadras.find((e) => e.faccion === faccion)?.subfaccion);
  const rol = $derived<Rol>(
    { faccion, subfaccion: subfaccionDelEjercito, rango: rango || undefined },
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
      const nuevo = await generarPersonaje(rol, personaje, bloqueados);
      personaje = fijos.size ? await vestir(nuevo) : nuevo;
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
    fijos.clear();
    personaje = undefined;
    aleatorizar();
  }

  async function canonizarUno() {
    if (!personaje) return;
    canonizando = true;
    error = undefined;
    try {
      personaje = await api.canonizar(personaje);
      sumarPersonajes([personaje]);
    } catch (causa) {
      error = causa instanceof Error ? causa.message : 'No se pudo canonizar';
    } finally {
      canonizando = false;
    }
  }

  onMount(async () => {
    await cargarArranque();
    await aleatorizar();
  });
</script>

<div class="grid items-start gap-6 lg:grid-cols-[19.5rem_minmax(0,1fr)] lg:gap-8">
  <aside class="flex flex-col gap-6 lg:sticky lg:top-24">
      <fieldset class="flex flex-col gap-2.5">
        <legend class="rotulo mb-2.5">Ejército</legend>
        <div class="grid grid-cols-2 gap-2">
          {#each ejercitos() as ejercito (ejercito.faccion)}
            <ArmyChoice {ejercito} selected={faccion === ejercito.faccion} onclick={() => cambiarEjercito(ejercito.faccion)} />
          {/each}
        </div>
      </fieldset>

      <label class="flex flex-col gap-2.5">
        <span class="rotulo">Rango</span>
        <span class="relative">
          <select
            class="h-11 w-full cursor-pointer appearance-none rounded-md border border-transparent border-b-line bg-surface pr-10 pl-3 text-sm text-ink transition-colors duration-150 hover:bg-raised focus:border-b-accent focus:bg-accent/5 focus:outline-none"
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

    <div class="flex flex-col gap-2">
      <ToolButton size="lg" class="max-lg:hidden" busy={cargando} disabled={cargando} onclick={aleatorizar}>
        {cargando ? 'sorteando…' : 'sortear lo libre'}
      </ToolButton>
      <div class="grid grid-cols-2 gap-2">
        <ToolButton variant="secondary" onclick={() => bloquearTodo(true)}>fijar todo</ToolButton>
        <ToolButton variant="secondary" onclick={() => bloquearTodo(false)}>liberar todo</ToolButton>
      </div>
      <ConfirmButton
        label={patente ? 'canonizado' : 'canonizar como disponible'}
        title="¿Canonizar este personaje?"
        confirmLabel="canonizar"
        class="mt-2"
        disabled={!personaje || cargando || canonizando || !!patente}
        onconfirm={canonizarUno}
      >
        <p>{personaje?.identidad.nombre} queda guardado en la API con una patente propia y aparece en personas, listo para una escuadra. Es persistente.</p>
      </ConfirmButton>
      {#if patente}
        <span class="flex items-center gap-2 text-sm text-muted"><PatentBadge {patente} /> <a class="font-bold text-accent-soft underline underline-offset-2" href={personasHref}>ver en personas</a></span>
      {/if}
    </div>

  </aside>

  <section aria-live="polite" class="flex min-w-0 flex-col gap-4">
    <ApiAlert />
    {#if error}
      <p role="alert" class="rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>
    {/if}
    {#if personaje}
      <div class:opacity-60={cargando} class="transition-opacity duration-200 ease-settle">
        <div class="grid items-start gap-4 md:grid-cols-[10rem_minmax(0,1fr)]">
          <div class="flex flex-col gap-3">
            <div class="escenario grid h-72 place-items-end justify-center rounded-lg border border-line pb-3">
              <Soldier apariencia={aparienciaDe(personaje)} size={110} zonaActiva={zona} onzona={(z) => (zona = zona === z ? undefined : z)} label={`Figura de ${personaje.identidad.nombre}`} />
            </div>
            <ToolButton variant="secondary" size="sm" busy={vistiendo} disabled={vistiendo} onclick={revestir}>sortear el uniforme</ToolButton>
            <div class="flex flex-wrap gap-1" role="group" aria-label="Prenda a elegir">
              {#each ZONAS_VESTIBLES as [z, nombre] (z)}
                <button type="button" class="prenda" class:prenda--activa={zona === z} aria-pressed={zona === z} onclick={() => (zona = zona === z ? undefined : z)}>{nombre}</button>
              {/each}
            </div>
            <p class="text-xs leading-relaxed text-subtle">Elegí una prenda (o tocala en el muñeco); el resto se vuelve a sortear compatible, como en el juego.</p>
            {#if fijos.size}<p class="text-xs text-accent-soft">fijo: {[...fijos.keys()].join(', ')}</p>{/if}
          </div>
          <div class="flex min-w-0 flex-col gap-4">
            {#if zona}
              <OutfitPicker {zona} uniforme={aparienciaDe(personaje).uniforme} genero={personaje.identidad.genero} {fijos} ocupado={vistiendo} error={errorDeVestido} onelegir={fijarPrenda} onsoltar={(paso) => fijos.delete(paso)} />
            {/if}
            <CharacterSheet {personaje} {estadoDe} onalternar={alternar} />
          </div>
        </div>
      </div>
      {#if personaje.historia}
        <details class="group rounded-lg border border-line bg-canvas p-4 md:px-6">
          <summary class="flex cursor-pointer list-none items-center justify-between gap-3 text-sm font-bold text-muted lowercase [&::-webkit-details-marker]:hidden">
            <span>historia <span class="font-normal text-subtle">· borrador</span></span>
            <svg aria-hidden="true" class="size-4 text-muted transition-transform duration-200 ease-settle group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
          </summary>
          <p class="mt-4 max-w-[68ch] text-[0.9375rem] leading-[1.62] text-cream-200">{personaje.historia}</p>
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
  <div class="barra-movil sticky bottom-0 z-20 -mx-4 border-t border-line px-4 py-3 lg:hidden">
    <ToolButton size="lg" class="w-full" busy={cargando} disabled={cargando} onclick={aleatorizar}>
      {cargando ? 'sorteando…' : 'sortear lo libre'}
    </ToolButton>
  </div>
</div>

<style>
  .prenda {
    height: 1.75rem;
    padding: 0 0.5rem;
    border: 1px solid var(--color-line);
    border-radius: var(--radius-sm);
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--color-muted);
    cursor: pointer;
  }

  .prenda:hover {
    color: var(--color-ink);
  }

  .prenda--activa {
    border-color: var(--sel-border);
    background: var(--sel-bg);
    color: var(--color-ink);
  }

  .barra-movil {
    background: color-mix(in srgb, var(--color-canvas) 94%, transparent);
  }

  .escenario {
    background: linear-gradient(var(--color-surface), var(--color-band));
  }
</style>

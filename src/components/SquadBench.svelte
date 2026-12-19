<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { api, ErrorApi, type Escuadra, type Personaje } from '../lib/api';
  import { aparienciaDe, tagDeZona, type Zona } from '../lib/apariencia';
  import { canonizada, FACCION_DE_EJERCITO, filtroDePuesto, motivoParaPuesto, ocupados } from '../lib/escuadras';
  import { combinar, conTagDeCategoria, cumple, type Filtro } from '../lib/filtro';
  import { asignaciones, slugDe } from '../lib/personas';
  import FilterBar from './FilterBar.svelte';
  import Formation from './Formation.svelte';
  import PersonSheet from './PersonSheet.svelte';
  import SquadDock from './SquadDock.svelte';
  import ToolButton from './ToolButton.svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { ejercitoDe } from '../lib/nombres.svelte';
  import { arranque, cargarArranque, escuadras as escuadrasDelAlmacen, personajes as personasDelAlmacen, ponerEscuadra, sumarPersonajes } from '../lib/almacen.svelte';

  interface Props {
    escuadraInicial?: string;
    puestoInicial?: number;
    escuadrasHref: string;
    asistente?: boolean;
  }

  let { escuadraInicial, puestoInicial, escuadrasHref, asistente = false }: Props = $props();

  const LOTE = 16;

  const personajes = $derived(personasDelAlmacen());
  const escuadras = $derived(escuadrasDelAlmacen());
  let filtro = $state<Filtro>({});
  let seleccionado = $state<string | undefined>();
  let activa = $state<string | undefined>();
  let puestoActivo = $state<number | undefined>();
  let ocupado = $state<number | undefined>();
  let leyendo = $state(!arranque());
  let error = $state<string | undefined>();
  let aviso = $state<string | undefined>();
  let soloLibres = $state(false);
  let zonaActiva = $state<Zona | undefined>();

  const porSlug = $derived(new Map(personajes.map((p) => [slugDe(p), p])));
  const asignados = $derived(asignaciones(escuadras));
  const borradores = $derived(escuadras.filter((e) => !canonizada(e)));
  const escuadra = $derived(escuadras.find((e) => e.slug === activa));
  const puesto = $derived(escuadra?.puestos.find((p) => p.orden === puestoActivo));
  const fijo = $derived<Filtro>(escuadra && puesto ? filtroDePuesto(escuadra, puesto) : {});
  const deEscuadra = $derived<Filtro | undefined>(escuadra ? combinar(escuadra.restricciones, { faccion: FACCION_DE_EJERCITO[escuadra.ejercito] }) : undefined);
  const fijoVista = $derived<Filtro>(asistente && escuadra ? combinar({ faccion: FACCION_DE_EJERCITO[escuadra.ejercito] }, fijo) : fijo);
  const libres = $derived(escuadra ? escuadra.puestos.filter((p) => !p.personaje).map((p) => ({ puesto: p, cumplen: personajes.filter((q) => !asignados.has(slugDe(q)) && !motivoParaPuesto(escuadra, p, q)).length })) : []);
  const efectivo = $derived(asistente && deEscuadra ? combinar(combinar(filtro, fijo), deEscuadra) : combinar(filtro, fijo));
  const delAlcance = $derived(asistente && deEscuadra ? personajes.filter((p) => cumple(p, deEscuadra)) : personajes);
  const visibles = $derived(personajes.filter((p) => cumple(p, efectivo) && (!soloLibres || !asignados.has(slugDe(p)))));
  const elegido = $derived(seleccionado ? porSlug.get(seleccionado) : undefined);
  const asignacionElegido = $derived(seleccionado ? asignados.get(seleccionado) : undefined);

  let hoja = $state<HTMLElement | undefined>();
  let origen: HTMLElement | null = null;
  let esMovil = $state(false);

  let deshacer = $state<{ orden: number; slug: string } | undefined>();
  let reloj: ReturnType<typeof setTimeout> | undefined;

  function avisar(texto: string) {
    error = undefined;
    aviso = texto;
    clearTimeout(reloj);
    reloj = setTimeout(() => {
      aviso = undefined;
      deshacer = undefined;
    }, 6000);
  }

  function cerrarFicha() {
    seleccionado = undefined;
    zonaActiva = undefined;
    const volver = origen;
    origen = null;
    if (volver?.isConnected) tick().then(() => volver.focus());
  }

  $effect(() => {
    const consulta = matchMedia('(max-width: 79.999rem)');
    esMovil = consulta.matches;
    const cambio = (e: MediaQueryListEvent) => (esMovil = e.matches);
    consulta.addEventListener('change', cambio);
    return () => consulta.removeEventListener('change', cambio);
  });

  function mensaje(causa: unknown, porDefecto: string): string {
    if (causa instanceof ErrorApi && causa.estado < 500) return causa.message;
    return `${porDefecto.replace(/\.$/, '')}. Revisá la conexión con la API y probá de nuevo.`;
  }

  function reemplazar(nueva: Escuadra) {
    ponerEscuadra(nueva);
  }

  async function asignar(orden: number, slug: string | null) {
    if (!escuadra) return;
    ocupado = orden;
    error = undefined;
    try {
      const previo = escuadra.puestos.find((p) => p.orden === orden)?.personaje ?? null;
      reemplazar(await api.asignarPuesto(escuadra.slug, orden, slug));
      if (!slug && previo) {
        deshacer = { orden, slug: previo };
        avisar(`${porSlug.get(previo)?.identidad.nombre ?? previo} salió del puesto ${orden}.`);
      }
      if (slug) {
        deshacer = undefined;
        avisar(`${porSlug.get(slug)?.identidad.nombre} ocupa el puesto ${orden}.`);
        puestoActivo = undefined;
        seleccionado = undefined;
      }
    } catch (causa) {
      aviso = undefined;
      error = mensaje(causa, 'No se pudo asignar el puesto.');
    } finally {
      ocupado = undefined;
    }
  }

  function tocarPuesto(orden: number) {
    if (!escuadra) return;
    const objetivo = escuadra.puestos.find((p) => p.orden === orden);
    if (!objetivo) return;
    if (objetivo.personaje) {
      seleccionado = objetivo.personaje;
      puestoActivo = undefined;
      return;
    }
    if (elegido && !motivoParaPuesto(escuadra, objetivo, elegido)) {
      asignar(orden, slugDe(elegido));
      return;
    }
    puestoActivo = puestoActivo === orden ? undefined : orden;
    seleccionado = undefined;
  }

  const destino = $derived.by(() => {
    if (!escuadra || !elegido || canonizada(escuadra) || asignados.has(slugDe(elegido))) return undefined;
    const activo = escuadra.puestos.find((p) => p.orden === puestoActivo && !p.personaje && !motivoParaPuesto(escuadra, p, elegido));
    return activo ?? escuadra.puestos.find((p) => !p.personaje && !motivoParaPuesto(escuadra, p, elegido));
  });

  function buscarIgual(zona: Zona) {
    if (!elegido) return;
    const tag = tagDeZona(aparienciaDe(elegido), zona);
    if (!tag) return;
    const categoria = tag.slice(0, tag.lastIndexOf('/'));
    zonaActiva = zona;
    filtro = conTagDeCategoria(filtro, categoria, filtro.tags?.includes(tag) ? undefined : tag);
  }

  async function generar(faccion: string) {
    error = undefined;
    const ejercito = ejercitoDe(faccion)!;
    const semilla = String(crypto.getRandomValues(new Uint32Array(1))[0] >>> 1);
    try {
      const { personajes: hojas } = await api.hojas(new URLSearchParams({ ejercito: ejercito.nombre, semilla }));
      const sinPuesto = hojas.slice(0, LOTE).map((h) => ({ ...h, tags: h.tags.filter((t) => !t.startsWith('cadena_de_mando/')) }));
      const nuevos = await api.canonizarVarios(sinPuesto);
      sumarPersonajes(nuevos);
      avisar(`${nuevos.length} disponibles nuevos en ${ejercito.nombre}.`);
    } catch (causa) {
      error = mensaje(causa, 'No se pudo generar personas');
    }
  }

  onMount(async () => {
    try {
      await cargarArranque();
      activa = escuadraInicial && escuadras.some((e) => e.slug === escuadraInicial) ? escuadraInicial : borradores[0]?.slug;
      if (puestoInicial) puestoActivo = puestoInicial;
    } catch (causa) {
      error = mensaje(causa, 'No se pudo leer la API');
    } finally {
      leyendo = false;
    }
  });
</script>

<svelte:window onkeydown={(e) => { if (e.key === 'Escape' && seleccionado && !e.defaultPrevented && !document.querySelector('dialog[open]')) cerrarFicha(); }} />

<div class="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_27rem]">
  <section class="flex min-w-0 flex-col gap-5" aria-label="Personas disponibles" inert={esMovil && Boolean(elegido)}>
    <FilterBar personajes={delAlcance} {filtro} fijo={fijoVista} onfiltro={(nuevo) => (filtro = nuevo)}>
      <button type="button" class="libres" class:libres--activo={soloLibres} aria-pressed={soloLibres} onclick={() => (soloLibres = !soloLibres)}>solo sin escuadra</button>
      <span class="ml-auto font-mono text-xs text-subtle tabular-nums" aria-live="polite">
        {leyendo ? 'leyendo…' : `${visibles.length} de ${delAlcance.length}`}{puesto ? ` · cumplen el puesto ${puesto.orden}` : ''}
      </span>
    </FilterBar>

    <section class="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4" aria-label="Escuadra en borrador">
      {#if asistente && escuadra}
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-[0.9375rem] font-extrabold text-muted lowercase">puestos de <span class="text-ink normal-case">{escuadra.nombre}</span></h2>
          <span class="font-mono text-xs text-subtle tabular-nums">{ocupados(escuadra)}/{escuadra.puestos.length}</span>
        </div>
      {:else}
      <div class="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
        <label class="flex min-w-0 items-center gap-2.5">
          <span class="text-[0.9375rem] font-extrabold text-muted lowercase">borrador</span>
          {#if escuadra}<span class="font-mono text-xs text-subtle tabular-nums">{ocupados(escuadra)}/{escuadra.puestos.length}</span>{/if}
          <select class="h-8 min-w-0 rounded-sm border-[1.5px] border-line bg-canvas px-2 text-sm font-bold text-ink" bind:value={activa} onchange={() => (puestoActivo = undefined)}>
            {#each borradores as e (e.slug)}<option value={e.slug}>{e.nombre}</option>{/each}
            {#if !borradores.length}<option value={undefined}>ninguna</option>{/if}
          </select>
        </label>
        <ToolButton variant="ghost" size="sm" alinear="fin" class="max-sm:-ml-3 max-sm:mr-0" href={escuadra ? `${escuadrasHref}?escuadra=${escuadra.slug}` : escuadrasHref}>
          {escuadra ? 'abrir en escuadras' : 'crear una escuadra'}
        </ToolButton>
      </div>
      {/if}
      {#if escuadra}
        <SquadDock conteo={false} {escuadra} personajes={porSlug} seleccionado={elegido} {puestoActivo} {ocupado} onpuesto={tocarPuesto} onquitar={(orden) => asignar(orden, null)} />
        <p class="text-xs text-subtle">
          {elegido ? 'Tocá un puesto verde para asignar.' : 'Tocá un puesto vacante para ver solo quién cumple, o una persona para ver dónde entra.'}
        </p>
      {:else if !leyendo}
        <p class="text-sm text-muted">No hay borradores de escuadra. Creá uno para empezar a asignar personas.</p>
      {/if}
    </section>

    {#if !asistente}<ApiAlert />{/if}
    {#if error}
      <div role="alert" class="flex items-start justify-between gap-3 rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">
        <p>{error}</p>
        <button type="button" class="shrink-0 cursor-pointer font-bold lowercase hover:text-ink" onclick={() => (error = undefined)}>cerrar</button>
      </div>
    {/if}
    {#if aviso}
      <div role="status" class="flex items-center justify-between gap-3 rounded-md border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm text-ink">
        <p>{aviso}</p>
        {#if deshacer}<button type="button" class="shrink-0 cursor-pointer font-bold text-accent-soft lowercase hover:text-ink" onclick={() => { const d = deshacer!; deshacer = undefined; asignar(d.orden, d.slug); }}>deshacer</button>{/if}
      </div>
    {/if}

    {#if leyendo}
      <div class="flex flex-wrap" aria-hidden="true">
        {#each Array.from({ length: 12 }, (_, i) => i) as i (i)}
          <div class="flex w-[5.5rem] flex-col items-center gap-2 px-1 pt-3 pb-2">
            <div class="h-24 w-11 animate-pulse rounded-md bg-moss-700/40"></div>
            <div class="h-2.5 w-12 animate-pulse rounded-xs bg-moss-700/40"></div>
          </div>
        {/each}
      </div>
    {:else}
      <Formation
        personajes={visibles}
        {seleccionado}
        {asignados}
        atenuar={(p) => asignados.has(slugDe(p)) || (deEscuadra !== undefined && escuadra !== undefined && p.filiacion.faccion === FACCION_DE_EJERCITO[escuadra.ejercito] && !cumple(p, deEscuadra))}
        nota={(faccion) => (escuadra && faccion !== FACCION_DE_EJERCITO[escuadra.ejercito] ? `no entra en ${escuadra.nombre}` : undefined)}
        lote={asistente ? undefined : LOTE}
        ongenerar={asistente ? undefined : generar}
        onelegir={(p, e) => {
          origen = e?.currentTarget instanceof HTMLElement ? e.currentTarget : null;
          seleccionado = seleccionado === slugDe(p) ? undefined : slugDe(p);
          zonaActiva = undefined;
          aviso = undefined;
          if (seleccionado && (esMovil || e?.detail === 0)) tick().then(() => hoja?.focus());
        }}
      />
    {/if}

  </section>

  {#if elegido}<button type="button" class="fixed inset-0 z-30 cursor-default bg-black/50 xl:hidden" aria-label="cerrar ficha" onclick={cerrarFicha}></button>{/if}
  <aside
    bind:this={hoja}
    tabindex="-1"
    class="min-w-0 outline-none xl:sticky xl:top-24"
    class:hoja-movil={elegido}
    class:max-xl:hidden={!elegido}
    role={esMovil && elegido ? 'dialog' : undefined}
    aria-modal={esMovil && elegido ? 'true' : undefined}
    aria-label={elegido ? `Ficha de ${elegido.identidad.nombre}` : 'Ficha'}
  >
    {#if elegido}
      <span class="mx-auto mt-2 mb-1 block h-1 w-9 rounded-full bg-line-strong xl:hidden" aria-hidden="true"></span>
      <PersonSheet personaje={elegido} escuadra={asignacionElegido?.escuadra.nombre} {zonaActiva} onzona={buscarIgual}>
        {#snippet acciones()}
          {#if destino}
            <ToolButton size="sm" busy={ocupado !== undefined} disabled={ocupado !== undefined} onclick={() => asignar(destino.orden, slugDe(elegido))}>
              asignar a {destino.nombre.toLowerCase()} · {destino.orden}
            </ToolButton>
          {:else if escuadra && !asignacionElegido}
            <span class="self-center text-xs text-warning">no entra en ningún puesto libre de {escuadra.nombre}</span>
          {/if}
          {#if asignacionElegido && !canonizada(asignacionElegido.escuadra)}
            <ToolButton variant="ghost" size="sm" alinear="inicio" onclick={() => { activa = asignacionElegido.escuadra.slug; }}>ver su escuadra</ToolButton>
          {/if}
          <ToolButton variant="ghost" size="sm" alinear="fin" class="ml-auto" onclick={cerrarFicha}>cerrar</ToolButton>
        {/snippet}
      </PersonSheet>
    {:else if escuadra && !canonizada(escuadra)}
      <section class="flex flex-col gap-2 rounded-lg border border-line bg-surface p-4" aria-label="Puestos libres">
        <div class="flex items-baseline justify-between gap-3">
          <h2 class="text-[0.9375rem] font-extrabold text-ink lowercase">puestos libres</h2>
          <span class="font-mono text-xs text-subtle tabular-nums">{libres.length}</span>
        </div>
        {#each libres as { puesto: p, cumplen } (p.orden)}
          <button type="button" class="libre grid w-full cursor-pointer grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 rounded-xs px-1.5 py-1.5 text-left text-sm" class:libre--activo={puestoActivo === p.orden} onclick={() => tocarPuesto(p.orden)}>
            <span class="font-mono text-xs text-subtle tabular-nums">{p.orden}</span>
            <span class="truncate font-bold text-ink lowercase">{p.nombre}</span>
            <span class="text-xs" class:text-warning={cumplen === 0} class:text-subtle={cumplen > 0}><b class="font-mono font-normal tabular-nums">{cumplen}</b> {cumplen === 1 ? 'cumple' : 'cumplen'}</span>
          </button>
        {:else}
          <p class="text-sm text-muted">Todos los puestos están ocupados. Seguí al paso 4 para canonizar.</p>
        {/each}
      </section>
    {:else}
      <div class="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
        <p class="text-sm text-muted">Elegí a alguien de la formación para ver su ficha completa.</p>
        <p class="text-xs text-subtle">En la ficha, tocá una prenda o un tono para buscar personas iguales.</p>
      </div>
    {/if}
  </aside>
</div>

<style>
  .libre:hover,
  .libre--activo {
    background: var(--sel-bg);
  }

  .libres {
    display: inline-flex;
    align-items: center;
    height: 2rem;
    padding: 0 0.625rem;
    border: 1.5px solid var(--color-line);
    border-radius: var(--radius-sm);
    font-size: 0.8125rem;
    font-weight: 700;
    color: var(--color-muted);
    cursor: pointer;
  }

  .libres:hover {
    border-color: var(--color-line-strong);
    color: var(--color-ink);
  }

  .libres--activo {
    border-color: var(--sel-border);
    background: var(--sel-bg);
    color: var(--color-ink);
  }

  @media (max-width: 79.999rem) {
    .hoja-movil {
      position: fixed;
      inset: auto 0 0 0;
      z-index: 40;
      max-height: 70dvh;
      overflow-y: auto;
      overscroll-behavior: contain;
      border-top: 1.5px solid var(--color-line-strong);
      border-radius: var(--radius-lg) var(--radius-lg) 0 0;
      background: var(--color-canvas);
      transition: translate 0.24s var(--ease-settle);

      @starting-style {
        translate: 0 100%;
      }
    }
  }
</style>

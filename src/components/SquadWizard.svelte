<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ErrorApi, type Escuadra, type EscuadraTipo, type Personaje, type Rango } from '../lib/api';
  import { FACCIONES_DE_JUEGO } from '../lib/cadena-de-mando';
  import {
    borradorDe,
    canonizada,
    EJERCITO_DE_FACCION,
    FACCION_DE_EJERCITO,
    filtroDePuesto,
    ocupados,
    puestosDeTipo,
    TAMANOS_DE_ESCUADRA,
  } from '../lib/escuadras';
  import { cumple, limpio } from '../lib/filtro';
  import { slugDe } from '../lib/personas';
  import ArmyChoice from './ArmyChoice.svelte';
  import ConfirmButton from './ConfirmButton.svelte';
  import FilterBar from './FilterBar.svelte';
  import PostEditor from './PostEditor.svelte';
  import SquadBench from './SquadBench.svelte';
  import SquadCard from './SquadCard.svelte';
  import Segmented from './Segmented.svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { ejercitos } from '../lib/nombres.svelte';
  import { arranque, cargarArranque, escuadras as escuadrasDelAlmacen, personajes as personasDelAlmacen, ponerEscuadra, quitarEscuadra } from '../lib/almacen.svelte';
  import SquadDock from './SquadDock.svelte';
  import StepNav from './StepNav.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    href: string;
    ejercitosHref: string;
  }

  let { href, ejercitosHref }: Props = $props();

  const personajes = $derived(personasDelAlmacen());
  const escuadras = $derived(escuadrasDelAlmacen());
  const tipos = $derived<EscuadraTipo[]>(arranque()?.tipos ?? []);
  const rangos = $derived<Rango[]>(arranque()?.rangos ?? []);
  let slug = $state<string | null>(null);
  let paso = $state(0);
  let borrador = $state<ReturnType<typeof borradorDe> | undefined>();
  let sucio = $state(false);
  let guardando = $state(false);
  let leyendo = $state(!arranque());
  let error = $state<string | undefined>();
  let nuevoNombre = $state('');
  let nuevoEjercito = $state(FACCIONES_DE_JUEGO[0].faccion);
  let campoNombre = $state<HTMLInputElement | undefined>();
  let nuevoTamano = $state<number>(7);

  const porSlug = $derived(new Map(personajes.map((p) => [slugDe(p), p])));
  const escuadra = $derived(escuadras.find((e) => e.slug === slug));
  const cerrada = $derived(escuadra ? canonizada(escuadra) : false);
  const faccion = $derived(borrador ? FACCION_DE_EJERCITO[borrador.ejercito] : undefined);
  const delEjercito = $derived(personajes.filter((p) => !faccion || p.tags.includes(`faccion/${faccion}`)));
  const cumplenEscuadra = $derived(delEjercito.filter((p) => cumple(p, borrador?.restricciones ?? {})).length);
  const rangosDelEjercito = $derived(rangos.filter((r) => r.faccion === faccion));
  const vacantes = $derived.by(() => {
    if (!escuadra) return '';
    const cuenta = new Map<string, number>();
    for (const p of escuadra.puestos) if (!p.personaje) cuenta.set(p.nombre.toLowerCase(), (cuenta.get(p.nombre.toLowerCase()) ?? 0) + 1);
    return [...cuenta].map(([n, c]) => (c > 1 ? `${n} ×${c}` : n)).join(', ');
  });

  const PASOS = $derived([
    { titulo: 'nombre y requisitos', listo: Boolean(escuadra?.nombre) },
    { titulo: 'puestos', listo: Boolean(escuadra?.puestos.length) },
    { titulo: 'cargar personas', listo: escuadra ? ocupados(escuadra) === escuadra.puestos.length : false },
    { titulo: 'canonizar', listo: cerrada },
  ]);

  function mensaje(causa: unknown, porDefecto: string): string {
    if (causa instanceof ErrorApi && causa.estado < 500) return causa.message;
    return `${porDefecto.replace(/\.$/, '')}. Revisá la conexión con la API y probá de nuevo.`;
  }

  function navegar(nuevoSlug: string | null, nuevoPaso = 0) {
    slug = nuevoSlug;
    paso = nuevoPaso;
    const url = new URL(location.href);
    if (nuevoSlug) {
      url.searchParams.set('escuadra', nuevoSlug);
      url.searchParams.set('paso', String(nuevoPaso + 1));
    } else {
      url.searchParams.delete('escuadra');
      url.searchParams.delete('paso');
    }
    history.replaceState(null, '', url);
    const actual = escuadras.find((e) => e.slug === nuevoSlug);
    borrador = actual ? structuredClone($state.snapshot(borradorDe(actual))) : undefined;
    sucio = false;
  }

  function reemplazar(nueva: Escuadra) {
    ponerEscuadra(nueva);
  }

  async function guardar(): Promise<boolean> {
    if (!escuadra || !borrador || !sucio) return true;
    guardando = true;
    error = undefined;
    try {
      const cuerpo = { ...borrador, restricciones: limpio(borrador.restricciones), puestos: borrador.puestos.map((p) => ({ ...p, restricciones: limpio(p.restricciones ?? {}) })) };
      reemplazar(await api.guardarEscuadra(escuadra.slug, cuerpo));
      sucio = false;
      return true;
    } catch (causa) {
      error = mensaje(causa, 'No se pudo guardar la escuadra');
      return false;
    } finally {
      guardando = false;
    }
  }

  async function irA(indice: number) {
    if (!(await guardar())) return;
    navegar(slug, indice);
  }

  function editar(cambio: Partial<NonNullable<typeof borrador>>) {
    if (!borrador) return;
    borrador = { ...borrador, ...cambio };
    sucio = true;
  }

  function cambiarTamano(cantidad: number) {
    if (!borrador) return;
    const tipo = tipos.find((t) => t.faccion === faccion);
    const base = puestosDeTipo(tipo, cantidad);
    editar({ puestos: base.map((p) => ({ ...p, ...borrador!.puestos.find((q) => q.orden === p.orden) })) });
  }

  async function crear() {
    error = undefined;
    const tipo = tipos.find((t) => t.faccion === nuevoEjercito);
    try {
      const nueva = await api.crearEscuadra({
        nombre: nuevoNombre.trim() || `Escuadra ${escuadras.length + 1}`,
        ejercito: EJERCITO_DE_FACCION[nuevoEjercito],
        restricciones: {},
        puestos: puestosDeTipo(tipo, nuevoTamano),
      });
      ponerEscuadra(nueva);
      nuevoNombre = '';
      navegar(nueva.slug, 0);
    } catch (causa) {
      error = mensaje(causa, 'No se pudo crear la escuadra');
    }
  }

  async function canonizar() {
    if (!escuadra) return;
    try {
      reemplazar(await api.canonizarEscuadra(escuadra.slug));
    } catch (causa) {
      error = mensaje(causa, 'No se pudo canonizar la escuadra');
    }
  }

  async function borrar() {
    if (!escuadra) return;
    try {
      await api.borrarEscuadra(escuadra.slug);
      quitarEscuadra(escuadra.slug);
      navegar(null);
    } catch (causa) {
      error = mensaje(causa, 'No se pudo borrar la escuadra');
    }
  }

  onMount(async () => {
    try {
      await cargarArranque();
      const url = new URL(location.href);
      const ejercitoPedido = url.searchParams.get('ejercito');
      if (ejercitoPedido && FACCIONES_DE_JUEGO.some((f) => f.faccion === ejercitoPedido)) nuevoEjercito = ejercitoPedido;
      const pedido = url.searchParams.get('escuadra');
      const pedidoPaso = Math.min(3, Math.max(0, Number(url.searchParams.get('paso') ?? 1) - 1));
      if (pedido && escuadras.some((e) => e.slug === pedido)) navegar(pedido, pedidoPaso);
    } catch (causa) {
      error = mensaje(causa, 'No se pudo leer la API');
    } finally {
      leyendo = false;
    }
  });
</script>

<ApiAlert class="mb-5" />
{#if error}<p role="alert" class="mb-5 rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>{/if}

{#if !escuadra}
  <div class="flex flex-col gap-8">
    <section class="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5" aria-label="Nueva escuadra">
      <h2 class="text-[0.9375rem] font-extrabold lowercase">nueva escuadra</h2>
      <div class="flex flex-wrap items-end gap-4 max-sm:flex-col max-sm:items-stretch">
        <label class="flex w-full max-w-sm min-w-60 flex-col gap-2">
          <span class="rotulo">nombre</span>
          <input class="h-11 rounded-md border-[1.5px] border-transparent border-b-line bg-canvas px-3 text-[0.9375rem] font-bold text-ink placeholder:font-normal placeholder:text-subtle focus:border-b-accent focus:outline-none" placeholder="p. ej. Sección Norte" bind:value={nuevoNombre} bind:this={campoNombre} />
        </label>
        <div class="flex flex-col gap-2">
          <span class="rotulo">ejército</span>
          <div class="flex gap-2">
            {#each ejercitos() as e (e.faccion)}<ArmyChoice ejercito={e} selected={nuevoEjercito === e.faccion} onclick={() => (nuevoEjercito = e.faccion)} />{/each}
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <span class="rotulo">puestos</span>
          <Segmented opciones={TAMANOS_DE_ESCUADRA} valor={nuevoTamano} etiqueta="Cantidad de puestos" onelegir={(n) => (nuevoTamano = n)} />
        </div>
        <ToolButton class="h-11! max-sm:w-full" disabled={leyendo} onclick={crear}>crear y seguir</ToolButton>
      </div>
    </section>

    {#each ejercitos() as e (e.faccion)}
      {@const propias = escuadras.filter((x) => x.ejercito === EJERCITO_DE_FACCION[e.faccion])}
      <section class="flex flex-col gap-3" aria-label={e.nombre}>
        <h2 class="flex items-center gap-2 text-[0.9375rem] font-extrabold lowercase">
          <span class="size-2 rounded-full" class:bg-confederacion={e.tono === 'confederacion'} class:bg-rojo={e.tono === 'rojo'}></span>{e.nombre}
          <span class="font-mono text-xs font-normal text-subtle tabular-nums">{propias.length}</span>
        </h2>
        {#if propias.length}
          <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {#each propias as x (x.slug)}<SquadCard escuadra={x} personajes={porSlug} href={`${href}?escuadra=${x.slug}&paso=${canonizada(x) ? 4 : 1}`} />{/each}
          </div>
        {:else if !leyendo}
          <div class="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          <button
            type="button"
            class="flex h-28 w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-line-strong text-sm font-bold text-muted lowercase transition-colors duration-150 hover:border-accent hover:text-ink"
            onclick={() => { nuevoEjercito = e.faccion; campoNombre?.focus(); campoNombre?.scrollIntoView({ block: 'center' }); }}
          >
            + nueva escuadra de {e.nombre.toLowerCase()}
          </button>
          </div>
        {/if}
      </section>
    {/each}
  </div>
{:else if borrador}
  <div class="flex flex-col gap-6">
    <div class="flex min-w-0 flex-col gap-1">
      <nav class="flex items-center gap-1.5 text-sm font-bold text-muted lowercase" aria-label="Ruta">
        <button type="button" class="cursor-pointer transition-colors hover:text-accent-soft" onclick={async () => { if (await guardar()) navegar(null); }}>escuadras</button>
        <span class="text-line-strong" aria-hidden="true">/</span>
        <span class="text-subtle">{cerrada ? 'canonizada' : 'borrador'}</span>
      </nav>
      <h2 class="truncate text-[1.75rem] leading-tight font-extrabold tracking-[-0.02em] text-ink normal-case">{borrador.nombre}</h2>
    </div>

    <div class="flex flex-col gap-2">
      <StepNav pasos={PASOS} actual={paso} onpaso={irA} />
      <span class="self-end text-xs text-subtle">{guardando ? 'guardando…' : sucio ? 'cambios sin guardar' : cerrada ? 'canonizada' : 'guardado'}</span>
    </div>

    {#if paso === 0}
      <section class="flex flex-col gap-5" aria-label="Nombre y requisitos">
        <div class="flex flex-wrap items-end gap-4">
          <label class="flex w-full max-w-sm min-w-60 flex-col gap-2">
            <span class="rotulo">nombre</span>
            <input class="h-11 rounded-md border-[1.5px] border-transparent border-b-line bg-surface px-3 text-[0.9375rem] font-bold text-ink focus:border-b-accent focus:outline-none" value={borrador.nombre} disabled={cerrada} oninput={(e) => editar({ nombre: e.currentTarget.value })} />
          </label>
          <div class="flex flex-col gap-2">
            <span class="rotulo">ejército</span>
            <div class="flex gap-2">
              {#each ejercitos() as e (e.faccion)}
                <ArmyChoice ejercito={e} selected={faccion === e.faccion} disabled={faccion !== e.faccion && (cerrada || ocupados(escuadra) > 0)} onclick={() => editar({ ejercito: EJERCITO_DE_FACCION[e.faccion] })} />
              {/each}
            </div>
            {#if !cerrada && ocupados(escuadra) > 0}<p class="text-xs text-subtle">Quitá a las personas asignadas para cambiar de ejército.</p>{/if}
          </div>
        </div>
        <div class="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4">
          <div class="flex flex-wrap items-baseline justify-between gap-2">
            <h3 class="text-[0.9375rem] font-extrabold text-ink lowercase">requisitos para pertenecer</h3>
            <span class="font-mono text-xs text-subtle tabular-nums"><b class="text-ink">{cumplenEscuadra}</b> de {delEjercito.length} cumplen</span>
          </div>
          {#if !cerrada}
            <FilterBar suelto personajes={delEjercito} filtro={borrador.restricciones} fijo={{ faccion }} onfiltro={(restricciones) => editar({ restricciones })} />
          {/if}
        </div>
      </section>
    {:else if paso === 1}
      <section class="flex flex-col gap-4" aria-label="Puestos">
        <div class="flex flex-wrap items-center gap-3">
          <span class="rotulo text-subtle">cantidad de puestos</span>
          <Segmented opciones={TAMANOS_DE_ESCUADRA} valor={borrador.puestos.length} etiqueta="Cantidad de puestos" alto="sm" disabled={cerrada} onelegir={cambiarTamano} />
        </div>
        <div class="grid grid-cols-[2rem_minmax(0,22rem)_minmax(0,12rem)_auto] gap-3 px-6 max-md:hidden" aria-hidden="true">
          <span></span><span class="rotulo text-subtle">puesto</span><span class="rotulo text-subtle">grado</span><span class="rotulo text-subtle">requisitos</span>
        </div>
        <ol class="flex flex-col divide-y divide-line rounded-lg border border-line bg-surface">
          {#each borrador.puestos as puesto (puesto.orden)}
            {@const filtro = filtroDePuesto(borrador, puesto)}
            <PostEditor
              {puesto}
              rangos={rangosDelEjercito}
              personajes={delEjercito}
              fijo={filtroDePuesto({ ejercito: borrador.ejercito, restricciones: borrador.restricciones }, { ...puesto, restricciones: {} })}
              cumplen={delEjercito.filter((p) => cumple(p, filtro)).length}
              bloqueado={cerrada}
              onchange={(nuevo) => editar({ puestos: borrador!.puestos.map((p) => (p.orden === nuevo.orden ? nuevo : p)) })}
            />
          {/each}
        </ol>
      </section>
    {:else if paso === 2}
      <SquadBench escuadraInicial={escuadra.slug} escuadrasHref={href} asistente />
    {:else}
      <section class="flex max-w-[52rem] flex-col gap-4" aria-label="Canonizar">
        <SquadDock {escuadra} personajes={porSlug} conteo={false} />
        <div class="flex items-start gap-4">
          <p class="font-mono text-3xl leading-none font-bold text-ink tabular-nums">{ocupados(escuadra)}<span class="text-line-strong">/</span>{escuadra.puestos.length}</p>
          <div class="flex flex-col gap-0.5 text-sm">
            <p class="font-bold text-ink lowercase">puestos ocupados</p>
            {#if vacantes}<p class="text-muted">vacantes: {vacantes}{cerrada ? '' : '. Se pueden canonizar así, vacías.'}</p>{/if}
          </div>
        </div>
      </section>
    {/if}

    <div class="flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4">
      <div class="flex items-center gap-2">
        <ToolButton variant="ghost" alinear="inicio" disabled={paso === 0} onclick={() => irA(paso - 1)}>anterior</ToolButton>
        {#if paso === 3 && !cerrada}
          <ConfirmButton label="borrar borrador" variant="ghost" class="text-danger! hover:text-danger!" title={`¿Borrar ${escuadra.nombre}?`} confirmLabel="borrar" onconfirm={borrar}>
            <p>Se borra el borrador. Las personas quedan libres para otra escuadra.</p>
          </ConfirmButton>
        {/if}
      </div>
      {#if paso < 3}
        <ToolButton busy={guardando} onclick={() => irA(paso + 1)}>{sucio ? 'guardar y seguir' : 'seguir'}</ToolButton>
      {:else if cerrada}
        <ToolButton href={ejercitosHref}>ver en ejércitos</ToolButton>
      {:else}
        <div class="flex items-center gap-2">
          <ConfirmButton label="canonizar escuadra" variant="primary" title={`¿Canonizar ${escuadra.nombre}?`} confirmLabel="canonizar" onconfirm={canonizar}>
            <p>La escuadra queda congelada con sus {ocupados(escuadra)} personas, y Cadena de Mando la toma como la escuadra vigente de su ejército. Es persistente.</p>
          </ConfirmButton>
        </div>
      {/if}
    </div>
  </div>
{/if}


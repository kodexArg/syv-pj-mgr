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
  import { leerCanonizados, slugDe } from '../lib/personas';
  import ArmyChoice from './ArmyChoice.svelte';
  import ConfirmButton from './ConfirmButton.svelte';
  import FilterBar from './FilterBar.svelte';
  import PostEditor from './PostEditor.svelte';
  import SquadBench from './SquadBench.svelte';
  import SquadCard from './SquadCard.svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { cargarPaletas } from '../lib/paletas.svelte';
  import { cargarNombres, ejercitos } from '../lib/nombres.svelte';
  import SquadDock from './SquadDock.svelte';
  import StepNav from './StepNav.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    href: string;
    ejercitosHref: string;
  }

  let { href, ejercitosHref }: Props = $props();

  let personajes = $state<Personaje[]>([]);
  let escuadras = $state<Escuadra[]>([]);
  let tipos = $state<EscuadraTipo[]>([]);
  let rangos = $state<Rango[]>([]);
  let slug = $state<string | null>(null);
  let paso = $state(0);
  let borrador = $state<ReturnType<typeof borradorDe> | undefined>();
  let sucio = $state(false);
  let guardando = $state(false);
  let leyendo = $state(true);
  let error = $state<string | undefined>();
  let nuevoNombre = $state('');
  let nuevoEjercito = $state(FACCIONES_DE_JUEGO[0].faccion);
  let nuevoTamano = $state<number>(7);

  const porSlug = $derived(new Map(personajes.map((p) => [slugDe(p), p])));
  const escuadra = $derived(escuadras.find((e) => e.slug === slug));
  const cerrada = $derived(escuadra ? canonizada(escuadra) : false);
  const faccion = $derived(borrador ? FACCION_DE_EJERCITO[borrador.ejercito] : undefined);
  const delEjercito = $derived(personajes.filter((p) => !faccion || p.tags.includes(`faccion/${faccion}`)));
  const cumplenEscuadra = $derived(delEjercito.filter((p) => cumple(p, borrador?.restricciones ?? {})).length);
  const rangosDelEjercito = $derived(rangos.filter((r) => r.faccion === faccion));
  const PASOS = $derived([
    { titulo: 'nombre y requisitos', icono: 'estrella' as const, listo: Boolean(escuadra?.nombre) },
    { titulo: 'puestos', icono: 'galones-sargento' as const, listo: Boolean(escuadra?.puestos.length) },
    { titulo: 'cargar gente', icono: 'casco' as const, listo: escuadra ? ocupados(escuadra) === escuadra.puestos.length : false },
    { titulo: 'canonizar', icono: 'sol' as const, listo: cerrada },
  ]);

  function mensaje(causa: unknown, porDefecto: string) {
    return causa instanceof ErrorApi || causa instanceof Error ? causa.message : porDefecto;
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
    escuadras = escuadras.some((e) => e.slug === nueva.slug) ? escuadras.map((e) => (e.slug === nueva.slug ? nueva : e)) : [...escuadras, nueva];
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
    if (indice === 2 || indice === 3) escuadras = await api.escuadras();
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
      escuadras = [...escuadras, nueva];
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
      escuadras = escuadras.filter((e) => e.slug !== escuadra.slug);
      navegar(null);
    } catch (causa) {
      error = mensaje(causa, 'No se pudo borrar la escuadra');
    }
  }

  onMount(async () => {
    try {
      [personajes, escuadras, tipos, rangos] = await Promise.all([leerCanonizados(), api.escuadras(), api.escuadrasTipo(), api.rangos(), cargarPaletas(), cargarNombres()]);
      const url = new URL(location.href);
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
      <h2 class="text-lg font-extrabold lowercase">nueva escuadra</h2>
      <div class="flex flex-wrap items-end gap-4">
        <label class="flex min-w-60 flex-1 flex-col gap-2">
          <span class="rotulo">nombre</span>
          <input class="h-11 rounded-md border-[1.5px] border-transparent border-b-line bg-canvas px-3 text-[0.9375rem] font-bold text-ink focus:border-b-accent focus:outline-none" placeholder="Patrulla Celeste" bind:value={nuevoNombre} />
        </label>
        <div class="flex flex-col gap-2">
          <span class="rotulo">ejército</span>
          <div class="flex gap-2">
            {#each ejercitos() as e (e.faccion)}<ArmyChoice ejercito={e} selected={nuevoEjercito === e.faccion} onclick={() => (nuevoEjercito = e.faccion)} />{/each}
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <span class="rotulo">puestos</span>
          <div class="flex gap-2">
            {#each TAMANOS_DE_ESCUADRA as n (n)}
              <ToolButton variant={nuevoTamano === n ? 'primary' : 'secondary'} onclick={() => (nuevoTamano = n)}>{n}</ToolButton>
            {/each}
          </div>
        </div>
        <ToolButton size="lg" disabled={leyendo} onclick={crear}>crear y seguir</ToolButton>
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
          <p class="text-sm text-subtle">Todavía no hay escuadras de {e.nombre}.</p>
        {/if}
      </section>
    {/each}
  </div>
{:else if borrador}
  <div class="flex flex-col gap-6">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div class="flex min-w-0 items-center gap-3">
        <ToolButton variant="ghost" size="sm" onclick={async () => { if (await guardar()) navegar(null); }}>todas las escuadras</ToolButton>
        <h2 class="truncate text-2xl font-extrabold tracking-[-0.02em] normal-case">{borrador.nombre}</h2>
      </div>
      <span class="font-mono text-xs text-subtle">{guardando ? 'guardando…' : sucio ? 'cambios sin guardar' : cerrada ? 'canonizada' : 'guardado'}</span>
    </div>

    <StepNav pasos={PASOS} actual={paso} onpaso={irA} />

    {#if paso === 0}
      <section class="flex flex-col gap-5" aria-label="Nombre y requisitos">
        <div class="flex flex-wrap items-end gap-4">
          <label class="flex min-w-60 flex-1 flex-col gap-2">
            <span class="rotulo">nombre</span>
            <input class="h-11 rounded-md border-[1.5px] border-transparent border-b-line bg-surface px-3 text-[0.9375rem] font-bold text-ink focus:border-b-accent focus:outline-none" value={borrador.nombre} disabled={cerrada} oninput={(e) => editar({ nombre: e.currentTarget.value })} />
          </label>
          <div class="flex flex-col gap-2">
            <span class="rotulo">ejército</span>
            <div class="flex gap-2">
              {#each ejercitos() as e (e.faccion)}
                <ArmyChoice ejercito={e} selected={faccion === e.faccion} onclick={() => !cerrada && !ocupados(escuadra) && editar({ ejercito: EJERCITO_DE_FACCION[e.faccion] })} />
              {/each}
            </div>
          </div>
        </div>
        <div class="flex flex-col gap-2">
          <p class="text-sm text-muted">Requisitos para pertenecer: <b class="font-mono text-ink tabular-nums">{cumplenEscuadra}</b> de {delEjercito.length} personas de este ejército cumplen.</p>
          {#if !cerrada}
            <FilterBar personajes={delEjercito} filtro={borrador.restricciones} fijo={{ faccion }} onfiltro={(restricciones) => editar({ restricciones })} />
          {/if}
        </div>
      </section>
    {:else if paso === 1}
      <section class="flex flex-col gap-4" aria-label="Puestos">
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm text-muted">Puestos:</span>
          {#each TAMANOS_DE_ESCUADRA as n (n)}
            <ToolButton size="sm" variant={borrador.puestos.length === n ? 'primary' : 'secondary'} disabled={cerrada} onclick={() => cambiarTamano(n)}>{n}</ToolButton>
          {/each}
        </div>
        <ol class="flex flex-col gap-2">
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
      <SquadBench escuadraInicial={escuadra.slug} escuadrasHref={href} avisarPaletas={false} />
    {:else}
      <section class="flex flex-col gap-5" aria-label="Canonizar">
        <SquadDock {escuadra} personajes={porSlug} />
        <p class="text-sm text-muted">
          {ocupados(escuadra)} de {escuadra.puestos.length} puestos ocupados.{ocupados(escuadra) < escuadra.puestos.length ? ' Las vacantes se pueden canonizar así, vacías.' : ''}
        </p>
        <div class="flex flex-wrap gap-2">
          {#if cerrada}
            <ToolButton href={ejercitosHref}>ver en ejércitos</ToolButton>
          {:else}
            <ConfirmButton label="canonizar escuadra" variant="primary" title={`¿Canonizar ${escuadra.nombre}?`} confirmLabel="Canonizar" onconfirm={canonizar}>
              <p>La escuadra queda congelada con sus {ocupados(escuadra)} personas, y Cadena de Mando la toma como la escuadra vigente de su ejército. Es persistente.</p>
            </ConfirmButton>
            <ConfirmButton label="borrar" variant="danger" title={`¿Borrar ${escuadra.nombre}?`} confirmLabel="Borrar" onconfirm={borrar}>
              <p>Se borra el borrador. Las personas quedan libres para otra escuadra.</p>
            </ConfirmButton>
          {/if}
        </div>
      </section>
    {/if}

    {#if paso < 3}
      <div class="flex justify-between gap-2 border-t border-line pt-4">
        <ToolButton variant="ghost" disabled={paso === 0} onclick={() => irA(paso - 1)}>anterior</ToolButton>
        <ToolButton busy={guardando} onclick={() => irA(paso + 1)}>{sucio ? 'guardar y seguir' : 'seguir'}</ToolButton>
      </div>
    {/if}
  </div>
{/if}

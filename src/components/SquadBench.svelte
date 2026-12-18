<script lang="ts">
  import { onMount } from 'svelte';
  import { api, ErrorApi, type Escuadra, type Personaje } from '../lib/api';
  import { aparienciaDe, tagDeZona, type Zona } from '../lib/apariencia';
  import { FACCIONES_DE_JUEGO } from '../lib/cadena-de-mando';
  import { canonizada, FACCION_DE_EJERCITO, filtroDePuesto, motivoParaPuesto } from '../lib/escuadras';
  import { combinar, conTagDeCategoria, cumple, type Filtro } from '../lib/filtro';
  import { asignaciones, leerCanonizados, slugDe } from '../lib/personas';
  import ConfirmButton from './ConfirmButton.svelte';
  import FilterBar from './FilterBar.svelte';
  import Formation from './Formation.svelte';
  import PersonSheet from './PersonSheet.svelte';
  import SquadDock from './SquadDock.svelte';
  import ToolButton from './ToolButton.svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { cargarPaletas } from '../lib/paletas.svelte';
  import { cargarNombres, ejercitoDe, ejercitos } from '../lib/nombres.svelte';

  interface Props {
    escuadraInicial?: string;
    puestoInicial?: number;
    escuadrasHref: string;
    avisarPaletas?: boolean;
  }

  let { escuadraInicial, puestoInicial, escuadrasHref, avisarPaletas = true }: Props = $props();

  const LOTE = 16;

  let personajes = $state<Personaje[]>([]);
  let escuadras = $state<Escuadra[]>([]);
  let filtro = $state<Filtro>({});
  let seleccionado = $state<string | undefined>();
  let activa = $state<string | undefined>();
  let puestoActivo = $state<number | undefined>();
  let ocupado = $state<number | undefined>();
  let leyendo = $state(true);
  let error = $state<string | undefined>();
  let aviso = $state<string | undefined>();
  let soloLibres = $state(false);
  let ejercitoAGenerar = $state(FACCIONES_DE_JUEGO[0].faccion);
  let zonaActiva = $state<Zona | undefined>();

  const porSlug = $derived(new Map(personajes.map((p) => [slugDe(p), p])));
  const asignados = $derived(asignaciones(escuadras));
  const borradores = $derived(escuadras.filter((e) => !canonizada(e)));
  const escuadra = $derived(escuadras.find((e) => e.slug === activa));
  const puesto = $derived(escuadra?.puestos.find((p) => p.orden === puestoActivo));
  const fijo = $derived<Filtro>(escuadra && puesto ? filtroDePuesto(escuadra, puesto) : {});
  const deEscuadra = $derived<Filtro | undefined>(escuadra ? combinar(escuadra.restricciones, { faccion: FACCION_DE_EJERCITO[escuadra.ejercito] }) : undefined);
  const efectivo = $derived(combinar(filtro, fijo));
  const visibles = $derived(personajes.filter((p) => cumple(p, efectivo) && (!soloLibres || !asignados.has(slugDe(p)))));
  const elegido = $derived(seleccionado ? porSlug.get(seleccionado) : undefined);
  const asignacionElegido = $derived(seleccionado ? asignados.get(seleccionado) : undefined);

  function mensaje(causa: unknown, porDefecto: string): string {
    return causa instanceof ErrorApi || causa instanceof Error ? causa.message : porDefecto;
  }

  function reemplazar(nueva: Escuadra) {
    escuadras = escuadras.map((e) => (e.slug === nueva.slug ? nueva : e));
  }

  async function asignar(orden: number, slug: string | null) {
    if (!escuadra) return;
    ocupado = orden;
    error = undefined;
    try {
      reemplazar(await api.asignarPuesto(escuadra.slug, orden, slug));
      if (slug) {
        aviso = `${porSlug.get(slug)?.identidad.nombre} ocupa el puesto ${orden}.`;
        puestoActivo = undefined;
        seleccionado = undefined;
      }
    } catch (causa) {
      error = mensaje(causa, 'No se pudo asignar el puesto');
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

  async function generar() {
    error = undefined;
    const ejercito = ejercitoDe(ejercitoAGenerar)!;
    const semilla = String(crypto.getRandomValues(new Uint32Array(1))[0] >>> 1);
    try {
      const { personajes: hojas } = await api.hojas(new URLSearchParams({ ejercito: ejercito.nombre, semilla }));
      const sinPuesto = hojas.slice(0, LOTE).map((h) => ({ ...h, tags: h.tags.filter((t) => !t.startsWith('cadena_de_mando/')) }));
      const nuevos = await api.canonizarVarios(sinPuesto);
      personajes = [...personajes, ...nuevos.filter((n) => !porSlug.has(slugDe(n)))];
      aviso = `${nuevos.length} disponibles nuevos en ${ejercito.nombre}.`;
    } catch (causa) {
      error = mensaje(causa, 'No se pudo generar gente');
    }
  }

  onMount(async () => {
    try {
      [personajes, escuadras] = await Promise.all([leerCanonizados(), api.escuadras(), cargarPaletas(), cargarNombres()]);
      activa = escuadraInicial && escuadras.some((e) => e.slug === escuadraInicial) ? escuadraInicial : borradores[0]?.slug;
      if (puestoInicial) puestoActivo = puestoInicial;
    } catch (causa) {
      error = mensaje(causa, 'No se pudo leer la API');
    } finally {
      leyendo = false;
    }
  });
</script>

<div class="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_27rem]">
  <section class="flex min-w-0 flex-col gap-5" aria-label="Personas disponibles">
    <FilterBar {personajes} {filtro} {fijo} onfiltro={(nuevo) => (filtro = nuevo)} />

    <div class="flex flex-wrap items-center justify-between gap-3">
      <p class="font-mono text-xs text-subtle tabular-nums" aria-live="polite">
        {leyendo ? 'leyendo…' : `${visibles.length} de ${personajes.length}`}{puesto ? ` · cumplen el puesto ${puesto.orden} (${puesto.nombre.toLowerCase()})` : ''}
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <label class="flex items-center gap-2 text-sm text-muted">
          <input type="checkbox" class="size-4 accent-[var(--color-accent)]" bind:checked={soloLibres} /> solo sin escuadra
        </label>
        <select class="h-8 rounded-sm border-[1.5px] border-line bg-surface px-2 text-sm text-ink" bind:value={ejercitoAGenerar} aria-label="Ejército para generar">
          {#each ejercitos() as e (e.faccion)}<option value={e.faccion}>{e.nombre}</option>{/each}
        </select>
        <ConfirmButton label={`generar ${LOTE}`} title={`¿Generar ${LOTE} personas?`} confirmLabel="Generar y canonizar" size="sm" onconfirm={generar}>
          <p>Se sortean {LOTE} personas con las reglas de Cadena de Mando y quedan canonizadas como disponibles, con patente propia. Es persistente.</p>
        </ConfirmButton>
      </div>
    </div>

    <section class="flex flex-col gap-3 rounded-lg border border-line bg-surface p-4" aria-label="Escuadra en armado">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <label class="flex min-w-0 items-center gap-2.5">
          <span class="text-sm font-extrabold text-muted lowercase">escuadra en armado</span>
          <select class="h-8 min-w-0 rounded-sm border-[1.5px] border-line bg-canvas px-2 text-sm font-bold text-ink" bind:value={activa} onchange={() => (puestoActivo = undefined)}>
            {#each borradores as e (e.slug)}<option value={e.slug}>{e.nombre}</option>{/each}
            {#if !borradores.length}<option value={undefined}>ninguna</option>{/if}
          </select>
        </label>
        <ToolButton variant="ghost" size="sm" href={escuadra ? `${escuadrasHref}?escuadra=${escuadra.slug}` : escuadrasHref}>
          {escuadra ? 'abrir en escuadras' : 'crear una escuadra'}
        </ToolButton>
      </div>
      {#if escuadra}
        <SquadDock {escuadra} personajes={porSlug} seleccionado={elegido} {puestoActivo} {ocupado} onpuesto={tocarPuesto} onquitar={(orden) => asignar(orden, null)} />
        <p class="text-xs text-subtle">
          {elegido ? 'Tocá un puesto verde para asignar.' : 'Tocá un puesto vacante para ver solo quién cumple, o una persona para ver dónde entra.'}
        </p>
      {:else if !leyendo}
        <p class="text-sm text-muted">No hay escuadras sin canonizar. Creá una para empezar a asignar gente.</p>
      {/if}
    </section>

    {#if avisarPaletas}<ApiAlert />{/if}
    {#if error}<p role="alert" class="rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>{/if}
    {#if aviso}<p role="status" class="rounded-md border border-accent/40 bg-accent/10 px-4 py-2.5 text-sm text-ink">{aviso}</p>{/if}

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
        atenuar={(p) => asignados.has(slugDe(p)) || (deEscuadra !== undefined && !cumple(p, deEscuadra))}
        onelegir={(p) => {
          seleccionado = seleccionado === slugDe(p) ? undefined : slugDe(p);
          zonaActiva = undefined;
          aviso = undefined;
        }}
      />
    {/if}

  </section>

  <aside class="xl:sticky xl:top-24" aria-label="Ficha" aria-live="polite">
    {#if elegido}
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
            <ToolButton variant="ghost" size="sm" onclick={() => { activa = asignacionElegido.escuadra.slug; }}>ver su escuadra</ToolButton>
          {/if}
          <ToolButton variant="ghost" size="sm" class="ml-auto" onclick={() => { seleccionado = undefined; zonaActiva = undefined; }}>cerrar</ToolButton>
        {/snippet}
      </PersonSheet>
    {:else}
      <div class="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line-strong px-6 py-12 text-center">
        <p class="text-sm text-muted">Elegí a alguien de la formación para ver su ficha completa.</p>
        <p class="text-xs text-subtle">En la ficha, tocá una prenda o un tono para buscar gente igual.</p>
      </div>
    {/if}
  </aside>
</div>

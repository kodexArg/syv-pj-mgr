<script lang="ts">
  import { onMount } from 'svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { ejercitoDe } from '../lib/nombres.svelte';
  import { FACCIONES_DE_JUEGO } from '../lib/cadena-de-mando';
  import { arranque, cargarArranque, escuadras as escuadrasDelAlmacen, personajes as personasDelAlmacen } from '../lib/almacen.svelte';
  import type { EjercitoDeJuego, Escuadra } from '../lib/api';
  import { canonizada, ocupados } from '../lib/escuadras';
  import { slugDe } from '../lib/personas';
  import SquadCard from './SquadCard.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    escuadrasHref: string;
  }

  let { escuadrasHref }: Props = $props();

  const ejercitos = $derived<EjercitoDeJuego[]>((arranque()?.ejercitos ?? []).toSorted((a, b) => FACCIONES_DE_JUEGO.findIndex((f) => f.faccion === a.faccion) - FACCIONES_DE_JUEGO.findIndex((f) => f.faccion === b.faccion)));
  const escuadras = $derived(escuadrasDelAlmacen());
  const personajes = $derived(personasDelAlmacen());
  let leyendo = $state(!arranque());

  const porSlug = $derived(new Map(personajes.map((p) => [slugDe(p), p])));

  function vigente(lista: Escuadra[]): Escuadra | undefined {
    return lista.toSorted((a, b) => (b.metadatos.canonizado_en ?? '').localeCompare(a.metadatos.canonizado_en ?? ''))[0];
  }

  onMount(async () => {
    await cargarArranque();
    leyendo = false;
  });
</script>

<ApiAlert class="mb-5" />

<div class="grid items-start gap-6 lg:grid-cols-2">
  {#each ejercitos as ejercito (ejercito.slug)}
    {@const tono = ejercitoDe(ejercito.faccion)?.tono}
    {@const propias = escuadras.filter((e) => e.ejercito === ejercito.slug)}
    {@const canon = propias.filter(canonizada)}
    {@const actual = vigente(canon)}
    {@const borradores = propias.filter((e) => !canonizada(e))}
    <section class="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5" class:luz-celeste={tono === 'confederacion'} class:luz-rojo={tono === 'rojo'} aria-label={ejercito.nombre}>
      <header class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2 class="flex items-center gap-2.5 text-2xl font-extrabold tracking-[-0.02em] lowercase">
          <span class="size-2.5 rounded-full" class:bg-confederacion={tono === 'confederacion'} class:bg-rojo={tono === 'rojo'}></span>{ejercito.nombre}
        </h2>
        <span class="text-xs text-subtle"><b class="font-mono font-normal tabular-nums">{canon.length}</b> {canon.length === 1 ? 'canonizada' : 'canonizadas'} · <b class="font-mono font-normal tabular-nums">{borradores.length}</b> {borradores.length === 1 ? 'borrador' : 'borradores'}</span>
      </header>

      {#if actual}
        <div class="flex flex-col gap-2">
          <span class="text-xs font-bold text-accent-soft lowercase">vigente en Cadena de Mando · {ocupados(actual)} personas</span>
          <SquadCard escuadra={actual} personajes={porSlug} href={`${escuadrasHref}?escuadra=${actual.slug}&paso=4`} />
        </div>
      {:else if !leyendo}
        <div class="flex flex-col items-center gap-3 rounded-md border border-dashed border-line-strong px-4 py-7 text-center">
          <p class="text-sm font-bold text-ink">todavía no hay escuadra vigente</p>
          <p class="mx-auto max-w-[40ch] text-xs text-balance text-muted">Canonizá una escuadra de {ejercito.nombre.toLowerCase()} para que entre al juego.</p>
          <ToolButton variant="secondary" size="sm" href={`${escuadrasHref}?ejercito=${ejercito.faccion}`}>nueva escuadra de {ejercito.nombre.toLowerCase()}</ToolButton>
        </div>
      {/if}

      {#each canon.filter((e) => e !== actual) as e (e.slug)}
        <SquadCard escuadra={e} personajes={porSlug} href={`${escuadrasHref}?escuadra=${e.slug}&paso=4`} />
      {/each}

      {#if borradores.length}
        <div class="flex flex-col gap-2 border-t border-line pt-4">
          <span class="text-xs font-bold text-subtle lowercase">borradores</span>
          {#each borradores as e (e.slug)}<SquadCard escuadra={e} personajes={porSlug} href={`${escuadrasHref}?escuadra=${e.slug}&paso=1`} />{/each}
        </div>
      {/if}

      {#if actual || !leyendo}
        {#if actual}<ToolButton variant="ghost" size="sm" class="mt-auto self-start" href={`${escuadrasHref}?ejercito=${ejercito.faccion}`}>+ nueva escuadra de {ejercito.nombre.toLowerCase()}</ToolButton>{/if}
      {/if}
    </section>
  {:else}
    {#if leyendo}
      {#each [0, 1] as i (i)}<div class="h-80 animate-pulse rounded-lg border border-line bg-moss-700/20" aria-hidden="true"></div>{/each}
    {/if}
  {/each}
</div>

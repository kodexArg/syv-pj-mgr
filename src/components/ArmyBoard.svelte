<script lang="ts">
  import { onMount } from 'svelte';
  import ApiAlert from './ApiAlert.svelte';
  import { cargarPaletas } from '../lib/paletas.svelte';
  import { cargarNombres, ejercitoDe } from '../lib/nombres.svelte';
  import { api, ErrorApi, type EjercitoDeJuego, type Escuadra, type Personaje } from '../lib/api';
  import { canonizada, ocupados } from '../lib/escuadras';
  import { leerCanonizados, slugDe } from '../lib/personas';
  import SquadCard from './SquadCard.svelte';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    escuadrasHref: string;
  }

  let { escuadrasHref }: Props = $props();

  let ejercitos = $state<EjercitoDeJuego[]>([]);
  let escuadras = $state<Escuadra[]>([]);
  let personajes = $state<Personaje[]>([]);
  let leyendo = $state(true);
  let error = $state<string | undefined>();

  const porSlug = $derived(new Map(personajes.map((p) => [slugDe(p), p])));

  function vigente(lista: Escuadra[]): Escuadra | undefined {
    return lista.toSorted((a, b) => (b.metadatos.canonizado_en ?? '').localeCompare(a.metadatos.canonizado_en ?? ''))[0];
  }

  onMount(async () => {
    try {
      [ejercitos, escuadras, personajes] = await Promise.all([api.ejercitos(), api.escuadras(), leerCanonizados(), cargarPaletas(), cargarNombres()]);
    } catch (causa) {
      error = causa instanceof ErrorApi || causa instanceof Error ? causa.message : 'No se pudo leer la API';
    } finally {
      leyendo = false;
    }
  });
</script>

<ApiAlert class="mb-5" />
{#if error}<p role="alert" class="mb-5 rounded-md border border-danger/50 bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p>{/if}

<div class="grid items-start gap-6 lg:grid-cols-2">
  {#each ejercitos as ejercito (ejercito.slug)}
    {@const tono = ejercitoDe(ejercito.faccion)?.tono}
    {@const propias = escuadras.filter((e) => e.ejercito === ejercito.slug)}
    {@const canon = propias.filter(canonizada)}
    {@const actual = vigente(canon)}
    {@const borradores = propias.filter((e) => !canonizada(e))}
    <section class="flex flex-col gap-4 rounded-lg border border-line bg-surface p-5" class:luz-celeste={tono === 'confederacion'} class:luz-rojo={tono === 'rojo'} aria-label={ejercito.nombre}>
      <header class="flex items-baseline justify-between gap-3">
        <h2 class="flex items-center gap-2.5 text-2xl font-extrabold tracking-[-0.02em] lowercase">
          <span class="size-2.5 rounded-full" class:bg-confederacion={tono === 'confederacion'} class:bg-rojo={tono === 'rojo'}></span>{ejercito.nombre}
        </h2>
        <span class="font-mono text-xs text-subtle tabular-nums">{canon.length} canonizadas · {borradores.length} en armado</span>
      </header>

      {#if actual}
        <div class="flex flex-col gap-2">
          <span class="text-xs font-bold text-accent-soft lowercase">vigente en Cadena de Mando · {ocupados(actual)} personas</span>
          <SquadCard escuadra={actual} personajes={porSlug} href={`${escuadrasHref}?escuadra=${actual.slug}&paso=4`} />
        </div>
      {:else if !leyendo}
        <p class="rounded-md border border-dashed border-line-strong px-4 py-6 text-center text-sm text-muted">Sin escuadra canonizada: Cadena de Mando no tiene a quién repartir.</p>
      {/if}

      {#each canon.filter((e) => e !== actual) as e (e.slug)}
        <SquadCard escuadra={e} personajes={porSlug} href={`${escuadrasHref}?escuadra=${e.slug}&paso=4`} />
      {/each}

      {#if borradores.length}
        <div class="flex flex-col gap-2 border-t border-line pt-4">
          <span class="text-xs font-bold text-subtle lowercase">en armado</span>
          {#each borradores as e (e.slug)}<SquadCard escuadra={e} personajes={porSlug} href={`${escuadrasHref}?escuadra=${e.slug}&paso=1`} />{/each}
        </div>
      {/if}

      <ToolButton variant="secondary" size="sm" href={escuadrasHref}>nueva escuadra</ToolButton>
    </section>
  {:else}
    {#if leyendo}
      {#each [0, 1] as i (i)}<div class="h-80 animate-pulse rounded-lg border border-line bg-moss-700/20" aria-hidden="true"></div>{/each}
    {/if}
  {/each}
</div>

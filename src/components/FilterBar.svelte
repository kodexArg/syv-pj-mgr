<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { Personaje } from '../lib/api';
  import { legible, tela, type Tono } from '../lib/apariencia';
  import { sinPaleta } from '../lib/paletas.svelte';
  import { ejercitos as ejercitosDeJuego, nombreDeRango } from '../lib/nombres.svelte';
  import { vacio, type Filtro } from '../lib/filtro';
  import { insigniaDeCabeza, insigniaDeRango, type Insignia as NombreDeInsignia } from '../lib/insignias';
  import { conFaceta, contar, facetaElegida, type ClaveDeFaceta } from '../lib/personas';
  import Insignia from './Insignia.svelte';
  import ToneSwatch from './ToneSwatch.svelte';

  interface Props {
    personajes: Personaje[];
    filtro: Filtro;
    fijo?: Filtro;
    onfiltro: (filtro: Filtro) => void;
    children?: Snippet;
    suelto?: boolean;
  }

  let { personajes, filtro, fijo = {}, onfiltro, children, suelto = false }: Props = $props();

  let abierto = $state(false);
  let visibleEnCelular = $state(false);
  const activos = $derived(Object.entries(filtro).reduce((n, [clave, valor]) => n + (clave === 'tags' ? (valor as string[]).length : valor === undefined ? 0 : 1), 0));

  const efectivo = $derived({ ...filtro, ...Object.fromEntries(Object.entries(fijo).filter(([c]) => c !== 'tags')), tags: [...(filtro.tags ?? []), ...(fijo.tags ?? [])] });
  const cuentas = (clave: ClaveDeFaceta) => contar(personajes, efectivo, clave);
  const elegido = (clave: ClaveDeFaceta) => facetaElegida(filtro, clave);
  const bloqueado = (clave: ClaveDeFaceta) => facetaElegida(fijo, clave) !== undefined;

  function alternar(clave: ClaveDeFaceta, valor: string) {
    onfiltro(conFaceta(filtro, clave, elegido(clave) === valor ? undefined : valor));
  }

  function opciones(clave: ClaveDeFaceta): [string, number][] {
    return [...cuentas(clave).entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }

  const ICONOS: Partial<Record<ClaveDeFaceta, (valor: string) => NombreDeInsignia>> = {
    rango: insigniaDeRango,
    'tag:uniforme/cabeza': insigniaDeCabeza,
    'tag:uniforme/torso': (v) => (v === 'camisa' ? 'camisa' : 'remera'),
    'tag:uniforme/chaleco': (v) => (v === 'ninguno' ? 'sin-pieza' : 'chaleco'),
    'tag:uniforme/pantalon': (v) => (v === 'largo' ? 'pantalon' : 'pantalon-corto'),
  };

  const PRINCIPALES: [ClaveDeFaceta, string][] = [
    ['rango', 'grado'],
    ['tag:uniforme/cabeza', 'cabeza'],
    ['tag:uniforme/torso', 'torso'],
  ];
  const SECUNDARIAS: [ClaveDeFaceta, string][] = [
    ['tag:uniforme/chaleco', 'chaleco'],
    ['tag:uniforme/pantalon', 'pantalón'],
    ['genero', 'género'],
  ];
  const TELAS_DE: [ClaveDeFaceta, string][] = [
    ['tag:uniforme/color_torso', 'color de torso'],
    ['tag:uniforme/color_chaleco', 'color de chaleco'],
    ['tag:uniforme/tela', 'color de pantalón'],
  ];
</script>

{#snippet grupo(etiqueta: string, cuerpo: Snippet)}
  <div class="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[5.5rem_minmax(0,1fr)] sm:gap-3" role="group" aria-label={etiqueta}>
    <span class="rotulo pt-2 text-subtle">{etiqueta}</span>
    <div class="flex flex-wrap items-center gap-1.5">{@render cuerpo()}</div>
  </div>
{/snippet}

{#snippet chips(clave: ClaveDeFaceta, etiqueta: string)}
  {@const lista = opciones(clave)}
  {#if lista.length}
    {#snippet contenido()}
      {#each lista as [valor, cantidad] (valor)}
        {@const icono = ICONOS[clave]?.(valor)}
        {@const activo = elegido(clave) === valor || facetaElegida(fijo, clave) === valor}
        <button
          type="button"
          class="chip"
          class:chip--activo={activo}
          class:chip--fijo={bloqueado(clave)}
          aria-pressed={activo}
          disabled={bloqueado(clave)}
          title={`${etiqueta}: ${clave === 'rango' ? nombreDeRango(valor) : legible(valor)} · ${cantidad}`}
          aria-label={`${etiqueta}: ${clave === 'rango' ? nombreDeRango(valor) : legible(valor)}, ${cantidad}`}
          onclick={() => alternar(clave, valor)}
        >
          {#if icono}<Insignia nombre={icono} size={18} />{/if}
          {#if !icono || activo}<span class="lowercase">{clave === 'rango' ? nombreDeRango(valor) : legible(valor)}</span>{/if}
          <span class="chip__n">{cantidad}</span>
        </button>
      {/each}
    {/snippet}
    {@render grupo(etiqueta, contenido)}
  {/if}
{/snippet}

{#snippet tonos(clave: ClaveDeFaceta, etiqueta: string, paleta: Tono[], forma: 'circulo' | 'cuadro' = 'circulo')}
  {@const cuenta = cuentas(clave)}
  {#snippet contenido()}
    {#each [...paleta, ...[...cuenta.keys()].filter((slug) => !paleta.some((t) => t.slug === slug)).map(sinPaleta)] as tono (tono.slug)}
      <ToneSwatch
        {tono}
        {forma}
        cantidad={cuenta.get(tono.slug) ?? 0}
        selected={elegido(clave) === tono.slug || facetaElegida(fijo, clave) === tono.slug}
        onclick={bloqueado(clave) ? undefined : () => alternar(clave, tono.slug)}
      />
    {/each}
  {/snippet}
  {@render grupo(etiqueta, contenido)}
{/snippet}

<div class="flex flex-col gap-2.5" class:border-b={!suelto} class:border-line={!suelto} class:pb-4={!suelto}>
  <div class="md:hidden">
    <button type="button" class="chip" aria-expanded={visibleEnCelular} onclick={() => (visibleEnCelular = !visibleEnCelular)}>
      filtros{vacio(filtro) ? '' : ` (${activos})`}
    </button>
  </div>
  <div class="flex-col gap-2.5 md:flex" class:flex={visibleEnCelular} class:hidden={!visibleEnCelular}>
    {#snippet ejercitos()}
      {#each ejercitosDeJuego() as ejercito (ejercito.faccion)}
        {@const n = cuentas('faccion').get(ejercito.faccion) ?? 0}
        {@const activo = elegido('faccion') === ejercito.faccion || fijo.faccion === ejercito.faccion}
        <button
          type="button"
          class="chip"
          class:chip--activo={activo}
          class:chip--fijo={bloqueado('faccion')}
          aria-pressed={activo}
          disabled={bloqueado('faccion')}
          onclick={() => alternar('faccion', ejercito.faccion)}
        >
          <span class="size-2 rounded-full" class:bg-confederacion={ejercito.tono === 'confederacion'} class:bg-rojo={ejercito.tono === 'rojo'}></span>
          {ejercito.nombre}
          <span class="chip__n">{n}</span>
        </button>
      {/each}
    {/snippet}
    {#if !fijo.faccion}{@render grupo('ejército', ejercitos)}{/if}
    {#each PRINCIPALES as [clave, etiqueta] (clave)}
      {@render chips(clave, etiqueta)}
    {/each}
    {#if abierto}
      {#each SECUNDARIAS as [clave, etiqueta] (clave)}
        {@render chips(clave, etiqueta)}
      {/each}
      {#each TELAS_DE as [clave, etiqueta] (clave)}
        {@const valores = [...cuentas(clave).keys()].map((slug) => tela(slug))}
        {@render tonos(clave, etiqueta, valores, 'cuadro')}
      {/each}
    {/if}
    <div class="flex flex-wrap items-center gap-1.5 sm:pl-[6.25rem]">
      <button type="button" class="chip chip--suave" aria-expanded={abierto} onclick={() => (abierto = !abierto)}>
        {abierto ? 'menos filtros' : 'más filtros'}
      </button>
      {#if !vacio(filtro)}
        <button type="button" class="chip chip--suave hover:text-danger!" onclick={() => onfiltro({})}>limpiar · {activos}</button>
      {/if}
      {@render children?.()}
    </div>
  </div>
</div>

<style>
  .chip--suave {
    border-style: dashed;
  }

  .chip {
    display: inline-flex;
    align-items: center;
    gap: 0.375rem;
    height: 2rem;
    padding: 0 0.625rem;
    border: 1.5px solid var(--color-line);
    border-radius: var(--radius-sm);
    color: var(--color-muted);
    font-size: 0.8125rem;
    font-weight: 700;
    text-transform: lowercase;
    white-space: nowrap;
    cursor: pointer;
    transition:
      color 150ms,
      border-color 150ms,
      background-color 150ms;
  }

  .chip:hover:not(:disabled) {
    border-color: var(--color-line-strong);
    color: var(--color-ink);
  }

  .chip--activo {
    border-color: var(--color-accent);
    background: color-mix(in srgb, var(--color-accent) 14%, transparent);
    color: var(--color-ink);
  }

  .chip--fijo {
    cursor: not-allowed;
    border-style: dashed;
  }

  .chip:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }

  .chip__n {
    font-family: var(--font-mono);
    font-size: 0.6875rem;
    font-weight: 400;
    color: var(--color-subtle);
    font-variant-numeric: tabular-nums;
  }
</style>

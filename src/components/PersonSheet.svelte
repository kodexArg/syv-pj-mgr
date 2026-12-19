<script lang="ts">
  import type { Snippet } from 'svelte';
  import { api, type Personaje } from '../lib/api';
  import { aparienciaDe, COLORES_DE_PIEZA, esChico, legible, nombreDeValor, tela, type Zona } from '../lib/apariencia';
  import { ejercitoDe, nombreDeFaccion, nombreDeRango, nombreDeTag } from '../lib/nombres.svelte';
  import { insigniaDeCabeza, insigniaDeRango, rangoDe, type Insignia as NombreDeInsignia } from '../lib/insignias';
  import AttributeGauge from './AttributeGauge.svelte';
  import Insignia from './Insignia.svelte';
  import PatentBadge from './PatentBadge.svelte';
  import Soldier from './Soldier.svelte';
  import ToneSwatch from './ToneSwatch.svelte';

  interface Props {
    personaje: Personaje;
    puesto?: string;
    escuadra?: string;
    zonaActiva?: Zona;
    onzona?: (zona: Zona) => void;
    acciones?: Snippet;
  }

  let { personaje, puesto, escuadra, zonaActiva, onzona, acciones }: Props = $props();

  const apariencia = $derived(aparienciaDe(personaje));
  const u = $derived(apariencia.uniforme);
  const rango = $derived(rangoDe(personaje.tags));
  const ejercito = $derived(ejercitoDe(personaje.filiacion.faccion));
  const valor = (categoria: string) => personaje.tags.find((t) => t.startsWith(`${categoria}/`));
  const todos = (categoria: string) => personaje.tags.filter((t) => t.startsWith(`${categoria}/`));

  interface Fila {
    etiqueta: string;
    valor: string;
    zona?: Zona;
    tono?: { hex: string; forma: 'circulo' | 'cuadro'; nombre: string; enJuego: boolean };
    icono?: NombreDeInsignia;
  }

  const fenotipo = $derived.by<Fila[]>(() => {
    const ascendencia = valor('ascendencia');
    const vello = [
      esChico(personaje.identidad.genero) && u.barba && u.barba !== 'ninguna' ? `barba ${nombreDeValor('barba', u.barba)}` : '',
      esChico(personaje.identidad.genero) && u.bigote === 'si' ? 'bigote' : '',
    ]
      .filter(Boolean)
      .map((parte) => `, ${parte}`)
      .join('');
    return [
      { etiqueta: 'sexo', valor: personaje.identidad.genero.toLowerCase().replaceAll('_', ' ') },
      { etiqueta: 'edad', valor: `${personaje.identidad.edad} años` },
      ...(ascendencia ? [{ etiqueta: 'ascendencia', valor: nombreDeTag(ascendencia).toLowerCase() }] : []),
      { etiqueta: 'piel', valor: apariencia.piel.nombre, zona: 'piel' as Zona, tono: { ...apariencia.piel, forma: 'circulo' as const } },
      {
        etiqueta: 'pelo',
        valor: `${apariencia.pelo.nombre}${u.peinado && !['casco', 'cofia'].some((c) => (u.cabeza ?? '').startsWith(c)) ? `, ${nombreDeValor('peinado', u.peinado)}` : ''}${vello}`,
        zona: 'pelo' as Zona,
        tono: { ...apariencia.pelo, forma: 'circulo' as const },
      },
    ];
  });

  const uniforme = $derived.by<Fila[]>(() => {
    const lista: Fila[] = [
      {
        etiqueta: 'cabeza',
        valor: `${nombreDeValor('cabeza', u.cabeza_variante ?? u.cabeza ?? 'nada')}${u.cabeza_reves === 'al_reves' ? ', al revés' : ''}`,
        zona: 'cabeza',
        icono: insigniaDeCabeza(u.cabeza ?? 'nada'),
      },
      {
        etiqueta: nombreDeValor('torso', u.torso ?? 'camisa'),
        valor: `${tela(u.color_torso).nombre}, manga ${nombreDeValor('mangas', u.mangas ?? 'larga')}`,
        zona: 'torso',
        tono: { ...tela(u.color_torso), forma: 'cuadro' },
      },
    ];
    if (u.poncho && u.poncho !== 'ninguno') {
      const hex = u.poncho.startsWith('rojo') ? COLORES_DE_PIEZA.ponchoRojo : COLORES_DE_PIEZA.ponchoNegro;
      lista.push({ etiqueta: 'poncho', valor: legible(u.poncho), zona: 'chaleco', tono: { hex, forma: 'cuadro', nombre: legible(u.poncho), enJuego: true } });
    } else if (u.chaleco && u.chaleco !== 'ninguno') {
      lista.push({ etiqueta: 'chaleco', valor: `${nombreDeValor('chaleco', u.chaleco)}, ${tela(u.color_chaleco).nombre}`, zona: 'chaleco', tono: { ...tela(u.color_chaleco), forma: 'cuadro' } });
    }
    lista.push({ etiqueta: 'pantalón', valor: `${nombreDeValor('pantalon', u.pantalon ?? 'largo')}, ${tela(u.tela).nombre}`, zona: 'pantalon', tono: { ...tela(u.tela), forma: 'cuadro' } });
    lista.push({
      etiqueta: 'calzado',
      valor: nombreDeValor('calzado', u.calzado ?? 'borcegui'),
      zona: 'calzado',
      tono: { hex: u.calzado === 'borcegui_negro' ? COLORES_DE_PIEZA.borceguiNegro : COLORES_DE_PIEZA.borcegui, forma: 'cuadro', nombre: 'borceguí', enJuego: true },
    });
    if (u.hombros && u.hombros !== 'ninguna') lista.push({ etiqueta: 'galones', valor: nombreDeRango(u.hombros, personaje.filiacion.faccion).toLowerCase(), zona: 'hombros', icono: insigniaDeRango(u.hombros) });
    if (u.espalda && u.espalda !== 'nada') lista.push({ etiqueta: 'espalda', valor: legible(u.espalda), zona: 'espalda' });
    if (u.brazo && u.brazo !== 'nada') lista.push({ etiqueta: 'brazo', valor: legible(u.brazo), zona: 'brazo', icono: 'cruz-medica' });
    if (u.cuello_clerical === 'alzacuello') lista.push({ etiqueta: 'cuello', valor: 'alzacuello', zona: 'torso', icono: 'cruz' });
    return lista;
  });

  const oficio = $derived.by(() =>
    [
      { etiqueta: 'especialidad', valores: personaje.identidad.especialidad ? [personaje.identidad.especialidad] : [] },
      { etiqueta: 'subfacción', valores: todos('subfaccion').map(nombreDeTag) },
      { etiqueta: 'entrenamiento', valores: todos('entrenamiento').map(nombreDeTag) },
      { etiqueta: 'habilidades', valores: todos('habilidad').map(nombreDeTag) },
      { etiqueta: 'aspectos', valores: todos('aspecto').map(nombreDeTag) },
      { etiqueta: 'rasgos', valores: todos('rasgo').map(nombreDeTag) },
      { etiqueta: 'equipo', valores: todos('equipo').map(nombreDeTag) },
    ].filter((g) => g.valores.length),
  );

  const MARCAS = Array.from({ length: 9 }, (_, i) => i);
</script>

{#snippet especificacion(titulo: string, filas: Fila[])}
  <section class="flex flex-col" aria-label={titulo}>
    <h3 class="rotulo mb-1.5 text-subtle">{titulo}</h3>
    <ul class="flex flex-col">
      {#each filas as fila (fila.etiqueta)}
        <li>
          <button
            type="button"
            class="fila grid min-h-7 w-full grid-cols-[auto_minmax(1rem,1fr)_auto_1rem] items-center gap-x-2 rounded-xs px-1 text-left"
            class:fila--activa={fila.zona && zonaActiva === fila.zona}
            disabled={!onzona || !fila.zona}
            title={onzona && fila.zona ? `Buscar personas con ${fila.etiqueta} ${fila.valor}` : undefined}
            onclick={() => fila.zona && onzona?.(fila.zona)}
          >
            <span class="text-[0.8125rem] text-muted lowercase">{fila.etiqueta}</span>
            <span class="guia" aria-hidden="true"></span>
            <span class="truncate text-right text-[0.8125rem] font-bold text-ink">{fila.valor}</span>
            <span class="grid place-items-center text-amber-500">
              {#if fila.tono}
                <ToneSwatch tono={{ slug: fila.etiqueta, nombre: fila.tono.nombre, hex: fila.tono.hex, enJuego: fila.tono.enJuego }} forma={fila.tono.forma} size="sm" />
              {:else if fila.icono}
                <Insignia nombre={fila.icono} size={15} />
              {/if}
            </span>
          </button>
        </li>
      {/each}
    </ul>
  </section>
{/snippet}

<article class="ficha flex flex-col rounded-lg border border-line bg-canvas" class:luz-celeste={ejercito?.tono === 'confederacion'} class:luz-rojo={ejercito?.tono === 'rojo'}>
  <header class="flex flex-col gap-1.5 border-b border-line px-5 pt-4 pb-4">
    <div class="flex items-center justify-between gap-3">
      <span class="flex min-w-0 items-center gap-2 text-sm font-bold text-muted">
        <span class="text-amber-500"><Insignia nombre={insigniaDeRango(rango)} size={20} /></span>
        <span class="truncate lowercase">{puesto ?? nombreDeRango(personaje.filiacion.rango, personaje.filiacion.faccion)}</span>
        <span class="text-line-strong" aria-hidden="true">·</span>
        <span class="flex items-center gap-1.5 truncate lowercase">
          <span class="size-2 shrink-0 rounded-full" class:bg-confederacion={ejercito?.tono === 'confederacion'} class:bg-rojo={ejercito?.tono === 'rojo'}></span>
          {ejercito?.nombre ?? nombreDeFaccion(personaje.filiacion.faccion)}
        </span>
      </span>
      {#if personaje.identidad.slug}<PatentBadge patente={personaje.identidad.slug} />{/if}
    </div>
    <h2 class="text-[1.75rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance text-ink normal-case">
      {personaje.identidad.nombre}
      {#if personaje.identidad.sobrenombre}<span class="text-accent-soft">«{personaje.identidad.sobrenombre}»</span>{/if}
    </h2>
    <p class="text-sm text-subtle">
      {#if escuadra}en <b class="font-bold text-accent-soft normal-case">{escuadra}</b>{:else}sin escuadra{/if}
    </p>
  </header>

  <div class="grid grid-cols-[7.75rem_minmax(0,1fr)] gap-4 px-5 pt-4">
    <figure class="lamina relative grid h-[17rem] place-items-end justify-center overflow-hidden rounded-md border border-line pb-2">
      <span class="regla absolute inset-y-3 left-1.5 flex flex-col justify-between" aria-hidden="true">
        {#each MARCAS as marca (marca)}<span class="regla__marca" class:regla__marca--larga={marca % 4 === 0}></span>{/each}
      </span>
      {#if personaje.retrato}
        <img src={api.retratoDe(personaje.identidad.slug ?? '')} alt={`Retrato de ${personaje.identidad.nombre}`} class="h-full w-full object-cover" />
      {:else}
        <Soldier {apariencia} size={96} {zonaActiva} {onzona} label={`Figura de ${personaje.identidad.nombre}`} />
      {/if}
    </figure>
    <div class="flex min-w-0 flex-col gap-3">
      {@render especificacion('fenotipo', fenotipo)}
    </div>
  </div>

  <div class="px-5 pt-3">
    {@render especificacion('uniforme', uniforme)}
  </div>

  <div class="flex flex-col gap-2 px-5 pt-4">
    <h3 class="rotulo text-subtle">atributos</h3>
    <dl class="grid grid-cols-1 gap-2 sm:grid-cols-3">
      <AttributeGauge stat="cuerpo" value={personaje.atributos.cuerpo} />
      <AttributeGauge stat="mente" value={personaje.atributos.mente} />
      <AttributeGauge stat="alma" value={personaje.atributos.alma} />
    </dl>
    <dl class="derivados grid grid-cols-3 rounded-md border border-line">
      <div class="flex items-baseline justify-between gap-2 px-3 py-2"><dt class="text-xs text-muted lowercase">fatiga</dt><dd class="font-mono text-sm font-bold text-ink tabular-nums">{personaje.fatiga_max}</dd></div>
      <div class="flex items-baseline justify-between gap-2 border-x border-line px-3 py-2"><dt class="text-xs text-muted lowercase">moral</dt><dd class="font-mono text-sm font-bold text-ink tabular-nums">{personaje.moral_max}</dd></div>
      <div class="flex items-baseline justify-between gap-2 px-3 py-2"><dt class="text-xs text-muted lowercase">fuerza</dt><dd class="font-mono text-sm font-bold text-ink tabular-nums">{personaje.fza_aportada}</dd></div>
    </dl>
  </div>

  {#if oficio.length}
    <section class="flex flex-col gap-1.5 px-5 pt-4" aria-label="oficio">
      <h3 class="rotulo text-subtle">oficio</h3>
      <dl class="flex flex-col gap-1.5">
        {#each oficio as grupo (grupo.etiqueta)}
          <div class="grid grid-cols-[6.5rem_minmax(0,1fr)] items-baseline gap-2">
            <dt class="text-[0.8125rem] text-muted lowercase">{grupo.etiqueta}</dt>
            <dd class="flex flex-wrap gap-1">
              {#each grupo.valores as v (v)}<span class="rounded-xs border border-line px-1.5 py-px text-xs text-ink">{v}</span>{/each}
            </dd>
          </div>
        {/each}
      </dl>
    </section>
  {/if}

  {#if acciones}<div class="flex flex-wrap items-center gap-2 px-5 pt-5">{@render acciones()}</div>{/if}

  {#if personaje.historia}
    <details class="group mx-5 mt-4 border-t border-line pt-3">
      <summary class="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-muted lowercase [&::-webkit-details-marker]:hidden">
        historia
        <svg aria-hidden="true" class="size-4 transition-transform duration-200 ease-settle group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <p class="mt-3 max-w-[68ch] text-[0.9375rem] leading-[1.6] text-cream-200">{personaje.historia}</p>
    </details>
  {/if}
  <div class="h-5"></div>
</article>

<style>
  .lamina {
    background: linear-gradient(var(--color-surface), var(--color-band));
  }

  .regla__marca {
    display: block;
    width: 0.25rem;
    height: 1px;
    background: var(--color-line-strong);
  }

  .regla__marca--larga {
    width: 0.5rem;
  }

  .guia {
    align-self: end;
    margin-bottom: 0.4rem;
    border-bottom: 1px dotted var(--color-line-strong);
  }

  .fila:not(:disabled) {
    cursor: pointer;
  }

  .fila:not(:disabled):hover,
  .fila--activa {
    background: var(--color-surface);
  }

  .fila:not(:disabled):hover .guia,
  .fila--activa .guia {
    border-bottom-color: var(--color-accent-soft);
  }

</style>

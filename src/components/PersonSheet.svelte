<script lang="ts">
  import type { Snippet } from 'svelte';
  import { api, type Personaje } from '../lib/api';
  import { aparienciaDe, COLORES_DE_PIEZA, legible, tela, type Zona } from '../lib/apariencia';
  import { ejercitoDe, nombreDeRango } from '../lib/nombres.svelte';
  import { etiquetaDe } from '../lib/etiquetas';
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

  interface Fila {
    zona: Zona;
    etiqueta: string;
    valor: string;
    tono?: { hex: string; forma: 'circulo' | 'cuadro'; nombre: string; enJuego: boolean };
    icono?: NombreDeInsignia;
  }

  const filas = $derived.by<Fila[]>(() => {
    const lista: Fila[] = [
      { zona: 'piel', etiqueta: 'piel', valor: apariencia.piel.nombre, tono: { ...apariencia.piel, forma: 'circulo' } },
      { zona: 'pelo', etiqueta: 'pelo', valor: `${apariencia.pelo.nombre}${u.peinado ? ` · ${legible(u.peinado)}` : ''}`, tono: { ...apariencia.pelo, forma: 'circulo' } },
      { zona: 'cabeza', etiqueta: 'cabeza', valor: legible(u.cabeza_variante ?? u.cabeza ?? 'nada') + (u.cabeza_reves === 'al_reves' ? ' al revés' : ''), icono: insigniaDeCabeza(u.cabeza ?? 'nada') },
      { zona: 'torso', etiqueta: legible(u.torso ?? 'torso'), valor: `${legible(u.mangas ?? '')} · ${tela(u.color_torso).nombre}`, tono: { ...tela(u.color_torso), forma: 'cuadro' } },
    ];
    if (u.poncho && u.poncho !== 'ninguno') {
      const hex = u.poncho.startsWith('rojo') ? COLORES_DE_PIEZA.ponchoRojo : COLORES_DE_PIEZA.ponchoNegro;
      lista.push({ zona: 'chaleco', etiqueta: 'poncho', valor: legible(u.poncho), tono: { hex, forma: 'cuadro', nombre: legible(u.poncho), enJuego: true } });
    } else if (u.chaleco && u.chaleco !== 'ninguno') {
      lista.push({ zona: 'chaleco', etiqueta: 'chaleco', valor: `${legible(u.chaleco)} · ${tela(u.color_chaleco).nombre}`, tono: { ...tela(u.color_chaleco), forma: 'cuadro' } });
    }
    lista.push({ zona: 'pantalon', etiqueta: 'pantalón', valor: `${legible(u.pantalon ?? 'largo')} · ${tela(u.tela).nombre}`, tono: { ...tela(u.tela), forma: 'cuadro' } });
    lista.push({ zona: 'calzado', etiqueta: 'calzado', valor: legible(u.calzado ?? 'borcegui'), tono: { hex: u.calzado === 'borcegui_negro' ? COLORES_DE_PIEZA.borceguiNegro : COLORES_DE_PIEZA.borcegui, forma: 'cuadro', nombre: 'borceguí', enJuego: true } });
    if (u.hombros && u.hombros !== 'ninguna') lista.push({ zona: 'hombros', etiqueta: 'hombros', valor: legible(u.hombros), icono: insigniaDeRango(u.hombros) });
    if (u.espalda && u.espalda !== 'nada') lista.push({ zona: 'espalda', etiqueta: 'espalda', valor: legible(u.espalda) });
    if (u.brazo && u.brazo !== 'nada') lista.push({ zona: 'brazo', etiqueta: 'brazo', valor: legible(u.brazo), icono: 'cruz-medica' });
    if (u.cuello_clerical === 'alzacuello') lista.push({ zona: 'torso', etiqueta: 'cuello', valor: 'alzacuello', icono: 'cruz' });
    return lista;
  });

  const rasgos = $derived(personaje.tags.filter((t) => /^(habilidad|aspecto|rasgo|entrenamiento)\//.test(t)));
</script>

<article class="ficha flex flex-col gap-5 rounded-lg border border-line bg-canvas p-5" class:luz-celeste={ejercito?.tono === 'confederacion'} class:luz-rojo={ejercito?.tono === 'rojo'}>
  <header class="flex flex-col gap-2">
    <div class="flex items-center justify-between gap-3">
      <span class="flex min-w-0 items-center gap-2 text-sm font-bold text-muted">
        <span class="text-amber-500"><Insignia nombre={insigniaDeRango(rango)} size={18} /></span>
        <span class="truncate lowercase">{puesto ?? nombreDeRango(personaje.filiacion.rango, personaje.filiacion.faccion)}</span>
        <span class="size-2 shrink-0 rounded-full" class:bg-confederacion={ejercito?.tono === 'confederacion'} class:bg-rojo={ejercito?.tono === 'rojo'} title={ejercito?.nombre}></span>
      </span>
      {#if personaje.identidad.slug}<PatentBadge patente={personaje.identidad.slug} />{/if}
    </div>
    <h2 class="text-[1.75rem] leading-[1.05] font-extrabold tracking-[-0.02em] text-balance text-ink normal-case">
      {personaje.identidad.nombre}
      {#if personaje.identidad.sobrenombre}<span class="text-accent-soft">«{personaje.identidad.sobrenombre}»</span>{/if}
    </h2>
    <p class="flex flex-wrap gap-x-3 font-mono text-xs text-subtle tabular-nums">
      <span>{etiquetaDe(personaje.identidad.genero)}, {personaje.identidad.edad}</span>
      {#if escuadra}<span class="text-accent-soft">en {escuadra}</span>{:else}<span>sin escuadra</span>{/if}
    </p>
  </header>

  <div class="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-4">
    <div class="escenario grid h-64 place-items-end justify-center rounded-md pb-3">
      {#if personaje.retrato}
        <img src={api.retratoDe(personaje.identidad.slug ?? '')} alt={`Retrato de ${personaje.identidad.nombre}`} class="h-60 w-32 rounded-sm object-cover" />
      {:else}
        <Soldier {apariencia} size={104} {zonaActiva} {onzona} label={`Figura de ${personaje.identidad.nombre}`} />
      {/if}
    </div>
    <ul class="flex flex-col gap-0.5">
      {#each filas as fila (fila.etiqueta)}
        <li>
          <button
            type="button"
            class="fila grid h-8 w-full cursor-pointer grid-cols-[1.25rem_minmax(0,1fr)] items-center gap-2.5 rounded-sm border-[1.5px] border-transparent px-2 text-left text-[0.8125rem] text-muted"
            class:fila--activa={zonaActiva === fila.zona}
            disabled={!onzona}
            title={onzona ? `Buscar gente con ${fila.etiqueta}: ${fila.valor}` : undefined}
            onclick={() => onzona?.(fila.zona)}
          >
            <span class="grid place-items-center text-ink">
              {#if fila.tono}
                <ToneSwatch tono={{ slug: fila.zona, nombre: fila.tono.nombre, hex: fila.tono.hex, enJuego: fila.tono.enJuego }} forma={fila.tono.forma} size="sm" />
              {:else if fila.icono}
                <Insignia nombre={fila.icono} size={16} />
              {:else}
                <span class="size-1.5 rounded-full bg-line-strong"></span>
              {/if}
            </span>
            <span class="truncate"><b class="font-extrabold text-ink lowercase">{fila.etiqueta}</b> · {fila.valor}</span>
          </button>
        </li>
      {/each}
    </ul>
  </div>

  <dl class="grid grid-cols-3 gap-2">
    <AttributeGauge stat="cuerpo" value={personaje.atributos.cuerpo} />
    <AttributeGauge stat="mente" value={personaje.atributos.mente} />
    <AttributeGauge stat="alma" value={personaje.atributos.alma} />
  </dl>
  <p class="-mt-2 flex gap-4 font-mono text-xs text-subtle tabular-nums">
    <span>fatiga {personaje.fatiga_max}</span><span>moral {personaje.moral_max}</span><span>fuerza {personaje.fza_aportada}</span>
  </p>

  {#if rasgos.length}
    <ul class="flex flex-wrap gap-1.5" aria-label="Rasgos">
      {#each rasgos as rasgo (rasgo)}
        <li class="rounded-xs border border-line px-1.5 py-0.5 text-xs text-muted lowercase">{etiquetaDe(rasgo)}</li>
      {/each}
    </ul>
  {/if}

  {#if acciones}<div class="flex flex-wrap gap-2">{@render acciones()}</div>{/if}

  {#if personaje.historia}
    <details class="group border-t border-line pt-3">
      <summary class="flex cursor-pointer list-none items-center justify-between text-sm font-bold text-muted lowercase [&::-webkit-details-marker]:hidden">
        historia
        <svg aria-hidden="true" class="size-4 transition-transform duration-200 ease-settle group-open:rotate-180" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
      </summary>
      <p class="mt-3 max-w-[68ch] text-[0.9375rem] leading-[1.6] text-cream-200">{personaje.historia}</p>
    </details>
  {/if}
</article>

<style>
  .escenario {
    background: linear-gradient(var(--color-surface), var(--color-band));
  }

  .fila:not(:disabled):hover,
  .fila--activa {
    border-color: var(--color-line);
    background: var(--color-surface);
    color: var(--color-ink);
  }

  .fila:disabled {
    cursor: default;
  }

  .fila:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 1px;
  }
</style>

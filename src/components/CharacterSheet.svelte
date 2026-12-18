<script lang="ts">
  import type { Personaje } from '../lib/api';
  import { crearAspectos } from '../lib/personaje/aspectos';
  import { ejercitoDe, nombreDeFaccion, nombreDeRango } from '../lib/nombres.svelte';
  import type { EstadoAspecto } from '../lib/personaje/estado';
  import AspectRow from './AspectRow.svelte';
  import AttributeGauge from './AttributeGauge.svelte';
  import Insignia from './Insignia.svelte';
  import { insigniaDeRango } from '../lib/insignias';

  interface Props {
    personaje: Personaje;
    puesto?: string;
    estadoDe?: (clave: string) => EstadoAspecto;
    onalternar?: (clave: string) => void;
  }

  let { personaje, puesto, estadoDe, onalternar }: Props = $props();

  const aspectos = crearAspectos();
  const atributos = $derived([
    ['cuerpo', personaje.atributos.cuerpo],
    ['mente', personaje.atributos.mente],
    ['alma', personaje.atributos.alma],
  ] as const);
  const reservas = $derived([
    ['Fatiga', personaje.fatiga_max],
    ['Moral', personaje.moral_max],
  ] as const);
</script>

<article class="luz flex flex-col rounded-lg border border-line bg-canvas">
  <header class="flex flex-col gap-1.5 border-b border-line px-5 pt-4 pb-4 md:px-6">
    <p class="flex items-center gap-2 text-sm font-bold text-muted lowercase">
      <span class="text-amber-500"><Insignia nombre={insigniaDeRango(personaje.filiacion.rango)} size={20} /></span>
      {puesto ?? nombreDeRango(personaje.filiacion.rango, personaje.filiacion.faccion)}
      <span class="text-line-strong" aria-hidden="true">·</span>
      <span class="flex items-center gap-1.5">
        <span class="size-2 rounded-full" class:bg-confederacion={ejercitoDe(personaje.filiacion.faccion)?.tono === 'confederacion'} class:bg-rojo={ejercitoDe(personaje.filiacion.faccion)?.tono === 'rojo'}></span>
        {ejercitoDe(personaje.filiacion.faccion)?.nombre ?? nombreDeFaccion(personaje.filiacion.faccion)}
      </span>
    </p>
    <h2 class="text-[1.75rem] leading-[1.08] font-extrabold tracking-[-0.02em] text-balance text-ink normal-case md:text-[2.25rem]">
      {personaje.identidad.nombre}
      {#if personaje.identidad.sobrenombre}<span class="text-accent-soft">«{personaje.identidad.sobrenombre}»</span>{/if}
    </h2>
  </header>

  <div class="flex flex-col gap-2 px-5 pt-4 md:px-6">
    <h3 class="rotulo text-subtle">atributos</h3>
    <dl class="grid grid-cols-1 gap-2 sm:grid-cols-3">
      {#each atributos as [stat, valor] (stat)}
        <AttributeGauge {stat} value={valor} />
      {/each}
    </dl>
    <dl class="grid grid-cols-3 rounded-md border border-line">
      {#each [...reservas, ['Fuerza', personaje.fza_aportada] as const] as [nombre, valor], i (nombre)}
        <div class="flex items-baseline justify-between gap-2 px-3 py-2" class:border-l={i > 0} class:border-line={i > 0}>
          <dt class="text-xs text-muted lowercase">{nombre}</dt>
          <dd class="font-mono text-sm font-bold text-ink tabular-nums">{valor}</dd>
        </div>
      {/each}
    </dl>
  </div>

  <section class="flex flex-col px-5 pt-4 pb-3 md:px-6" aria-label="hoja">
    <h3 class="rotulo text-subtle">hoja</h3>
    {#each aspectos as aspecto (aspecto.clave)}
      <AspectRow
        etiqueta={aspecto.etiqueta}
        valores={aspecto.leer(personaje)}
        estado={estadoDe?.(aspecto.clave)}
        onalternar={onalternar ? () => onalternar(aspecto.clave) : undefined}
      />
    {/each}
  </section>
</article>

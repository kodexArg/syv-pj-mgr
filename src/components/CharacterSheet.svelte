<script lang="ts">
  import type { Personaje } from '../lib/api';
  import { crearAspectos } from '../lib/personaje/aspectos';
  import { nombreDeFaccion, nombreDeRango } from '../lib/nombres.svelte';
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

<article class="luz flex flex-col gap-6 rounded-lg border border-line bg-canvas p-5 md:p-6">
  <header class="flex flex-col gap-5">
    <div class="flex flex-col gap-2">
      <h2 class="normal-case text-[1.75rem] leading-[1.08] font-extrabold tracking-[-0.02em] text-balance text-ink md:text-[2.125rem]">
        {personaje.identidad.nombre}
        {#if personaje.identidad.sobrenombre}
          <span class="text-accent-soft">«{personaje.identidad.sobrenombre}»</span>
        {/if}
      </h2>
      <p class="flex items-center gap-2 text-sm font-bold text-muted lowercase">
        <span class="text-amber-500"><Insignia nombre={insigniaDeRango(personaje.filiacion.rango)} size={16} /></span>
        {puesto ?? nombreDeRango(personaje.filiacion.rango, personaje.filiacion.faccion)} <span class="text-line-strong">·</span> {nombreDeFaccion(personaje.filiacion.faccion)}
      </p>
    </div>
    <dl class="grid grid-cols-2 gap-2 sm:grid-cols-[repeat(3,minmax(0,1fr))_auto]">
      {#each atributos as [stat, valor] (stat)}
        <AttributeGauge {stat} value={valor} />
      {/each}
      <div class="flex flex-col gap-2 sm:justify-center sm:gap-1.5 sm:pl-2">
        {#each reservas as [nombre, valor] (nombre)}
          <div class="flex flex-1 items-center justify-between gap-3 rounded-md border border-line px-3 sm:flex-none sm:border-0 sm:p-0">
            <dt class="rotulo">{nombre}</dt>
            <dd class="text-lg leading-none font-extrabold text-ink tabular-nums">{valor}</dd>
          </div>
        {/each}
      </div>
    </dl>
  </header>

  <div class="border-t border-line">
    {#each aspectos as aspecto (aspecto.clave)}
      <AspectRow
        etiqueta={aspecto.etiqueta}
        valores={aspecto.leer(personaje)}
        estado={estadoDe?.(aspecto.clave)}
        onalternar={onalternar ? () => onalternar(aspecto.clave) : undefined}
      />
    {/each}
  </div>
</article>

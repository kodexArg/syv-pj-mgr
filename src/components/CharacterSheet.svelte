<script lang="ts">
  import type { Personaje } from '../lib/api';
  import { crearAspectos } from '../lib/personaje/aspectos';
  import { etiquetaDe } from '../lib/etiquetas';
  import type { EstadoAspecto } from '../lib/personaje/estado';
  import AspectRow from './AspectRow.svelte';

  interface Props {
    personaje: Personaje;
    puesto?: string;
    estadoDe?: (clave: string) => EstadoAspecto;
    onalternar?: (clave: string) => void;
  }

  let { personaje, puesto, estadoDe, onalternar }: Props = $props();

  const aspectos = crearAspectos();
  const atributos = $derived([
    ['Cuerpo', personaje.atributos.cuerpo],
    ['Mente', personaje.atributos.mente],
    ['Alma', personaje.atributos.alma],
    ['Fatiga', personaje.fatiga_max],
    ['Moral', personaje.moral_max],
  ] as const);
</script>

<article class="flex flex-col gap-5 rounded-lg border border-line bg-surface p-5">
  <header class="flex flex-wrap items-end justify-between gap-4">
    <div class="flex flex-col gap-1">
      <span class="font-mono text-xs tracking-widest text-accent uppercase">
        {puesto ?? etiquetaDe(personaje.filiacion.rango)} · {etiquetaDe(personaje.filiacion.faccion)}
      </span>
      <h2 class="text-2xl font-semibold tracking-tight text-ink">
        {personaje.identidad.nombre}
        {#if personaje.identidad.sobrenombre}
          <span class="text-muted">«{personaje.identidad.sobrenombre}»</span>
        {/if}
      </h2>
    </div>
    <dl class="flex gap-4">
      {#each atributos as [nombre, valor] (nombre)}
        <div class="flex flex-col items-center">
          <dt class="font-mono text-[0.65rem] tracking-wide text-subtle uppercase">{nombre}</dt>
          <dd class="text-xl font-semibold text-ink tabular-nums">{valor}</dd>
        </div>
      {/each}
    </dl>
  </header>

  <div>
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

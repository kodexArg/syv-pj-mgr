<script lang="ts">
  import { api, type Personaje } from '../lib/api';
  import { aparienciaDe } from '../lib/apariencia';
  import { insigniaDeRango, rangoDe } from '../lib/insignias';
  import Insignia from './Insignia.svelte';
  import Soldier from './Soldier.svelte';

  interface Props {
    personaje: Personaje;
    selected?: boolean;
    atenuado?: boolean;
    escuadra?: string;
    size?: number;
    orden?: number;
    entrar?: boolean;
    onclick?: (evento: MouseEvent) => void;
  }

  let { personaje, selected = false, atenuado = false, escuadra, size = 44, orden = 0, entrar = false, onclick }: Props = $props();

  const apariencia = $derived(aparienciaDe(personaje));
  const rango = $derived(rangoDe(personaje.tags));
  const nombre = $derived(personaje.identidad.nombre.split(' ')[0]);
</script>

<button
  type="button"
  class="soldado group relative flex w-[5.5rem] shrink-0 cursor-pointer flex-col items-center gap-1.5 rounded-md border-[1.5px] border-transparent px-1 pt-2.5 pb-1.5 transition-[background-color,border-color,opacity] duration-200 ease-settle"
  class:soldado--elegido={selected}
  class:soldado--atenuado={atenuado && !selected}
  class:soldado--entra={entrar}
  aria-pressed={selected}
  style:--orden={Math.min(orden, 24)}
  title={`${personaje.identidad.nombre}${escuadra ? ` · en ${escuadra}` : ''}`}
  {onclick}
>
  <span class="absolute top-1.5 right-1.5 text-amber-500"><Insignia nombre={insigniaDeRango(rango)} size={14} /></span>
  {#if escuadra}<span class="absolute top-1.5 left-1.5 size-2 rounded-full bg-accent" title={`en ${escuadra}`}></span>{/if}
  <span class="suelo flex w-full justify-center pb-1 transition-transform duration-200 ease-settle group-hover:-translate-y-0.5">
    {#if personaje.retrato}
      <img src={api.retratoDe(personaje.identidad.slug ?? '')} alt="" width={size} height={size * 2} class="rounded-sm object-cover" style:height={`${size * 2}px`} />
    {:else}
      <Soldier {apariencia} {size} label={personaje.identidad.nombre} />
    {/if}
  </span>
  <span class="w-full truncate text-center text-[0.75rem] leading-tight font-extrabold text-muted group-aria-pressed:text-ink">{nombre}</span>
  <span class="font-mono text-[0.6875rem] leading-none tracking-[0.06em] text-subtle tabular-nums">{personaje.identidad.slug}</span>
</button>

<style>
  .soldado {
    content-visibility: auto;
    contain-intrinsic-size: 5.5rem 9.5rem;
  }

  .soldado--entra {
    animation: formar 0.42s calc(var(--orden, 0) * 22ms) var(--ease-settle) both;
  }

  @keyframes formar {
    from {
      opacity: 0;
      translate: 0 6px;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .soldado--entra {
      animation: none;
    }
  }

  .soldado:hover {
    background: color-mix(in srgb, var(--color-moss-700) 30%, transparent);
  }

  .soldado--atenuado .suelo {
    opacity: 0.32;
    filter: saturate(0.5);
  }

  .soldado--atenuado .text-muted {
    color: var(--color-subtle);
  }

  .soldado--elegido {
    background: color-mix(in srgb, var(--color-accent) 8%, transparent);
  }

  .soldado--elegido .suelo {
    box-shadow: inset 0 -2px 0 var(--color-accent);
  }

  .suelo {
    box-shadow: inset 0 -1.5px 0 var(--color-line-strong);
  }

</style>

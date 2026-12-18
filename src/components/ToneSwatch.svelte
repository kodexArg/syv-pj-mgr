<script lang="ts">
  import type { Tono } from '../lib/apariencia';

  interface Props {
    tono: Tono;
    size?: 'sm' | 'md' | 'lg';
    forma?: 'circulo' | 'cuadro';
    selected?: boolean;
    cantidad?: number;
    onclick?: () => void;
  }

  let { tono, size = 'md', forma = 'circulo', selected = false, cantidad, onclick }: Props = $props();

  const tamanos = { sm: 'size-3.5', md: 'size-5', lg: 'size-6' };
  const titulo = $derived(`${tono.nombre}${tono.enJuego ? '' : ' · no está en la paleta del juego'}${cantidad === undefined ? '' : ` · ${cantidad}`}`);
</script>

{#if onclick}
  <button
    type="button"
    title={titulo}
    aria-label={titulo}
    aria-pressed={selected}
    disabled={cantidad === 0 && !selected}
    class="muestra relative grid cursor-pointer place-items-center rounded-full p-0.5 transition-[box-shadow,opacity] duration-150 ease-settle disabled:cursor-not-allowed disabled:opacity-25"
    class:muestra--elegida={selected}
    {onclick}
  >
    <span class={`${tamanos[size]} block ${forma === 'circulo' ? 'rounded-full' : 'rounded-xs'} muestra__color`} class:muestra__color--fuera={!tono.enJuego} style:background={tono.hex}></span>
  </button>
{:else}
  <span
    title={titulo}
    class={`${tamanos[size]} inline-block shrink-0 ${forma === 'circulo' ? 'rounded-full' : 'rounded-xs'} muestra__color`}
    class:muestra__color--fuera={!tono.enJuego}
    style:background={tono.hex}
  ></span>
{/if}

<style>
  .muestra__color {
    box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--color-ink) 32%, transparent);
  }

  .muestra__color--fuera {
    outline: 1.5px dashed var(--color-warning);
    outline-offset: 1.5px;
  }

  .muestra:hover:not(:disabled) {
    box-shadow: 0 0 0 1.5px var(--color-line-strong);
  }

  .muestra--elegida {
    box-shadow: 0 0 0 1.5px var(--color-accent-soft);
  }

  .muestra:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }
</style>

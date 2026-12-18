<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { arranque, cargarArranque, errorDeArranque } from '../lib/almacen.svelte';
  import type { Apariencia } from '../lib/apariencia';
  import Soldier from './Soldier.svelte';

  const VACIO = { slug: '', nombre: '', hex: 'transparent', enJuego: true };
  const FIGURA: Apariencia = { piel: VACIO, pelo: VACIO, genero: '', uniforme: { cabeza: 'casco', torso: 'camisa', chaleco: 'tactico', mangas: 'larga' } };

  interface Props {
    filas?: number;
    columnas?: number;
    forzado?: boolean;
    incrustado?: boolean;
  }

  let { filas = 2, columnas = 8, forzado = false, incrustado = false }: Props = $props();

  const listo = $derived(!forzado && Boolean(arranque()));
  const lugares = $derived(Array.from({ length: filas * columnas }, (_, i) => i));
  let segundos = $state(0);
  let visible = $state(untrack(() => forzado) || !arranque());

  let reloj: ReturnType<typeof setInterval> | undefined;

  $effect(() => {
    if (!listo) return;
    clearInterval(reloj);
    const salida = setTimeout(() => (visible = false), 420);
    return () => clearTimeout(salida);
  });

  onMount(() => {
    cargarArranque();
    if (!visible) return;
    const inicio = performance.now();
    reloj = setInterval(() => (segundos = (performance.now() - inicio) / 1000), 100);
    return () => clearInterval(reloj);
  });
</script>

{#if visible}
  <div class="splash z-50 grid place-items-center bg-canvas" class:fixed={!incrustado} class:inset-0={!incrustado} class:relative={incrustado} class:h-80={incrustado} class:w-full={incrustado} class:splash--sale={listo} aria-label="Cargando la tropa">
    <p class="sr-only" role="status">{errorDeArranque() ?? (listo ? 'tropa formada' : 'formando la tropa')}</p>
    <div class="flex flex-col items-center gap-8 px-6">
      <p class="font-logo text-2xl tracking-[0.04em] text-ink">Subordinación y Valor</p>
      <div class="formacion grid gap-x-3 gap-y-4" style:--columnas={columnas} aria-hidden="true">
        {#each lugares as i (i)}
          <span class="silueta" style:--i={i}><Soldier apariencia={FIGURA} size={24} silueta label="" /></span>
        {/each}
      </div>
      <p class="font-mono text-xs text-subtle tabular-nums" aria-hidden="true">
        {#if listo}
          tropa formada · {arranque()?.personajes.length ?? 0} personas · {arranque()?.escuadras.length ?? 0} escuadras
        {:else if errorDeArranque()}
          <span class="text-danger">{errorDeArranque()}</span>
        {:else}
          formando la tropa · {segundos.toFixed(1)} s
        {/if}
      </p>
    </div>
  </div>
{/if}

<style>
  .splash {
    background-image: radial-gradient(60% 40% at 50% 30%, color-mix(in srgb, var(--color-glow) 14%, transparent), transparent 70%);
    transition: opacity 0.4s var(--ease-settle, ease-out);
  }

  .splash--sale {
    opacity: 0;
    pointer-events: none;
  }

  .formacion {
    grid-template-columns: repeat(var(--columnas), auto);
  }

  .silueta {
    display: block;
    animation: formar 1.6s calc(var(--i) * 70ms) infinite both;
  }

  .silueta :global(*) {
    transition: fill 0.3s;
  }

  .splash--sale .silueta {
    animation: none;
    opacity: 1;
  }

  .splash--sale .silueta :global(*) {
    fill: var(--color-accent) !important;
    stroke: var(--color-accent) !important;
  }

  @keyframes formar {
    0% {
      opacity: 0.2;
      translate: 0 4px;
    }
    35% {
      opacity: 1;
      translate: 0 0;
    }
    100% {
      opacity: 0.3;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .silueta {
      animation: none;
      opacity: 0.6;
    }
  }
</style>

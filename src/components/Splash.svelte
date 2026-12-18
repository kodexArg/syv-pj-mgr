<script lang="ts">
  import { onMount, untrack } from 'svelte';
  import { arranque, cargarArranque, errorDeArranque } from '../lib/almacen.svelte';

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

  $effect(() => {
    if (!listo) return;
    const salida = setTimeout(() => (visible = false), 420);
    return () => clearTimeout(salida);
  });

  onMount(() => {
    cargarArranque();
    const inicio = performance.now();
    const reloj = setInterval(() => (segundos = (performance.now() - inicio) / 1000), 100);
    return () => clearInterval(reloj);
  });
</script>

{#if visible}
  <div class="splash z-50 grid place-items-center bg-canvas" class:fixed={!incrustado} class:inset-0={!incrustado} class:relative={incrustado} class:h-80={incrustado} class:w-full={incrustado} class:splash--sale={listo} role="status" aria-live="polite" aria-label="Cargando la tropa">
    <div class="flex flex-col items-center gap-8 px-6">
      <p class="font-logo text-2xl tracking-[0.04em] text-ink">Subordinación y Valor</p>
      <div class="formacion grid gap-x-3 gap-y-4" style:--columnas={columnas} aria-hidden="true">
        {#each lugares as i (i)}
          <svg class="silueta" style:--i={i} viewBox="0 0 40 72" width="30" height="54">
            <path
              d="M20 3c4.6 0 8 2.6 8.6 6.6.2 1.1-.6 2-1.7 2H13.1c-1.1 0-1.9-.9-1.7-2C12 5.6 15.4 3 20 3Zm-4.6 9.6h9.2c0 3.4-2 6.2-4.6 6.2s-4.6-2.8-4.6-6.2ZM12 21h16c2.8 0 5 2 5.6 4.7l3.8 17.1c.3 1.5-.8 2.9-2.3 2.9-1.1 0-2-.8-2.3-1.8L30 34v13.5l-.9 20.4c-.1 1.5-1.3 2.6-2.8 2.6-1.4 0-2.6-1.1-2.8-2.5L21.6 50h-3.2l-1.9 18c-.2 1.4-1.4 2.5-2.8 2.5-1.5 0-2.7-1.1-2.8-2.6L10 47.5V34l-2.8 9.9c-.3 1-1.2 1.8-2.3 1.8-1.5 0-2.6-1.4-2.3-2.9l3.8-17.1C7 23 9.2 21 12 21Z"
            />
          </svg>
        {/each}
      </div>
      <p class="font-mono text-xs text-subtle tabular-nums">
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
    fill: var(--color-moss-700);
    animation: formar 1.6s calc(var(--i) * 70ms) infinite both;
  }

  .splash--sale .silueta {
    animation: none;
    fill: var(--color-accent);
  }

  @keyframes formar {
    0% {
      opacity: 0.25;
      transform: translateY(4px);
    }
    35% {
      opacity: 1;
      transform: translateY(0);
      fill: var(--color-accent);
    }
    100% {
      opacity: 0.35;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .silueta {
      animation: none;
      opacity: 0.6;
    }
  }
</style>

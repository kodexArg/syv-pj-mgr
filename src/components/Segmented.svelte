<script lang="ts" generics="T extends string | number">
  interface Props {
    opciones: readonly T[];
    valor: T;
    etiqueta: string;
    disabled?: boolean;
    alto?: 'sm' | 'md';
    onelegir: (valor: T) => void;
  }

  let { opciones, valor, etiqueta, disabled = false, alto = 'md', onelegir }: Props = $props();

  let botones = $state<HTMLButtonElement[]>([]);

  function teclado(evento: KeyboardEvent, indice: number) {
    const paso = evento.key === 'ArrowRight' || evento.key === 'ArrowDown' ? 1 : evento.key === 'ArrowLeft' || evento.key === 'ArrowUp' ? -1 : 0;
    if (!paso) return;
    evento.preventDefault();
    const siguiente = (indice + paso + opciones.length) % opciones.length;
    onelegir(opciones[siguiente]);
    botones[siguiente]?.focus();
  }
</script>

<div class="segmento inline-flex rounded-sm border border-line" class:h-9={alto === 'sm'} class:h-11={alto === 'md'} role="radiogroup" aria-label={etiqueta}>
  {#each opciones as opcion, i (opcion)}
    <button
      bind:this={botones[i]}
      type="button"
      role="radio"
      aria-checked={opcion === valor}
      tabindex={opcion === valor ? 0 : -1}
      {disabled}
      class="segmento__opcion min-w-11 px-3 font-mono text-sm font-bold tabular-nums"
      class:segmento__opcion--activa={opcion === valor}
      onclick={() => onelegir(opcion)}
      onkeydown={(e) => teclado(e, i)}
    >
      {opcion}
    </button>
  {/each}
</div>

<style>
  .segmento__opcion {
    flex: 1 1 0;
    color: var(--color-muted);
    cursor: pointer;
    transition: background-color 150ms, color 150ms;
  }

  .segmento__opcion:first-child {
    border-radius: var(--radius-sm) 0 0 var(--radius-sm);
  }

  .segmento__opcion:last-child {
    border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  }

  .segmento__opcion + .segmento__opcion {
    border-left: 1px solid var(--color-line);
  }

  .segmento__opcion:hover:not(:disabled) {
    color: var(--color-ink);
  }

  .segmento__opcion--activa {
    background: var(--sel-bg);
    box-shadow: inset 0 0 0 1px var(--sel-border);
    color: var(--color-ink);
  }

  .segmento__opcion:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .segmento__opcion:focus-visible {
    outline-offset: -3px;
  }
</style>

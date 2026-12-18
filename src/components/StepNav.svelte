<script lang="ts">
  interface Paso {
    titulo: string;
    listo?: boolean;
  }

  interface Props {
    pasos: Paso[];
    actual: number;
    onpaso?: (indice: number) => void;
  }

  let { pasos, actual, onpaso }: Props = $props();
</script>

<ol class="pasos grid gap-2" style:grid-template-columns={`repeat(${pasos.length}, minmax(0, 1fr))`} aria-label="Pasos">
  {#each pasos as paso, i (paso.titulo)}
    <li class="relative" class:li--hecho={i < actual}>
      <button
        type="button"
        class="paso flex h-12 w-full cursor-pointer items-center gap-2.5 rounded-sm border-[1.5px] px-3 text-left text-sm font-extrabold lowercase transition-colors duration-150 ease-settle"
        class:paso--actual={i === actual}
        class:paso--listo={paso.listo && i !== actual}
        aria-current={i === actual ? 'step' : undefined}
        disabled={!onpaso}
        onclick={() => onpaso?.(i)}
      >
        <span class="grid size-7 shrink-0 place-items-center rounded-full border-[1.5px] border-current">
          {#if paso.listo && i !== actual}
            <svg aria-hidden="true" viewBox="0 0 24 24" class="size-3.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          {:else}
            <span class="font-mono text-xs tabular-nums">{i + 1}</span>
          {/if}
        </span>
        <span class="min-w-0 truncate">{paso.titulo}</span>
      </button>
    </li>
  {/each}
</ol>

<style>
  li:not(:last-child)::after {
    content: '';
    position: absolute;
    top: 50%;
    right: -0.5rem;
    width: 0.5rem;
    height: 1.5px;
    background: var(--color-line);
  }

  .li--hecho::after {
    background: var(--color-accent) !important;
  }

  .paso {
    border-color: var(--color-line);
    color: var(--color-subtle);
  }

  .paso:hover:not(:disabled) {
    color: var(--color-ink);
  }

  .paso--listo {
    color: var(--color-accent-soft);
  }

  .paso--actual {
    border-color: var(--color-accent);
    background: color-mix(in srgb, var(--color-accent) 14%, transparent);
    color: var(--color-ink);
  }

  .paso:focus-visible {
    outline: 2px solid var(--color-accent-soft);
    outline-offset: 2px;
  }
</style>

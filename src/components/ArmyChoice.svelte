<script lang="ts">
  import type { Ejercito } from '../lib/cadena-de-mando';

  interface Props {
    ejercito: Ejercito;
    selected?: boolean;
    role?: 'tab' | 'button';
    ocupadas?: number;
    total?: number;
    disabled?: boolean;
    onclick?: () => void;
  }

  let { ejercito, selected = false, role = 'button', ocupadas, total, disabled = false, onclick }: Props = $props();
</script>

<button
  type="button"
  role={role === 'tab' ? 'tab' : undefined}
  aria-selected={role === 'tab' ? selected : undefined}
  aria-pressed={role === 'button' ? selected : undefined}
  class="ejercito group relative flex h-11 min-w-0 cursor-pointer items-center gap-2 overflow-hidden rounded-sm border px-3 sm:px-4 text-[0.9375rem] font-extrabold lowercase tracking-[-0.01em] transition-[color,border-color,background-color] duration-200 ease-settle"
  class:ejercito--confederacion={ejercito.tono === 'confederacion'}
  class:ejercito--rojo={ejercito.tono === 'rojo'}
  class:ejercito--activo={selected}
  {disabled}
  {onclick}
>
  <span aria-hidden="true" class="ejercito__marca size-2 shrink-0 rounded-full"></span>
  <span class="truncate">{ejercito.nombre}</span>
  {#if total !== undefined}
    <span class="ml-auto pl-1 font-mono text-xs font-normal tracking-normal text-subtle tabular-nums">
      {ocupadas ?? 0}<span class="text-line-strong">/</span>{total}
    </span>
  {/if}
</button>

<style>
  .ejercito {
    border-color: var(--color-line);
    color: var(--color-muted);
  }

  .ejercito--confederacion {
    --tono: var(--color-confederacion);
  }

  .ejercito--rojo {
    --tono: var(--color-rojo);
  }

  .ejercito__marca {
    background: var(--tono);
  }

  .ejercito:disabled {
    cursor: not-allowed;
    opacity: 0.4;
  }

  .ejercito:hover:not(:disabled) {
    color: var(--color-ink);
    border-color: color-mix(in srgb, var(--tono) 45%, var(--color-line));
  }

  .ejercito--activo,
  .ejercito--activo:hover {
    color: var(--color-ink);
    border-color: var(--tono);
    background: radial-gradient(90% 140% at 0% 0%, color-mix(in srgb, var(--tono) 16%, transparent) 0%, transparent 70%);
  }

  .ejercito--activo .ejercito__marca {
    opacity: 1;
  }
</style>

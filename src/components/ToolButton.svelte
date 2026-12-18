<script lang="ts">
  import type { Snippet } from 'svelte';
  import { clasesDeBoton, type TamanoBoton, type VarianteBoton } from '../lib/boton';

  interface Props {
    variant?: VarianteBoton;
    size?: TamanoBoton;
    href?: string;
    disabled?: boolean;
    busy?: boolean;
    class?: string;
    alinear?: 'inicio' | 'fin';
    onclick?: (event: MouseEvent) => void;
    children?: Snippet;
  }

  let { variant = 'primary', size = 'md', href, disabled = false, busy = false, class: className = '', alinear, onclick, children }: Props = $props();

  const corrimiento = $derived(alinear === 'inicio' ? (size === 'sm' ? '-ml-3' : size === 'md' ? '-ml-4' : '-ml-5') : alinear === 'fin' ? (size === 'sm' ? '-mr-3' : size === 'md' ? '-mr-4' : '-mr-5') : '');
  const clases = $derived(`${clasesDeBoton(variant, size)} ${corrimiento} ${className}`);
</script>

{#if href}
  <a class={clases} href={disabled ? undefined : href} aria-disabled={disabled || undefined} role={disabled ? 'link' : undefined}>
    {@render children?.()}
  </a>
{:else}
  <button type="button" class={clases} {disabled} aria-busy={busy || undefined} {onclick}>
    {#if busy}
      <span aria-hidden="true" class="size-3.5 animate-spin rounded-full border-2 border-current border-r-transparent"></span>
    {/if}
    {@render children?.()}
  </button>
{/if}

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
    onclick?: (event: MouseEvent) => void;
    children?: Snippet;
  }

  let { variant = 'primary', size = 'md', href, disabled = false, busy = false, class: className = '', onclick, children }: Props = $props();

  const clases = $derived(`${clasesDeBoton(variant, size)} ${className}`);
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

<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { TamanoBoton, VarianteBoton } from '../lib/boton';
  import ToolButton from './ToolButton.svelte';

  interface Props {
    label: string;
    title: string;
    confirmLabel: string;
    cancelLabel?: string;
    variant?: VarianteBoton;
    size?: TamanoBoton;
    disabled?: boolean;
    class?: string;
    onconfirm?: () => Promise<void> | void;
    children?: Snippet;
  }

  let {
    label,
    title,
    confirmLabel,
    cancelLabel = 'cancelar',
    variant = 'secondary',
    size = 'md',
    disabled = false,
    class: className = '',
    onconfirm,
    children,
  }: Props = $props();

  const id = $props.id();
  let dialogo = $state<HTMLDialogElement>();
  let ocupado = $state(false);

  async function confirmar() {
    ocupado = true;
    try {
      await onconfirm?.();
    } finally {
      ocupado = false;
      dialogo?.close();
    }
  }
</script>

<ToolButton {variant} {size} class={className} disabled={disabled || ocupado} busy={ocupado} onclick={() => dialogo?.showModal()}>
  {label}
</ToolButton>

<dialog
  bind:this={dialogo}
  aria-labelledby={`${id}-titulo`}
  class="m-auto w-[calc(100%-2rem)] max-w-md flex-col gap-4 rounded-lg border border-line bg-raised p-5 text-ink open:flex backdrop:bg-canvas/80"
  oncancel={(evento) => {
    if (ocupado) evento.preventDefault();
  }}
>
  <h2 id={`${id}-titulo`} class="text-lg leading-tight font-extrabold tracking-[-0.01em] text-ink">{title}</h2>
  <div class="flex flex-col gap-2 text-sm leading-relaxed text-muted">{@render children?.()}</div>
  <div class="flex justify-end gap-2">
    <ToolButton variant="ghost" disabled={ocupado} onclick={() => dialogo?.close()}>{cancelLabel}</ToolButton>
    <ToolButton busy={ocupado} disabled={ocupado} onclick={confirmar}>{confirmLabel}</ToolButton>
  </div>
</dialog>

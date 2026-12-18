<script lang="ts">
  interface Props {
    patente: string;
    href?: string;
  }

  let { patente, href }: Props = $props();
</script>

<svelte:element
  this={href ? 'a' : 'span'}
  {href}
  title="Patente del personaje canonizado"
  class="inline-flex h-6 items-center gap-1.5 rounded-xs border border-accent/50 bg-accent/10 px-2 font-mono text-xs font-bold tracking-[0.08em] text-accent-soft tabular-nums transition-colors duration-150 hover:border-accent"
>
  <span aria-hidden="true" class="size-1.5 rounded-full bg-accent"></span>{patente}
</svelte:element>

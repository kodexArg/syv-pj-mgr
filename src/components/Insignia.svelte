<script lang="ts">
  import { INSIGNIAS, type Insignia } from '../lib/insignias';

  interface Props {
    nombre: Insignia;
    size?: number;
    label?: string;
    class?: string;
  }

  let { nombre, size = 20, label, class: className = '' }: Props = $props();
</script>

<svg
  width={size}
  height={size}
  viewBox="0 0 24 24"
  class={`shrink-0 ${className}`}
  role={label ? 'img' : undefined}
  aria-label={label}
  aria-hidden={label ? undefined : 'true'}
>
  {@html INSIGNIAS[nombre]}
</svg>

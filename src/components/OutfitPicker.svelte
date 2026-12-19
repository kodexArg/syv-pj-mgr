<script lang="ts">
  import { OPCIONES_DE_PASO, PASOS_DE_ZONA, pasoDisponible, slugDeValor, legible, type Uniforme, type Zona } from '../lib/apariencia';
  import { telas } from '../lib/paletas.svelte';
  import ToneSwatch from './ToneSwatch.svelte';

  interface Props {
    zona: Zona;
    uniforme: Uniforme;
    fijos: Map<string, string>;
    genero?: string;
    ocupado?: boolean;
    error?: string;
    onelegir: (paso: string, valor: string) => void;
    onsoltar: (paso: string) => void;
  }

  let { zona, uniforme, fijos, genero = 'masculino', ocupado = false, error, onelegir, onsoltar }: Props = $props();

  const pasos = $derived((PASOS_DE_ZONA[zona] ?? []).filter(({ paso }) => pasoDisponible(paso, genero)));
</script>

<div class="flex flex-col gap-3 rounded-md border border-line bg-surface p-3" aria-busy={ocupado}>
  {#if !pasos.length}
    <p class="text-sm text-muted">Esta zona sale de la persona o del puesto; no se viste a mano.</p>
  {/if}
  {#each pasos as { paso, color } (paso)}
    <div class="flex flex-col gap-2">
      <div class="flex items-center justify-between gap-2">
        <span class="text-sm font-extrabold lowercase">{legible(paso)}</span>
        {#if fijos.has(paso) || (color && fijos.has(color))}
          <button type="button" class="cursor-pointer text-xs font-bold text-subtle hover:text-ink" onclick={() => { onsoltar(paso); if (color) onsoltar(color); }}>soltar</button>
        {/if}
      </div>
      <div class="flex flex-wrap gap-1.5">
        {#each OPCIONES_DE_PASO[paso] ?? [] as valor (valor)}
          {@const actual = uniforme[paso] === slugDeValor(valor)}
          <button
            type="button"
            class="opcion h-8 cursor-pointer rounded-sm border-[1.5px] px-2.5 text-[0.8125rem] font-bold lowercase"
            class:opcion--actual={actual}
            class:opcion--fija={fijos.get(paso) === valor}
            aria-pressed={actual}
            disabled={ocupado}
            onclick={() => onelegir(paso, valor)}
          >
            {valor}
          </button>
        {/each}
      </div>
      {#if color}
        <div class="flex flex-wrap items-center gap-1" role="group" aria-label={`color de ${legible(paso)}`}>
          {#each telas() as tela (tela.slug)}
            <ToneSwatch tono={tela} forma="cuadro" selected={uniforme[color] === tela.slug} onclick={ocupado ? undefined : () => onelegir(color, String(tela.indice))} />
          {/each}
        </div>
      {/if}
    </div>
  {/each}
  {#if error}<p role="alert" class="rounded-sm border border-warning/50 bg-warning/10 px-3 py-2 text-sm text-warning">{error}</p>{/if}
</div>

<style>
  .opcion {
    border-color: var(--color-line);
    color: var(--color-muted);
  }

  .opcion:hover:not(:disabled) {
    border-color: var(--color-line-strong);
    color: var(--color-ink);
  }

  .opcion--actual {
    border-color: var(--color-accent);
    color: var(--color-ink);
  }

  .opcion--fija {
    background: color-mix(in srgb, var(--color-accent) 18%, transparent);
  }

</style>

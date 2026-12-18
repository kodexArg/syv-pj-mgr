<script lang="ts">
  import type { Personaje } from '../lib/api';
  import { ejercitos } from '../lib/nombres.svelte';
  import ConfirmButton from './ConfirmButton.svelte';
  import SoldierTile from './SoldierTile.svelte';

  interface Props {
    personajes: Personaje[];
    seleccionado?: string;
    asignados?: Map<string, { escuadra: { nombre: string } }>;
    atenuar?: (personaje: Personaje) => boolean;
    lote?: number;
    ongenerar?: (faccion: string) => void;
    onelegir: (personaje: Personaje) => void;
  }

  let { personajes, seleccionado, asignados, atenuar, lote, ongenerar, onelegir }: Props = $props();

  const filas = $derived(
    ejercitos().map((ejercito) => ({
      ejercito,
      gente: personajes.filter((p) => p.tags.includes(`faccion/${ejercito.faccion}`)),
    })).filter((fila) => fila.gente.length || ongenerar),
  );
</script>

<div class="flex flex-col gap-6">
  {#each filas as { ejercito, gente } (ejercito.faccion)}
    <section aria-label={ejercito.nombre} class="flex flex-col gap-2">
      <header class="flex items-baseline justify-between gap-3">
        <h2 class="flex items-center gap-2 text-[0.9375rem] font-extrabold lowercase">
          <span class="size-2 rounded-full" class:bg-confederacion={ejercito.tono === 'confederacion'} class:bg-rojo={ejercito.tono === 'rojo'}></span>
          {ejercito.nombre}
        </h2>
        <span class="flex items-center gap-3">
          <span class="font-mono text-xs text-subtle tabular-nums">{gente.length}</span>
          {#if ongenerar && lote}
            <ConfirmButton label={`+ ${lote}`} title={`¿Generar ${lote} para ${ejercito.nombre}?`} confirmLabel="Generar y canonizar" size="sm" variant="ghost" onconfirm={() => ongenerar(ejercito.faccion)}>
              <p>Se sortean {lote} personas de {ejercito.nombre} con las reglas de Cadena de Mando y quedan canonizadas como disponibles, con patente propia. Es persistente.</p>
            </ConfirmButton>
          {/if}
        </span>
      </header>
      <div class="flex flex-wrap">
        {#each gente as personaje, orden (personaje.identidad.slug)}
          {@const slug = personaje.identidad.slug ?? ''}
          <SoldierTile
            {personaje}
            {orden}
            selected={seleccionado === slug}
            atenuado={atenuar?.(personaje) ?? false}
            escuadra={asignados?.get(slug)?.escuadra.nombre}
            onclick={() => onelegir(personaje)}
          />
        {/each}
      </div>
    </section>
  {:else}
    <p class="rounded-lg border border-dashed border-line-strong px-5 py-8 text-center text-sm text-muted">
      Nadie cumple estos filtros. Quitá uno o generá gente nueva.
    </p>
  {/each}
</div>

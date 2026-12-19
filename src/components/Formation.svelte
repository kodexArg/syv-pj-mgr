<script lang="ts" module>
  let yaFormo = false;
</script>

<script lang="ts">
  import { onMount } from 'svelte';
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
    nota?: (faccion: string) => string | undefined;
    ongenerar?: (faccion: string) => void;
    onelegir: (personaje: Personaje, evento?: MouseEvent) => void;
  }

  let { personajes, seleccionado, asignados, atenuar, lote, nota, ongenerar, onelegir }: Props = $props();

  const entrar = !yaFormo;
  onMount(() => {
    if (personajes.length) yaFormo = true;
  });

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
      <header class="flex items-center justify-between gap-3">
        <h2 class="flex items-center gap-2 text-[0.9375rem] font-extrabold lowercase">
          <span class="size-2 rounded-full" class:bg-confederacion={ejercito.tono === 'confederacion'} class:bg-rojo={ejercito.tono === 'rojo'}></span>
          {ejercito.nombre}
          <span class="font-mono text-xs font-normal text-subtle tabular-nums">{gente.length}</span>
          {#if nota?.(ejercito.faccion)}<span class="text-xs font-normal text-subtle normal-case">· {nota(ejercito.faccion)}</span>{/if}
        </h2>
        {#if ongenerar && lote}
            <ConfirmButton label={`generar ${lote}`} title={`¿Generar ${lote} para ${ejercito.nombre}?`} confirmLabel="generar y canonizar" size="sm" variant="secondary" onconfirm={() => ongenerar(ejercito.faccion)}>
              <p>Se sortean {lote} personas de {ejercito.nombre} con las reglas de Cadena de Mando y quedan canonizadas como disponibles, con patente propia. Es persistente.</p>
            </ConfirmButton>
          {/if}
      </header>
      <div class="flex flex-wrap">
        {#each gente as personaje, orden (personaje.identidad.slug)}
          {@const slug = personaje.identidad.slug ?? ''}
          <SoldierTile
            {personaje}
            {orden}
            {entrar}
            selected={seleccionado === slug}
            atenuado={atenuar?.(personaje) ?? false}
            escuadra={asignados?.get(slug)?.escuadra.nombre}
            onclick={(e) => onelegir(personaje, e)}
          />
        {/each}
      </div>
    </section>
  {:else}
    <p class="rounded-lg border border-dashed border-line-strong px-5 py-8 text-center text-sm text-muted">
      Nadie cumple estos filtros. Quitá uno o generá personas nuevas.
    </p>
  {/each}
</div>

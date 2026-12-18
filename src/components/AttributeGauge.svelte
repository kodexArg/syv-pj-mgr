<script lang="ts">
  interface Props {
    stat: 'cuerpo' | 'mente' | 'alma';
    value: number;
  }

  let { stat, value }: Props = $props();

  const MINIMO = 2;
  const MAXIMO = 7;
  const nombres = { cuerpo: 'Cuerpo', mente: 'Mente', alma: 'Alma' };
  const iconos = {
    cuerpo: [
      'M12.409 13.017A5 5 0 0 1 22 15c0 3.866-4 7-9 7-4.077 0-8.153-.82-10.371-2.462-.426-.316-.631-.832-.62-1.362C2.118 12.723 2.627 2 10 2a3 3 0 0 1 3 3 2 2 0 0 1-2 2c-1.105 0-1.64-.444-2-1',
      'M15 14a5 5 0 0 0-7.584 2',
      'M9.964 6.825C8.019 7.977 9.5 13 8 15',
    ],
    mente: ['M12 3.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 1 0 0-17', 'M12 8.8a3.2 3.2 0 1 0 0 6.4 3.2 3.2 0 1 0 0-6.4', 'M12 1.5V4M12 20v2.5M1.5 12H4M20 12h2.5'],
    alma: [
      'M12 21c-5-1.4-8-5.6-6.6-12',
      'M7 6.4c1.5.3 2.5 1.4 2.7 3M5.7 10.3c1.6.1 2.8 1 3.3 2.6M6.2 14.6c1.5-.2 2.9.4 3.7 1.9',
      'M12 21c5-1.4 8-5.6 6.6-12',
      'M17 6.4c-1.5.3-2.5 1.4-2.7 3M18.3 10.3c-1.6.1-2.8 1-3.3 2.6M17.8 14.6c-1.5-.2-2.9.4-3.7 1.9',
      'M12 2.6v3',
    ],
  };
  const marcas = Array.from({ length: MAXIMO - MINIMO + 1 }, (_, i) => MINIMO + i);
</script>

<div class="atributo atributo--{stat} relative grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-2.5 overflow-hidden rounded-md border border-line bg-canvas px-3 py-2.5 sm:grid-cols-[1fr_auto] sm:p-3">
  <dt class="relative flex min-w-0 items-center gap-2 text-sm font-extrabold lowercase text-ink">
    <svg aria-hidden="true" class="atributo__icono size-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">
      {#each iconos[stat] as trazo (trazo)}<path d={trazo} />{/each}
    </svg>
    <span>{nombres[stat]}</span>
  </dt>
  <dd class="atributo__valor relative text-2xl leading-none font-extrabold tabular-nums max-sm:order-3">{value}</dd>
  <dd aria-hidden="true" class="relative flex gap-1 max-sm:order-2 sm:col-span-2">
    {#each marcas as marca (marca)}
      <span class="atributo__marca h-1.5 flex-1 rounded-xs border border-line" class:atributo__marca--llena={marca <= value}></span>
    {/each}
  </dd>
</div>

<style>
  .atributo--cuerpo {
    --tono: var(--color-cuerpo);
  }

  .atributo--mente {
    --tono: var(--color-mente);
  }

  .atributo--alma {
    --tono: var(--color-alma);
  }

  .atributo::before {
    content: '';
    position: absolute;
    inset: 0;
    pointer-events: none;
    background: radial-gradient(70% 60% at 88% 0%, color-mix(in srgb, var(--tono) 16%, transparent) 0%, transparent 70%);
  }

  .atributo__icono,
  .atributo__valor {
    color: var(--tono);
  }

  .atributo__marca--llena {
    background: var(--tono);
    border-color: var(--tono);
  }
</style>

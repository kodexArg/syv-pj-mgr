<script lang="ts">
  import { COLORES_DE_PIEZA as C, esChico, tela, type Apariencia, type Zona } from '../lib/apariencia';

  interface Props {
    apariencia: Apariencia;
    size?: number;
    zonaActiva?: Zona;
    label?: string;
    silueta?: boolean;
    onzona?: (zona: Zona) => void;
  }

  let { apariencia, size = 80, zonaActiva, label, silueta = false, onzona }: Props = $props();

  const uid = $props.id();
  const TINTA = '#0c0b09';
  const u = $derived(apariencia.uniforme);
  const piel = $derived(apariencia.piel.hex);
  const pelo = $derived(apariencia.pelo.hex);
  const ropaTorso = $derived(tela(u.color_torso).hex);
  const ropaPantalon = $derived(tela(u.tela).hex);
  const ropaChaleco = $derived(tela(u.color_chaleco).hex);
  const borcegui = $derived(u.calzado === 'borcegui_negro' ? C.borceguiNegro : C.borcegui);
  const cabeza = $derived(u.cabeza ?? 'nada');
  const peinado = $derived(u.peinado ?? 'muy_corto');
  const chico = $derived(esChico(apariencia.genero));
  const barba = $derived(chico && u.barba && u.barba !== 'ninguna' ? u.barba : undefined);
  const bigote = $derived(chico && u.bigote === 'si');
  const mangas = $derived(u.mangas ?? 'larga');
  const corto = $derived(u.pantalon === 'corto' || u.pantalon === 'bermuda');
  const poncho = $derived(u.poncho && u.poncho !== 'ninguno' ? u.poncho : undefined);
  const chaleco = $derived(!poncho && u.chaleco && u.chaleco !== 'ninguno' ? u.chaleco : undefined);
  const casco = $derived(cabeza === 'casco' || cabeza.startsWith('casco_medico'));
  const tapaPelo = $derived(casco || cabeza === 'cofia');
  const colorCabeza = $derived.by(() => {
    if (cabeza === 'casco') return C.casco;
    if (cabeza.startsWith('casco_medico')) return C.cascoMedico;
    if (cabeza === 'gorra_blanca') return C.gorraBlanca;
    if (cabeza === 'gorra') return C.gorraVerde;
    if (cabeza === 'boina') return u.cabeza_variante === 'boina_roja' ? C.boinaRoja : C.boinaVerde;
    return C.cofia;
  });
  const ponchoBase = $derived(poncho?.startsWith('rojo') ? C.ponchoRojo : C.ponchoNegro);
  const ponchoBorde = $derived(poncho === 'negro_bordes_rojos' ? C.ponchoRojo : poncho === 'rojo_bordes_negros' ? C.ponchoNegro : ponchoBase);
  const finManga = $derived(mangas === 'larga' ? 1 : mangas === 'arremangada' ? 0.72 : mangas === 'corta' ? 0.36 : 0);

  const HOMBRO = { x: 33.5, y: 38 };
  const CODO = { x: 25, y: 61 };
  const MUNECA = { x: 19.5, y: 83 };

  function punto(t: number, lado: 1 | -1) {
    const tramo = t <= 0.5 ? t / 0.5 : (t - 0.5) / 0.5;
    const [a, b] = t <= 0.5 ? [HOMBRO, CODO] : [CODO, MUNECA];
    const x = a.x + (b.x - a.x) * tramo;
    const y = a.y + (b.y - a.y) * tramo;
    return { x: lado === 1 ? x : 100 - x, y };
  }

  function brazo(hasta: number, lado: 1 | -1): string {
    const p0 = punto(0, lado);
    if (hasta <= 0.5) {
      const p = punto(hasta, lado);
      return `M${p0.x} ${p0.y}L${p.x} ${p.y}`;
    }
    const codo = punto(0.5, lado);
    const p = punto(hasta, lado);
    return `M${p0.x} ${p0.y}L${codo.x} ${codo.y}L${p.x} ${p.y}`;
  }

  function zona(nombre: Zona) {
    return {
      'data-zona': nombre,
      class: `zona${zonaActiva === nombre ? ' zona--activa' : ''}${onzona ? ' zona--viva' : ''}`,
      onclick: onzona ? () => onzona(nombre) : undefined,
    };
  }

  const trazo = { stroke: TINTA, 'stroke-opacity': 0.55, 'stroke-width': 0.9, 'stroke-linejoin': 'round' } as const;
</script>

<svg
  width={size * 1.25}
  height={size * 2}
  viewBox="0 0 100 160"
  role="img"
  aria-label={label ?? 'Figura del personaje'}
  class="muneco"
  class:muneco--silueta={silueta}
>
  <defs>
    <filter id={`borde-${uid}`} x="-15%" y="-8%" width="130%" height="116%">
      <feMorphology in="SourceAlpha" operator="dilate" radius="1.15" result="grueso" />
      <feFlood class="muneco__borde" />
      <feComposite in2="grueso" operator="in" result="contorno" />
      <feMerge><feMergeNode in="contorno" /><feMergeNode in="SourceGraphic" /></feMerge>
    </filter>
  </defs>
  <ellipse class="muneco__suelo" cx="50" cy="146" rx="22" ry="3.2" />
  <g filter={silueta ? undefined : `url(#borde-${uid})`}>
  <g {...zona('espalda')}>
    {#if u.espalda === 'mochila_radar_blanca' || u.espalda === 'mochila_radio_camuflada'}
      {@const color = u.espalda === 'mochila_radar_blanca' ? C.gorraBlanca : C.casco}
      <rect x="30" y="40" width="40" height="34" rx="5" fill={color} {...trazo} />
      {#if u.espalda === 'mochila_radio_camuflada'}
        <path d="M66 41V14" stroke={C.borceguiNegro} stroke-width="1.4" stroke-linecap="round" />
        <circle cx="66" cy="13" r="1.6" fill={C.borceguiNegro} />
      {:else}
        <path d="M60 40a10 10 0 0 1 12-10" fill="none" stroke={C.gorraBlanca} stroke-width="2.2" stroke-linecap="round" />
      {/if}
    {/if}
  </g>

  <g {...zona('pelo')}>
    {#if !tapaPelo && peinado === 'princesa'}
      <path d="M38.5 16c0-9 5-13.5 11.5-13.5S61.5 7 61.5 16v24c0 2-1.5 3-3.5 3H42c-2 0-3.5-1-3.5-3z" fill={pelo} {...trazo} />
    {:else if !tapaPelo && peinado === 'coleta'}
      <path d="M58 12c7 3 9 13 6 25-.6 2.4-3.4 2.2-3.4-.2.4-8-.6-15-4.6-20z" fill={pelo} {...trazo} />
    {:else if !tapaPelo && peinado === 'afro'}
      <circle cx="50" cy="16.5" r="14.5" fill={pelo} {...trazo} />
    {/if}
  </g>

  <g {...zona('piel')}>
    {#each [1, -1] as const as lado (lado)}
      <path d={brazo(1, lado)} fill="none" stroke={TINTA} stroke-opacity="0.55" stroke-width="9.8" stroke-linecap="round" stroke-linejoin="round" />
      <path d={brazo(1, lado)} fill="none" stroke={piel} stroke-width="8" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx={lado === 1 ? 17.8 : 82.2} cy="88" r="4.6" fill={piel} {...trazo} />
    {/each}
    <path d="M45.5 26h9v10h-9z" fill={piel} {...trazo} />
    <path d="M45.5 31.5c3 1.6 6 1.6 9 0" fill="none" stroke={TINTA} stroke-opacity="0.28" stroke-width="1.6" />
    <ellipse cx="50" cy="17" rx="9.2" ry="10.6" fill={piel} {...trazo} />
  </g>

  <g {...zona('pantalon')}>
    <path d="M36.5 80h13l-.8 {corto ? 24 : 54}H37.6z" fill={ropaPantalon} {...trazo} />
    <path d="M50.5 80h13l-1.1 {corto ? 24 : 54}H51.3z" fill={ropaPantalon} {...trazo} />
    {#if corto}
      <path d="M37.9 104h10.4l-.6 30H38.6zM51.7 104h10.4l-.7 30H52.3z" fill={piel} {...trazo} />
    {:else}
      <path d="M43 92v38M57 92v38" stroke={TINTA} stroke-opacity="0.22" stroke-width="0.8" />
      <rect x="39" y="96" width="7" height="8" rx="1" fill="none" stroke={TINTA} stroke-opacity="0.3" stroke-width="0.8" />
      <rect x="54" y="96" width="7" height="8" rx="1" fill="none" stroke={TINTA} stroke-opacity="0.3" stroke-width="0.8" />
    {/if}
  </g>

  <g {...zona('calzado')}>
    <path d="M37.4 130h11.2v12.5c0 1.6-1 2.5-2.6 2.5H33.6c-1.8 0-2.3-2-.9-3.2l4.7-3.8z" fill={borcegui} {...trazo} />
    <path d="M62.6 130H51.4v12.5c0 1.6 1 2.5 2.6 2.5h12.4c1.8 0 2.3-2 .9-3.2l-4.7-3.8z" fill={borcegui} {...trazo} />
    <path d="M38 133.5h10M52 133.5h10" stroke="#fff" stroke-opacity="0.12" stroke-width="1" />
  </g>

  <g {...zona('torso')}>
    {#if finManga > 0}
      {#each [1, -1] as const as lado (lado)}
        <path d={brazo(finManga, lado)} fill="none" stroke={TINTA} stroke-opacity="0.55" stroke-width="11.4" stroke-linecap="round" stroke-linejoin="round" />
        <path d={brazo(finManga, lado)} fill="none" stroke={ropaTorso} stroke-width="9.6" stroke-linecap="round" stroke-linejoin="round" />
        {#if mangas === 'arremangada'}
          {@const a = punto(finManga - 0.08, lado)}
          {@const b = punto(finManga, lado)}
          <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} fill="none" stroke={TINTA} stroke-opacity="0.55" stroke-width="12.6" />
          <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} fill="none" stroke={ropaTorso} stroke-width="10.8" />
        {/if}
      {/each}
    {/if}
    <path
      d="M38 33.5h24c4.2 0 7.4 2.8 7.4 6.8L66 80H34l-3.4-39.7c0-4 3.2-6.8 7.4-6.8z"
      fill={ropaTorso}
      stroke={u.ribete === 'borde_negro' ? '#111' : TINTA}
      stroke-opacity={u.ribete === 'borde_negro' ? 1 : 0.55}
      stroke-width={u.ribete === 'borde_negro' ? 1.8 : 0.9}
      stroke-linejoin="round"
    />
    {#if u.torso === 'camisa'}
      <path d="M43.5 33.5l6.5 8 6.5-8" fill={ropaTorso} stroke={TINTA} stroke-opacity="0.5" stroke-width="0.9" stroke-linejoin="round" />
      <path d="M50 41.5V79" stroke={TINTA} stroke-opacity="0.3" stroke-width="0.9" />
      {#each [48, 56, 64, 72] as y (y)}<circle cx="51.6" cy={y} r="0.75" fill={TINTA} fill-opacity="0.45" />{/each}
      <path d="M37.5 45.5h8v7.5h-8zM54.5 45.5h8v7.5h-8z" fill="none" stroke={TINTA} stroke-opacity="0.32" stroke-width="0.8" />
      <path d="M37.5 48h8M54.5 48h8" stroke={TINTA} stroke-opacity="0.32" stroke-width="0.8" />
    {:else}
      <path d="M44.5 33.6a5.5 4.6 0 0 0 11 0" fill={piel} stroke={TINTA} stroke-opacity="0.45" stroke-width="0.8" />
    {/if}
    <path d="M34.2 76.5h31.6l-.2 4H34.4z" fill={TINTA} fill-opacity="0.55" />
    <rect x="47.6" y="76.2" width="4.8" height="4.6" rx="0.8" fill={C.galon} fill-opacity="0.8" />
  </g>

  {#if chaleco}
    <g {...zona('chaleco')}>
      {#if chaleco === 'tactico'}
        <path d="M37 38h26l1.6 38H35.4z" fill={ropaChaleco} {...trazo} />
        <path d="M40.5 34.5V40M59.5 34.5V40" stroke={ropaChaleco} stroke-width="4.2" stroke-linecap="round" />
        <path d="M40.5 34.5V40M59.5 34.5V40" stroke={TINTA} stroke-opacity="0.35" stroke-width="0.8" />
        {#each [37.5, 46.3, 55.1] as x (x)}
          <rect {x} y="60" width="7.4" height="11.5" rx="1.2" fill={ropaChaleco} stroke={TINTA} stroke-opacity="0.5" stroke-width="0.85" />
          <path d={`M${x} 63.5h7.4`} stroke={TINTA} stroke-opacity="0.4" stroke-width="0.8" />
        {/each}
        <path d="M37.6 50h24.8" stroke={TINTA} stroke-opacity="0.3" stroke-width="0.8" />
      {:else}
        <path d="M38 34.5l6 1.5-2 40h-6.4zM62 34.5l-6 1.5 2 40h6.4z" fill={ropaChaleco} {...trazo} />
        <path d="M36 66h28v5.5H36z" fill={ropaChaleco} {...trazo} />
        <rect x="38.5" y="62.5" width="6" height="8" rx="1" fill={ropaChaleco} stroke={TINTA} stroke-opacity="0.5" stroke-width="0.8" />
        <rect x="55.5" y="62.5" width="6" height="8" rx="1" fill={ropaChaleco} stroke={TINTA} stroke-opacity="0.5" stroke-width="0.8" />
      {/if}
    </g>
  {/if}

  {#if poncho}
    <g {...zona('chaleco')}>
      <path d="M50 31.5c-6 0-11 1.8-14 4.6L21 66.5c-1 2.2.6 4.5 3 4.6L50 74l26-2.9c2.4-.1 4-2.4 3-4.6L64 36.1c-3-2.8-8-4.6-14-4.6z" fill={ponchoBase} {...trazo} />
      <path d="M22.6 67.6L50 70.6l27.4-3" fill="none" stroke={ponchoBorde} stroke-width="3.2" stroke-linecap="round" />
      <path d="M44.5 33.2l5.5 4.4 5.5-4.4" fill="none" stroke={ponchoBorde} stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  {/if}

  <g {...zona('brazo')}>
    {#if u.brazo === 'brazalete_medico'}
      {@const p = punto(0.32, 1)}
      <g transform={`translate(${p.x} ${p.y}) rotate(20)`}>
        <rect x="-5.4" y="-3.6" width="10.8" height="7.2" rx="1" fill={C.gorraBlanca} {...trazo} />
        <path d="M0 -2.2v4.4M-2.2 0h4.4" stroke={C.cruzMedica} stroke-width="1.5" />
      </g>
    {/if}
  </g>

  <g {...zona('hombros')}>
    {#each [1, -1] as const as lado (lado)}
      {@const p = punto(0.18, lado)}
      <g transform={`translate(${p.x} ${p.y}) rotate(${lado * 21})`}>
        {#if u.hombros === 'sargento'}
          <path d="M-3.6 -3h7.2M-3.6 0h7.2M-3.6 3h7.2" stroke={C.galon} stroke-width="1.5" stroke-linecap="round" />
        {:else if u.hombros === 'cabo_primero'}
          <path d="M-3.4 -3.6l3.4 2 3.4-2M-3.4 -0.6l3.4 2 3.4-2M-3.4 2.4l3.4 2 3.4-2" fill="none" stroke={C.galon} stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" />
        {:else if u.hombros === 'cabo'}
          <path d="M-3.6 0h7.2" stroke={C.galon} stroke-width="1.9" stroke-linecap="round" />
        {/if}
      </g>
    {/each}
  </g>

  {#if u.cuello_clerical === 'alzacuello'}
    <rect x="47" y="31.6" width="6" height="3.6" rx="0.8" fill={C.gorraBlanca} {...trazo} />
  {/if}

  {#if barba || bigote}
    <g {...zona('pelo')}>
      {#if barba === 'suave'}
        <path d="M41 15.5C41 22 44 27.8 50 27.8S59 22 59 15.5C58.4 21.4 55.2 25.6 50 25.6S41.6 21.4 41 15.5z" fill={pelo} {...trazo} opacity="0.62" />
      {:else if barba === 'completa'}
        <path d="M40.7 14.5C40.3 22 43.5 28.8 50 29.2S59.7 22 59.3 14.5C58.4 20.4 55.2 24.2 50 24.2S41.6 20.4 40.7 14.5z" fill={pelo} {...trazo} />
      {:else if barba === 'candado_suave'}
        <path fill-rule="evenodd" d="M44.2 24.2a5.8 4.4 0 1 0 11.6 0a5.8 4.4 0 1 0-11.6 0zM46.4 23.4a3.6 1.5 0 1 0 7.2 0a3.6 1.5 0 1 0-7.2 0z" fill={pelo} {...trazo} opacity="0.85" />
      {/if}
      {#if bigote}
        <path d="M43.5 22.8C45.5 20.4 48.5 20.6 50 22C51.5 20.6 54.5 20.4 56.5 22.8C54.5 23.8 51.5 23.4 50 22.8C48.5 23.4 45.5 23.8 43.5 22.8z" fill={pelo} {...trazo} />
      {/if}
    </g>
  {/if}

  {#if !tapaPelo}
    <g {...zona('pelo')}>
      {#if peinado === 'pelado'}
        <path d="M40.8 15.5c.9-6.4 4.8-9.4 9.2-9.4s8.3 3 9.2 9.4c-2.8-3.2-5.8-4.4-9.2-4.4s-6.4 1.2-9.2 4.4z" fill={pelo} opacity="0.4" />
      {:else if peinado.startsWith('muy_corto')}
        <path
          d={peinado === 'muy_corto'
            ? 'M40.5 16c0-7 4.3-10.2 9.5-10.2S59.5 9 59.5 16c-2.4-3.6-5.6-5-9.5-5s-7.1 1.4-9.5 5z'
            : peinado === 'muy_corto_2'
              ? 'M40.5 17.5c0-8.4 4.3-11.7 9.5-11.7s9.5 3.3 9.5 11.7c-1.5-3-4.4-6.4-9.5-6.4s-8 3.4-9.5 6.4z'
              : 'M40.6 14.8c0-6 4.3-9 9.4-9s9.4 3 9.4 9c-2-1.9-4.9-3.1-9.4-3.1s-7.4 1.2-9.4 3.1z'}
          fill={pelo}
          {...trazo}
        />
      {:else}
        <path d="M40 18.5c0-9.4 4.6-13 10-13s10 3.6 10 13c-2.8-5.2-6.2-6.8-10-6.8s-7.2 1.6-10 6.8z" fill={pelo} {...trazo} />
        {#if peinado === 'rodete'}
          <circle cx="50" cy="5.2" r="4.6" fill={pelo} {...trazo} />
        {:else if peinado === 'afro'}
          <path d="M36.5 20c-2-12.4 4.8-17.6 13.5-17.6S65.5 7.6 63.5 20c-2.9-7-7.7-10-13.5-10s-10.6 3-13.5 10z" fill={pelo} {...trazo} />
        {/if}
      {/if}
    </g>
  {/if}

  <g {...zona('cabeza')}>
    {#if casco}
      <path d="M38.6 18.6c0-10.6 4.8-15 11.4-15s11.4 4.4 11.4 15z" fill={colorCabeza} {...trazo} />
      <path d="M36.4 17.4h27.2c1 0 1.8.8 1.8 1.8s-.8 1.8-1.8 1.8H36.4c-1 0-1.8-.8-1.8-1.8s.8-1.8 1.8-1.8z" fill={colorCabeza} {...trazo} />
      <path d="M42 9.5c2-2.6 4.8-3.8 8-3.8" fill="none" stroke="#fff" stroke-opacity="0.18" stroke-width="1.4" stroke-linecap="round" />
      {#if cabeza === 'casco_medico_frontal'}
        <path d="M50 8.4v6.6M46.7 11.7h6.6" stroke={C.cruzMedica} stroke-width="2.1" />
      {:else if cabeza === 'casco_medico_lateral'}
        <path d="M56.6 9.6v4.8M54.2 12h4.8" stroke={C.cruzMedica} stroke-width="1.8" />
      {/if}
    {:else if cabeza === 'gorra' || cabeza === 'gorra_blanca'}
      <path d="M39.6 15.6c0-7.8 4.4-10.8 10.4-10.8s10.4 3 10.4 10.8z" fill={colorCabeza} {...trazo} />
      {#if u.cabeza_reves !== 'al_reves'}
        <path d="M38 15.2h24c.9 0 1.4 1 .8 1.7-1.6 1.6-6.6 2.6-12.8 2.6s-11.2-1-12.8-2.6c-.6-.7-.1-1.7.8-1.7z" fill={colorCabeza} {...trazo} />
      {:else}
        <path d="M40 14.6h20" stroke={TINTA} stroke-opacity="0.35" stroke-width="1.6" />
      {/if}
    {:else if cabeza === 'boina'}
      <path d="M38.2 14.6c.8-7.6 7.4-11.2 15.4-10.6 7.4.6 11.6 4.2 11 9.2L38.6 15.8z" fill={colorCabeza} {...trazo} />
      <circle cx="43.6" cy="11.2" r="1.9" fill={C.emblema} />
    {:else if cabeza === 'cofia'}
      <path d="M37.6 19c0-10.2 5.4-15.2 12.4-15.2S62.4 8.8 62.4 19l3.4 21H34.2z" fill={colorCabeza} {...trazo} />
      <ellipse cx="50" cy="21" rx="8.6" ry="9.4" fill={piel} {...trazo} />
    {/if}
  </g>
  </g>
</svg>

<style>
  .muneco {
    display: block;
    overflow: visible;
  }

  .muneco__borde {
    flood-color: var(--color-line-strong);
  }

  .muneco__suelo {
    fill: var(--color-moss-700);
    opacity: 0.55;
  }

  .muneco--silueta :global(*) {
    fill: var(--color-moss-700) !important;
    stroke: var(--color-moss-700) !important;
  }

  .zona--viva {
    cursor: pointer;
  }

  .zona--viva:hover {
    filter: brightness(1.18);
  }

  .zona--activa {
    filter: drop-shadow(0 0 1.5px var(--color-accent-soft)) drop-shadow(0 0 1.5px var(--color-accent-soft));
  }
</style>

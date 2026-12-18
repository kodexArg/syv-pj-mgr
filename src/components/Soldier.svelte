<script lang="ts">
  import { COLORES_DE_PIEZA as C, tela, type Apariencia, type Zona } from '../lib/apariencia';

  interface Props {
    apariencia: Apariencia;
    size?: number;
    zonaActiva?: Zona;
    label?: string;
    onzona?: (zona: Zona) => void;
  }

  let { apariencia, size = 80, zonaActiva, label, onzona }: Props = $props();

  const u = $derived(apariencia.uniforme);
  const piel = $derived(apariencia.piel.hex);
  const pelo = $derived(apariencia.pelo.hex);
  const ropaTorso = $derived(tela(u.color_torso).hex);
  const ropaPantalon = $derived(tela(u.tela).hex);
  const ropaChaleco = $derived(tela(u.color_chaleco).hex);
  const borcegui = $derived(u.calzado === 'borcegui_negro' ? C.borceguiNegro : C.borcegui);
  const cabeza = $derived(u.cabeza ?? 'nada');
  const peinado = $derived(u.peinado ?? 'muy_corto');
  const mangas = $derived(u.mangas ?? 'larga');
  const corto = $derived(u.pantalon === 'corto' || u.pantalon === 'bermuda');
  const poncho = $derived(u.poncho && u.poncho !== 'ninguno' ? u.poncho : undefined);
  const chaleco = $derived(!poncho && u.chaleco && u.chaleco !== 'ninguno' ? u.chaleco : undefined);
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
  const tapaPelo = $derived(cabeza === 'casco' || cabeza.startsWith('casco_medico') || cabeza === 'cofia');
  const largoManga = $derived(mangas === 'larga' ? 80 : mangas === 'arremangada' ? 64 : mangas === 'corta' ? 55 : 39);

  function zona(nombre: Zona) {
    return {
      'data-zona': nombre,
      class: `zona${zonaActiva === nombre ? ' zona--activa' : ''}${onzona ? ' zona--viva' : ''}`,
      onclick: onzona ? () => onzona(nombre) : undefined,
    };
  }
</script>

<svg width={size} height={size * 2} viewBox="0 0 80 160" role="img" aria-label={label ?? 'Figura del personaje'} class="muneco">
  <g {...zona('espalda')}>
    {#if u.espalda === 'mochila_radar_blanca'}
      <rect x="18" y="38" width="44" height="36" rx="4" fill={C.gorraBlanca} />
      <path d="M58 30a8 8 0 0 1 8 8" fill="none" stroke={C.gorraBlanca} stroke-width="2" />
    {:else if u.espalda === 'mochila_radio_camuflada'}
      <rect x="18" y="38" width="44" height="36" rx="4" fill={C.casco} />
      <path d="M60 38V12" stroke={C.borcegui} stroke-width="1.4" />
    {/if}
  </g>

  <g {...zona('pelo')}>
    {#if !tapaPelo && peinado === 'princesa'}
      <path d="M28 18c0-10 5-15 12-15s12 5 12 15v20H28z" fill={pelo} />
    {:else if !tapaPelo && peinado === 'coleta'}
      <path d="M50 14c6 4 8 14 5 26-1 3-4 3-4 0 1-9 0-17-4-22z" fill={pelo} />
    {:else if !tapaPelo && peinado === 'afro'}
      <circle cx="40" cy="17" r="15" fill={pelo} />
    {/if}
  </g>

  <g {...zona('pantalon')}>
    <rect x="24" y="84" width="15" height={corto ? 24 : 52} rx="2.5" fill={ropaPantalon} />
    <rect x="41" y="84" width="15" height={corto ? 24 : 52} rx="2.5" fill={ropaPantalon} />
    {#if corto}
      <rect x="26" y="108" width="11" height="26" fill={piel} />
      <rect x="43" y="108" width="11" height="26" fill={piel} />
    {/if}
  </g>

  <g {...zona('calzado')}>
    <path d="M24 131h15v12h-17.5c0-4 1-6 2.5-7z" fill={borcegui} />
    <path d="M56 131H41v12h17.5c0-4-1-6-2.5-7z" fill={borcegui} />
  </g>

  <g {...zona('piel')}>
    <rect x="11" y="39" width="10" height="44" rx="5" fill={piel} />
    <rect x="59" y="39" width="10" height="44" rx="5" fill={piel} />
    <circle cx="16" cy="85" r="4.5" fill={piel} />
    <circle cx="64" cy="85" r="4.5" fill={piel} />
    <rect x="36" y="28" width="8" height="11" fill={piel} />
    <ellipse cx="40" cy="19" rx="10" ry="11.5" fill={piel} />
  </g>

  <g {...zona('torso')}>
    {#if largoManga > 39}
      <rect x="10.5" y="38" width="11" height={largoManga - 38} rx="5" fill={ropaTorso} />
      <rect x="58.5" y="38" width="11" height={largoManga - 38} rx="5" fill={ropaTorso} />
      {#if mangas === 'arremangada'}
        <rect x="10" y={largoManga - 4} width="12" height="4" rx="2" fill={ropaTorso} stroke="#000" stroke-opacity=".25" />
        <rect x="58" y={largoManga - 4} width="12" height="4" rx="2" fill={ropaTorso} stroke="#000" stroke-opacity=".25" />
      {/if}
    {/if}
    <rect x="21" y="36" width="38" height="51" rx="7" fill={ropaTorso} stroke={u.ribete === 'borde_negro' ? '#111' : 'none'} stroke-width="2" />
    {#if u.torso === 'camisa'}
      <path d="M33 36l7 8 7-8" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="1.5" />
      <path d="M40 44v40" stroke="#000" stroke-opacity=".2" stroke-width="1.2" />
    {:else}
      <path d="M34 36.5a6 5 0 0 0 12 0" fill={piel} />
    {/if}
  </g>

  {#if chaleco}
    <g {...zona('chaleco')}>
      {#if chaleco === 'tactico'}
        <rect x="24.5" y="41" width="31" height="41" rx="4" fill={ropaChaleco} />
        <path d="M27 65h26M33.5 65v12M40 65v12M46.5 65v12" stroke="#000" stroke-opacity=".3" stroke-width="1.3" />
        <path d="M30 41v-4M50 41v-4" stroke={ropaChaleco} stroke-width="4" />
      {:else}
        <path d="M24.5 40h8v42h-8zM47.5 40h8v42h-8z" fill={ropaChaleco} />
        <rect x="24.5" y="72" width="31" height="6" fill={ropaChaleco} />
      {/if}
    </g>
  {/if}

  {#if poncho}
    <g {...zona('chaleco')}>
      <path d="M40 33L7 84h66z" fill={ponchoBase} stroke={ponchoBorde} stroke-width="3" stroke-linejoin="round" />
    </g>
  {/if}

  <g {...zona('brazo')}>
    {#if u.brazo === 'brazalete_medico'}
      <rect x="10.5" y="50" width="11" height="7" fill={C.gorraBlanca} />
      <path d="M16 51.2v4.6M13.7 53.5h4.6" stroke={C.cruzMedica} stroke-width="1.6" />
    {/if}
  </g>

  <g {...zona('hombros')}>
    {#each [12.5, 60.5] as x (x)}
      {#if u.hombros === 'sargento'}
        <path d={`M${x} 43h7M${x + 0.8} 46h5.4M${x + 1.6} 49h3.8`} stroke={C.galon} stroke-width="1.7" stroke-linecap="round" />
      {:else if u.hombros === 'cabo_primero'}
        <path d={`M${x} 42.5l3.5 2 3.5-2M${x} 45.5l3.5 2 3.5-2M${x} 48.5l3.5 2 3.5-2`} fill="none" stroke={C.galon} stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" />
      {:else if u.hombros === 'cabo'}
        <path d={`M${x} 46h7`} stroke={C.galon} stroke-width="2" stroke-linecap="round" />
      {/if}
    {/each}
  </g>

  {#if u.cuello_clerical === 'alzacuello'}
    <rect x="37" y="33" width="6" height="4" rx="1" fill={C.gorraBlanca} />
  {/if}

  {#if !tapaPelo}
    <g {...zona('pelo')}>
      {#if peinado === 'pelado'}
        <path d="M30.5 15c1-6 5-8.5 9.5-8.5s8.5 2.5 9.5 8.5c-3-3-6-4-9.5-4s-6.5 1-9.5 4z" fill={pelo} opacity=".35" />
      {:else if peinado.startsWith('muy_corto')}
        <path d={peinado === 'muy_corto' ? 'M30 16c0-7 4.5-10 10-10s10 3 10 10c-2.5-3.5-6-4.8-10-4.8S32.5 12.5 30 16z' : peinado === 'muy_corto_2' ? 'M30 17c0-8 4.5-11 10-11s10 3 10 11c-1.5-2.5-4.5-6-10-6s-8.5 3.5-10 6z' : 'M30 15c0-6 4.5-9 10-9s10 3 10 9c-2-1.8-5-3-10-3s-8 1.2-10 3z'} fill={pelo} />
      {:else}
        <path d="M29.5 18c0-9 5-12.5 10.5-12.5S50.5 9 50.5 18c-3-5-6.5-6.5-10.5-6.5S32.5 13 29.5 18z" fill={pelo} />
        {#if peinado === 'rodete'}
          <circle cx="40" cy="6" r="5" fill={pelo} />
        {:else if peinado === 'afro'}
          <path d="M26 20c-2-12 5-17 14-17s16 5 14 17c-3-7-8-10-14-10s-11 3-14 10z" fill={pelo} />
        {/if}
      {/if}
    </g>
  {/if}

  <g {...zona('cabeza')}>
    {#if cabeza === 'casco' || cabeza.startsWith('casco_medico')}
      <path d="M28.5 19c0-11 5-15.5 11.5-15.5S51.5 8 51.5 19z" fill={colorCabeza} />
      <rect x="26.5" y="17.5" width="27" height="3.5" rx="1.75" fill={colorCabeza} stroke="#000" stroke-opacity=".2" />
      {#if cabeza === 'casco_medico_frontal'}
        <path d="M40 8v7M36.5 11.5h7" stroke={C.cruzMedica} stroke-width="2.2" />
      {:else if cabeza === 'casco_medico_lateral'}
        <path d="M47 9.5v5M44.5 12h5" stroke={C.cruzMedica} stroke-width="1.8" />
      {/if}
    {:else if cabeza === 'gorra' || cabeza === 'gorra_blanca'}
      <path d="M29.5 16c0-8 4.5-11 10.5-11s10.5 3 10.5 11z" fill={colorCabeza} />
      {#if u.cabeza_reves !== 'al_reves'}
        <ellipse cx="40" cy="17" rx="12.5" ry="2.6" fill={colorCabeza} stroke="#000" stroke-opacity=".25" />
      {:else}
        <rect x="29" y="15" width="22" height="2.4" rx="1.2" fill="#000" fill-opacity=".25" />
      {/if}
    {:else if cabeza === 'boina'}
      <path d="M28 14.5c.8-7.5 7.5-11 15.5-10.5 7.5.5 11.5 4 11 9L28.5 15.5z" fill={colorCabeza} />
      <circle cx="33.5" cy="11.5" r="1.8" fill={C.emblema} />
    {:else if cabeza === 'cofia'}
      <path d="M27.5 19c0-10 5.5-15 12.5-15s12.5 5 12.5 15l3 20h-31z" fill={colorCabeza} />
      <ellipse cx="40" cy="21" rx="9" ry="9.5" fill={piel} />
    {/if}
  </g>
</svg>

<style>
  .muneco {
    display: block;
    overflow: visible;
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

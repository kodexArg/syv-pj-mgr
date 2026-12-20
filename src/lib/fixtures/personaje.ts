import type { Escuadra, Personaje } from '../api';

const uniforme = (pasos: Record<string, string>) => Object.entries(pasos).map(([paso, valor]) => `uniforme/${paso}/${valor}`);

function muestra(slug: string, nombre: string, sobrenombre: string | null, faccion: string, rango: string, extra: string[], atributos = { cuerpo: 5, mente: 4, alma: 5 }): Personaje {
  return {
    identidad: { slug, nombre, sobrenombre, especialidad: null, genero: extra.includes('genero/femenino') ? 'femenino' : 'masculino', edad: 27 },
    atributos,
    tags: [`faccion/${faccion}`, 'subfaccion/ejercito_regular', `rango/${rango}`, 'habilidad/liderazgo', 'aspecto/terco', ...extra.filter((t) => !t.startsWith('genero/'))],
    historia: null,
    extras: null,
    retrato: null,
    es_canon: true,
    fatiga_max: 8,
    moral_max: 5,
    fza_aportada: 2,
    filiacion: { faccion, rango },
  };
}

export const personajeDeMuestra = muestra('K7Q2M9XA', 'Marina Aguirre', 'Ani', 'fuerzas_armadas', 'sargento', [
  'genero/femenino',
  'piel/clara',
  'pelo/negro',
  ...uniforme({ cabeza: 'boina', cabeza_variante: 'boina_verde', peinado: 'rodete', calzado: 'borcegui', tela: 'verde_oliva', pantalon: 'largo', torso: 'camisa', color_torso: 'verde_oliva', mangas: 'arremangada', poncho: 'ninguno', chaleco: 'tactico', color_chaleco: 'verde_oliva', hombros: 'sargento' }),
]);

export const personajeRojoDeMuestra = muestra('XX27FP6X', 'Celina Moyano', 'Flaca', 'ejercito_rojo', 'lider_revolucionario', [
  'genero/femenino',
  'piel/oliva',
  'pelo/castano',
  ...uniforme({ cabeza: 'boina', cabeza_variante: 'boina_roja', peinado: 'coleta', calzado: 'borcegui_negro', tela: 'negro', pantalon: 'largo', torso: 'remera', color_torso: 'verde_oliva', mangas: 'corta', escote: 'cuello_redondo', poncho: 'rojo_bordes_negros', chaleco: 'ninguno', hombros: 'sargento' }),
]);

export const personajeMedicoDeMuestra = muestra('DPAL15ZI', 'Nahuel Quiroga', 'Tano', 'ejercito_rojo', 'soldado_revolucionario', [
  'piel/morena',
  'pelo/castano_oscuro',
  ...uniforme({ cabeza: 'casco_medico_frontal', peinado: 'muy_corto', calzado: 'borcegui', tela: 'verde_oliva', pantalon: 'largo', torso: 'camisa', color_torso: 'gris_verdoso', mangas: 'larga', poncho: 'ninguno', chaleco: 'ligero', color_chaleco: 'verde_oliva', brazo: 'brazalete_medico', hombros: 'ninguna' }),
], { cuerpo: 3, mente: 6, alma: 5 });

export const personajeCriptografoDeMuestra = muestra('71PDBZ61', 'Ezequiel Benítez', null, 'fuerzas_armadas', 'oficial_criptografo', [
  'piel/muy_clara',
  'pelo/rubio',
  ...uniforme({ cabeza: 'gorra_blanca', peinado: 'muy_corto_2', calzado: 'borcegui', tela: 'blanco', pantalon: 'corto', torso: 'remera', color_torso: 'blanco', mangas: 'corta', poncho: 'ninguno', chaleco: 'ninguno', espalda: 'mochila_radar_blanca', ribete: 'borde_negro', hombros: 'sargento' }),
]);

export const personajeCapellanDeMuestra = muestra('Q03ETXO9', 'Sor Inés Barrionuevo', null, 'fuerzas_armadas', 'capellan', [
  'genero/femenino',
  'piel/oliva',
  'pelo/castano_oscuro',
  ...uniforme({ cabeza: 'cofia', peinado: 'rodete', calzado: 'borcegui_negro', tela: 'negro', pantalon: 'largo', torso: 'camisa', color_torso: 'negro', mangas: 'larga', poncho: 'ninguno', chaleco: 'ninguno', hombros: 'ninguna' }),
]);

const BARBAS = ['ninguna', 'suave', 'completa', 'candado_suave'];
const BIGOTES = ['no', 'si'];
const PELOS = ['negro', 'castano_oscuro', 'castano', 'rubio', 'castano_claro', 'pelirrojo', 'castano_oscuro', 'negro'];
const PIELES = ['clara', 'oliva', 'clara', 'muy_clara', 'muy_clara', 'muy_clara', 'morena', 'morena'];

export const personajesConVelloDeMuestra: Personaje[] = BARBAS.flatMap((barba, b) =>
  BIGOTES.map((bigote, g) =>
    muestra(`BARBA-${barba}-${bigote}`, `Barba ${barba.replaceAll('_', ' ')}`, bigote === 'si' ? 'con bigote' : 'sin bigote', 'fuerzas_armadas', 'soldado_linea', [
      `piel/${PIELES[b * 2 + g]}`,
      `pelo/${PELOS[b * 2 + g]}`,
      ...uniforme({ cabeza: 'nada', peinado: 'muy_corto', barba, bigote, calzado: 'borcegui', tela: 'verde_oliva', pantalon: 'largo', torso: 'camisa', color_torso: 'verde_oliva', mangas: 'larga', poncho: 'ninguno', chaleco: 'ninguno', hombros: 'ninguna' }),
    ]),
  ),
);

export const personajeChicaConVelloDeMuestra: Personaje = muestra('BARBA-CHICA', 'Chica con barba fijada', 'nunca se ve', 'fuerzas_armadas', 'soldado_linea', [
  'genero/femenino',
  'piel/clara',
  'pelo/castano_oscuro',
  ...uniforme({ cabeza: 'nada', peinado: 'coleta', barba: 'completa', bigote: 'si', calzado: 'borcegui', tela: 'verde_oliva', pantalon: 'largo', torso: 'remera', color_torso: 'verde_oliva', mangas: 'corta', poncho: 'ninguno', chaleco: 'ninguno', hombros: 'ninguna' }),
]);

export const personajesDeMuestra = [personajeDeMuestra, personajeCriptografoDeMuestra, personajeCapellanDeMuestra, personajeRojoDeMuestra, personajeMedicoDeMuestra];

export const mapaDeMuestra = new Map(personajesDeMuestra.map((p) => [p.identidad.slug ?? '', p]));

export const escuadraDeMuestra: Escuadra = {
  slug: 'PATRULLA1',
  nombre: 'Patrulla Celeste',
  ejercito: 'confederacion',
  restricciones: { tags: ['uniforme/chaleco/tactico'] },
  puestos: [
    { orden: 1, nombre: 'Sargento', rango: 'sargento', especialidad: null, restricciones: {}, personaje: 'K7Q2M9XA' },
    { orden: 2, nombre: 'Cabo Primero', rango: 'cabo_primero', especialidad: null, restricciones: {}, personaje: null },
    { orden: 3, nombre: 'Cabo Apuntador', rango: 'cabo', especialidad: null, restricciones: {}, personaje: null },
    { orden: 4, nombre: 'Estafeta', rango: 'soldado_linea', especialidad: null, restricciones: {}, personaje: null },
    { orden: 5, nombre: 'Apuntador', rango: 'soldado_linea', especialidad: null, restricciones: {}, personaje: null },
    { orden: 6, nombre: 'Capellán', rango: 'capellan', especialidad: null, restricciones: {}, personaje: 'Q03ETXO9' },
    { orden: 7, nombre: 'Oficial Criptógrafo', rango: 'oficial_criptografo', especialidad: null, restricciones: {}, personaje: '71PDBZ61' },
  ],
  metadatos: { creado_en: '2026-12-18T00:00:00Z', canonizado_en: null, ultima_actualizacion: null },
};

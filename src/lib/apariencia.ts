import type { Personaje } from './api';

export interface Tono {
  slug: string;
  nombre: string;
  hex: string;
  enJuego: boolean;
}

const tono = (slug: string, nombre: string, hex: string, enJuego = true): Tono => ({ slug, nombre, hex, enJuego });

export const PIELES: Tono[] = [
  tono('muy_clara', 'muy clara', '#f1d3b8'),
  tono('clara', 'clara', '#e0b48f'),
  tono('oliva', 'oliva', '#c68a62'),
  tono('triguena', 'trigueña', '#9a6342'),
  tono('morena', 'morena', '#6b4129'),
  tono('oscura', 'oscura', '#43281a'),
  tono('muy_oscura', 'muy oscura', '#43281a'),
];

export const PELOS: Tono[] = [
  tono('negro', 'negro', '#1c1612'),
  tono('castano_oscuro', 'castaño oscuro', '#3b2a1e'),
  tono('castano', 'castaño', '#6b4a2f'),
  tono('castano_claro', 'castaño claro', '#a7774a'),
  tono('rubio', 'rubio', '#d9b77c'),
  tono('canoso', 'canoso', '#8a8a8a'),
  tono('pelirrojo', 'pelirrojo', '#9a4a24', false),
];

export const TELAS: Tono[] = [
  tono('verde_oliva', 'verde oliva', '#5a5f3a'),
  tono('negro', 'negro', '#26262a'),
  tono('caqui', 'caqui', '#a89674'),
  tono('marron', 'marrón', '#7a5c3e'),
  tono('mostaza', 'mostaza', '#a07a45'),
  tono('gris_verdoso', 'gris verdoso', '#6b7060'),
  tono('gris', 'gris', '#6e7075'),
  tono('azul_marino', 'azul marino', '#1f2a44'),
  tono('blanco', 'blanco', '#edede6'),
];

export const COLORES_DE_PIEZA = {
  casco: '#4b5232',
  cascoMedico: '#e6e6de',
  gorraVerde: '#33402a',
  gorraBlanca: '#ebebe6',
  boinaVerde: '#1c3d24',
  boinaRoja: '#751214',
  emblema: '#c2a342',
  cofia: '#ebebe6',
  galon: '#d4a838',
  borcegui: '#1e1e20',
  borceguiNegro: '#0f0f10',
  ponchoNegro: '#18181a',
  ponchoRojo: '#6b0e0e',
  cruzMedica: '#b3261e',
};

export type Paso =
  | 'cabeza'
  | 'cabeza_variante'
  | 'cabeza_reves'
  | 'peinado'
  | 'calzado'
  | 'tela'
  | 'pantalon'
  | 'torso'
  | 'color_torso'
  | 'mangas'
  | 'escote'
  | 'poncho'
  | 'chaleco'
  | 'color_chaleco'
  | 'espalda'
  | 'brazo'
  | 'ribete'
  | 'cuello_clerical'
  | 'hombros';

export type Uniforme = Partial<Record<Paso, string>>;

export interface Apariencia {
  piel: Tono;
  pelo: Tono;
  genero: string;
  uniforme: Uniforme;
}

const PREFIJO_UNIFORME = 'uniforme/';

function buscar(tonos: Tono[], slug: string | undefined, porDefecto: number): Tono {
  return tonos.find((t) => t.slug === slug) ?? tonos[porDefecto];
}

function valorDeCategoria(tags: string[], categoria: string): string | undefined {
  return tags.find((t) => t.startsWith(`${categoria}/`))?.slice(categoria.length + 1);
}

export function uniformeDe(tags: string[]): Uniforme {
  const uniforme: Uniforme = {};
  for (const tag of tags) {
    if (!tag.startsWith(PREFIJO_UNIFORME)) continue;
    const [paso, valor] = tag.slice(PREFIJO_UNIFORME.length).split('/');
    if (paso && valor) uniforme[paso as Paso] = valor;
  }
  return uniforme;
}

export function aparienciaDe(personaje: Personaje): Apariencia {
  return {
    piel: buscar(PIELES, valorDeCategoria(personaje.tags, 'piel'), 1),
    pelo: buscar(PELOS, valorDeCategoria(personaje.tags, 'pelo'), 0),
    genero: personaje.identidad.genero,
    uniforme: uniformeDe(personaje.tags),
  };
}

export function tela(slug: string | undefined, porDefecto = 'verde_oliva'): Tono {
  return TELAS.find((t) => t.slug === slug) ?? buscar(TELAS, porDefecto, 0);
}

export function tagDeUniforme(paso: Paso, valor: string): string {
  return `${PREFIJO_UNIFORME}${paso}/${valor}`;
}

export function legible(slug: string): string {
  return slug.replaceAll('_', ' ');
}

export type Zona = 'piel' | 'pelo' | 'cabeza' | 'torso' | 'chaleco' | 'pantalon' | 'calzado' | 'hombros' | 'espalda' | 'brazo';

const PASO_DE_ZONA: Partial<Record<Zona, Paso>> = {
  cabeza: 'cabeza',
  torso: 'torso',
  chaleco: 'chaleco',
  pantalon: 'pantalon',
  calzado: 'calzado',
  hombros: 'hombros',
  espalda: 'espalda',
  brazo: 'brazo',
};

export function tagDeZona(apariencia: Apariencia, zona: Zona): string | undefined {
  if (zona === 'piel') return `piel/${apariencia.piel.slug}`;
  if (zona === 'pelo') return `pelo/${apariencia.pelo.slug}`;
  const paso = PASO_DE_ZONA[zona];
  const valor = paso ? apariencia.uniforme[paso] : undefined;
  return paso && valor ? tagDeUniforme(paso, valor) : undefined;
}

export const OPCIONES_DE_PASO: Partial<Record<Paso, string[]>> = {
  cabeza: ['Nada', 'Casco', 'Gorra', 'Gorra blanca', 'Boina', 'Cofia', 'Casco médico frontal', 'Casco médico lateral'],
  peinado: ['Pelado', 'Muy corto', 'Muy corto 2', 'Muy corto 3', 'Princesa', 'Rodete', 'Coleta', 'Afro'],
  torso: ['Camisa', 'Remera'],
  mangas: ['Larga', 'Arremangada', 'Corta'],
  chaleco: ['Ninguno', 'Táctico', 'Ligero'],
  pantalon: ['Largo', 'Corto', 'Bermuda'],
  calzado: ['Borceguí', 'Borceguí negro'],
};

export const PASOS_DE_ZONA: Partial<Record<Zona, { paso: Paso; color?: Paso }[]>> = {
  pelo: [{ paso: 'peinado' }],
  cabeza: [{ paso: 'cabeza' }],
  torso: [{ paso: 'torso', color: 'color_torso' }, { paso: 'mangas' }],
  chaleco: [{ paso: 'chaleco', color: 'color_chaleco' }],
  pantalon: [{ paso: 'pantalon', color: 'tela' }],
  calzado: [{ paso: 'calzado' }],
};

export function slugDeValor(valor: string): string {
  return valor
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replaceAll(' ', '_');
}

const PUESTO_DE_RANGO: Record<string, string> = {
  sargento: 'Sargento',
  lider_revolucionario: 'Sargento',
  cabo_primero: 'Cabo Primero',
  comisario: 'Cabo Primero',
  cabo: 'Cabo',
  capellan: 'Capellán',
  oficial_criptografo: 'Criptógrafo',
  tecnico_voluntario: 'Criptógrafo',
};

export function puestoDeJuego(rango: string | undefined): string {
  return (rango && PUESTO_DE_RANGO[rango]) || 'Soldado';
}

export function conUniforme(tags: string[], uniforme: string[]): string[] {
  return [...tags.filter((t) => !t.startsWith(PREFIJO_UNIFORME)), ...uniforme];
}

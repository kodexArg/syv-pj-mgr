import type { Personaje } from './api';
import { pelos, pieles, sinPaleta, telas, type Tono } from './paletas.svelte';

export type { Tono } from './paletas.svelte';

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
  | 'barba'
  | 'bigote'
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

function tonoDe(paleta: Tono[], indice: number | undefined, slug: string | undefined): Tono {
  return paleta.find((t) => indice !== undefined && t.indice === indice) ?? paleta.find((t) => t.slug === slug) ?? sinPaleta(slug ?? 'sin dato');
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
    piel: tonoDe(pieles(), personaje.aspecto?.piel, valorDeCategoria(personaje.tags, 'piel')),
    pelo: tonoDe(pelos(), personaje.aspecto?.color_pelo, valorDeCategoria(personaje.tags, 'pelo')),
    genero: personaje.identidad.genero,
    uniforme: uniformeDe(personaje.tags),
  };
}

export function tela(slug: string | undefined, porDefecto = 'verde_oliva'): Tono {
  const paleta = telas();
  return paleta.find((t) => t.slug === slug) ?? paleta.find((t) => t.slug === porDefecto) ?? sinPaleta(slug ?? porDefecto);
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
  if (zona === 'piel' || zona === 'pelo') return undefined;
  const paso = PASO_DE_ZONA[zona];
  const valor = paso ? apariencia.uniforme[paso] : undefined;
  return paso && valor ? tagDeUniforme(paso, valor) : undefined;
}

export const OPCIONES_DE_PASO: Partial<Record<Paso, string[]>> = {
  cabeza: ['Nada', 'Casco', 'Gorra', 'Gorra blanca', 'Boina', 'Cofia', 'Casco médico frontal', 'Casco médico lateral'],
  peinado: ['Pelado', 'Muy corto', 'Muy corto 2', 'Muy corto 3', 'Princesa', 'Rodete', 'Coleta', 'Afro'],
  barba: ['Ninguna', 'Suave', 'Completa', 'Candado suave'],
  bigote: ['No', 'Sí'],
  torso: ['Camisa', 'Remera'],
  mangas: ['Larga', 'Arremangada', 'Corta'],
  chaleco: ['Ninguno', 'Táctico', 'Ligero'],
  pantalon: ['Largo', 'Corto', 'Bermuda'],
  calzado: ['Borceguí', 'Borceguí negro'],
};

export const PASOS_DE_ZONA: Partial<Record<Zona, { paso: Paso; color?: Paso }[]>> = {
  pelo: [{ paso: 'peinado' }, { paso: 'barba' }, { paso: 'bigote' }],
  cabeza: [{ paso: 'cabeza' }],
  torso: [{ paso: 'torso', color: 'color_torso' }, { paso: 'mangas' }],
  chaleco: [{ paso: 'chaleco', color: 'color_chaleco' }],
  pantalon: [{ paso: 'pantalon', color: 'tela' }],
  calzado: [{ paso: 'calzado' }],
};

const PASOS_SOLO_CHICO: Paso[] = ['barba', 'bigote'];

export function esChico(genero: string): boolean {
  return genero.toLowerCase() === 'masculino';
}

export function pasoDisponible(paso: Paso | string, genero: string): boolean {
  return esChico(genero) || !PASOS_SOLO_CHICO.includes(paso as Paso);
}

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

export function nombreDeValor(paso: Paso, slug: string | undefined): string {
  if (!slug) return '';
  const opcion = OPCIONES_DE_PASO[paso]?.find((o) => slugDeValor(o) === slug);
  return (opcion ?? legible(slug)).toLowerCase();
}

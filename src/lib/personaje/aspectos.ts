import type { Personaje } from '../api';
import { categoriaDe } from '../etiquetas';
import { nombreDeTag } from '../nombres.svelte';

export interface Aspecto {
  clave: string;
  etiqueta: string;
  leer(personaje: Personaje): string[];
  exigir(personaje: Personaje): string[];
  conservar(destino: Personaje, origen: Personaje): Personaje;
}

type Fabrica = () => Aspecto;

function tagsDe(personaje: Personaje, categoria: string): string[] {
  return personaje.tags.filter((tag) => categoriaDe(tag) === categoria);
}

function reemplazarCategoria(destino: Personaje, origen: Personaje, categoria: string): Personaje {
  const ajenos = destino.tags.filter((tag) => categoriaDe(tag) !== categoria);
  return { ...destino, tags: [...ajenos, ...tagsDe(origen, categoria)] };
}

const identidad: Fabrica = () => ({
  clave: 'identidad',
  etiqueta: 'Identidad',
  leer: ({ identidad: i }) => [`${i.genero.toLowerCase().replaceAll('_', ' ')}, ${i.edad} años`],
  exigir: () => [],
  conservar: (destino, origen) => ({
    ...destino,
    identidad: { ...origen.identidad, especialidad: destino.identidad.especialidad },
  }),
});

function porCategoria(categoria: string, etiqueta: string, fijableEnMotor = false): Fabrica {
  return () => ({
    clave: categoria,
    etiqueta,
    leer: (personaje) => tagsDe(personaje, categoria).map(nombreDeTag),
    exigir: (personaje) => (fijableEnMotor ? tagsDe(personaje, categoria) : []),
    conservar: (destino, origen) => reemplazarCategoria(destino, origen, categoria),
  });
}

const CATEGORIAS_DE_FENOTIPO = ['ascendencia', 'piel', 'pelo'];

const fenotipo: Fabrica = () => ({
  clave: 'fenotipo',
  etiqueta: 'Fenotipo',
  leer: (personaje) => {
    return CATEGORIAS_DE_FENOTIPO.flatMap((categoria) => {
      const tag = tagsDe(personaje, categoria)[0];
      return tag ? [`${categoria} ${nombreDeTag(tag).toLowerCase()}`] : [];
    });
  },
  exigir: (personaje) => CATEGORIAS_DE_FENOTIPO.flatMap((categoria) => tagsDe(personaje, categoria)),
  conservar: (destino, origen) =>
    CATEGORIAS_DE_FENOTIPO.reduce((personaje, categoria) => reemplazarCategoria(personaje, origen, categoria), destino),
});

const especialidad: Fabrica = () => {
  const base = porCategoria('especialidad', 'Especialidad', true)();
  return {
    ...base,
    leer: (personaje) => (personaje.identidad.especialidad ? [personaje.identidad.especialidad] : []),
    conservar: (destino, origen) => {
      const conTags = base.conservar(destino, origen);
      return { ...conTags, identidad: { ...conTags.identidad, especialidad: origen.identidad.especialidad } };
    },
  };
};

const FABRICAS: Record<string, Fabrica> = {
  identidad,
  fenotipo,
  subfaccion: porCategoria('subfaccion', 'Subfacción', true),
  especialidad,
  entrenamiento: porCategoria('entrenamiento', 'Entrenamiento'),
  habilidad: porCategoria('habilidad', 'Habilidades'),
  aspecto: porCategoria('aspecto', 'Aspecto'),
  rasgo: porCategoria('rasgo', 'Rasgos'),
  equipo: porCategoria('equipo', 'Equipo'),
};

export const CLAVES_DE_ASPECTO = Object.keys(FABRICAS);

export function crearAspecto(clave: string): Aspecto {
  const fabrica = FABRICAS[clave];
  if (!fabrica) throw new Error(`Aspecto desconocido: ${clave}`);
  return fabrica();
}

export function crearAspectos(claves: string[] = CLAVES_DE_ASPECTO): Aspecto[] {
  return claves.map(crearAspecto);
}

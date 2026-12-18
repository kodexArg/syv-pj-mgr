import type { Personaje } from '../api';
import type { Canonizado } from '../canon';
import type { Casilla } from '../escuadra';

export const personajeDeMuestra: Personaje = {
  identidad: { slug: null, nombre: 'Aníbal Otondo', sobrenombre: 'Ani', especialidad: 'Líder de Escuadra', genero: 'masculino', edad: 31 },
  atributos: { cuerpo: 5, mente: 4, alma: 5 },
  tags: [
    'faccion/fuerzas_armadas',
    'subfaccion/ejercito_regular',
    'rango/sargento',
    'especialidad/combate/lider',
    'ascendencia/latina',
    'piel/triguena',
    'pelo/negro',
    'entrenamiento/infanteria',
    'aspecto/piel_palida',
    'rasgo/mirada_cansada',
    'equipo/arma/fusil_recluta',
  ],
  historia: null,
  extras: null,
  es_canon: false,
  fatiga_max: 8,
  moral_max: 5,
  fza_aportada: 2,
  filiacion: { faccion: 'fuerzas_armadas', rango: 'sargento' },
};

export const casillaDeMuestra: Casilla = {
  id: 'fuerzas_armadas-1',
  faccion: 'fuerzas_armadas',
  numero: 1,
  subfaccion: 'ejercito_regular',
  puesto: { orden: 1, nombre: 'Sargento', rango: 'sargento', especialidad: 'especialidad/combate/lider' },
};

export const personajeCanonizadoDeMuestra: Personaje = {
  ...personajeDeMuestra,
  identidad: { ...personajeDeMuestra.identidad, slug: 'K7Q2M9XA' },
  es_canon: true,
};

export const canonizadoDeMuestra: Canonizado = {
  slug: 'K7Q2M9XA',
  casilla: casillaDeMuestra.id,
  lugar: { juego: 'cadena_de_mando', ejercito: 'Confederación', numero: 17, puesto: 1 },
};

import type { Escuadra, Personaje, Puesto } from './api';
import { rolDePuesto, type Rol } from './personaje/rol';

export interface Casilla {
  id: string;
  faccion: string;
  numero: number;
  puesto: Puesto;
  subfaccion?: string;
}

export function idDeCasilla(faccion: string, numero: number): string {
  return `${faccion}-${numero}`;
}

export function casillasDe(escuadra: Escuadra): Casilla[] {
  return escuadra.puestos.flatMap((puesto) =>
    Array.from({ length: puesto.cantidad ?? 1 }, (_, indice) => {
      const numero = puesto.orden + indice;
      return {
        id: idDeCasilla(escuadra.faccion, numero),
        faccion: escuadra.faccion,
        numero,
        puesto,
        subfaccion: escuadra.subfaccion,
      };
    }),
  );
}

export function rolDeCasilla(casilla: Casilla): Rol {
  return rolDePuesto(casilla.faccion, casilla.puesto, casilla.subfaccion);
}

export type Plantel = Record<string, Personaje>;

import type { Puesto } from '../api';

export interface Rol {
  faccion: string;
  subfaccion?: string;
  rango?: string;
  especialidad?: string | null;
  puesto?: string;
}

export function rolDePuesto(faccion: string, puesto: Puesto, subfaccionDeEscuadra?: string): Rol {
  return {
    faccion,
    subfaccion: puesto.subfaccion ?? subfaccionDeEscuadra,
    rango: puesto.rango,
    especialidad: puesto.especialidad,
    puesto: puesto.nombre,
  };
}

export function tagsDeRol(rol: Rol): string[] {
  return [
    ...(rol.subfaccion ? [`subfaccion/${rol.subfaccion}`] : []),
    ...(rol.especialidad ? [rol.especialidad] : []),
  ];
}

export function aspectosFijadosPorRol(rol: Rol): string[] {
  return [
    ...(rol.subfaccion ? ['subfaccion'] : []),
    ...(rol.especialidad === undefined ? [] : ['especialidad']),
  ];
}

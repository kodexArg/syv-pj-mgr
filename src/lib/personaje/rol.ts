import type { Puesto } from '../api';

export interface Rol {
  faccion: string;
  rango?: string;
  especialidad?: string | null;
  puesto?: string;
}

export function rolDePuesto(faccion: string, puesto: Puesto): Rol {
  return {
    faccion,
    rango: puesto.rango,
    especialidad: puesto.especialidad,
    puesto: puesto.nombre,
  };
}

export function tagsDeRol(rol: Rol): string[] {
  return rol.especialidad ? [rol.especialidad] : [];
}

export function aspectosFijadosPorRol(rol: Rol): string[] {
  return rol.especialidad === undefined ? [] : ['especialidad'];
}

import type { BorradorDeEscuadra, Escuadra, EscuadraTipo, Personaje, PuestoDeEscuadra } from './api';
import { combinar, motivoDeRechazo, type Filtro } from './filtro';

export const FACCION_DE_EJERCITO: Record<string, string> = {
  rojo: 'ejercito_rojo',
  confederacion: 'fuerzas_armadas',
};

export const EJERCITO_DE_FACCION: Record<string, string> = {
  ejercito_rojo: 'rojo',
  fuerzas_armadas: 'confederacion',
};

export const TAMANOS_DE_ESCUADRA = [7, 11, 16] as const;

export function filtroDePuesto(escuadra: Pick<Escuadra, 'ejercito' | 'restricciones'>, puesto: Pick<PuestoDeEscuadra, 'rango' | 'especialidad' | 'restricciones'>): Filtro {
  const propio: Filtro = { faccion: FACCION_DE_EJERCITO[escuadra.ejercito] };
  if (puesto.rango) propio.rango = puesto.rango;
  if (puesto.especialidad) propio.tags = [puesto.especialidad];
  return combinar(escuadra.restricciones, propio, puesto.restricciones);
}

export function motivoParaPuesto(escuadra: Escuadra, puesto: PuestoDeEscuadra, personaje: Personaje): string | null {
  const deEscuadra = motivoDeRechazo(personaje, escuadra.restricciones ?? {});
  if (deEscuadra) return `no cumple las restricciones de la escuadra: ${deEscuadra}`;
  const delPuesto = motivoDeRechazo(personaje, filtroDePuesto({ ejercito: escuadra.ejercito, restricciones: {} }, puesto));
  return delPuesto ? `no cumple las restricciones del puesto ${puesto.orden}: ${delPuesto}` : null;
}

export function ocupados(escuadra: Escuadra): number {
  return escuadra.puestos.filter((p) => p.personaje).length;
}

export function canonizada(escuadra: Escuadra): boolean {
  return Boolean(escuadra.metadatos?.canonizado_en);
}

export function puestosDeTipo(tipo: EscuadraTipo | undefined, cantidad: number): Omit<PuestoDeEscuadra, 'personaje'>[] {
  const expandidos = (tipo?.puestos ?? []).flatMap((p) =>
    Array.from({ length: p.cantidad ?? 1 }, () => ({ nombre: p.nombre, rango: p.rango, especialidad: p.especialidad ?? null })),
  );
  return Array.from({ length: cantidad }, (_, i) => ({
    orden: i + 1,
    nombre: expandidos[i]?.nombre ?? 'Soldado',
    rango: expandidos[i]?.rango ?? null,
    especialidad: expandidos[i]?.especialidad ?? null,
    restricciones: {},
  }));
}

export function borradorDe(escuadra: Escuadra): BorradorDeEscuadra {
  return { nombre: escuadra.nombre, ejercito: escuadra.ejercito, restricciones: escuadra.restricciones ?? {}, puestos: escuadra.puestos };
}

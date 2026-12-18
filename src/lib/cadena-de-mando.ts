export interface Ejercito {
  faccion: string;
  nombre: string;
  lema: string;
  tono: 'confederacion' | 'rojo';
  enPlantel: string;
  desde: number;
}

export const EJERCITOS: Ejercito[] = [
  {
    faccion: 'fuerzas_armadas',
    nombre: 'Confederación',
    lema: 'Fuerzas Armadas de la Confederación Argentina',
    tono: 'confederacion',
    enPlantel: 'Confederación',
    desde: 17,
  },
  {
    faccion: 'ejercito_rojo',
    nombre: 'Ejército Rojo',
    lema: 'Columna revolucionaria',
    tono: 'rojo',
    enPlantel: 'Rojo',
    desde: 1,
  },
];

export const PUESTOS_POR_ESCUADRA = 16;

export function ejercitoDe(faccion: string): Ejercito | undefined {
  return EJERCITOS.find((ejercito) => ejercito.faccion === faccion);
}

export function esDeCadenaDeMando(faccion: string): boolean {
  return EJERCITOS.some((ejercito) => ejercito.faccion === faccion);
}

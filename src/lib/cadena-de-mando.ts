export interface Ejercito {
  faccion: string;
  nombre: string;
  lema: string;
  tono: 'confederacion' | 'rojo';
}

export const EJERCITOS: Ejercito[] = [
  {
    faccion: 'fuerzas_armadas',
    nombre: 'Confederación',
    lema: 'Fuerzas Armadas de la Confederación Argentina',
    tono: 'confederacion',
  },
  {
    faccion: 'ejercito_rojo',
    nombre: 'Ejército Rojo',
    lema: 'Columna revolucionaria',
    tono: 'rojo',
  },
];

export const PUESTOS_POR_ESCUADRA = 16;

export function ejercitoDe(faccion: string): Ejercito | undefined {
  return EJERCITOS.find((ejercito) => ejercito.faccion === faccion);
}

export function esDeCadenaDeMando(faccion: string): boolean {
  return EJERCITOS.some((ejercito) => ejercito.faccion === faccion);
}

export type TonoDeBando = 'confederacion' | 'rojo';

export interface Ejercito {
  faccion: string;
  slug: string;
  tono: TonoDeBando;
  nombre: string;
  desde: number;
}

export const FACCIONES_DE_JUEGO: { faccion: string; slug: string; tono: TonoDeBando }[] = [
  { faccion: 'fuerzas_armadas', slug: 'confederacion', tono: 'confederacion' },
  { faccion: 'ejercito_rojo', slug: 'rojo', tono: 'rojo' },
];

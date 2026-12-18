export type VarianteBoton = 'primary' | 'secondary' | 'ghost' | 'danger';
export type TamanoBoton = 'sm' | 'md' | 'lg';

const activo = 'not-disabled:not-aria-disabled:';

const variantes: Record<VarianteBoton, string> = {
  primary: `border-accent bg-accent text-accent-ink ${activo}hover:border-accent-hover ${activo}hover:bg-accent-hover ${activo}active:border-accent-press ${activo}active:bg-accent-press`,
  secondary: `border-line text-accent-soft ${activo}hover:border-accent ${activo}hover:text-ink`,
  ghost: `border-transparent text-muted ${activo}hover:text-accent-soft`,
  danger: `border-danger/60 text-danger ${activo}hover:border-danger ${activo}hover:bg-danger/10`,
};

const tamanos: Record<TamanoBoton, string> = {
  sm: 'h-8 px-3 text-sm',
  md: 'h-10 px-4 text-[0.9375rem]',
  lg: 'h-12 px-5 text-base',
};

export function clasesDeBoton(variante: VarianteBoton = 'primary', tamano: TamanoBoton = 'md'): string {
  return [
    'inline-flex cursor-pointer items-center justify-center gap-2 rounded-sm border font-extrabold lowercase tracking-[-0.01em] whitespace-nowrap',
    'transition-[color,background-color,border-color,translate,opacity] duration-150 ease-settle',
    `${activo}active:translate-y-px disabled:cursor-not-allowed disabled:opacity-40 aria-disabled:cursor-not-allowed aria-disabled:opacity-40`,
    tamanos[tamano],
    variantes[variante],
  ].join(' ');
}

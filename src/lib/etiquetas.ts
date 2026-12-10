export function categoriaDe(tag: string): string {
  return tag.split('/')[0];
}

const ACENTOS: Record<string, string> = {
  caucasica: 'caucásica',
  triguena: 'trigueña',
  castano: 'castaño',
  castano_claro: 'castaño claro',
  ejercito_regular: 'ejército regular',
};

export function etiquetaDe(tag: string): string {
  const hoja = tag.split('/').at(-1) ?? tag;
  const texto = ACENTOS[hoja] ?? hoja.replaceAll('_', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

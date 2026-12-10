export function categoriaDe(tag: string): string {
  return tag.split('/')[0];
}

export function etiquetaDe(tag: string): string {
  const hoja = tag.split('/').at(-1) ?? tag;
  const texto = hoja.replaceAll('_', ' ');
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

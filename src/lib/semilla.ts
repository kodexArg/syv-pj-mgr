export function nuevaSemilla(): string {
  return crypto.randomUUID().replaceAll('-', '').slice(0, 10);
}

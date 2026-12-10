export async function enTandas<T>(tareas: (() => Promise<T>)[], simultaneas = 4): Promise<PromiseSettledResult<T>[]> {
  const resultados: PromiseSettledResult<T>[] = new Array(tareas.length);
  let siguiente = 0;
  async function trabajador() {
    while (siguiente < tareas.length) {
      const indice = siguiente++;
      try {
        resultados[indice] = { status: 'fulfilled', value: await tareas[indice]() };
      } catch (razon) {
        resultados[indice] = { status: 'rejected', reason: razon };
      }
    }
  }
  await Promise.all(Array.from({ length: Math.min(simultaneas, tareas.length) }, trabajador));
  return resultados;
}

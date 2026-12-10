import type { Plantel } from './escuadra';

const CLAVE = 'syv-pj-mgr:cadena-de-mando:plantel:v1';

export function leerPlantel(): Plantel {
  try {
    const crudo = localStorage.getItem(CLAVE);
    return crudo ? (JSON.parse(crudo) as Plantel) : {};
  } catch {
    return {};
  }
}

export function guardarPlantel(plantel: Plantel): void {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(plantel));
  } catch {
    return;
  }
}

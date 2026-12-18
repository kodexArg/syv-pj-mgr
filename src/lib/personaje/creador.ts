import { api, type Personaje } from '../api';
import { categoriaDe } from '../etiquetas';
import { nuevaSemilla } from '../semilla';
import { crearAspectos } from './aspectos';
import { tagsDeRol, type Rol } from './rol';

function sinEspecialidad(personaje: Personaje): Personaje {
  return {
    ...personaje,
    tags: personaje.tags.filter((tag) => categoriaDe(tag) !== 'especialidad'),
    identidad: { ...personaje.identidad, especialidad: null },
  };
}

export async function generarPersonaje(
  rol: Rol,
  actual?: Personaje,
  bloqueados: ReadonlySet<string> = new Set(),
): Promise<Personaje> {
  const conservados = actual ? crearAspectos().filter((aspecto) => bloqueados.has(aspecto.clave)) : [];
  const exigidos = new Set([...tagsDeRol(rol), ...conservados.flatMap((aspecto) => aspecto.exigir(actual!))]);
  const generado = await api.generar({
    faccion: rol.faccion,
    rango: rol.rango,
    semilla: nuevaSemilla(),
    tags: [...exigidos],
  });
  const conservado = conservados.reduce((personaje, aspecto) => aspecto.conservar(personaje, actual!), generado);
  const compuesto = { ...conservado, identidad: { ...conservado.identidad, slug: null }, es_canon: false };
  return rol.especialidad === null ? sinEspecialidad(compuesto) : compuesto;
}

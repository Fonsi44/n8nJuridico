// NUEVO-PORQUE: enlaza la liquidación y la validación de una sola llamada sin alterar el contrato del modelo.
import { AsyncLocalStorage } from 'node:async_hooks';

function paradaValida(valor: unknown) {
  return valor === null || valor === 'end_turn' || valor === 'max_tokens' || valor === 'stop_sequence'
    || valor === 'tool_use' || valor === 'pause_turn' || valor === 'model_context_window_exceeded';
}

function validar(stop_reason: unknown, output_tokens: unknown) {
  if (paradaValida(stop_reason) && typeof output_tokens === 'number' && Number.isSafeInteger(output_tokens) && output_tokens >= 0) {
    return { stop_reason, output_tokens };
  }
}

interface Celda {
  peticion?: object;
  datos?: ReturnType<typeof validar>;
}

const actual = new AsyncLocalStorage<Celda>();

export function abrirObservacion(peticion: object) {
  // Al borrar la identidad o los datos no debe reaparecer ningún valor heredado.
  const celda = Object.create(null) as Celda;
  celda.peticion = peticion;
  return {
    ejecutar<T>(llamar: () => T) { return actual.run(celda, llamar); },
    cerrar() {
      const datos = celda.datos;
      delete celda.peticion;
      delete celda.datos;
      return datos;
    },
  };
}

export function depositarObservacion(peticion: object, parada: unknown, tokens: unknown) {
  const celda = actual.getStore();
  if (!celda) return;
  // La primera entrega consume la identidad aun si sus datos no son válidos.
  // Cualquier otra entrega invalida el resultado, incluso si es idéntica.
  celda.datos = celda.peticion === peticion ? validar(parada, tokens) : undefined;
  delete celda.peticion;
}

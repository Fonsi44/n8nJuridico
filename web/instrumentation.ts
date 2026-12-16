import type { Instrumentation } from "next";
import { registrarErrorNext } from "./lib/registro-servidor";

export const onRequestError: Instrumentation.onRequestError = (_error, _peticion, contexto) => {
  registrarErrorNext(contexto.routeType);
};

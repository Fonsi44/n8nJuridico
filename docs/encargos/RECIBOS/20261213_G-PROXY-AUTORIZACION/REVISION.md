# G-PROXY-AUTORIZACION · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-proxy-autorizacion`; `consumir` y `vigentePorId` leídos en el código)

## Comprobaciones del coordinador

- Diff: `src/salida/autorizaciones.ts` (nuevo) y `src/salida/puerta.ts`, con sus pruebas.
- `consumir` (`autorizaciones.ts:35-`) retira el id de pendientes antes de consultar la vigencia. Así una autorización
  denegada no se reactiva ni admite reentrada. Si `vigentePorId(id) !== true`, devuelve null sin marcarla consumida, y
  el historial la conserva para la conciliación.
- `vigentePorId` (`puerta.ts:19-22`) solo es true dentro del contexto de esa petición, con el mismo id, el contenido
  emitido y `vigenteContenido()`, que cierra sobre el mismo `vigente` de la entrada: hay un único camino de vigencia.
- Esquema propio y estricto de la marca en `autorizaciones.ts`; el de conciliación sigue siendo privado.
- Mutación del RESULTADO: 100 % en `autorizaciones.ts` (21 eliminados) y en `puerta.ts` (44).
- `pnpm verificar --sin-mutantes` falló dentro del sandbox de Codex solo por las dos pruebas reales de Darwin
  (G-PROXY-TRABAJADORB); `integrar` verifica fuera del sandbox.

## Hallazgos

- P3: el registro y el proxy comparten proceso; no hay independencia hasta el despliegue (escrito en el encargo y en
  RESULTADO).

Aprendido: nada nuevo

## Commit

feat(salida): G-PROXY-AUTORIZACION, autorizaciones de un solo uso ligadas a la petición de la puerta

Por qué: spec §13 (línea 298); cada envío debe llevar una autorización de la puerta con la huella exacta de sus bytes.
Qué: registro de autorizaciones en memoria con consumo atómico, historial para la conciliación y esquema estricto;
contexto de petición en la puerta (AsyncLocalStorage) con vigentePorId como único camino de vigencia y
crearEnvioPorProxy.
Prueba: mutación 100 % en autorizaciones.ts y puerta.ts.

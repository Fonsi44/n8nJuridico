# H13-STRYKER-WEB-PUERTA · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-stryker-web-puerta` sobre `main` en `27a2211`)

## Pruebas repetidas por el coordinador

- Prueba real de la puerta: `node herramientas/codex.mjs puntuar-web web/lib/redaccion/escrito.ts` en el worktree →
  «HEAD web/lib/redaccion/escrito.ts: 69.57 %» y «por debajo del 85 %», en 65 s (rechazado, como debe).
- Del RESULTADO: lotes web y mixto con una ruta web al 0 % pasan de 0 a 1 y conservan `main`; decide el informe, no el
  código de salida; caché por huella de la web; regla de mutación de la web en el modo web de `lanzar`.

## Hallazgos

Ninguno. Con esta puerta, ningún archivo de la web se integra por debajo del 85 % (propietario, 13/12/2026).

Aprendido: [[encargos-codex]]

## Commit

H13-STRYKER-WEB-PUERTA: integrar exige el 85 % de mutación a cada archivo de la web tocado

Por qué: decisión del propietario: «nada puede aprobarte por debajo de 85%»; abre los carriles C, D y E.
Qué: rutas puntuables de la web según web/stryker.config.json (compartido), Stryker focal por la cola sobre la punta del
lote, decisión por el informe, ruta ausente como fallo, caché por huella de la web, puntuar-web para probarla sola y la
regla de mutación en el modo web de lanzar.
Prueba: puntuar-web rechaza web/lib/redaccion/escrito.ts (69,57 %); suites de herramientas.

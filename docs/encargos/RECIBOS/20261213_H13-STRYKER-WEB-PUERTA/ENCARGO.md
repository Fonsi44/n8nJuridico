# H13-STRYKER-WEB-PUERTA · `integrar` exige el 85 % de mutación a cada archivo de la web tocado

Complejidad: alta (puerta de integración para toda la web; reutiliza la del núcleo)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Decisión del propietario (13/12/2026): «nada puede aprobarte por debajo de 85%». La web lleva Stryker al 85 % por
  archivo, sin excepción para el código anterior: el carril que toca un archivo por debajo lo sube en el mismo encargo.
- H05 (`63749b0`) dejó `web/stryker.config.json` (vitest-runner con `related`, checker TypeScript, umbrales 95/85/85,
  `cleanTempDir: "always"`, `mutate` sobre `lib/**/*.ts`, `app/**/*.ts` y `componentes/**/*.{ts,tsx}` sin pruebas ni
  tipos) y el script `pnpm -C web mutar`. Medido: 131 mutantes de `lib/redaccion/escrito.ts` en 152 s (1,16 s por mutante);
  ese archivo da 69,57 %.
- Puerta del núcleo, a reutilizar: `herramientas/codex.mjs:423-530` (`verificarPunta`, `rutasPuntuables` con los patrones
  `mutate` de `stryker.config.json`, `extraerPuntuaciones`, `comprobarPuntuaciones` con el corte del 85 % y la caché de
  puntuaciones por huella en `directorioVerificados()`). Hoy un lote solo de la web sale por `soloWeb` (línea 456) sin
  ningún informe de mutación.
- La verificación de la web usa un `web/.env.local` mínimo desde `N8N_WEB_ENV` (`herramientas/lib/verificar.mjs`, H02);
  las pruebas de la web crean un esquema aleatorio por archivo en la base `web`.

## Lo que hay que hacer

1. En `integrar`, para cada lote que toque archivos de la web: las rutas puntuables de la web son las del lote que casan
   con los `mutate` de `web/stryker.config.json` en la punta (misma regla que `rutasPuntuables`, con rutas relativas a
   `web/`).
2. Para esas rutas, una pasada focal de Stryker en la web sobre la punta del lote, por la cola pesada
   (`herramientas/pesado.mjs`), con el mismo `.env.local` mínimo que la verificación de la web; decide el informe
   `web/reports/mutation/mutation.json`, **no** el código de salida (Stryker sale con 1 por debajo del corte): con
   `extraerPuntuaciones` y `comprobarPuntuaciones`, el 85 % a **cada** archivo, sin excepción, y una ruta puntuable que
   no aparece en el informe es un fallo. Si alguno queda por debajo, `integrar` falla con la lista y no avanza `main`.
3. Caché: la puntuación se guarda por la huella de toda la web (como `huellaWeb` de `herramientas/lib/verificar.mjs`) y
   de `web/stryker.config.json`; con la misma huella no se vuelve a mutar. Borrar o cambiar una prueba cambia la huella.
4. La puerta se puede invocar sola sobre una lista de rutas (`node herramientas/codex.mjs puntuar-web <ruta>…`), para
   probarla sin integrar.
5. En el modo web de `lanzar`, una regla nueva en las instrucciones fijas (`herramientas/lib/codex.mjs`): mutar los
   archivos de la web del encargo con `pnpm -C web mutar --mutate <rutas>` y umbral ≥ 85 %.
6. Lotes mixtos (núcleo y web): las dos puertas.
7. `stryker.config.json` y `web/stryker.config.json` son compartidos (el coordinador): un lote no puede sacarse un archivo
   del cálculo.
8. Actualiza `docs/conocimiento/paginas/encargos-codex.md` (máximo 60 líneas; compacta si hace falta).

## Comprobación previa

- Rojo actual: un lote solo de la web que toca `web/lib/redaccion/escrito.ts` (69,57 %) se integra sin informe de
  mutación (`herramientas/codex.mjs:456`).

## Archivos que puedes tocar

`herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`,
`herramientas/lib/mutacion-web.mjs`, `herramientas/lib/mutacion-web.test.mjs`,
`docs/conocimiento/paginas/encargos-codex.md`, `tmp_codex/RESULTADO.md`.

## Tests

- `mutacion-web.test.mjs` (lógica pura, con un informe JSON de prueba y dobles de proceso; sin ejecutar Stryker): rutas
  puntuables de la web según `mutate` y sus exclusiones; un archivo al 84,9 % hace fallar el lote; al 85 %, pasa; sin
  mutantes puntuables, pasa; caché por huella (misma huella no vuelve a mutar; huella distinta sí); lote mixto ejecuta
  las dos puertas; lote sin web no ejecuta la de la web.
- Órdenes, a 0 y pegadas: `node --test herramientas/lib/*.test.mjs`, `GIT_DIR=/nonexistent node --test
  herramientas/lib/*.test.mjs`, `node herramientas/saber.mjs lint` y `pnpm verificar --sin-mutantes`. La prueba real de
  la puerta la hace el coordinador con `puntuar-web web/lib/redaccion/escrito.ts`: debe rechazarlo (69,57 %).

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- El corte del 85 % no se rebaja ni admite excepciones. Solo cambian los archivos permitidos. Ninguna llamada a APIs.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

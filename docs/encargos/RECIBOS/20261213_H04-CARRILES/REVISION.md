# Revisión de H04-CARRILES

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-carriles`)

Auditado por Claude el 2026-12-13.

- Solo cambian los archivos permitidos. `herramientas/carriles.json` con los seis carriles, cuatro directorios planos y
  los archivos compartidos; `comprobar` exige `Carril:` y rechaza archivos fuera del carril, compartidos o planos ya
  listados por otro encargo vivo (auditorías exentas); modo web con las reglas literales del encargo y el
  `web/.env.local` mínimo de H02 movido a `herramientas/lib/verificar.mjs`; `integrar` admite lotes solo de la web sin
  `mutation.json`; subcomando `carriles`.
- Repetido por el coordinador en el worktree: `node --test herramientas/lib/*.test.mjs` 237/237;
  `node herramientas/codex.mjs carriles` sobre el repositorio real: «1497 rutas, 0 sin asignación única».
- El propio H04 ya no pasaría `comprobar`, porque crea `herramientas/carriles.json`, que es compartido: es la tarjeta que
  fija la regla; desde ahora ese archivo solo lo toca el coordinador.
- La prueba real con una tarjeta solo de la web por `comprobar`, `lanzar` e `integrar` se hace justo después de integrar
  H04 (necesita su `codex.mjs` en `main`) y queda anotada en su propio recibo.

Aprendido: [[encargos-codex]]

## Commit

H04-CARRILES: codex.mjs trabaja por carriles, con modo web e integración solo de la web

Por qué: plan de ejecución en paralelo, tanda 0; sin carril declarado dos sesiones podían pisarse y los encargos de la
web no podían pasar sus tests.
Qué: mapa de carriles con compartidos y directorios planos; comprobar que rechaza encargos fuera de su carril; reglas
y .env.local mínimo para la web; integrar sin informe del núcleo en lotes solo de la web; subcomando carriles.
Prueba: node --test herramientas/lib/*.test.mjs 237/237; carriles sobre el repositorio real: 1497 rutas, 0 sin dueño.

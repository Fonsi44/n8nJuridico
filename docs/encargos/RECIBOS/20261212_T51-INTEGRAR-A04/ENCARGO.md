# T51-INTEGRAR-A04 · `integrar` admite un lote ya verificado y el corte alcanza a los nietos de subdirectorios

Complejidad: baja (dos casos que faltan en T49)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Auditoría A04 (`docs/encargos/RECIBOS/20261212_A04-AUDITORIA/RESULTADO.md`, hallazgos 5 y 6):

- **P2**: cuando la verificación en modo push dice «producto ya verificado» (T47: la huella del producto no cambió y no
  se ejecuta Stryker), `integrar` (T49) exige igualmente un informe JSON de Stryker recién producido y falla con
  «verificar push no produjo el informe JSON de Stryker», aunque el lote no tenga archivos puntuables. Los commits
  documentales reales `68f35ea` y `cc27cdd` comparten huella.
- **P3**: sin PID del bróker, la búsqueda de procesos por directorio exacto del worktree deja fuera a un nieto huérfano
  cuyo directorio es un **subdirectorio** del worktree (`herramientas/lib/codex.mjs:156-170`; reproducción de A04 con un
  doble de `lsof`: devuelve `[900001]` y deja fuera `900002`).

## Lo que hay que hacer

1. Si la verificación dice «producto ya verificado en <oid>», `integrar` no exige informe de Stryker: comprueba que
   ninguna tarjeta del lote toca archivos puntuables (los que mutaría Stryker) y, si es así, integra; si alguna los
   toca, falla con un mensaje claro (no debería ocurrir: la huella habría cambiado).
2. La búsqueda por directorio incluye los procesos cuyo directorio está **dentro** del worktree (prefijo de ruta con
   separador, sin confundir `…-wt-a` con `…-wt-ab`).

## Comprobación previa

El coordinador leyó los dos hallazgos completos en el recibo de A04 y comprobó que `68f35ea` y `cc27cdd` comparten
huella con `huellaProducto` (también `055053c` y `6df996b`).

## Archivos que puedes tocar

`herramientas/codex.mjs`, `herramientas/lib/codex.mjs`, `herramientas/lib/codex.test.mjs`, `tmp_codex/RESULTADO.md` y
`tmp_codex/salidas/*`.

## Tests

- Primero en rojo: un lote documental con «producto ya verificado» se integra sin informe de Stryker; un nieto con
  directorio en un subdirectorio del worktree entra en la lista; `…-wt-ab` no cuenta como dentro de `…-wt-a`.
- Repositorios git temporales para `integrar`. Órdenes (todas a 0), con la salida pegada:
  `node --test herramientas/lib/*.test.mjs` (también con `GIT_DIR=/nonexistent`) y `node herramientas/saber.mjs lint`.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

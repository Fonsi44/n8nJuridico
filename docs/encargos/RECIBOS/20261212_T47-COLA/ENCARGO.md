# T47-COLA · La cola de trabajos pesados no satura el Mac

Complejidad: media (todas las verificaciones pasan por la cola)
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Esta noche la carga media llegó a 16 sobre 18 núcleos durante horas (propietario: «tal vez espaciarlos más»). Causas
en `herramientas/lib/pesado.mjs` y `herramientas/pesado.mjs`:

- `hayMargen` admite un trabajo con un 15 % de CPU libre;
- `procesosOptimos` dimensiona sobre los núcleos **totales** (`floor(nucleos * 0.85)`), así que dos Stryker a la vez
  piden 15 procesos cada uno;
- los trabajos «compartidos» se solapan sin límite.

Decisión del propietario: «si tu crees que asi optimizamos mejor los recursos, sin perder calidad, y nos permite
avanzar mas rapidos mejor».

## Lo que hay que hacer

1. **Stryker y la suite completa son exclusivos** siempre (también si llegan sin `--exclusivo`): reconoce `stryker`,
   `pnpm mutar`, `pnpm test` y `pnpm verificar` en la orden. Dos exclusivos nunca corren a la vez.
2. **Procesos sobre los núcleos libres**: `procesosOptimos` usa `floor(nucleos * cpuLibre/100 * 0.85)` (mínimo 1),
   además del límite por memoria.
3. **Admisión**: un trabajo compartido necesita al menos un 30 % de CPU libre (antes 15 %).
4. `pnpm verificar` admite una opción para omitir el Stryker global (p. ej. `--sin-mutantes`), que usan los encargos;
   el pre-push y la CI semanal siguen con el global. Documenta en `docs/conocimiento/paginas/encargos-codex.md` que
   Codex muta solo sus archivos y verifica con esa opción, y que el Postgres es solo el del proyecto (docker,
   `127.0.0.1:5433`).

## Archivos que puedes tocar

`herramientas/lib/pesado.mjs`, `herramientas/pesado.mjs`, `herramientas/lib/pesado.test.mjs`, `herramientas/verificar.mjs`,
`herramientas/lib/verificar*.test.mjs`, `package.json` (solo scripts), `docs/conocimiento/paginas/encargos-codex.md`,
`tmp_codex/RESULTADO.md` y `tmp_codex/salidas/*`.

## Tests

- Primero en rojo: un Stryker sin `--exclusivo` espera a otro exclusivo; con un 40 % de CPU libre y 18 núcleos salen 6
  procesos; con un 20 % libre un trabajo compartido no arranca.
- Los tests no dependen del `.git`. Órdenes (todas a 0), con la salida pegada: `node --test herramientas/lib/*.test.mjs`
  y `node herramientas/saber.mjs lint`. **No** ejecutes Stryker ni `pnpm verificar` completo.

## Aceptación

- RESULTADO.md, con «## Skills usadas». Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

## Reapertura (propuesta 1 de la auditoría del procedimiento, aprobada por el propietario)

Lo entregado está bien (exclusivos, cupo sobre núcleos libres, 30 % para compartidos, `--sin-mutantes`, turno anidado).
Añade, en los mismos archivos:

**Verificar una vez por árbol** (`docs/evidencia/2026-12-12-auditoria-procedimiento.md`, propuesta 1). Hoy cada
integración verifica la punta (865 s, 14 min de Stryker global) y el pre-push vuelve a verificar otra punta que solo
difiere en `docs/`. En `herramientas/verificar.mjs`:
1. Huella del producto de un OID: sha256 de `git ls-tree -r <oid>` **sin** las entradas bajo `docs/`.
2. **Solo en modo `push`** y solo si la verificación **completa** (con Stryker global; nunca con `--sin-mutantes`)
   de la copia del OID termina bien, guarda la huella en `~/.local/state/n8njuridico/verificados/` (fuera de las rutas
   que Codex puede escribir, que son `~/.cache/n8njuridico`): solo éxitos, un archivo por huella, con el OID y la fecha.
3. En `push`, si la huella del OID ya está verificada, **no** ejecuta `pnpm verificar` (ni Stryker): sí
   ejecuta las comprobaciones baratas del repositorio (documentación, gitleaks, actionlint, etc.). La salida dice
   «producto ya verificado en <oid>».
4. Nunca se reutiliza si cambió algo fuera de `docs/` (incluidos `package.json`, el lockfile o `herramientas/`).

Archivos adicionales permitidos: `herramientas/verificar.mjs`, `herramientas/lib/verificar*.mjs`. Tests en rojo primero:
dos OID que solo difieren en `docs/` comparten huella; uno que cambia `package.json` no; un fallo no se guarda; un
éxito con `--sin-mutantes` no deja marca. Comprobado por el coordinador: `pnpm verificar` no lee `docs/` (las
comprobaciones de documentación son del repositorio y se siguen ejecutando).
**Postgres: solo el del proyecto** (docker, `127.0.0.1:5433`). Órdenes: `node --test herramientas/lib/*.test.mjs`
(también con `GIT_DIR=/nonexistent`) y `node herramientas/saber.mjs lint`. No ejecutes Stryker ni `pnpm verificar`.

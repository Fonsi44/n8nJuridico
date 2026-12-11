---
titulo: Trampas comprobadas al integrar encargos de Codex
fuentes: [herramientas/verificar.mjs, docs/encargos/RECIBOS/20261211_T29-REVISION/ENCARGO.md, docs/encargos/RECIBOS/20261211_T27-ADVISOR/ENCARGO.md]
actualizado: 2026-12-11
---

## Los tests no dependen del `.git` del repositorio

El pre-commit y el pre-push verifican una **copia del commit sin `.git`**. Un test que llama a git en el directorio del
repo pasa en el worktree y falla al comitear o subir (T29, T27). Si un test necesita git, crea su propio repositorio
temporal o recibe la salida inyectada. Comprobación rápida: `GIT_DIR=/nonexistent` delante de los tests. Todo encargo
que toque tests lo exige, y el coordinador integra verificando con `verificar.mjs push`.

## La lista de archivos incluye los tests que el cambio rompe

Si un cambio obliga a actualizar un test existente, ese test va en la lista de archivos permitidos (T20 añadió una
migración y no podía tocar `tests/cache/migrate.test.ts`).

## El código de base de datos se prueba contra Postgres real

Sin `DATABASE_URL`, los tests de base de datos se saltan y su código queda sin cobertura. `pnpm verificar` levanta el
contenedor `db` (D27); sin dobles.

Ver [[encargos-codex]].

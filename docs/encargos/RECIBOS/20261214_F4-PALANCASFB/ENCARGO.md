# F4-PALANCASFB · Completar la comprobación de la referencia independiente por artículo
Complejidad: alta (cotejo de vigencia y procedencia, con mutación completa de dos fuentes)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Continúa F4-PALANCASF en `docs/superpowers/plans/2026-12-13-fuentes-y-comprobador.md`. El contrato de F está en `docs/encargos/RECIBOS/20261214_F4-PALANCASF/ENCARGO.md` del principal, encargo sellado en `acd6a99`. Lee también RESULTADO y REVISION del mismo recibo. La parada externa de las 16:34 dejó rc 143 y comprobación incompleta. Coordinación ya trasladó a oro-articulo-fb sobre 11ada24 el acumulado de `codex/oro-articulo` sobre `6b3d905`, con las cuatro rutas que figuran abajo.

## Lo que hay que hacer

1. Coteja el acumulado con el recibo antes de editar. Conserva el contrato de identidad, vigencia, procedencia, denominadores y cotejo de F. Completa la verificación con las pruebas finales del acumulado. Si la comprobación reproduce una regresión, documenta el rojo y corrige solo dentro de las cuatro rutas y del contrato de F.
2. Repite focal y general. Repite la mutación de ambas fuentes con las pruebas finales, junto con los controles sintéticos de F. Para `eval/oro-articulo.ts` revisa los dos agotados de la línea 23 del parcial y determina qué ocurre con las mismas claves. Para `eval/copia-oro.ts` conserva la cobertura de sello y procedencia y del instante del checkpoint a precisión de microsegundo en el fixture SQL.
3. No generes oro real, no midas ni abras baterías. Conserva los fixtures sintéticos de F, incluidos los que simulan bytes y secciones en memoria. Las regresiones automáticas preexistentes mantienen sus lecturas internas normales de fixtures. Usa sus códigos y agregados, sin inspeccionar casos ni acceder a sus datos desde módulos, auxiliares o pruebas nuevas. Sin red, APIs, gasto, cambios de juez, datos o prerregistro.

## Comprobación previa

Ejecuta solo en el nuevo árbol. Context-mode obligatorio para salidas de más de 20 líneas. Los JSON antiguos se conservan en el árbol original, solo como referencia de claves.

Se verificó HEAD `6b3d905`, cuatro rutas en el índice, ninguna diferencia sin indexar en esas rutas y SHA-256 `4127721607165c5295a3a2a13d5a9001fd479f514b1319e4463e6f830e0ef227` de `git diff --cached --binary`, igual al del dictamen. No hay un rojo funcional nuevo acreditado. El motivo de la devolución es la interrupción. REVISION documenta `mutO1` con 380 muertos, 56 supervivientes, uno sin cobertura y dos agotados, y `mutC2` con 88 muertos, tres supervivientes y uno sin cobertura. `mutC2` sustituye a `mutC1`. Esos recuentos corresponden al parcial y no acreditan el árbol final.

```sh
git rev-parse --short HEAD
git diff --cached --name-only
git diff --cached --binary | shasum -a 256
git diff --name-only
git diff --cached --check
```

## Archivos que puedes tocar

- `eval/oro-articulo.ts`
- `eval/copia-oro.ts`
- `tests/eval/oro-articulo.test.ts`
- `tests/eval/copia-oro.db.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

Solo el Postgres Docker local desechable del envoltorio y su esquema o BD temporal, con su guarda y limpieza habituales. Acota cada orden completa, incluida la cola, a cinco minutos. Para una mutación que no quepa, usa los tramos contiguos por funciones de F y coteja la unión de claves con toda la fuente, incluidos los mutantes multilínea.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm test tests/eval/oro-articulo.test.ts tests/eval/copia-oro.db.test.ts tests/core/vigencia.test.ts tests/sources/local.db.test.ts tests/indice/proveedor.db.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm mutar --mutate eval/oro-articulo.ts
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent N8N_LIVE=0 pnpm mutar --mutate eval/copia-oro.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Contrato de F íntegro. Focal y general completadas con sus recuentos y omisiones. Mutación nueva e íntegra de ambas fuentes con ≥ 85 % por fuente. Conserva cada JSON separado y coteja sus bytes con las fuentes finales. Informa los siete estados y las dos tasas de F, identifica agotados y justifica supervivientes. No sumes ni reutilices los parciales para cerrar la puerta.
- Actualiza `tmp_codex/RESULTADO.md` desde el principio. En Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas registra huellas, ruta de cada informe, rc, duración, recuentos y puertas pendientes. Registra la diferencia entre cola, ejecución y limpieza cuando una orden caduque.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo con su orden y salida y continúa con las comprobaciones independientes.

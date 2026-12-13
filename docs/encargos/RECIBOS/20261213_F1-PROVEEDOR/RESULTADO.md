# F1-PROVEEDOR

## Skills usadas

- superpowers:test-driven-development para los dos ciclos rojo y verde.
- superpowers:verification-before-completion para repetir las puertas con el cambio final.
- Consulté la cabecera de encargo-codex. La propia skill reserva el lanzamiento al coordinador. No corresponde integrar ni cerrar sesión en este encargo.

## Bloqueado

Sin bloqueos de implementación. La comprobación se limita a datos sintéticos en bases temporales del Docker de 127.0.0.1:5433. No se midió el rendimiento sobre la carga real.

## Cambiado

- src/indice/contrato.ts — consulta y respuesta estrictas, tipos inferidos y semántica de la copia.
- src/indice/proveedor.ts — búsqueda léxica, intervalo semiabierto, frescura, mejor parte por artículo y validación de salida.
- tests/indice/contrato.test.ts — límites, fechas, versión y rechazo de campos adicionales.
- tests/indice/proveedor.db.test.ts — esquemas aleatorios con la fixture copia, fechas, empates, ranking, frescura, 503 y salida inválida. Elimina boe_trozos solo en el esquema efímero para detectar cualquier dependencia.

## Encontrado

- Elegí `{ version: 1, resultados: [...] }`. Cada artículo conserva su versión textual y parte desde 1 según trozos.ts. El campo público es copiaDerogada, que refleja derogada en la copia. La cita requiere volver a la copia a fecha jurídica.
- plainto_tsquery con es_unaccent exige los términos significativos sin interpretar operadores. DISTINCT ON elige por ts_rank_cd descendente, parte e id. El límite se aplica después, con norma y bloque como desempate. Las fechas viajan en JSON desde PostgreSQL para conservar el día civil.
- Una sola sentencia distingue tabla vacía (SourceUnavailableError de BOE, 503) de ausencia de coincidencias. En empate de inicio el cargador deja vacío el intervalo de la redacción desplazada.
- La comparación de marcas entre índice y copia por sí sola devolvía A con m1 cuando la fuente ya indicaba m2. Se exige también que la copia esté al día, como en local.ts y cargar-versiones.ts.
- projectmem señala que la recarga diaria sigue pendiente. Queda fuera del proveedor. Sin cambios en la carga, el índice del chat, local.ts ni el chat.

## Órdenes ejecutadas

Salidas en tmp_codex/salidas. TMPDIR en tmp_codex, N8N_LIVE=0 y cola de procesos en tmp_codex/pesado. Tiempo máximo de cada prueba 285 s. Sin APIs de modelos ni de fuentes.

- 0 — git status --short, lectura con cat, head, tail, sed, grep y rg de reglas, skills, documentación, migraciones, herramientas y código. La búsqueda de F1-PROVEEDOR en el registro local no dio coincidencias. La guía de Vitest de Next se consultó en el checkout principal antes de escribir los tests.
- 0 — desde el principal, pjm brief y pjm search "boe_trozos_versiones". 0 — docker ps y comprobación del puerto. 1 — which gtimeout timeout por faltar gtimeout, disponible timeout.
- 1 — pnpm install --offline --frozen-lockfile --ignore-scripts por faltar merge2 en caché. 0 — cmp pnpm-lock.yaml ../n8nJuridico/pnpm-lock.yaml y cp -R ../n8nJuridico/node_modules/. node_modules/. En el primer pnpm test, pnpm resolvió automáticamente dependencias desde el registro npm (rojo.txt). No cambió el lockfile.
- 0 — node con pg conectado a postgres para CREATE DATABASE verif_proveedor_74bdabc18fa9. Para tests y mutaciones se sustituyó el nombre de la base de .env.example antes de conectar. verificar usa su propia base temporal mediante entornoPostgres.
- 1 — pnpm test -- tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts en rojo por Cannot find module para contrato y proveedor. 0 — misma orden tras implementarlos, 1165 pasaron y 1 omitida. 0 — primera ejecución de pnpm verificar --sin-mutantes y de pnpm mutar --mutate src/indice/contrato.ts,src/indice/proveedor.ts.
- 1 y luego 0 — GIT_DIR=/nonexistent pnpm test tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts. Primero falló solo la nueva prueba de frescura (14 pasaron). Tras corregirla pasaron las 15 de ambos archivos. Se quitó el separador para focalizar porque con -- Vitest ejecuta toda la suite en este entorno.

### Repetición final

- 0 — `pnpm test -- tests/indice/contrato.test.ts tests/indice/proveedor.db.test.ts`
- 0 — `pnpm verificar --sin-mutantes` (tsc, eslint, cobertura y duplicados). Un clon previo entre cache/migrate.ts e indice/cargar.ts, 0,08 % de líneas.
- 0 — `pnpm mutar --mutate src/indice/contrato.ts,src/indice/proveedor.ts`. Umbral 85 %. El JSON acredita 6 CompileError excluidos del cálculo y 10 mutantes eliminados.

```text
 Test Files  63 passed (63)
      Tests  1166 passed | 1 skipped (1167)
 Test Files  63 passed (63)
      Tests  1166 passed | 1 skipped (1167)
All files          |   99.68 |    98.18 |    99.6 |   99.96 |                   
 src/indice        |   99.65 |    97.91 |   98.79 |     100 |                   
File          |  total | covered | # killed | # timeout | # survived | # no cov | # errors |
All files     | 100.00 |  100.00 |       10 |         0 |          0 |        0 |        6 |
 contrato.ts  | 100.00 |  100.00 |        7 |         0 |          0 |        0 |        1 |
 proveedor.ts | 100.00 |  100.00 |        3 |         0 |          0 |        0 |        5 |
```

- 0 — node con pg para DROP DATABASE verif_proveedor_74bdabc18fa9, git diff --check y git status --short. Solo aparecen los cuatro archivos nuevos de código y pruebas. Recibo y salidas en tmp_codex, ignorado por Git. Sin commit.

Siguiente paso: auditar e integrar F1-PROVEEDOR para que P1-CONTRATOS reexporte el contrato v1.

# F4-RANGOS · Ley Orgánica y orden de recuperación

## Skills usadas

- `superpowers:test-driven-development`: pruebas con la ficha real, bolsas sintéticas y conector local en rojo antes de editar el mapa. Repetición en verde después de añadir la entrada.
- `superpowers:systematic-debugging`: comprobación de la etiqueta literal emitida por `parseMetadata`, de su posición en el clasificador y del efecto sobre el corte local. Lectura de las tres réplicas históricas para delimitar qué observó el pipeline.
- `superpowers:verification-before-completion`: pruebas focales, verificación general, sonda, mutación focal y comprobación de limpieza en Postgres.

## Bloqueado

- Queda pendiente del coordinador la revisión independiente de la entrega y el contraste de #0016 en la batería ancha. Cualquier decisión legal o autorización de gasto, cuentas y proveedores corresponde al propietario.

## Cambiado

- `src/sources/boe/parse.ts`: añade únicamente la entrada exacta `['Ley Orgánica', 3]`.
- `tests/sources/boe/parse.test.ts`: cubre la ficha del BOE y casos inventados de estabilidad, ámbito, agotamiento, etiquetas exactas e inmutabilidad.
- `tests/sources/local.db.test.ts`: añade un contraste en Postgres con títulos idénticos, inserción inversa, límites 4 y 2 y cero peticiones al espía de fetch.
- `tmp_codex/RESULTADO.md`: deja constancia de las pruebas, las decisiones y el alcance de la evidencia histórica.

## Encontrado

- **Defecto del mapa.** La ficha da `BOE-A-2018-16673`, `Ley Orgánica`, `Estatal` y `vigenciaAgotada: false`. La etiqueta caía en la clase técnica 0. Se asigna a la clase 3 de búsqueda de Ley, Real Decreto Legislativo y Real Decreto-ley. Esa clase ordena candidatas. La jerarquía, la vigencia a fecha y la prevalencia jurídica requieren su propia comprobación. Se mantienen los criterios y desempates de T66 y los contratos de búsqueda local y BOE.
- **Contraste sintético de selección.** Con título, ámbito y agotamiento iguales, y alta en orden `Z,C,B,A`, el conector local pasó de `B,C,A,Z` a `B,Z,C,A` con límite 4. Con límite 2 devuelve `B,Z`. El empate B/Z conserva el orden por identificador y la clasificación interviene antes del corte.
- **Caso histórico de T66.** Los informes `eval/resultados/2026-12-12T22-03-50.986Z-be499327-4d3e-4f7c-baa0-71a13d2e2637-busqueda-r{1,2,3}.json` pertenecen a la v1.1 en `f0d32c1`. Para `lit-rgpd-representacion` se esperaba `BOE-A-2018-16673`.

| Réplica | Candidatas procesadas | Bloques antes del verificador | Presencia de bloques de la norma esperada |
| --- | --- | ---: | --- |
| 1 | `BOE-A-2021-18134` | 8 de `BOE-A-2021-18134` | Ausente |
| 2 | `BOE-A-2021-18134` | 8 de `BOE-A-2021-18134` | Ausente |
| 3 | `BOE-A-2021-18134` | 8 de `BOE-A-2021-18134` | Ausente |

- Los informes registran una pérdida en recuperación. El orden completo de las coincidencias SQL y el rango de la competidora quedan sin acreditar. La causa única, el efecto sobre la respuesta y la recuperación de la norma en el corpus tras el cambio siguen sin determinarse. La primera tabla con corte previo quedó descartada y la repetición de desarrollo de T66 ya estaba hecha. Esta entrega se limitó a leer los informes publicados, sin ejecutar la v1.1, acceder al BOE ni abrir baterías, reserva ciega o modelos.
- Mantener #0016, reapertura de #0014, hasta cotejar la batería ancha con regla sellada, control emparejado, copia local congelada e índice cotejado. Registrar en cada brazo la posición de la norma esperada, bloques y versiones a fecha antes del verificador, cobertura del conjunto necesario y efecto en la respuesta. Comprobar desplazamientos y regresiones fuera del caso según `docs/empresa/plan-de-empresa.md:353-357`.
- `pjm precheck` señaló cuatro cambios en 30 días en `tests/sources/boe/parse.test.ts`. Los otros dos archivos no tenían avisos. Se conservaron las pruebas existentes.
- La cola habitual devolvió `EPERM` en la ruta compartida. Se usó el mismo mecanismo con `N8N_PESADO_DIR="$PWD/tmp_codex/cola-rangos"`, sin añadir una cola exterior. Postgres se limitó al Docker del proyecto en `127.0.0.1:5433` y a bases `verif_*`.

## Órdenes ejecutadas

| Orden | Código y resultado |
| --- | --- |
| Lecturas de `AGENTS.md`, `docs/README.md`, antecedentes, manual local de Vitest y skills con context-mode | 0 en las lecturas aplicables |
| `rg -ni 'F4-RANGOS\|#0016\|#0014\|lit-rgpd-representacion\|rankNormas' docs/` | 0 |
| `pjm brief`, `pjm search rankNormas`, `pjm search lit-rgpd-representacion`, `pjm search 'sustitución temporal de D32'` y tres `pjm precheck` desde el repo principal | 0 |
| Primer intento de las dos órdenes focales | 1 en cada una por `EPERM` de la cola, antes de Vitest |
| `DATABASE_URL='' N8N_VERIFICAR=0 N8N_LIVE=0 GIT_DIR=/nonexistent pnpm test tests/sources/boe/parse.test.ts tests/sources/boe/client.test.ts`, rojo | 1. Ficha real en orden inverso y bolsa sintética con `lo` fuera de la clase 3. 28 verdes, 2 rojas, 0 omitidas. Vitest 225 ms |
| `node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/sources/local.db.test.ts`, rojo | 1. `B,C,A,Z` frente a `B,Z,C,A`. 9 verdes, 1 roja, 0 omitidas. Vitest 1,37 s |
| Misma focal unitaria, verde final | 0. 30 verdes, 0 omitidas. Vitest 186 ms |
| Misma focal local, verde final | 0. 10 verdes, 0 omitidas, incluido el caso de los dos límites. Vitest 1,27 s |
| `pnpm verificar --sin-mutantes`, primer intento | 2. `typecheck` detectó que faltaban campos requeridos en la ficha sintética. Se completó como `NormaMeta` |
| `pnpm verificar --sin-mutantes`, repetición | 0. Tipos, lint, cobertura y duplicados. 1948 verdes, 3 omitidas, 86 archivos aprobados. Vitest 7,50 s |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/sources/boe/parse.ts`, primer intento con `--jsonReporter.fileName` | 1. El CLI no admite esa opción anidada. Se trasladó a una copia temporal de la configuración |
| `node herramientas/verificar.mjs producto pnpm mutar --mutate src/sources/boe/parse.ts tmp_codex/stryker-rangos.json` | 0. 95,60 % en el archivo completo. 233 mutantes, 152 eliminados, 7 supervivientes, 74 inválidos por compilación, 0 sin cobertura, 0 tiempos agotados y 0 errores de ejecución. Vitest inicial de Stryker ejecutó 763 pruebas en 13 s (9,86 s netos). Stryker tardó 1 min 34 s |
| Cotejo del informe `tmp_codex/salidas/rangos-mutacion.json` con `src/sources/boe/parse.ts` mediante Node | 0. Único archivo mutado y fuente idéntica a la entregada. Directorio de trabajo de Stryker retirado |
| Focal local con comprobación SQL posterior en el mismo hijo de `verificar.mjs producto` | 0. 10 verdes, 0 omitidas, Vitest 1,54 s y 0 esquemas `t61_` residuales |
| Consulta del catálogo de Postgres vía Docker tras terminar ese hijo | 0. Cero bases con el nombre temporal de la comprobación |
| Consulta final de nombres `verif_*` en el catálogo del mismo Docker | 0. Las cuatro bases temporales restantes tenían marcas anteriores al inicio de este encargo. Se dejaron intactas |
| Sonda `TSX_DISABLE_CACHE=1 node --import tsx -` y lectura histórica con `node -` | 0 en cada una. Los cuatro órdenes coinciden con la aceptación y las cuatro entradas siguen intactas |
| `git diff --check` y `git status --short` | 0 |

Sonda tras el cambio, con entrada intacta en las cuatro bolsas.

```text
lo,ley,rdleg,rdl,rd,orden,otra true
rdl,ley,lo,rdleg,rd,orden,otra true
lo,rd,otra,agotada,aut true
BOE-A-2018-16673,orden true
```

Siguiente paso: auditar la entrega y contrastar #0016 en la batería ancha con el control emparejado.

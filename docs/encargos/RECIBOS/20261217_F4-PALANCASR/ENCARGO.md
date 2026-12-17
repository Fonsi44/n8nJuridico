# F4-PALANCASR · Comprobar el oro y las bolsas contra la copia congelada

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

F4-PALANCAS, plan 5 fase 4. Solo desarrollo sintético tras fin de la pausa y comprobación a listo por coordinación. Exige versión 4 sellada de docs/evidencia/2026-12-14-cribado-articulo.md antes de trabajar. Sus apartados Universo, Paso cero, Comparación y Gasto fijan orden, cifras, denominadores y parada. Lee también docs/evidencia/2026-12-16-medicion-diagnostica.md, docs/DECISIONES.md (D3, D32, D33), docs/conocimiento/paginas/metodo-evaluacion.md y trampas-encargos.md del mismo directorio. Antecedentes #0180, eval/articulo.ts, eval/par-articulo.ts y eval/plan-congelado.ts. No ejecutes ensayos, no modifiques el juez, verificador, planificación ni búsqueda. Sin CLI de gasto, conexiones a servicios, bases reales, copias reales ni proveedores reales. Solo dobles inventados.

Desde la primera orden y en cada shell ejecuta `export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true`. Solo almacén local acreditado del repositorio principal. No copies cachés de worktrees hermanos. Solo si es necesario instala con `pnpm install --offline --frozen-lockfile` y ese almacén. Sin caché acreditada suficiente, informa bloqueo (#0061). Sin red, proveedor real, credenciales ni gasto.

## Lo que hay que hacer

Crea eval/copia-articulo.ts con NUEVO-PORQUE: y su prueba tests/eval/copia-articulo.test.ts. Valida las entradas en el límite de confianza. Ante datos incoherentes, invalida sin conclusión ni sustitución de casos. No registres texto, preguntas, términos, planes ni salidas crudas.

1. Exporta cotejarArticulo({ caso, copia, traza, versionesPrevias }) sin E/S, con EvalCase de eval/schema.ts, copia como lista de { norma: NormaMeta & { derogada?: boolean }, bloques: Block[] } en el orden original de una instantánea ya autenticada, TrazaArticulo y VersionPrevia[] observado aparte. Exporta también oroArticulo(caso, copia) para validar antes de planificar. Nunca expongas el oro al buscador. Devuelve { oro, ordenCopia } donde oro es VersionPrevia[] y ordenCopia una lista por norma visitada en orden de traza de { normaId, bloques: string[] } con todos los ids en orden original. Sin modificar entradas. No leas una base, no certifiques aquí procedencia, integridad global del índice ni instantánea transaccional.
2. Aparta primero canario y después SIN_RESPUESTA y DEROGADO con oro vacío. Los demás exigen citas. Por cada cita busca en su norma una sola rúbrica por número completo con coincideArticulo de eval/judge.ts:25, nunca por literal o prefijo. Aplica src/core/vigencia.ts resolveVigencia a fecha_referencia. Comprueba el último inicio no posterior y desempata por publicación más reciente. Igual inicio y publicación con texto o disposición distintos invalida. Exige vigencia, versión esperada y cada verifyQuote de src/core/quotes.ts en el texto íntegro antes de deduplicar por tupla completa. Sin retroceder a otra versión. Construye los ocho campos de VersionPrevia según src/pipeline/run.ts:186-197,273-285, SHA-256 UTF-8 sin normalizar.
3. Para los tres estratos coteja todas las bolsas incluidas las no seleccionadas, no solo el oro. Comprueba norma y bloque únicos, pertenencia, fechas, metadatos de derogación y nulidad, huellaFicha y huellaRubrica según src/pipeline/run.ts:213-245, versión incluida hasta o null y elegibilidad por vigente con texto no vacío tras trim. Verifica cada selección independientemente contra la copia y contra versionesPrevias en orden, incluida la ajena al oro. Distingue selección efectivamente observada no vigente mediante error tipado con código seleccion_no_vigente solo si hay concordancia de ambas trazas y resolución concluyente. Ausencia, discrepancia, bolsa imposible o rechazo previo invalidan sin atribuir pérdida. Ningún error contiene textos.

## Comprobación previa

En 7ade87ec ejecuté con node -r tsx/cjs por entrada estándar esta sonda de disponibilidad. Imprimió undefined y rc 1. Después exige function y rc 0. Solo comprueba la ausencia de API. Reproduce además el rojo funcional del apartado Tests antes de implementar.

```js
const {existsSync}=require('node:fs')
const ruta='./eval/copia-articulo.ts'
const api=existsSync(ruta)?require(ruta):{}
console.log(typeof api.cotejarArticulo)
if(typeof api.cotejarArticulo!=='function')process.exitCode=1
```

## Archivos que puedes tocar

- eval/copia-articulo.ts
- tests/eval/copia-articulo.test.ts
- tmp_codex/RESULTADO.md

## Tests

TDD. Con dobles de norma y bloques prueba 1 frente a 10 y 1 bis, dos rúbricas, dos citas de una identidad con segunda falsa, versión anterior con literal coincidente, empate resuelto y contradictorio, supresión, nulidad, baja, fecha límite, cambio de espacio o Unicode en huella, ordinal original y marca de ficha. Controla ocho campos uno por vez, bolsa no seleccionada y selección ajena al oro en canario y abstención. Distingue no vigente de discrepancia técnica.

Conserva las pruebas acumuladas. Postgres efímero mediante el verificador. Toda prueba nueva que abra Pg exige `N8N_VERIFICAR=1` y `DATABASE_URL`. Cada orden por separado. Mantén siempre la cola compartida, también al reintentar. No abras otra cola local. Conserva gestor, permisos y todas las variables de la cola, incluidas `N8N_PESADO_DIR`, `N8N_PESADO_TITULAR` y `N8N_PESADO_PROCESOS`. Ante EPERM en context-mode, usa la terminal ordinaria autorizada y conserva salidas grandes en `tmp_codex/salidas/` para analizarlas con context-mode. Si sigue impidiendo verificar, indica el bloqueo en RESULTADO.

```sh
export COREPACK_ENABLE_NETWORK=0 npm_config_offline=true pnpm_config_offline=true GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/copia-articulo.test.ts tests/eval/par-articulo.test.ts tests/eval/plan-congelado.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/copia-articulo.ts
git diff --check
git diff --cached --check
```

Si necesitas tramos, cubre toda la fuente sin huecos con el mismo focal y cola. Coteja inventario por posición, operador, reemplazo y multiplicidad. Excluye del numerador muertes solo por timeout, manteniendo agotados en denominador.

## Aceptación

Focal y verificación verdes. Mutación neta ≥ 85 % por fuente con inventario no vacío. En tmp_codex/RESULTADO.md incluye Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas, rojo y verde, tiempos, rc, límites y conciliación de archivos. Ninguna prueba sintética acredita mejora jurídica ni autoriza medición. No hagas commit. No pares a preguntar.

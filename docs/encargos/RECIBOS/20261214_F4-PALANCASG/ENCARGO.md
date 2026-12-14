# F4-PALANCASG · Congelar el plan para comparar la selección de artículo
Complejidad: alta (reproducción de planificación, corte de búsqueda y orden de brazos)
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Sustituye el borrador previo según la instrucción de coordinación del 14/12 a las 19:46:28. Usa D ya integrado, `eval/par-articulo.ts`, `limitarModeloEval` en `eval/run.ts:117-155` y `makePlan` en `src/pipeline/run.ts:84-99`. El pipeline puede intentar una segunda planificación si la primera respuesta no se puede interpretar, y usa `defaultPlan` si tampoco interpreta la segunda. La igualdad de huellas de D no demuestra que se haya compartido la secuencia del planificador. Limita la pieza a búsqueda y menos de 1.000 líneas de diff. E sigue fuera del alcance de G.

## Lo que hay que hacer

1. Crea `eval/plan-congelado.ts` con `NUEVO-PORQUE:`. Exporta `crearPlanesReplica(entradas: readonly EntradaPlan[], contarTokens: ContadoresPorBrazo)` con `brazo(pool, deps, brazo, clave, guardar): RunQuestion`, `cerrarControl(): void` y `cerrar(): ResumenPlanes`. Reutiliza los tipos de D. Define `ContadoresPorBrazo` como registro de solo lectura con `control` y `articulo`, de tipo `Parameters<typeof limitarModeloEval>[2]` cada uno. Los contadores son funciones sintéticas locales proporcionadas aparte de `deps`. `deps.llm` es el proveedor de control aún sin envolver por el limitador de G. La sesión delimita una réplica privada y una lista no vacía de identidades. Valida huella de batería sintética de 64 hex minúsculas, réplica, posición e intento positivos y seguros, id único no vacío, modelo `claude-haiku-5-5`, etapa `busqueda` y fecha ISO. Posiciones originales estrictamente crecientes, misma batería, réplica, modelo y etapa. Copia por valor la clave, pregunta e historial completos antes de ceder control. Comprueba en cada llamada igualdad de la entrada completa y de `deps.today()`, también en turnos que el planificador recortará.
2. El control de todas las posiciones termina y guarda su traza antes de habilitar ninguna variante. `cerrarControl` solo abre la segunda fase si todas las posiciones tienen un control válido y completo y no queda ninguna operación en vuelo. El mando posterior podrá archivar los denominadores y el estrato del control en esa frontera. Reserva cada recorrido antes del primer `await`, impide duplicados y consumo cruzado y conserva invalidez aunque se capture una excepción. Tras cierre o fallo no se repuebla el registro por una continuación tardía. Una posición no sustituye otra aunque ambas preguntas sean iguales.
3. En ambos brazos invoca `crearBrazoArticulo` para la etapa `busqueda` con las dependencias ordinarias, cambiando solo el proveedor general por un adaptador privado del intento. En control, usa `limitarModeloEval` sobre el proveedor sintético inyectado y el contador sintético. Registra la petición completa y la cadena cruda de cada ordinal de `PLANNER_SYSTEM` que realmente alcance al proveedor bajo el limitador. En variante, aplica el mismo limitador sobre un lector en memoria que exige la misma petición y ordinal y devuelve la misma cadena. Nunca delega al proveedor sintético. En ambos usa `limitarModeloEval(..., "busqueda")` con el contador sintético del brazo. El límite no cuenta tokens de P aunque la entrada sea larga. Puede contar localmente una petición posterior a búsqueda antes de cortar. Esa petición puede diferir entre brazos al cambiar la evidencia. No forma parte de la secuencia compartida ni se compara por igualdad. Un rechazo del contador genera un fallo técnico antes del corte e invalida. Una discrepancia de planificación o un segundo consumo del mismo ordinal tampoco abre una llamada de sustitución.
4. Vincula cada petición a los mensajes, el esquema, esfuerzo y límite reales de `makePlan`. La comparación conserva campos, orden de mensajes y datos completos del esquema. Usa una instantánea privada de datos con validación estricta. Rechaza accesores y serializadores aportados, cambios profundos y atributos no esperados. Trata el descriptor auténtico `~standard` que usa Zod conforme al contrato actual del esquema sin transferirlo ni invocar accesores ajenos. El proveedor y los llamantes no pueden cambiar la instantánea tras una espera. Prueba la integridad mediante huellas y mutación de objetos que recibe o devuelve el doble en sus fronteras, sin exponer un acceso a las respuestas crudas. No alteres el esquema global.
5. Captura y reproduce una secuencia por posición. Conserva espacios, cercas y respuestas no interpretables. Primera válida implica un paso. Primera no interpretable implica exactamente dos. Dos no interpretables reproducen el respaldo del pipeline. No conviertas una excepción en una respuesta inválida, no aceptes un tercer paso y no repitas una planificación tras error de fuente o de proveedor. Mantén el análisis, respaldo y validación de fecha dentro de `makePlan`. El corte intencionado por etapa se distingue del error técnico. Nunca se delega una llamada de V, R, I o juez. No cambies sus instrucciones ni el pipeline de producto.
6. Guarda una copia privada antes de entregar cada traza a `guardar`. Exige una traza y el consumo completo de la secuencia. Tras cada reproducción coteja `comprobarParArticulo(control, articulo)` y registra el resultado sin exponer texto bruto. Al cerrar, devuelve `{ valido, pares, incidencias }` ordenado por posición con huellas de identidad, entrada, plan efectivo y ordinales con huellas de petición y respuesta, más estados cerrados. No incluyas texto, ids libres, fechas, credenciales ni cuerpos de error. Con una posición pendiente, duplicada, técnica o un cierre prematuro, la sesión no da un resultado válido. Libera las respuestas crudas al cerrar o invalidar la sesión.

## Comprobación previa

Sonda repetida sobre D integrado, solo con pipeline real, `limitarModeloEval`, conector ficticio y proveedor sintético local. Rc 1. D acepta los tres pares por igualdad de huella, aunque el proveedor recibe 2, 3 y 3 solicitudes de plan donde el control requiere 1, 2 y 2. Cero conteos en este texto corto y cero red. SHA-256 `47cde0e736a0d1e24a02fd436ca21262670c224323c78b43bb1ee2505335ce62`.

```sh
/bin/zsh -e /Users/fonsi/Documents/n8nJuridico/tmp_codex/mesa/para-claude/palancasg-plan-local.sh
```

Comprobación adicional del limitador real con mensajes de 100.000 caracteres, rc 0. Dos ejecuciones delegan solo el plan, con cero conteos en P. V se corta sin delegación en ambos casos. El contador sintético ejecuta una vez por V, con `etapa_busqueda` tras retornar 95.001 y `contador_tokens` tras rechazar.

Conserva la sonda como evidencia previa. El verde de la API nueva es la prueba focal que usa el contrato de `crearPlanesReplica`.

## Archivos que puedes tocar

- `eval/plan-congelado.ts`
- `tests/eval/plan-congelado.test.ts`
- `tmp_codex/RESULTADO.md`

## Tests

TDD con D y el limitador reales. Repite primera válida, inválida seguida de válida, dos inválidas, plan efectivo nulo y evidencia que corta en búsqueda. Con dos posiciones, prueba que incluso una variante de la primera no arranca antes de terminar toda la fase de control. Conserva la igualdad del plan y el cambio de orden dentro de las mismas bolsas. Cubre llamadas a proveedor 1/2/2 solo en control, solicitud divergente, ordinal extra, respuesta cruda alterada, segundo consumo, fallo técnico, cierre temprano y mutación tardía. Prueba cero conteos del plan incluso con entrada larga. Para una petición posterior a búsqueda que cruza la estimación, comprueba los contadores sintéticos por brazo y cero delegaciones de V, aun si las solicitudes de conteo difieren por la evidencia. Un recuento válido de 95.001 termina en `etapa_busqueda`, que precede a la comprobación de la cota. Un rechazo del contador termina en `contador_tokens` e invalida. Verifica que las trazas y errores no incluyan señuelos.

Máximo cinco minutos por orden con espera incluida. Sin configuraciones locales de entorno, servicio externo, datos, credenciales o proveedor real. Solo dependencias ficticias en la prueba de G.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 env GIT_DIR=/nonexistent DATABASE_URL='' N8N_VERIFICAR=0 pnpm test tests/eval/plan-congelado.test.ts tests/eval/par-articulo.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/plan-congelado.ts
git diff --check
git diff --cached --check
```

## Aceptación

- Rojo previo y verde posterior. Control completo antes de variante. Secuencias 1/2/2 compartidas, cero delegaciones del proveedor en la variante, cero conteos de P y cero solicitudes de modelo posteriores al plan. El posible conteo previo al corte es local y propio de cada brazo. Traza cotejada por D. Sin error escondido por el pipeline ni información del plan en señales públicas.
- Mutación de la fuente final ≥85 %. Si se divide, coteja claves y mutantes multilínea contra la instrumentación completa. Registra Bloqueado, Cambiado, Encontrado y Órdenes ejecutadas con rc, duración, recuentos, huellas y omisiones. Los resultados acreditan el corte y transporte sintéticos.
- Para I, propón `eval/replica-articulo.ts` como mando que archiva el control antes de la variante y coteja cargos con E una vez integrada. I conserva el contador local de búsqueda sin introducir conteo remoto. I gestionará regla y oro, copia e índice, resultado del cribado y recibo. G no abre la CLI ni ejecuta medición.

No hagas commit. No pares a preguntar. Si un control impide completar la verificación, registra el bloqueo y continúa con las comprobaciones independientes.

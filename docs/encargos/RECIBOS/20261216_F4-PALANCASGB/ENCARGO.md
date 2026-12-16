# F4-PALANCASGB · Acreditar el corte real y cerrar la serie antes de guardar

Complejidad: alta
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Sobre el acumulado G ya aplicado al índice. Consulta tmp_codex/mesa/coordinador/F4-PALANCASG.md. Dos P2 de docs/encargos/RECIBOS/20261214_F4-PALANCASG/REVISION.md:10-14 y D32. Plan 5:156-162. Conserva el contrato de G, sin medición ni gasto. Regla general para cada ejecución de un brazo: solo el transporte que observa directamente el desenlace puede acreditarlo. El fallo debe ser irreversible antes de ceder control a código externo.

## Lo que hay que hacer

1. En eval/plan-congelado.ts:120-149 observa el rechazo de limitado.complete(solicitud) posterior al plan dentro del transporte de ese brazo. Registra el corte únicamente si procede del limitador real de búsqueda (eval/run.ts:117-138, LlmUnavailableError, sitio etapa_busqueda, clase etapa_parcial). Propaga el rechazo original al pipeline sin convertirlo en fallo de orden. Distingue contador_tokens. Un estado fin, un dato de la respuesta o una traza por sí solos no prueban el corte. No compartas la señal entre posiciones o brazos.
2. En la devolución de traza (192-208), antes de guardar, exige el corte observado para fin busqueda. Sin prueba, invalida y falla de forma segura. Para fin invalida llama a invalidar() (159-165) antes de invocar guardar, incluso si reentra de forma síncrona. Conserva el guardado único de esa traza. Al volver, permite devolver la abstención contador_tokens del intento original sin exigir que siga vigente una fase que acabas de invalidar. Nunca registres control ni par inválido. Mantén vigente() en las rutas válidas y el rechazo de trazas dobles, fallo de guardado y consumos tardíos.
3. En tests/eval/plan-congelado.test.ts usa entorno y el pipeline real. Con verificador false lanza desde emitir en drafting el error del primer paso. Prueba en control y, tras control genuino, en artículo. Exige fallo seguro y cerrar().valido falso sin par acreditado. Para dos posiciones usa el plan con standaloneQuestion de 100000 equis, rechazo del contador de control y dos promesas de entrada y liberación de guardar. Intenta la segunda posición durante la espera y desde la propia entrada de guardar. Libera en finally. Exige rechazo del segundo intento, una llamada total al proveedor, primera abstención contador_tokens, cierre inválido. Sin esperas de reloj ni capturas que oculten un éxito. Conserva el control positivo de 95001 y el de tests/eval/plan-congelado.test.ts:416.

## Comprobación previa

Repetí en la copia de G de coordinación las dos sondas de tmp_codex/salidas/mesa16/plan-articulo-compartido/tests/eval/sonda.test.ts con vitest run --no-cache --maxWorkers=1 tests/eval/sonda.test.ts. Rc 1, dos fallos de dos. «falso corte» cerró true. «control durante guardado» mostró fin invalida y dos llamadas en lugar de una. Log en tmp_codex/mesa/sonda-PALANCASGB.log. Reproduce los casos en el fichero permitido sin depender de la sonda externa.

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

La mutación completa de coordinación agotó 280 s en 180/331 según REVISION. Guarda RESULTADO parcial antes de mutar. Si no cabe, repite por tramos completos de la fuente final con la misma orden y sufijo :INICIO-FIN. Coteja el inventario completo por posición inicial y final, operador, reemplazo y multiplicidad, incluidos multilínea. No cuentes agotados como muertos.

## Aceptación

Ambos rojos pasan. Solo cortes auténticos permiten acreditar búsqueda. Ninguna nueva llamada desde que se reconoce una traza inválida. El contador conserva su causa. Focal y verificación verdes, mutación ≥ 85 % por fuente. Documenta órdenes, rc, tiempos, recuentos, omisiones y límites en RESULTADO.

No hagas commit. No pares a preguntar. Registra cualquier bloqueo en tmp_codex/RESULTADO.md.

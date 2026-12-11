# A03-AUDITORIA · Dictamen sobre la línea base y el rango D33

## Prioridad · Regla de adopción de T44

**P1 · El cálculo cambia el denominador cuando falta un caso, aunque se hayan encontrado exactamente las mismas normas.** El prerregistro define la proporción sobre los respondibles de la batería (`eval/PRERREGISTRO.md:119-123`). El script cuenta los respondibles que aparecen en `informe.respuestas` (`docs/evidencia/2026-12-12-alcance.py:9-23`). El arnés puede omitir filas cuando la validación previa registra deriva o un fallo técnico (`eval/run.ts:321-347,521-535`) o cuando el procesamiento del caso lanza una excepción (`eval/run.ts:435-457`). La puerta formal tolera hasta un 2 % de errores técnicos en vivo y excluye la deriva de ese recuento (`eval/judge.ts:231-253`). La guarda de cobertura puede quedar igual cuando falta un caso fallado. Por tanto, la mejora estricta exigida en la línea 127 puede aparecer sin ganar un solo caso alcanzado.

- Prueba: `python3 -I tmp_codex/salidas/t44-fixtures.py` → rc 0. Con los 80 respondibles de v1.1 en un informe sintético: `80, 1.2% (1)`. Tras omitir un fallo: `79, 1.3% (1)`. Si se repite una fila positiva: `81, 2.5% (2)`. [Salida](salidas/t44-fixtures.txt).
- Antes de abrir las cifras, fijar por escrito el denominador sobre los IDs únicos de la batería sellada, validar IDs y duplicados y declarar el tratamiento de los casos ausentes. Si se aplica la definición ya escrita, un caso ausente no aporta un acierto. Los JSON completos permiten recalcular ambos brazos sin otra llamada. La decisión sobre continuidad de la medición corresponde al coordinador.

**P2 · La métrica mezcla recuperación y selección de citas.** En una abstención se cuenta cualquier norma esperada entre las candidatas. En una respuesta solo cuentan las evidencias finalmente citadas (`docs/evidencia/2026-12-12-alcance.py:19-22`, `src/pipeline/run.ts:205-210`, `eval/run.ts:352-368`). Con la misma recuperación, pasar de abstenerse a responder citando una norma distinta cambia el alcance de positivo a negativo. El indicador está descrito fielmente como fórmula en el prerregistro. La inferencia de que aísla el cambio de búsqueda no se sostiene. La cobertura, agregada, puede mantenerse si cambia qué casos resuelve el chat.

- Prueba: `python3 -I tmp_codex/salidas/t44-fixtures.py` → rc 0. Para el mismo caso, la candidata esperada en una abstención puntúa `100.0% (1)` y la respuesta con otra evidencia puntúa `0.0% (0)`; la respuesta no guarda candidatas y el script no puede recuperar ese dato. [Salida](salidas/t44-fixtures.txt).
- La serie de base puede tener valor para la métrica compuesta ya fijada. Una comparación que aísle la recuperación necesitaría instrumentar la misma etapa en respuestas y abstenciones y fijar esa medición antes de ejecutarla.

Se comprobó la huella SHA‑256 del script contra la publicada: `0506c8a3e938c55a214d051878db00a940b27cf9fe74e5d7b50ef7ec899538c1`. Las pruebas de prioridad usaron la batería versionada y resultados sintéticos. Las cifras de la línea base en curso quedan fuera de estas comprobaciones.

## Skills usadas

- Superpowers `using-superpowers`, `requesting-code-review` y `verification-before-completion`.

## Bloqueado

- Pendiente consolidar el resto del rango y verificar correcciones del autor cuando existan.

## Cambiado

- `tmp_codex/RESULTADO.md` — Hallazgos de prioridad.
- `tmp_codex/salidas/*` — Pruebas y extractos de la auditoría.

## Encontrado

- Dictamen provisional: la regla requiere resolver P1 antes de aplicar la comparación.

## Órdenes ejecutadas

- `git rev-parse HEAD` → rc 0, `cdd8a4a85ff7368de1b0165b6fda3da5e49c256e`.
- `git show cdd8a4a -- eval/PRERREGISTRO.md docs/evidencia/2026-12-12-alcance.py` → rc 0, 81 líneas.
- `shasum -a 256 docs/evidencia/2026-12-12-alcance.py` → rc 0, coincide.
- `python3 -I tmp_codex/salidas/t44-fixtures.py` → rc 0, cinco informes sintéticos.

Siguiente paso: Completar el rango fijado y consolidar las pruebas.

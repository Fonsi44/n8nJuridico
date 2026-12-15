# F0-LECTOR · Preservar hechos, bytes y errores seguros
Complejidad: media
Carril: A
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Lee tmp_codex/mesa/coordinador/F0-REFERENCIASC.resultado.md. Coordinación ya ha recreado Cfocal. Aplica la garantía de privacidad también al acceso inicial a los campos del lector (sello, inventario, reglas y leer). Incluye controles sintéticos con excepciones en esa frontera.

Cierra #0212, #0213 y #0214 de hallazgos.md. Rama nueva desde main con f02cba4 o posterior. Lee el RESULTADO de F0-REFERENCIASC facilitado por coordinación. Mantén la interfaz pública y el lector de desarrollo inyectado.

## Lo que hay que hacer

1. Clasifica las líneas para detectar cabeceras sobre una copia NFC. Mantén el texto original para huella, ordinal, intervalos y literal exacto en bytes UTF-8. Conserva el límite Unicode de las etiquetas completas, sangría y prohibiciones existentes.
2. En la frontera común de los mapas de hechos, rechaza una clave propia `__proto__` antes de que Zod pueda perderla. Valida tanto los hechos de la referencia como los de la regla atestada, aun cuando ambos mapas la incluyan con el mismo valor. Mantén claves ordinarias, cotejo de desacuerdos y diagnósticos seguros. Aplica la misma frontera en validarReferencia y validarLote.
3. Protege la obtención y el análisis de la respuesta devuelta por leer, incluidas lecturas diferidas dentro de la envoltura o de las versiones. Usa errores fijos seguros y conserva el diagnóstico de lectura rechazada, el de copia inválida y los diagnósticos de vigencia, huella y cotejo. Los datos o errores del lector no pueden aportar mensaje, causa ni detalle al rechazo público. Distingue los propios errores de validación por la frontera que los produce, sin inferir su origen por el mensaje de una excepción ajena.
4. En TDD, reproduce los tres hallazgos. Prueba familias NFC/NFD con etiquetas acentuadas en primera y segunda posición, sangría, límites Unicode y prosa positiva descompuesta con anclas y huella de sus bytes originales. Cambiar solo el literal, intervalos o huella a los de NFC debe fallar. En hechos, cruza clave en referencia y regla, ambos lados con valor igual y distinto, y claves ordinarias aceptadas o en desacuerdo. Prueba excepciones diferidas en la envoltura y dentro de una versión, error con nombre, mensaje o causa centinela, promesa rechazada, respuesta mal formada y respuesta válida cuya comprobación posterior falla por el motivo previo. Conserva los casos de lote, atestación, formato y privacidad, solo con datos inventados.

## Comprobación previa

Reproducidos los tres en mesa con la interfaz pública del main y las fixtures inventadas del test. «  Año Importe» y «  Grupo Cuantía» fallan por párrafo en NFC y se aceptan en NFD. Dos mapas con otro valor en la clave propia `__proto__` se aceptan sin la clave y «profesion» falla por hechos. Los getters de versiones y texto filtran el centinela sintético mientras la promesa rechazada da «lectura».

## Archivos que puedes tocar

- `eval/referencias.ts`
- `tests/eval/referencias.test.ts`

## Tests

Una orden cada vez, hasta cinco minutos. Focal de REFERENCIASC y Postgres efímero en la verificación de producto. Usa el gestor de turnos normal, sin definir N8N_PESADO_TITULAR ni N8N_PESADO_PROCESOS.

```sh
export GITHUB_ACTIONS=false N8N_LIVE=0
test ! -e .env.local && test ! -L .env.local && test ! -e web/.env.local && test ! -L web/.env.local || exit 3
timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm test tests/eval/referencias.test.ts
timeout -k 8 280 env GIT_DIR=/nonexistent pnpm verificar --sin-mutantes
git diff --check
git diff --cached --check
```

Desde el inicio usa como referencia los tramos 1–182 y 183–332 del antecedente, ajustados a la fuente final y al tiempo por orden. Reutiliza el focal final y ejecuta `timeout -k 8 280 node herramientas/verificar.mjs producto env GIT_DIR=/nonexistent pnpm mutar --mutate eval/referencias.ts:INICIO-FIN tmp_codex/focal.json`. Obtén el inventario íntegro con Instrumenter.instrument() y los mismos ajustes. Coteja todos los informes completos por ruta, posición inicial y final, operador, reemplazo y multiplicidad, incluidos mutantes multilínea.

## Aceptación

Los tres rojos pasan a verde con los controles por familias y los positivos. Los bytes originales siguen siendo la referencia y el lector no divulga información. Mutación ≥ 85 % de muertos sobre puntuables. Registra órdenes, tiempos, recuentos y skills usadas en RESULTADO. Sin datos privados, API ni medición.

No hagas commit. No pares a preguntar. Si hay un bloqueo, déjalo en RESULTADO.

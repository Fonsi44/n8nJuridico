# H16-GANCHOSD — Aplicar D18 a las órdenes literales de una shell anidada

Complejidad: alta (interpretación estática de órdenes y equivalencia de opciones Git)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0154 dentro de D18. Lee `pjm search 'Guarda D18 evadible'`, la precisión de Claude `evt_c08c8eec3137408fa9a6` y D18 en `docs/DECISIONES.md:20`. Coordinación autorizó restaurar el alcance de D18. Antecedente: H16-GANCHOS (`1f553cb`), con precedente de reconocimiento de envoltorios en `3a73ca5`. Consulta `docs/conocimiento/paginas/ganchos.md` y `ganchos-codex.md`.

`herramientas/lib/ganchos.mjs:9-49` tiene el verificador puro común. `herramientas/lib/normas.mjs:36-40,83-87` lo invoca desde ambas sesiones. La propuesta de ampliar D18 a otras operaciones de Git queda fuera de esta reparación, según la precisión de Claude.

## Lo que hay que hacer

1. En `motivoGitPeligroso(orden)`, distingue comillas que representan argumentos de texto de las que contienen el programa literal de una llamada a Bash mediante su opción de ejecutar una cadena. Aplica la misma evaluación D18 al programa literal identificado. Reutiliza el tratamiento de asignaciones y envoltorios al localizar Bash. Reconoce su ruta absoluta y los grupos de opciones cortas que incluyan `c`. Limita a 16 niveles de órdenes Bash literales como decisión de implementación para acotar la recursión. Si se alcanza el límite y queda una llamada que requiere inspección, devuelve una denegación D18 con diagnóstico del límite. Mantén la evaluación estática y no lances programas, expansiones, sustituciones, alias ni archivos externos. Trata las menciones de una orden dentro de texto ordinario, comentarios y cuerpos de heredoc como datos, sin dejar de evaluar órdenes posteriores.
2. En la comprobación de opciones de la orden Git, trata la abreviatura admitida en el hallazgo de Claude como equivalente a la opción larga de omitir la verificación. Comprueba el argumento de opción real y respeta el separador `--` de fin de opciones, el cuerpo de mensajes y los valores de opciones que reciben un argumento. Conserva los bloqueos vigentes de D18 y D19.
3. En `docs/conocimiento/paginas/ganchos.md` documenta de forma breve el alcance de las órdenes literales anidadas y la equivalencia de la opción, sin ejemplos de evasión.

## Comprobación previa

Una sonda Node ejecutada localmente pasó ambos casos de la auditoría como datos a `motivoGitPeligroso`, sin ejecutar los textos. Imprimió «programa literal denegación ausente» y «opción reconocida por Git denegación ausente», con salida 1. El código actual elimina el contenido de las comillas antes de localizar el ejecutable y en `ganchos.mjs:44` solo compara la opción larga completa. Conserva ambos casos como regresión del evaluador puro. Postgres queda fuera porque se prueban decisiones estáticas.

## Archivos que puedes tocar

- `herramientas/lib/ganchos.mjs`
- `herramientas/lib/ganchos.test.mjs`
- `herramientas/lib/normas.test.mjs`
- `docs/conocimiento/paginas/ganchos.md`
- `tmp_codex/RESULTADO.md`

## Tests

Usa entradas de datos para el evaluador, sin ejecutar las órdenes analizadas. Cubre ambas decisiones del hallazgo, la llamada desde Claude y desde Codex y la ausencia de sanción para órdenes de consulta anidadas, mensajes y texto de un heredoc. Incluye una opción que recibe un valor que contiene el texto de la opción protegida y un operando posterior a `--`. Cubre también una orden posterior a texto citado o heredoc, opciones combinadas, ruta absoluta y un envoltorio. Usa una prueba Node con timeout propio de 2 s y un proceso hijo terminable para una entrada literal que exceda el tope de anidación. Comprueba que la decisión es conservadora y que no se desborda la pila. Los 2 s acotan la prueba de función pura. Comprueba que se mantienen las denegaciones vigentes en la batería.

- `GIT_DIR=/nonexistent node --test herramientas/lib/ganchos.test.mjs herramientas/lib/normas.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `node herramientas/saber.mjs lint`
- `pnpm verificar --sin-mutantes`
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/ganchos.mjs`

## Aceptación

Claude y Codex aplican la misma política D18 a estas dos formas sintácticas. Los textos y las órdenes inocuas siguen pasando. Registra el rojo, el verde y el resultado de mutación por fuente.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.

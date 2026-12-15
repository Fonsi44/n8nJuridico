# H09-TARJETASB — Respetar el plan registrado de una tarjeta de reparación

Complejidad: baja (precedencia del registro en el cotejo de planes)
Carril: 0
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Cierra #0178 (`pjm search 'exención de reparaciones de cotejarPlanes'`). H09-TARJETAS se añadió en `fe95440`. La excepción por sufijo de reparación nació en `23c3c05`. Lee `docs/conocimiento/paginas/encargos-codex.md` y la política de reparaciones sin alta de `docs/conocimiento/paginas/mesa-redactor.md`.

En `herramientas/lib/tarjetas.mjs:104-125`, cuando el plan del ID no coincide, el cotejo prueba la excepción por sufijo incluso si ese ID completo tiene un registro vigente en otro plan.

## Lo que hay que hacer

1. Da prioridad a la asignación del ID completo. Cuando el ID existe, exige el plan de su registro. Reserva la excepción por sufijo a IDs que carecen de alta y cuya base figura en el plan que se está cotejando. Conserva los sufijos admitidos, los diagnósticos existentes y la comprobación de tarjetas registradas que faltan del plan.
2. En la prueba Node de `cotejarPlanes`, usa dos planes sintéticos con la base en uno y el ID completo en otro. Exige un diagnóstico para el primer plan cuando ese ID aparece también allí. Comprueba en el mismo fixture que la definición en su propio plan pasa y que una reparación sin alta con base del primer plan sigue siendo válida.

## Comprobación previa

Sonda Node de solo lectura sobre `cotejarPlanes` con dos planes sintéticos. El diagnóstico observado fue una lista vacía. Se esperaba un diagnóstico para el plan que reclamaba un ID completo perteneciente al otro. Postgres queda fuera porque se cotejan estructuras en memoria.

## Tests

- `GIT_DIR=/nonexistent node --test herramientas/lib/tarjetas.test.mjs`
- `GIT_DIR=/nonexistent node --test herramientas/lib/*.test.mjs`
- `pnpm verificar --sin-mutantes`
- `node herramientas/saber.mjs lint`
- `GIT_DIR=/nonexistent pnpm mutar:herramientas --mutate herramientas/lib/tarjetas.mjs`

## Archivos que puedes tocar

- `herramientas/lib/tarjetas.mjs`
- `herramientas/lib/tarjetas.test.mjs`
- `tmp_codex/RESULTADO.md`

## Aceptación

El cotejo detecta la definición de un ID registrado en otro plan. Las reparaciones legítimas sin alta conservan la excepción. Registra el rojo, el verde y al menos el 85 % de mutación en la fuente modificada.

No hagas commit. No pares a preguntar. Escribe el resultado en `tmp_codex/RESULTADO.md`.

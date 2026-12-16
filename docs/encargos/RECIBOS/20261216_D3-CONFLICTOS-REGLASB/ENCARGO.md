# D3-CONFLICTOS-REGLASB — Avisar de posibles conflictos por un nombre de una palabra

Complejidad: alta (cambio deliberado de criterio de coincidencia con prueba de aislamiento y vigencia de la revisión)
Carril: C
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

Reparación parcial de #0169 (`pjm search 'antecedentes de cliente y asunto'`). D3-CLIENTES (`ea1f9dc`) incorporó a web el cotejo y la decisión cifrada. D3-CONFLICTOS-REGLAS (`f009b6d`) estableció que un nombre normalizado de una palabra frente a otro más largo no da aviso por nombre, incluso si comparte esa palabra completa. La batería conserva explícitamente ese caso como negativo. Lee la fase 3 de `docs/superpowers/plans/2026-12-13-despacho.md`, la sección D3-ANTECEDENTES de `docs/conocimiento/paginas/conservacion-y-recuperacion.md` y D24 y D27 en `docs/DECISIONES.md`. Lee también D0-CONFLICTOS en `docs/empresa/fuentes/2026-12-13-verificacion-d0.md:171–204` y el criterio previo en `docs/encargos/RECIBOS/20261213_D3-CONFLICTOS-REGLAS/ENCARGO.md:10`.

La ficha de cliente solo admite nombre y correo, y la parte de una ficha de asunto admite papel, nombre y `clienteId`. Por tanto, ni el documento ni el grupo están declarados en esas fuentes históricas. Las decisiones cifradas sí pueden incluirlos. El aislamiento de expedientes reservados está cubierto por una prueba de D3-CLIENTES. El índice mínimo restringido definido por D3-ANTECEDENTES es el cauce previsto para cotejar en el despacho sin dar acceso a asuntos reservados. Mantén #0169 abierta. El contrato de datos declarados y la vista restringida del despacho se analizarán por separado para D3-ANTECEDENTES-BASE.

## Lo que hay que hacer

1. Aplica el criterio de búsqueda confirmado por coordinación. Cuando el conjunto normalizado de uno de los nombres tenga exactamente un término y este pertenezca al otro conjunto, genera aviso por `nombre`. Actualiza el negativo histórico como un cambio deliberado. Prueba ambos sentidos, subcadenas, términos repetidos que se normalizan a un solo término y formas sociales aisladas, que quedan excluidas de la coincidencia. Conserva las exclusiones sociales, la inclusión para conjuntos mayores, los criterios de documento y grupo, el orden de motivos y la revisión profesional obligatoria.
2. Prueba en Postgres real, con los helpers `prepararEsquema(aleatorio())` y con timeout propio de 30 s, una consulta desde la entrada de web que obtenga el motivo `nombre` por un antecedente autorizado, usando nombres sintéticos con una y dos palabras. Coteja la revisión antes y después del cambio de un antecedente autorizado y el rechazo de la huella ya desfasada. Conserva la regresión existente sobre antecedentes reservados y de otro despacho y el acceso 404 directo a un asunto reservado. El aviso conserva su contrato de motivos genéricos, sin texto ni identificadores del antecedente.

## Comprobación previa

Sonda Node de solo lectura con `compararIntervinientes` de producción, transpilada en memoria. `Sol` frente a `Sol Prado` devolvió `revision_necesaria` con motivos vacíos. `Sol` frente a `Solana` también queda sin motivo. `Sol` frente a `Sol` ya devuelve `posible_coincidencia` y `nombre`. La batería vigente documenta el primer caso como negativo explícito. Coordinación aprobó cambiarlo como criterio de búsqueda.

## Tests

- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test pruebas/clientes-conflictos.test.ts pruebas/clientes-revision.test.ts`
- `pnpm -C web typecheck`
- `pnpm -C web lint`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web test`
- `node herramientas/pesado.mjs ejecutar -- pnpm -C web build`
- `GIT_DIR=/nonexistent node herramientas/pesado.mjs ejecutar -- pnpm -C web mutar --mutate lib/clientes/conflictos.ts`

## Archivos que puedes tocar

- `web/lib/clientes/conflictos.ts`
- `web/pruebas/clientes-conflictos.test.ts`
- `web/pruebas/clientes-revision.test.ts`
- `tmp_codex/RESULTADO.md`

## Aceptación

La palabra completa produce solo un posible aviso con revisión humana obligatoria. Una subcadena no produce motivo de nombre. Se conserva el aislamiento, el formato de la respuesta y la invalidación de la revisión previa. Registra el rojo, el verde y al menos el 85 % de mutación en la fuente modificada.

No hagas commit. No pares a preguntar durante la ejecución. Escribe el resultado en `tmp_codex/RESULTADO.md`.

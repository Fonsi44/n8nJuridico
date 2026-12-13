# G-SALIDA · Puerta de salida con `ContenidoAprobado` y aprobación vinculada a huellas (con G-APROBACION)

Complejidad: alta (módulos nuevos de seguridad del motor; dominio puro, sin base de datos ni red real)
Carril: B
Skills: superpowers:test-driven-development, superpowers:verification-before-completion

## Antecedentes

- Tarjetas G-SALIDA y G-APROBACION del Plan 3 (`docs/superpowers/plans/2026-12-12-motor-expedientes.md:51-53`) y spec
  §6.4 (`docs/superpowers/specs/2026-12-12-motor-expedientes-design.md:146-155`):
  - **Aprobación** vinculada a huellas de cada pasaje seudonimizado, del diccionario, de la política, de la versión de
    los detectores y del OCR; cualquier cambio invalida lo afectado y un documento nuevo obliga a revalidar el conjunto.
  - **Puerta** (`src/salida/`): único módulo con credenciales y red hacia proveedores; solo acepta `ContenidoAprobado`
    (marca de tipo que solo crea el módulo de aprobación tras comprobar las huellas vigentes); registra destino,
    huellas, tamaño y coste, **nunca** el contenido; test de arquitectura: ninguna otra ruta importa el cliente de
    Anthropic u OpenAI.
- `src/salida/` y `src/expediente/` no existen. Hoy importan el cliente directamente `src/llm/provider.ts:2`,
  `src/llm/anthropic.ts:2` y `eval/cli.ts:4,46,51` (carril A).
- Decisiones del coordinador para este encargo:
  - Van juntas porque el constructor de `ContenidoAprobado` vive en `src/salida/` y solo lo usa el módulo de aprobación.
  - **Dominio puro**: sin base de datos ni migración (el registro de salidas queda en memoria con un puerto para
    persistirlo después de G-AISLAMIENTO) y sin red real (el envío es un puerto inyectable; los tests usan un doble).
  - El test de arquitectura nace con una **lista de excepciones transitoria y explícita** en
    `src/salida/excepciones-transitorias.ts`: `src/llm/provider.ts`, `src/llm/anthropic.ts` y `eval/cli.ts` (verificado
    con `rg -l` sobre `src/` y `eval/` el 13/12), cada una con «G-SALIDA-MIGRAR». `src/indice/embeber.ts` (rama abierta
    `codex/embeddings`) no entra: al integrar esa rama, el test fallará y obligará a decidir. Una ruta nueva fuera de la lista hace fallar el test. Vaciar la lista lo hace el
    coordinador al integrar G-SALIDA-MIGRAR (carril A), porque el archivo es de B.
  - **Solo la aprobación crea `ContenidoAprobado`**, por dos vías: en ejecución, un registro privado del módulo
    (`WeakSet`) con los valores emitidos, que la puerta consulta y que rechaza un cast o un objeto con la misma forma; y en
    el código, el test de arquitectura, que solo permite importar el constructor desde
    `src/expediente/dominio/aprobacion.ts`.
  - **Invalidación tardía:** la puerta vuelve a comprobar en el momento del envío que la aprobación sigue vigente
    (comprobador inyectado); aprobar, emitir, invalidar y enviar falla.
  - **Huellas:** el mismo formato que `huella` de `web/contratos/motor.ts:11` (`/^[a-f0-9]{64}$/`, SHA-256 en hex
    minúscula), fijado con un test y sin importar el contrato de la web.
  - Huella compuesta: SHA-256 de la serialización canónica de las cinco huellas; la invalidación devuelve qué pasajes
    quedan afectados y, si cambia el conjunto de documentos, todos.

## Lo que hay que hacer

1. `src/salida/contenido-aprobado.ts`: tipo de marca `ContenidoAprobado` no construible desde fuera (constructor solo
   accesible para la aprobación).
2. `src/salida/puerta.ts` y `src/salida/registro.ts`: la puerta acepta solo `ContenidoAprobado`, llama al puerto de envío
   y registra destino, huellas, tamaño en bytes y coste, nunca el texto.
3. `src/expediente/dominio/huellas.ts` y `src/expediente/dominio/aprobacion.ts`: huellas, aprobación, comprobación de
   vigencia e invalidación; solo una aprobación vigente produce `ContenidoAprobado`.
4. Tests primero, en rojo.

## Comprobación previa

- Módulos nuevos, sin rojo previo sobre código existente; el test de arquitectura sí debe fallar si se quita una
  entrada de la lista de excepciones.

## Archivos que puedes tocar

`src/salida/contenido-aprobado.ts`, `src/salida/puerta.ts`, `src/salida/registro.ts`,
`src/salida/excepciones-transitorias.ts`,
`src/expediente/dominio/huellas.ts`, `src/expediente/dominio/aprobacion.ts`, `tests/salida/puerta.test.ts`,
`tests/salida/arquitectura.test.ts`, `tests/expediente/dominio/huellas.test.ts`,
`tests/expediente/dominio/aprobacion.test.ts`, `tmp_codex/RESULTADO.md`.

## Tests

- Tipo: pasar un `string` a la puerta no compila (`@ts-expect-error` o `expectTypeOf`). En ejecución, un objeto con la
  misma forma que `ContenidoAprobado` o un cast se rechaza.
- Invalidación tardía: aprobar, emitir, invalidar y enviar falla sin llamar al puerto de envío.
- Huellas: una huella que no cumple `/^[a-f0-9]{64}$/` se rechaza.
- Puerta: el registro nunca contiene el texto enviado (comprobado buscando el texto en la serialización del registro);
  registra destino, huellas, tamaño y coste.
- Aprobación (fast-check): cambiar un byte en cualquiera de las cinco huellas invalida; añadir un documento invalida el
  conjunto; una aprobación vigente produce `ContenidoAprobado` y una invalidada no.
- Excepciones: cada entrada de la lista existe y sigue importando un cliente (si no, sobra y el test falla).
- Arquitectura: recorre `src/` y `eval/`; falla si una ruta fuera de `src/salida/` y de la lista importa
  `@anthropic-ai/sdk` u `openai` o contiene `api.openai.com` o `api.anthropic.com`.
- Órdenes, a 0 y pegadas: `pnpm test -- tests/salida tests/expediente`, `pnpm verificar --sin-mutantes` y
  `pnpm mutar --mutate src/salida/puerta.ts,src/salida/registro.ts,src/salida/contenido-aprobado.ts,src/salida/excepciones-transitorias.ts,src/expediente/dominio/aprobacion.ts,src/expediente/dominio/huellas.ts`
  con cada archivo ≥ 85 %.

## Aceptación

- Las órdenes de «## Tests» salen a 0 y su salida resumida está en tmp_codex/RESULTADO.md.
- Ninguna dependencia nueva, ninguna llamada de red real ni a APIs. Solo cambian los archivos permitidos.

No hagas commit: lo hace el coordinador. No pares a preguntar: decide de forma conservadora y explícalo
en tmp_codex/RESULTADO.md.

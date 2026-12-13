# G-CLAVES-RETENCION · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-claves-retencion`, RESULTADO y diff; las órdenes las repite `integrar`)

## Comprobaciones del coordinador

- Diff: `src/expediente/claves/retencion.ts` y su prueba. Es dominio puro.
- La prueba usa la decisión del propietario (copias de datos 35 días y de claves 30) y rechaza el orden invertido. Las
  ventanas son parámetros obligatorios sin valor por defecto, y se acepta 0 en las categorías.
- Mutación del RESULTADO: 100 %.

## Hallazgos

- Ninguno.

Aprendido: nada nuevo

## Commit

feat(expediente): G-CLAVES-RETENCION, política de retención por categoría y ventanas de copias

Por qué: plan 3 y spec §11; el borrado debe ser definitivo también en las copias, por eso las de claves caducan antes.
Qué: validación de la política (cinco categorías que configura el despacho y ventanas de copias con
copiasClaves < copiasDatos, sin valores por defecto) y cálculo de vencimientos en UTC.
Prueba: mutación 100 %; pruebas con 35 y 30 días y con el orden invertido rechazado.

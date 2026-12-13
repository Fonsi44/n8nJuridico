# G-CLAVES · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-claves` sobre `main` en `e85906f`)

## Pruebas repetidas por el coordinador

- Lectura del diseño: AAD = `[versión, despacho, expediente, tipo, uso, id]` (`src/expediente/claves/sobre.ts:15-17`),
  con `uso` que separa objetos de envolturas; la clave envuelta lleva `idMaestra` y desenvolver con otra maestra falla
  (`sobre.ts:44-51`); el servicio aplica el registro de borrados al construirse y rechaza un expediente borrado
  (`almacen.ts:18-26`); el registro es un puerto propio; si `listar()` falla, no se sirve nada.
- Sin claves literales en los tests (`rg` de hex de 64 en `tests/expediente/claves/`: 0).
- Del RESULTADO: `pnpm verificar --sin-mutantes` 0 (1070 pruebas); mutación focal 98,61 % global, 100 % de cobertura en
  los cuatro archivos; la integración repite el corte del 85 % por archivo.

## Hallazgos

Ninguno.

Aprendido: nada nuevo

## Commit

feat(expediente): G-CLAVES, cifrado de sobre con dos claves por expediente y borrado verificable

Por qué: Plan 3, fase G (G-CLAVES, dominio en memoria); spec del motor §11.
Qué: sobre AES-256-GCM versionado con AAD de despacho, expediente, tipo, uso e identidad; claves de contenido y
equivalencias envueltas con la maestra y su id; registro de borrados como puerto propio aplicado antes de servir una
restauración; adaptador en memoria. Llavero y persistencia, en tarjetas propias.
Prueba: pnpm verificar --sin-mutantes 0; mutación 98,61 % y cobertura 100 %.

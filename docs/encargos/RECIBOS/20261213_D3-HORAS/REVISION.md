# D3-HORAS · Revisión del coordinador (D7)

integrar la rama: SÍ
verificado: SÍ (worktree `n8nJuridico-wt-horas`, RESULTADO y diff; las órdenes las repite `integrar`)

## Criterios fijados antes del resultado y comprobación

- Ninguna fila queda con `detalle_cifrado` nulo. La columna admite null durante la transacción, pero un disparador de
  restricción diferido (`detalle_horas_completo`, `025_c_horas.sql:21-31`) rechaza el COMMIT si sigue nulo. Lo prueba
  `despacho-horas.test.ts`.
- Migración: D3-HORAS vuelve antes que G-MFA-RECUPERACIONB y conserva la 025. La B se renumera a 026 al integrarla.
- Mutación del RESULTADO: `minuta.ts` 100 %, `horas.ts` 99,10 % (un superviviente, la unidad `" seconds"` de
  `horas.ts:172`, que Postgres interpreta igual sin ella) y la ruta 100 %, sin tiempos agotados.
- La facturación queda fuera, como fijaba el encargo: no hay número, ni IVA, ni emisión (D3-VERIFACTU y D3-FACTURAS).

## Hallazgos

- P3: el uso real espera el visto bueno fiscal y jurídico del propietario y el formato receptor (RESULTADO).

Aprendido: nada nuevo

## Commit

feat(despacho): D3-HORAS, partes de horas cifrados por asunto y minuta exportable sin coma flotante

Por qué: Plan 6; el despacho registra horas por asunto y prepara la minuta de honorarios, sin emitir facturas.
Qué: migración 025 con partes_horas (detalle cifrado, inicio del servidor y comprobación diferida de detalle); cronómetro
y partes por asunto con 404 para lo ajeno; minuta en céntimos enteros con tarifa como cadena; exportación sin descargas
parciales y CSV protegido frente a fórmulas.
Prueba: mutación 100 % (minuta.ts y ruta) y 99,10 % (horas.ts).

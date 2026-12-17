# #0295 P3 D32 RETIRADASD. Dos llamadas a implicacion(1) en factoría aislada dan total 2 y motivo 1. En run.ts:324 solo se llama una vez. Fijar conducta de la repetición.

- 2026-12-17T04:02:17Z `issue`: P3 D32 RETIRADASD. Dos llamadas a implicacion(1) en factoría aislada dan total 2 y motivo 1. En run.ts:324 solo se llama una vez. Fijar conducta de la repetición. [src/pipeline/retiradas.ts:90]
- 2026-12-17T05:48:58Z `fix`: 2614ca2c limita la implicación a una entrega acotada, aísla motivos del rechazo y prueba los accesores de las frases aprobadas.

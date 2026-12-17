# F4-UNION

integrar la rama: SÍ
verificado: SÍ (179 focales, 3717 generales y una omitida, 744/835 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Comprobaciones y hallazgos

META con resultado y salida 0. Solo eval/run.ts y tests/eval/run.test.ts en el diff cotejado byte a byte. Rojo documentado por el autor. Repetí focal y verificación general sin mutantes en cola compartida sin red, rc 0 (tmp_codex/salidas/mesa16/uni17.check líneas 7 y 805).

El canal se cierra en finally con la identidad final antes de corregir errores de fuente. Cada intento mantiene su propio contador de salidas del redactor, incluso sin metadatos. Únicamente la abstención por auditoría recibe el resumen, sin copiar texto. Verificadas las regresiones de #0293 y #0294. D32 favorable con dos P3 de cobertura, #0299 para afirmar un solo cierre excepcional y #0300 para probar dos salidas con una sola celda válida en ambos órdenes. Sin mejora jurídica demostrada.

## Mutación

Cotejé los ocho informes con la fuente completa y el inventario por posición normalizada, operador y reemplazo. Hay 1314 claves únicas, sin ausencias ni extras ni desacuerdos en solapes. De 749 muertos descuento 5 por plazo. El denominador excluye 479 errores de compilación y conserva esos 5, otros 36 agotados, 46 supervivientes y 4 sin cobertura. Resultado neto 89,10 %.

SHA-256 de la fuente y evidencias locales del worktree

```
c7e351fc2694e2147e44de625b6c181492306da07e9a20c7968c359e8b5fadb3  eval/run.ts
ea8218d56224c4e0d35f92aad24ef48406f839e072ae618c09a1a9595f9d7b99  tmp_codex/salidas/inventario.json
811f7d26bd56f007e76ad7534d6a9ba553178519424b3b02180a64de99ccd37a  tmp_codex/salidas/m1-245.json
1ff3a23b3964c12b2fdb592c3c2b25f9172e4bf7ed68acb423e270840faf992c  tmp_codex/salidas/m231-339.json
f27f41acdb36e867517e21ba534d636b6791260ccf09e3563c0559957b3455b9  tmp_codex/salidas/m340-465.json
e6f70ecb78bfbef772e30e395be3c4f242f84dd26b0ba03713229f6a11fa9a52  tmp_codex/salidas/m466-598.json
83bafa9576c793458f30d2f87fe126e9851ec58192aaadcb968d53bbe179e01f  tmp_codex/salidas/m599-692.json
d92fec3c0ef5e538c09d3b11f595d83788b1a5aa0bc47378d875791725ac4258  tmp_codex/salidas/m693-821.json
c669ecdd0175749df48e85288313daaed5944c35c478410165f3f99e63699ff5  tmp_codex/salidas/m822-930.json
edfcc9a5d78d3706bc14cda7db36b1a4940e1e323d4495d7213bf7b750de8d00  tmp_codex/salidas/m931-1039.json
```

## Commit

feat(eval): F4-UNION, vincular retiradas y parada del redactor a cada intento

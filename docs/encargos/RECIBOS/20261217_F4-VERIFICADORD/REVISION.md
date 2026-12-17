# F4-VERIFICADORD

integrar la rama: SÍ
verificado: SÍ (374 focales, 3722 generales y una omitida, 755/835 y 31/32 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

## Comprobaciones y hallazgos

El autor obtuvo 3719 y cuatro omitidas. Repetí focal y general sin red. Producción y cota comparten 4000, sin cambio de mensaje, esquema, razonamiento, intentos ni juez. Repetí eurCost con el límite importado, techo por llamada y saldo simulado al suelo. Con las tarifas de e4846168 la llamada pasa de 12375 a 13875 microeuros. Una réplica de 105 casos tiene cota 10928880/3 + 105 × 1500 = 3800460 microeuros. Márgenes 199540, 0 y −1 frente a 4, 3.80046 y 3.800459 euros. Sin gasto ni autorización de medición.

D32 SÍ con P3 preexistente #0303. eval/run.ts:233-245 entrega la referencia tras esperar. Reproduje con un doble el envío de 4001 al mutar después de validar 4000. El verificador construye la petición directamente sin retenerla. Pendiente proteger el límite genérico.

## Mutación

Cotejé la fuente de cada informe y los inventarios por ambos extremos, operador, reemplazo y multiplicidad. En eval/run.ts los cinco tramos del RESULTADO cubren los 1314 sin huecos ni extras y coinciden en los 23 repetidos. Restan 835 tras 479 CompileError. Muertos 755, supervivientes 58, sin cobertura 4 y agotados 13 más 5 ocultos en Killed. Neto 90,42 %. En src/pipeline/verificador.ts, 72 menos 40 CompileError, 31 muertos y un superviviente, neto 96,88 %.

Huellas SHA256 de los informes locales cotejados

```
ad82674871fa5d4eba089055060b78a5eef56a39382bc5c7e11bd2a73d08ebae  mut-e-1-245.json
cea335ea3d1b8c9242c8489cd2c8dfd04feb9a5ab26ca4650b7eb155aa02dfa9  mut-e-231-488.json
dbb316f67b26a2ce7f3acdf9a0098f38585f103ea18f99a7789c3202928ee60b  mut-e-489-692.json
03f002ec59ea29eb4e0726a04f1320e3c5cff628a1c5871d0313d0befd367f98  mut-e-693-873.json
c6c465e9cd6649a1537e86c39292c026f12e43b200fabdc8a72b6a7e4fd0dbc4  mut-e-874-1039.json
3f04eee99870affa2291f40653655e291b4233e2bb16f8425dba9db428eec9b4  mut-v-1-81.json
9c6363aea1786187a9d36bb4529788d7758ace4e123ad20203a8ac40781817b8  inv-run.ts.json
420a2fa75391e3b24306ec77047c50a5bb0cea8e024c02dd72f63b99789328cd  inv-verificador.ts.json
```

## Commit

fix(pipeline): F4-VERIFICADORD, ampliar a 4000 tokens el límite del verificador y su cota

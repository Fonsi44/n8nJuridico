# F0-RESERVAS · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (138 pruebas focales, 2019 superadas y una omitida, 86/91 mutantes muertos, ambos diff limpios)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto y alcance de dos archivos. Stryker 94,51 % sin tiempos agotados. Faltan aserciones del texto de confirmación (74) y de las banderas del almacén de memoria (136, 139, 140 y 151). La contabilidad ordinaria, las carreras y el rollback pasan en Postgres.
- D32 P3 reproducido con Node. Una propiedad adicional enumerable toJSON en un cargo de 45 micros sustituye el importe por cero al serializar la copia con spread. La nueva conciliación eliminaría la reserva sin asentar los 45. También se copian metadatos ajenos al libro. La garantía de #0168 exige conservar íntegro el cargo confirmado.
- Primera devolución. Construir los registros solo con provider, model, inTok, outTok y micros calculados. Probar en Postgres que toJSON no se ejecuta y que un campo ajeno no se serializa, y exigir saldo y callback correctos. En las nuevas pruebas requerir también N8N_VERIFICAR=1.

Aprendido: nada nuevo

## Commit

fix(llm): F0-RESERVAS, conciliar reservas por identidad exacta

Pendiente de aislar la serialización del cargo confirmado.

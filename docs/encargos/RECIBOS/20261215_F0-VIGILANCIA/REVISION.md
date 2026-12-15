# F0-VIGILANCIA · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (104 pruebas focales, 2177 de producto con una omitida, 637/717 mutantes muertos, 88,84 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

D32 detectó y coordinación confirmó en eval/run.ts que la validación atribuye el bloqueo previo al primer caso antes de resolver el corte de réplica. Cubrir la ruta habitual y busqueda sin iniciar la validación. El bloqueo durante la validación debe seguir atribuido a su caso. Cotejados los 1113 mutantes del archivo, 396 errores de compilación y cuatro tiempos agotados sin crédito. El tramo 271-384 queda bajo el umbral por separado.

Aprendido: nada nuevo

## Commit

fix(eval): reconocer bloqueos previos del BOE antes de validar

Pendiente de reparar la atribución.

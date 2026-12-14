# F4-RANGOS · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (30 pruebas de clasificación y cliente, 10 locales con PostgreSQL, 1950 del núcleo con una omitida y mutación)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Evidencia y límites

Revisión independiente conforme con el código. Repetí la sonda de ENCARGO, líneas 26-39, con los cuatro órdenes correctos y sin mutar la entrada. Pasaron los diez casos del conector local con la puerta producto, incluidos los dos cortes del orden B,Z,C,A. En src/sources/boe/parse.ts solo cambia la entrada exacta de Ley Orgánica. Mantiene el desempate de T66. Sin P1, P2 o P3 adicional.

rangos-mutacion.json coincide con la fuente. 233 identificadores, 152 muertos, siete supervivientes y 74 errores de compilación. Sin tiempos agotados. 152/159, 95,60 %. Repetí la puerta general sin mutantes y verifiqué los informes existentes.

#0016 queda abierta. La clase de búsqueda no expresa una jerarquía jurídica. La sonda no demuestra recuperar el caso histórico ni permite atribuir su pérdida a una causa única.

Dictamen único en tmp_codex/salidas/rangos-independiente.md. Comprobaciones de coordinación en tmp_codex/salidas/coord-* del árbol revisado.

Aprendido: nada nuevo

## Commit

fix(boe): F4-RANGOS, clasificar Ley Orgánica junto a Ley en las búsquedas

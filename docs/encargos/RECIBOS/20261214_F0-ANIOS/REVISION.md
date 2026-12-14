# F0-ANIOS · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (78 focales, 2038 pasan y una omitida, 255/255 mutantes cotejados por tramos, diff limpio)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos y comprobaciones

- META correcto. Repetición completa de mutación interrumpida por el límite de 280 s. Cotejé los cinco tramos del recibo con la fuente y el multiconjunto de la instrumentación completa independiente. 193 muertos, 35 descartados por compilación, 26 supervivientes y un error de ejecución. Incluso contando este último en el denominador se alcanza 87,73 %.
- D32 P2 reproducido. «SMI 2018 o 2019 euros» admite 2018-01-01. Debe conservar la ambigüedad. «Alquiler de 3000 €/mes en 2015» rechaza 2015-07-12, que main admite. También afecta al sufijo anual y al decimal.
- D32 P3 reproducido. «Multa de hasta 3000 euros» rechaza hoy aunque hasta introduce un límite cuantitativo. Primera devolución para cubrir las tres familias con propiedades y controles de fechas y artículos.

Aprendido: nada nuevo

## Commit

fix(plan): F0-ANIOS, distinguir fechas de cantidades y referencias a artículos

Pendiente de reparar las alternativas, tarifas por período y límites cuantitativos.

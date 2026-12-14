# F4-PALANCASEB

integrar la rama: NO
verificado: SÍ (contraste independiente y devolución de las 16:09, diff 823cf83c y seis rutas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

P2 #0123. eval/gasto.ts:102-112,328-331 adelanta lecturas del consumo que usa src/llm/anthropic.ts:104-113,138-140,190. El control sintético control-lecturas.sh en tmp_codex/salidas/coord-relevo/coste-replica dio rc 1. Con getter 10 y después 0, sin observación cobra 4 µ€ y con ella cobra 3 µ€ y acredita 10. Si el segundo acceso lanza, pierde la liquidación. No hay evidencia de incidencia real.
P3 #0124. eval/run.ts:149-151 relee system aun sin observación y puede rechazar lo que la base delegaba.

La sesión venció con 143. RESULTADO pendiente, mutación de run y cli incompleta. No atribuir el JSON de gasto a run. Rehacer en EC observando los primitivos en el punto de cargo, sin variar lecturas, promesas ni cobros. Repetir las cuatro regresiones y el control independiente.

Aprendido: nada nuevo

## Commit
docs(encargos): devolver la observación que altera el cargo

Conservar el acumulado para reparación y exigir una nueva comprobación al terminar.

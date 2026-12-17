# F4-HECHOSE

integrar la rama: SÍ
verificado: SÍ (331 focales, 3776 generales y una omitida, mutación neta mínima 89,08 %)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: nada nuevo

Cotejé los ocho archivos contra el parche. El verificador recibe la pregunta original, los turnos de usuario entre los últimos seis mensajes y la evidencia en JSON. La ficción de firma establece equivalencia. El observador sintético separa planificación, verificación y redacción y conserva las 136 filas. Los ocho pares se distinguen al verificar. Redacción e implicación aún reciben la autónoma y pueden perder un hecho legítimo.

Autor en tmp_codex/salidas del worktree, focal.txt 331/331 y general.txt 3773 aprobadas y cuatro omitidas. Repetí los cinco archivos y verificar --sin-mutantes en cola compartida sin descargas. En tmp_codex/salidas/mesa16/he17.check, 331/331 y 3776 aprobadas con una omitida sobre 3777. No atribuyo causa a las tres omisiones adicionales del autor.

Cotejé las fuentes y los inventarios con multiplicidad de los cuatro informes. Sin muertos de motivo vacío ni por timeout implícito. run 253/277 con 20 agotados, diagnóstico 212/238 con cinco sin cubrir. Verificador inicialmente 29/36 con seis agotados. La repetición íntegra mut-ver2 con 60000 ms por mutante dio 35/36 por sí sola, sin sumar ejecuciones.

D32 SÍ con #0323 P3 en eval/diagnostico-hechos.ts:193. El observador no exige el rol del mensaje, cubierto en tests/pipeline/run.test.ts:938. Sin medición real ni conclusión sobre P0 o cobertura.

## Commit

fix(pipeline): F4-HECHOSE, distinguir el deber jurídico del hecho acreditado

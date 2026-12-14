# F4-HECHOS · Diagnóstico de hechos ausentes

integrar la rama: NO
verificado: SÍ (sonda 136/136, focal 446/446, cotejo del JSON y reproducción de dos defectos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Hallazgos

- P1 #0134 en eval/diagnostico-hechos.ts:205-209 y 221-222. Al cambiar únicamente la devolución de R con implicación activa a la regla citada, el instrumento compara contra el borrador esperado. Si R responde sin cita, la auditoría corta antes de I según src/pipeline/run.ts:311-318. El diagnóstico exige I igualmente. Los dos recorridos dan Ensayo sintético incompleto. Observar el texto efectivo y la decisión de auditoría, probar ambos casos antes de la respuesta final.
- P2 #0135 en eval/diagnostico-hechos.ts:154-163. Al suprimir el último salto del flujo SSE se aceptan 136 filas. Comprobar el delimitador de src/server/sse.ts:2-4 antes de recortar. Probar truncamiento y ausencia de resultados parciales.
- Sin P3 adicional.

## Reproducción y alcance

En el worktree ejecuté el bloque env -i del ENCARGO y la orden focal de nueve archivos. Ambos rc 0. Coinciden las 68 filas por canal, 16 P0 por canal, cuatro pares de conclusiones opuestas aprobadas y cuatro rechazos genéricos, sin red. Repetí el bloque de tmp_codex/salidas/f4-hechos-independiente.md líneas 91-123 en memoria. Obtuve base 136, regla y sinCita incompletos, sseTruncado 136.

El JSON de eval/diagnostico-hechos.ts coincide con la fuente. 202 muertos, 18 supervivientes, dos sin cobertura y 136 errores de compilación, sin agotados ni errores de ejecución. 202/222 = 90,99 %. La tasa no resuelve los defectos de observación. En F0-BATERIAS se debe separar abstención correcta de explicación visible del hecho ausente. Estos controles sintéticos no estiman la tasa del chat en casos ciegos.

Aprendido: nada nuevo

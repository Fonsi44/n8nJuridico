# F4-PALANCASUC

integrar la rama: NO
verificado: SÍ (214 focales, 3803 generales y una omitida, 139/154 netos)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: [[trampas-encargos]]

## Comprobaciones y hallazgos

El autor obtuvo 3800 y cuatro omitidas. Repetí focal y general sin red. Fuente e informe coinciden. De 315 mutantes, 161 CompileError, 139 muertos por pruebas, 14 vivos y un agotado. Las dos sondas de UB ya no ejecutan el getter ni admiten el proxy.

P2 D32 reproducido con sondaUC17.cjs en eval/observacion-articulo.ts:132-136. Una respuesta Uint8Array pasa por la huella y dispara el getter trim en el análisis antes de la invalidación. Obtuve ErrorOrdenArticulo, una lectura y cierre inválido. Validar cadena bien formada en ambos intentos antes de calcular huellas.

Además de fuente y prueba, codex.diff incluye tres documentos de UB que dejé para consulta al preparar UC. RESULTADO y diff coinciden con los de a7cbd5a5 y REVISION es previa a incluir el enlace D21. Se descartan las tres secciones al recuperar UD. Regla ampliada a todas las fronteras en 20261217-064103-regla-ud.md.

## Commit

docs(encargos): devolver PALANCASUC por la lectura previa a validar la respuesta

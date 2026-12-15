integrar la rama: NO
verificado: SÍ (resultado_md, cuatro rutas autorizadas, lint, 60 pruebas focales y 367 de herramientas con GIT_DIR inválido aplicando temporalmente la corrección de la prueba de 0419255 y retirándola después)

## Hallazgos

- P2. En ganchos.mjs, líneas 63 a 76, se confunden dos redirecciones de Bash. Se pueden descartar órdenes posteriores.
- P2. normas.mjs ya retira cuerpos y terminadores en ambas entradas. ganchos.mjs vuelve a buscar el terminador en el texto recortado y puede perder órdenes. El tratamiento de cada cuerpo debe ocurrir una sola vez.
- P2. programaBash (86 a 96) omite opciones con signo positivo antes del programa literal.
- P3. La clasificación de valores en 99 a 117 omite abreviaturas inequívocas y puede confundir datos y opciones.
- El informe focal corresponde a los bytes entregados. 520 eliminados, 84 supervivientes y 30 agotados de 634 dan 86,09 % al excluir agotados de ambos términos. La ejecución estándar de mutación quedó bloqueada en la base anterior. No acredita la aceptación.

Solicitada F con corpus común de regresión para las dos sesiones. #0154 sigue abierta.
Aprendido: nada nuevo

La página ganchos.md del intento no se integra. En F documentar el contrato único del tratamiento de redirecciones.

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Commit

docs(encargos): devolver H16-GANCHOSD por pérdida de órdenes al procesar redirecciones

Las pruebas existentes pasan, pero el análisis puede omitir órdenes al retirar dos veces el mismo cuerpo.

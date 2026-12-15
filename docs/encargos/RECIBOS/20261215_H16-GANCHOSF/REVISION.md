integrar la rama: NO
verificado: SÍ (entrega, cinco rutas, diff idéntico al índice, lint, 73 focales y 387 de herramientas con GIT_DIR inválido, verificar sin mutantes con 2202 pasadas y una omitida)

## Hallazgos

- P2 en herramientas/lib/ganchos.mjs, líneas 63 a 71. El descriptor numérico de la redirección se toma por el programa y se pierde la decisión sobre el ejecutable real.
- P2 en las líneas 63 a 66. El operador de una redirección contigua pasa al delimitador del heredoc. Se pueden consumir órdenes posteriores al terminador real.
- P2 en las líneas 113 y 139 a 145. Un valor opcional unido de firma se interpreta como grupo de opciones. Puede consumir la opción siguiente.
- Reproduje los tres casos como datos inertes en evaluarBash y evaluarBashCodex. El corpus de coordinación de 118 entradas da 56 decisiones incorrectas de 236. La regla de rediseño tras dos devoluciones y el corpus están en tmp_codex/mesa-resto/regla-0154.md y propiedades-0154.mjs. #0154 sigue abierta.
- El JSON focal corresponde a los bytes entregados. Sin contar los tiempos agotados en ninguno de los dos términos, ganchos.mjs queda en 573/661 (86,69 %, 32 agotados) y normas.mjs en 619/1197 (51,71 %, 4 agotados). La orden general volvió a agotar 280 segundos con 26 de 1894 en el último avance. El subconjunto de funciones no acredita la puerta por archivo.

Se conserva el árbol de F por #0207. Las pruebas de cobertura de normas se separan de la nueva reparación.

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)
Aprendido: [[ganchos]]

## Commit

fix(ganchos): distinguir redirecciones y valores de opciones en D18

La decisión de ambas sesiones debe conservar los programas posteriores al cuerpo de un heredoc.
La revisión de las pruebas de herramientas y mutación exige devolver esta versión.

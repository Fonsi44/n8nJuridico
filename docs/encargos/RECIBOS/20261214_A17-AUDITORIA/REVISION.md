# A17-AUDITORIA · Decisiones y cambios hasta 5c4b6f1

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ
dictamen: 0 P1, 4 P2 y 5 P3 en el rango

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance de la confirmación

La auditoría y su cobertura permiten avanzar D33 hasta
`5c4b6f1c9f9f2a6af155a2661c237141953750b4`, partiendo de
`8eb6fd2fd8d0335d78837afcff308cc4c380d545`. Los cambios posteriores,
incluidos el prerregistro y la decisión de la beta, requieren su propia auditoría.
El encargo fue revisado por `d32_a17_encargo` y la entrega por
`d32_a17_resultado`, dos sesiones independientes de Codex sin contexto.
La segunda comprobó los 22 OID, la puerta de verificación en memoria,
el tiempo despierto, el caso de reutilización, el desbordamiento de plazo
y las dependencias de MFA. Coincidimos en el dictamen y en sus límites.

META con rc 0, sin vencimiento, 863 s y resultado presente. Cotejé
el árbol en esa punta, sin cambios de índice ni ficheros versionables,
parche vacío y resultado idéntico al del recibo. Huellas SHA-256 del encargo
`e7b9cdac78ab939dbe7f00130e6d48b24062602b8a7616cdc2e8602ce2af25a6`
y del resultado `ec9995a84d9607ecdd8e99d80d6638ec47e7ad6626c74e6cedf5b5cfdccd0273`.

Repetí la clasificación con `commitsDelRango` y `pendientesDeAuditar`.
Comparé los 36 commits con `git rev-list --reverse`, los 22 pendientes en
orden con el encargo y la tabla del dictamen y sus capturas con cada
`git show`. Hubo 14 excluidos, cero mixtos y cero tandas pendientes.
`git diff --check` del rango dio 0 en herramientas, conocimiento y los dos
archivos de dependencias web. La evidencia de recargas, gasto histórico,
arranque de servicios y referencias normativas se limita a fuentes locales.
No se repitieron operaciones externas o de pago.

## Pruebas y asignación a Claude

Revisé el código y repetí en el árbol de auditoría, con entorno aislado
y `GIT_DIR=/nonexistent`, los guiones `node tmp_codex/salidas/pruebas.mjs`,
`node tmp_codex/salidas/cierres.mjs` y `/bin/bash tmp_codex/salidas/residuo.sh`.
Los tres dieron 0 al reproducir los contrastes. Se simularon reloj, procesos,
operaciones de Git, Docker y estados de la tabla. El gancho recibió texto
de ensayo. Ninguna acción representada por ese texto se ejecutó.
Para A17-09 confronté las líneas 15–16 de la página de conservación y la 9
de su ficha local. Las nueve incidencias están en projectmem y avisadas a Claude.

| Dictamen | Seguimiento | Comprobación de coordinación |
| --- | --- | --- |
| A17-01 P2 | #0113, continúa #0071 | Con un solo reposo, 3.500 y 15.500 ms frente a 40.500 despiertos. El plazo de 30 s sigue abierto. |
| A17-02 P2 | #0114, variante de #0093 | Un recibo viejo permite pedir la retirada de la misma rama y ruta reutilizadas por otro pendiente. Rama cambiada y bloqueo sí lo evitan. |
| A17-03 P2 | #0115, variante de #0095 | Dos formas de la orden de prueba reciben denegación y dos con ruta absoluta quedan sin decisión. |
| A17-04 P2 | #0116 | Los cuatro destinos del dictamen se ofrecen en la simulación con reparación de MFA en curso y QR pendiente. |
| A17-05 P3 | #0117, variante de #0074 | Cierre a 8 s con tope de 6 s. Lanzador con vencimiento y rc 0, pesado también devuelve 0. |
| A17-06 P3 | #0118, variante de #0072 | La conversión a milisegundos desborda después del arranque simulado. No se demostró un proceso real abandonado. |
| A17-07 P3 | #0119, variante de #0097 | La selección explícita sin valor o vacía cae en el lote automático. Con lote vacío devuelve 0 sin revisor. El control de solo pruebas da 2. |
| A17-08 P3 | #0120 | Un inventario de volúmenes simulado falla con rc 1 y el guion anuncia limpieza. No hay prueba de residuos reales de aquel ensayo. |
| A17-09 P3 | #0121 | El resumen omite el riesgo para el secreto y la ventaja indebida que condicionan la abstención según la ficha de EGAE 51.4. |

Los originales #0070 y #0073 tienen respaldo para clientes actualizados.
El control de #0094 sí fuerza F0-BATERIAS en F6 y E5. El inicio ausente de
#0096 se omite y el ilegible da aviso. El control de #0098 elige la raíz
exterior. El Plan 5 mantiene F0-FUENTES en curso hasta la auditoría de
Claude (#0099) y 193e8dc corrigió el presupuesto de #0100. Los casos
residuales anteriores quedan abiertos aunque se corrigieran los ejemplos
iniciales. No se ha modificado ningún control ni el tablero.

## Protección de las pruebas

Antes de avanzar revisé 17 recibos de auditoría y 189 inicios. Solo existe
el árbol de A17 y el par de rama y ruta es único. Las ramas A11 a A14,
integradas y sin árbol, quedan fuera de la selección de cierre. Verifiqué
HEAD, pertenencia a main, ausencia de lanzamiento, índice y directorios
ignorados. Además de las dependencias instaladas, A17 conserva
`tmp_codex/`. Copié sus 120 archivos sin enlaces en el principal bajo
`tmp_codex/salidas/coord-relevo/a17/A17-AUDITORIA/` y comparé las rutas,
tamaños y huellas con el original. SHA-256 del inventario
`8d62f1bb6ae096264582b353531a60ed01a069010e05139bdc6700d06460ef5c`.
Los comandos del resultado se refieren a la raíz del árbol original.

Aprendido: nada nuevo

## Commit

docs(recibos): revisar A17 hasta 5c4b6f1 y asignar a Claude nueve incidencias

Conservar la evidencia de las decisiones auditadas y distinguir los casos residuales.

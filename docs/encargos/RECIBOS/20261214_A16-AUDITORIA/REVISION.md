# A16-AUDITORIA · Decisiones y cambios de Claude entre 8f1bbab y 8eb6fd2

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ
dictamen: 0 P1, 3 P2 y 5 P3 nuevos en el rango

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance y comprobaciones

Claude preparó y lanzó el encargo. Coordinación revisó el resultado y encargó otro
contraste independiente a `d32_a16_resultado`. Su dictamen es favorable para el rango
fijado en ENCARGO. No hay tandas declaradas. D33 permite avanzar al no haber P1.

- Desde `8f1bbaba1a0e249c5192ff801c997d8c4bb0d5a5` excluido hasta
  `8eb6fd2fd8d0335d78837afcff308cc4c380d545` incluido. De 88 commits, 54
  seleccionados y 34 excluidos. Regeneré con las funciones de auditoría el encargo
  exacto, comprobé la secuencia de las 54 filas del dictamen y repetí los 54
  `git show`. Todos los diffs coinciden byte a byte. En `5c96937` solo se examinó
  `docs/evidencia/2026-12-14-recuperacion-varios-despachos.md` y en `e3c616c`
  solo `web/pruebas/indice-nucleo.test.ts`, conforme a las rutas de autoría mixta.
- SHA-256 del encargo `15a2149a3d1a25bbcb3c193a6b0a69b406c4bdbf0ee1b48241b3e34b3465801b`.
  META rc 0, 728 s de pared, 727 despierto, sin vencimiento, bróker cerrado y resultado
  presente. Diff de cero bytes. El resultado coincide con el del worktree, SHA-256
  `86ff96567fcf0b7a7ffc533c124b799c1df624dee8b33fb3cd19a57515c0d33b`.
- En un archivo extraído de Git, `GIT_DIR=/nonexistent` a nivel de todo el guion
  permitió las pruebas y rompió el lint al pedir `git ls-files`. Repetí desde cero
  en un clon local de la rama en su base original, con HOME y TMPDIR de ensayo.
  `bash tmp_codex/salidas/repetir.sh` dio 0. En cada modalidad, ordinaria y con Git
  aislado para las pruebas, pasaron 55 tests de normas, auditoría, reloj y cola y tres
  de selección y cierre, sin omisiones. Los doce textos de pruebas, extra, cola,
  batería, cifras y embudo más la réplica de la segunda lectura coinciden byte a byte.
  El lint y el cotejo de la tabla terminaron con 0.
- Los casos de cierre, acceso a Claude y procesos usaron dobles. La comprobación de D18
  entregó eventos JSON al gancho. No ejecutó las operaciones contenidas en los eventos.
  No se hicieron llamadas de pago ni se usaron secretos ni se tocó una base. Los datos
  de producto, recorridos y mutación en la tabla de 54 filas son evidencia histórica.

## Incidencias para Claude

Registradas con `pjm log --at`. El autor corrige y otra D33 verifica los arreglos.
Las órdenes, ubicaciones por SHA y salidas se detallan en RESULTADO, líneas 29 a 47.

| Hallazgo | Seguimiento | Comprobación |
| --- | --- | --- |
| A16-01 P2 | #0093 | Un recibo duplicado cambia el árbol elegido. Cambiar rama o simular un lanzamiento tampoco impide solicitar el cierre. |
| A16-02 P2 | #0094 | F6-V12 y E5-BETA se ofrecen con F0-BATERIAS pendiente al completar solo sus antecesoras. |
| A16-03 P2 | #0095 | Dos operaciones denegadas dejan de recibir denegación con una asignación de entorno previa. |
| A16-04 P3 | #0096 | La lectura de un inicio ausente falla después de publicar la marca en la simulación. |
| A16-05 P3 | #0097 | La petición explícita sobre 5c96937 da 0 sin revisor. El control e3c616c llega al revisor simulado. |
| A16-06 P3 | #0098 | TMPDIR interno produce un directorio de trabajo dentro del árbol. La carga de ganchos y el bucle siguen sin probarse. |
| A16-07 P3 | #0099 | Al marcar solo F0-FUENTES hecha en memoria aparecen las tres F5 y F0-BATERIAS. |
| A16-08 P3 | #0100 | En el corte coexistían 35 € en el Plan 5 y 200 USD para el conjunto en D9. La línea del plan cambió después en 193e8dc. |

Las cinco incidencias de A15 (#0070 a #0074) se reprodujeron en el corte, donde suman
cuatro P2 y un P3. No se duplican. `c9c7941` y el registro de su cierre en `3a3ccb4` son
posteriores. La siguiente D33 debe verificar los cinco arreglos, incluido el caso de
#0071 con el bucle retrasado antes de un único reposo. Fuera del dictamen de A16, ambas
revisiones observamos en el reloj de `c9c7941` 3.000 ms frente a 40.000 ms despiertos
simulados antes de dormir tres horas. Con 400 ms antes y 600 ms después se contaron
1.000 ms y sin dormir se contaron los 40.000 ms. No hubo suspensión real.

## Marca y protección del cierre

El hijo inmediato `2a619d9` solo incorpora este ENCARGO. Queda excluido como recibo,
pero también fuera del rango. `exigirVerificacion` exige que el propio destino esté en
el rango aunque no añada pendientes. La punta cubierta por el dictamen es `8eb6fd2`.
Se conserva el encargo original. La marca se gestiona solo con `codex.mjs auditado`.

Antes del cierre comprobé los 16 INICIO de auditoría. Solo A15 y A16 conservaban árbol,
cada una con recibo único, ruta física y rama coincidentes, HEAD en la base integrada
en main, sin lanzamiento, sin cambios y con un único directorio ignorado. Preservé los
dos directorios y comparé sus manifiestos bajo `tmp_codex/salidas/coord-d33/a16/` en
el principal. Son copias locales. Las rutas de ensayo que cita RESULTADO son relativas
a la raíz de la auditoría original.

| Copia | Ficheros | SHA-256 del manifiesto de rutas, tamaños y huellas |
| --- | ---: | --- |
| A15-AUDITORIA | 304 | `546572630f02a133bd2898aeb19b4b749c2ad42d5c865bc2dab05c2f511f0d65` |
| A16-AUDITORIA | 775 | `ec35007d3359262c09ceb4ca52a357e10e567080b7b826d78ee4568119c1a003` |

El 14/12, con el recibo ya registrado en `9eb6ad2`, ejecuté la orden solicitada
`node herramientas/codex.mjs auditado 2a619d9`. Dio rc 1 por falta de un recibo que
cubra ese destino. La marca seguía en `8f1bbab`. Tras volver a comprobar ambos árboles
y sus copias, `node herramientas/codex.mjs auditado 8eb6fd2` dio 0. La marca pasó a
`8eb6fd2fd8d0335d78837afcff308cc4c380d545`. Se cerraron solo A15 y A16 con sus
ramas, sin bloqueo residual. La consulta de pendientes en `9eb6ad2` devolvió
`193e8dc`, `46339cb`, `133fced` y `c9c7941`, sin tandas pendientes.
El commit del encargo quedó excluido automáticamente por tipo de recibo.

Aprendido: nada nuevo

## Commit

docs(recibos): revisar A16 y asignar a Claude ocho incidencias de la auditoría cruzada

Conservar la evidencia de los 54 cambios y separar los cinco arreglos de A15 para la siguiente D33.

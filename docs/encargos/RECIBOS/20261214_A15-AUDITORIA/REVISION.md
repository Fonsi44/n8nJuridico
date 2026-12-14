# A15-AUDITORIA · Revisión parcial de D33

integrar la rama: NO (auditoría de solo lectura)
verificado: SÍ
dictamen: 0 P1, 4 P2 y 1 P3 en `35e587e`

Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance

El propietario pidió los cambios de Claude en `d70606b`, `c301904`, `4704391` y `35e587e`.
Comprobé cada uno contra su padre. El último parte de `09d794d`, que queda fuera del dictamen.
La base del worktree es `8ae1f33`. Los revisores independientes fueron `d32_a15_encargo`
y `d32_a15_resultado`. El primero comprobó la selección antes del lanzamiento. El segundo
reprodujo los cinco casos del informe con el código de las revisiones en memoria.

El encargo coincide con la huella de META. Ejecución de 551 s, salida 0, sin vencimiento, bróker
cerrado y entrega presente. El resultado local y el del recibo son idénticos, con SHA-256
`2f0934838d2f6abd701a8ba858e84e0f087686a2064523064f0cc045291b2105`.
El diff tiene cero bytes y el árbol de auditoría está limpio.

## Comprobaciones

- Extraje de Git copias independientes de las cuatro revisiones y del padre del último cambio.
  Contrasté los archivos con los del auditor. Repetí en una copia aislada de sus ensayos
  `GIT_DIR=/nonexistent sh tmp_codex/salidas/repetir.sh`. Salida 0. Coinciden byte a byte
  las primeras 51 líneas con `normal.txt`. Aparte, pasaron los 51 tests de normas, reloj
  y cola sin omisiones. Los guiones y los resultados de ensayo quedan en el worktree de
  auditoría. Mi repetición local queda en `tmp_codex/salidas/coord-d33/contraste/`.
- La pausa en el Plan 5 era una instrucción operativa. Ninguna de las 19 candidatas ofrecidas
  pertenecía a las familias pausadas ni a sus dependientes. Cambiar los seis estados en
  memoria bastaba para ofrecerlas. Se preservó la evidencia de las ramas retiradas.
- En ambas revisiones de ganchos se confirmaron 18/18 decisiones puras y los eventos simulados.
  La prueba en vivo documentada se limita a la sesión aprobada del checkout principal.
  El relato de 624 órdenes, la confianza de los worktrees y la entrega de `apply_patch` no
  quedaron comprobados por esos ensayos. No se repitió ninguna orden denegada.
- Simulamos tiempo, procesos y señales. La cola de prueba usó tickets aislados. No se suspendió
  el equipo. La cola homogénea respetó los dos puestos y la espera del exclusivo. Las
  simulaciones terminaron sin tickets ni temporizadores pendientes.

## Hallazgos registrados

Claude es responsable de las cinco reparaciones. La siguiente auditoría comprobará los arreglos
según D33. No se modificaron las herramientas ni los controles.

| Caso | Gravedad | Incidencia | Evidencia contrastada |
| --- | --- | --- | --- |
| A15-01 | P2 | #0070 | Con margen, dos activos y el cliente del padre en último lugar se admiten tres trabajos. Con el nuevo al final, el tercero espera. |
| A15-02 | P2 | #0071 | 1.785 s normales y un salto puro de 3 h vencen el plazo de 1.800 s. 40 s sin lecturas aportan solo 15 s. La misma aproximación afecta a la inactividad. |
| A15-03 | P2 | #0072 | Un plazo no numérico queda sin corte efectivo. El cierre simulado a los 60 s figura en plazo. |
| A15-04 | P2 | #0073 | El primer cliente con máximo −1 deja esperando a ambos tras cinco sondeos. Con 2,5 entran tres. |
| A15-05 | P3 | #0074 | Un plazo de 6 s y cierre a 8 s dan salida 0 y `vencido=false`. El padre cortaba a los 6 s. |

Coordinación observó también tres trabajos activos durante la verificación de G-BARRIDO,
con clientes de distintas versiones. Esa observación aislada no establece orden de admisión
ni causa de los cortes anteriores. El contraste por orden de entrada procede del ensayo.

## Marca de D33

`AUDITADO_HASTA` se conserva en `8f1bbab`. El dictamen sin P1 acredita los cuatro cambios
solicitados. Hasta `35e587e` hay 18 commits pendientes según `pendientesDeAuditar`. Faltan 13
anteriores al rango y el intermedio `09d794d`. La comprobación de `exigirVerificacion` exige
un recibo que cubra y enumere todos los pendientes. `node herramientas/codex.mjs auditado 35e587e`
devolvió 1 por esa falta de cobertura. Comprobé de nuevo la marca y la ausencia de bloqueo
residual. No se atribuye ninguna tanda a A15.

Aprendido: nada nuevo

## Commit

docs(recibos): registrar la auditoría parcial A15 y sus cinco incidencias

Conservar la evidencia de los cuatro cambios y las cinco reproducciones. La marca espera
la revisión del resto de pendientes. Precisar además dónde debe recibir GIT_DIR el proceso
que ejecuta las pruebas del motor.

# P1-INVITACION-UIB · Revisión de coordinación

integrar la rama: SÍ
verificado: SÍ (codex/invitacion-ui sobre 76d9e67, 6/6 recorridos focales y 146/146 completos en el worktree)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Alcance e independencia

- Antes del lanzamiento, `d32_invitacion_b_lanzar` contrastó la reparación con el plan 8, el diseño,
  la especificación, el código y el fallo del primer recibo. Huella del encargo
  `fe99670c63e2357102957c70d33cfeba96569b860b77e37cf4f01c544d834062`, coincidente con META.
- Antes del dictamen, otra sesión sin contexto, `d32_invitacion_b_resultado`, contrastó plan, especificación,
  índice, recibo, recorridos y mutación. Dictamen favorable. SHA-256 del índice y de `codex.diff`
  `a18ada033e8eed57eb333254fb338fb9accffbb1ba3a12c627f351595155378c`.
  META indica salida 0, resultado presente y bróker cerrado. Solo las cuatro rutas autorizadas.
- Los componentes son idénticos a los de la primera entrega. Se añaden las dos regresiones en
  `cuenta-invitaciones-ui.test.tsx:208-231,342-355`. La revisión del formulario en
  `expedientes.spec.ts:101-116` limita la consulta de la alerta y mantiene su texto completo. Se verifican
  campo vacío, retirada, actividad, desaparición de la colaboración y cierre del segundo contexto.
  No se relajan las comprobaciones de permisos ni los 404.

## Verificación de coordinación

- Repetí todas las órdenes de Tests. La compilación de la entrega era posterior a los componentes.
  Enlacé el entorno de main solo para Playwright y retiré el enlace. Los listados y las ejecuciones en
  `tmp_codex/salidas/coord-e2e.LqknTc` dieron salida 0. Seis casos en cinco archivos y 146 en treinta.
  Pasaron los seis (`seis.log:19-21`) y todos los de la suite (`completa.log:161-163`), sin omisiones.
  El caso de pantalla de `expedientes.spec.ts:64` completó las dos sesiones en ambas ejecuciones.
- `tmp_codex/salidas/coord-web.5uBdpB`, entorno de verificación retirado. Vitest 63/63 en tres archivos,
  454/454 en 51. Tipos, lint, compilación y mutación por cola a cero. Las fuentes de ambos informes de
  mutación coinciden con el índice. La entrega dio 88/90 y 103/105 sin agotados.
- En la repetición, Equipo tuvo 87 eliminados, dos supervivientes y un tiempo agotado (id 52, línea 95).
  Da 87/89 sin tiempos y 87/90 (96,67 %) incluso manteniendo ese caso en el denominador. Invitaciones dio
  104/106 (98,11 %). Cero sin cobertura o eliminados por espera de Vitest. Se excluyen 44 errores de
  compilación y uno de ejecución (id 147, limpieza al desmontar). El 149 pasó de error de ejecución a
  eliminado por una aserción. No se cuenta ningún error como acierto.

## Hallazgos

- Resuelto el P2 de la primera entrega. #0051 y #0062 pueden cerrarse al integrar esta rama.
- Los cuatro supervivientes coinciden. En Equipo, la rama de JSON inválido (38) recibe null o undefined
  y ambas fallan el esquema. El campo email normaliza los espacios que retira la línea 113.
  Las dependencias de efectos en Invitaciones (36 y 88) son constantes durante el montaje o corresponden
  al único código de ese diálogo. El nuevo test por fila elimina los mutantes del rol y el reintento
  cubre la retirada del aviso. No se declara equivalencia fuera de ese ciclo de vida.
- Se reutilizaron dependencias sin reinstalar. La descarga histórica del primer intento queda registrada
  aparte en #0050 y #0061. Las pruebas no acreditan el comportamiento de proveedores externos.

Aprendido: [[trampas-encargos]]

## Commit

feat(cuenta): P1-INVITACION-UIB, mostrar y canjear la invitación antes de dar acceso

El titular comparte el código una vez y la cuenta destinataria lo acepta con su propia sesión.
La pantalla comprueba el rechazo del segundo canje y la retirada del acceso en ambas cuentas.
Vitest 454/454, Playwright 6/6 y 146/146. Ambos componentes superan el 85 % sin tiempos agotados.

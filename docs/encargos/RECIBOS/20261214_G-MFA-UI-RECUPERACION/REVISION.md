# G-MFA-UI-RECUPERACION · Revisión de coordinación

integrar la rama: NO
verificado: SÍ (parche de 76d27ac contrastado, fallo reproducido en jsdom con peticiones sintéticas)
Revisado por Codex coordinador (D7 relajado, pendiente de auditoría de Claude)
D32 sustituido por revisión independiente de Codex (propietario, 14/12)

## Dictamen y evidencia

META con salida 0, RESULTADO presente y ejecutor cerrado. Las cinco rutas del índice coinciden
con el parche `745ab192198bd4f3e6939d86318c52051691f0aee895ba445f89127be21b5769`.
El encargo de huella `36e8e7f362f2b18e6853c9a9755db86f1ad9f39071f861c0ebf02c71808c6d09`
pasó la revisión independiente de `d32_mfa_ui_lanzar`. Tras la entrega el dictamen independiente
de `d32_recuperacion_resultado` coincide con el de coordinación. Plan 3, segundo factor,
aislamiento por cuenta y control de las sesiones. Devolución y correcciones ya comunicadas a la
mesa el 14/12. Se conserva el índice íntegro de A como base de G-MFA-UI-RECUPERACIONB.

1. P1. En `SegundoFactor.tsx:410-430,345-355` un 503 tras enviar el código permite reintentar
   y cancelar con DELETE de sesión. Al confirmar alta o sustitución se conserva la clave visible.
   El servidor puede confirmar en `web/lib/bd/conexion.ts:58-60` antes de publicar las cookies
   en `web/lib/cuenta/sesion.ts:50-59` y aun así acabar en 503 en
   `web/app/api/cuenta/mfa/route.ts:9-14`. La prueba de `cuenta-mfa-ui.test.tsx:436-459`
   exige el reintento y oculta ese resultado incierto. Repetí desde web con
   `TSX_DISABLE_CACHE=1 node --import tsx -`, StrictMode y la sonda de la petición de reparación,
   con siete respuestas 503 simuladas. Siete cancelaciones emitieron un DELETE cada una.
   D32 obtuvo 503 al simular la transacción y fallar la publicación de la cookie con la
   ruta y el código de sesión reales. Reprodujo preparar, confirmar, volver a confirmar y
   DELETE, y comprobó también 502 y 504 en alta. Sin cuentas ni cookies de usuarios.
2. P2. En `SegundoFactor.tsx:33-41` la política de redirección efectiva de la petición es
   `follow`, comprobada con Request sin red. Un 307 o 308 podría reenviar el código. En el
   ensayo previo, una respuesta final con redirected=true y 200 completó el acceso, y con 401
   permitió reintento. Impedir el seguimiento en los envíos de código y tratar el rechazo
   de transporte como incierto. Conservar los rechazos definidos y la preparación sin código.
3. P2. En `SegundoFactor.tsx:368-374,426-430,457-471` el observador solo ve el valor final
   de open. En jsdom cerré y reabrí el mismo diálogo en el mismo turno con fetch o JSON pendiente.
   Ninguna de las cuatro señales se abortó. Hubo dos lotes y dos continuaciones del reto anterior.
   Con open mantenido en falso se abortaron las cuatro. D32 también obtuvo diez elementos al
   reabrir antes de close y cero después. Es una carrera sintética. Falta contraste en Chrome.
4. P2. En `SegundoFactor.tsx:121-131,375-381` la retirada visual se programa antes de
   continuar. D32 observó diez elementos en las llamadas a router.replace y router.refresh,
   y cero al terminar el clic. Acreditar la limpieza antes de la continuación. No se observó
   difusión fuera del DOM.
5. P3. En `Equipo.tsx:260-282` revisar la reapertura del mismo destino antes del evento de
   cierre diferido. La comprobación sintética encontró cero diálogos visibles tras ese cierre.
   `cuenta-equipo-mfa.test.tsx:179-200` abre otro miembro. En `web/recorridos/cuenta.spec.ts:59-67`
   se cuenta al estar oculto el diálogo. Observar el montaje hasta el cierre sin registrar datos.

## Pruebas y límites

- Cotejé los registros de coordinación previos en `tmp_codex/salidas/coord-web.0M7PP8` del
  worktree. Focal 238/238 y suite 552/552. Tipos, lint, build y mutación con salida 0.
  Esta revisión repitió las sondas dirigidas. No atribuyo a esta sesión el conjunto previo.
  Dado el P1 se devuelve sin Playwright de integración. El contraste histórico de esquemas
  dejó un nombre adicional de procedencia incierta. No se retiró ningún esquema ajeno.
- Los dos informes de mutación coinciden en fuentes con el índice. En el original de SHA-256
  `7ef433d9940dcd309c6454c5fca6b2f86aeb12364bf70490fa9364932aa1b75a`,
  SegundoFactor obtuvo 264/287 (23 supervivientes) y Equipo 160/169 (8 supervivientes y 1 sin
  cobertura). La repetición de SegundoFactor dio 254 muertos, 19 supervivientes, 14 agotados,
  1 error de ejecución y 159 de compilación. 254/273 al excluir agotados y 254/287 si todos
  los agotados fallaran. Los supervivientes 593, 594 y 607 tocan el envío y la lectura del
  cuerpo. El 663 apunta al observador de apertura. Equipo repitió los mismos resultados.
  Superar el 85 % no acredita el tratamiento del 503.
- Para B exigir rojos sobre A, mantener las cinco rutas y los controles, contrastar mutaciones
  y repetir todos los recorridos sin exponer códigos. El informe original debe viajar al nuevo
  worktree como `tmp_codex/salidas/mutacion-A.json`. Mantener la solicitud de reparación existente.

Aprendido: [[trampas-encargos]]

## Commit

docs(recibos): devolver G-MFA-UI-RECUPERACION por el resultado incierto al confirmar

Conservar la evidencia y pedir pruebas de 503, redirección, retirada de secretos y reapertura
antes de incorporar la pantalla.
